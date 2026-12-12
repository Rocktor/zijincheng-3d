// The same overhead depth image drives snow retention and the shelter test
// for drops. Depth corresponds to the existing (80 - y) / 100 light projection.
export const canopy=`
uniform highp sampler2D coverMap;
uniform vec3 coverRegion;
float cover(vec3 p){
  vec2 q=(p.xz-coverRegion.xy)/coverRegion.z+.5;
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return 1.;
  float h=80.-textureLod(coverMap,q,0.).r*100.;
  float cell=coverRegion.z/float(textureSize(coverMap,0).x);
  float inside=1.-smoothstep(.436,.5,max(abs(q.x-.5),abs(q.y-.5)));
  return 1.-inside*smoothstep(.048+cell*.72,.169+cell*1.61,h-p.y);
}`
export const mantle=`
${canopy}
float mantleAmount(float m,vec3 p,vec3 n,vec2 st,float strength,float exposed){
  if(m==14.||m==24.||m==27.||m==30.||m==16.||m==9.||m==10.)return 0.;
  vec2 zone=p.xz+vec2(.47,.69)*p.y;
  float wind=noise(zone*.56)*.36+noise(zone*1.94)*.21+noise(zone*.173)*.43;
  float fine=noise(zone*14.3);
  float upward=n.y;
  bool roof=m==1.||m==15.||m==68.;
  bool tree=m==65.||m==66.;
  if(tree){
    // Frost settles in tiers on the upper surfaces of the needle clusters.
    vec2 needles=vec2(p.x+.736*p.y,p.z-.494*p.y)+st*.057;
    float flake=noise(needles*3.1)*.31+noise(needles*7.532)*.31+noise(needles*18.237)*.225+noise(needles*39.13)*.155;
    upward=.017+.804*flake+.157*n.y+.127*(.5-st.y);
    exposed=mix(.49,.849,exposed);
  }
  if(m==20.)upward=.54*upward+.33*wind;
  float slope=upward+.052*n.x+.028*n.z;
  float limit=m==67.? .54 :roof?.376:.49;
  limit+=.423*(1.-strength)+.46*(.5-wind)+.124*(.5-fine);
  if(m==1.){
    // In a light fall the sheltered channels go white first.
    float a=(st.x*8.-.17)*6.283185;
    float closeRange=1.-smoothstep(.016,.063,fwidth(st.x));
    limit+=closeRange*.106*cos(a);
  }
  if(m==68.)limit+=.135*(1.-strength);
  if(m==5.||m==4.||m==22.||m==3.){
    limit+=.109+.151*(1.-strength);
    if(p.y<.14&&m==5.)limit+=.215;
  }
  float amount=smoothstep(limit-.092,limit+.102,slope);
  if(m==84.)amount*=.468;
  if(tree)amount*=.813;
  return amount*exposed*mix(.726,.987,strength);
}
vec3 settledSnow(vec3 color,vec3 p,vec3 n,float frost,float light,float ao,float sky){
  vec2 patchPos=p.xz+vec2(p.y*.73,p.y*.945);
  float relief=noise(patchPos*2.8)*.038+noise(patchPos*14.6)*.024;
  float fine=mix(noise(patchPos*147.),.5,smoothstep(.003,.022,length(fwidth(patchPos))));
  vec3 cool=vec3(.50,.61,.753),bright=vec3(.984,1.007,1.018);
  float lighting=.189+.509*sky+.283*light+.126*n.z-.08*n.x;
  vec3 powder=mix(cool,bright,clamp(.9*lighting-.134,.0,1.));
  powder=powder*clamp(.225+ao*.792,.56,1.)*(.958+relief+.045*(fine-.5));
  return mix(color,powder*powder,frost);
}`
// Animate real particles in three nested world volumes centred near the eye.
// The depth test is applied per fragment. Their projected length follows velocity.
const fallingVS=`#version 300 es
precision highp float;
uniform vec3 eye,rightV,upV,axis;
uniform vec4 lens;
uniform vec4 shower;
uniform vec2 screen;
uniform vec3 anchor;
uniform float scaleV;
out vec2 uv;
out float alpha;
out float flake;
out float softness;
${canopy}
float random1(float x){
  vec3 p=fract(vec3(x)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
vec4 projectP(vec3 r){
  float d=-dot(r,axis);
  return vec4(dot(r,rightV)*lens.x,dot(r,upV)*lens.y+lens.z*d,d-2.*lens.w,d);
}
void main(){
  int j=gl_VertexID;
  vec2 corner=vec2((j==1||j==2||j==4)?1.:-1.,(j==0||j==1||j==3)?-1.:1.);
  float id=float(gl_InstanceID)+5.35;
  float rnd=random1(id+.37),drift=random1(id+41.7),seed=random1(id-1.291);
  float t=shower.x;
  bool snow=shower.y>.5;
  float band=mod(id,3.);
  float radius=(band<1.?3.21:band<2.?11.67:31.)*scaleV;
  vec3 cell=vec3(random1(id),random1(id+.211),random1(id+12.83));
  vec3 motion=snow?vec3(.22+drift*.22,-.69-rnd*.62,.134):vec3(1.8,-7.18-rnd*3.78,.649);
  float wave=t*(.92+seed*.83)+rnd*6.28;
  vec3 wind=snow?vec3(.26*sin(wave)+.18*sin(.53*t+drift*11.),.063*cos(wave*1.2),.154*cos(wave*.78)):vec3(0.);
  vec3 offset=(fract(cell+(motion*t+wind-anchor/scaleV)*scaleV/(radius*2.))-.5)*2.;
  vec3 world=anchor+offset*radius;
  vec3 r=world-eye;
  vec4 pos=projectP(r);
  float d=pos.w;
  float dist=max(.12,d);
  float f=lens.y*screen.y*.5/dist;
  float size=f*(snow?.005+.008*drift:.0022+.0007*drift)*scaleV;
  float cap=max(max(abs(offset.x),abs(offset.y)),abs(offset.z));
  float opacity=.87*(1.-smoothstep(.76,1.,cap))*smoothstep(.14,.86,d/scaleV);
  opacity*=cover(world)*shower.w;
  if(d<.13||opacity<.001||abs(pos.x)>d*1.31||abs(pos.y)>d*1.36){
    gl_Position=vec4(2.,2.,2.,1.);alpha=0.;uv=corner;flake=0.;softness=0.;return;
  }
  vec4 tail=projectP(r+motion*(snow?.004:.013)*scaleV);
  vec2 delta=(tail.xy/max(tail.w,.1)-pos.xy/d)*screen*.5;
  float len=length(delta);
  vec2 dir=len<.01?vec2(0.,1.):delta/len;
  vec2 perp=vec2(dir.y,-dir.x);
  float nearBlur=smoothstep(3.,13.,size);
  float w=snow?clamp(size,.79,8.1):clamp(size,.76,1.8);
  float h=snow?w:clamp(len*.64,.99,24.);
  vec2 shift=corner.x*perp*w+corner.y*dir*h;
  pos.xy+=shift*2./screen*pos.w;
  uv=corner;
  softness=mix(.25,.09,nearBlur);
  flake=snow?1.:0.;
  float fade=snow?.83:.39;
  alpha=opacity*(.34+.66*drift)*fade*(1.-nearBlur*.72);
  gl_Position=pos;
}`
const fallingFS=`#version 300 es
precision highp float;
uniform highp sampler2D depth;
in vec2 uv;
in float alpha;
in float flake;
in float softness;
out vec4 frag;
void main(){
  if(gl_FragCoord.z>texelFetch(depth,ivec2(gl_FragCoord.xy),0).r)discard;
  float a=1.-smoothstep(softness,1.,length(uv));
  if(flake<.5)a*=.82+.18*uv.y;
  frag=vec4(mix(vec3(.789,.859,.923),vec3(.979,.986,1.),flake),a*alpha);
}`
export class Skyfall{
  constructor(gpu,compile){
    this.gpu=gpu
    this.shader=compile(gpu.gl,fallingVS,fallingFS)
  }
  paint(c,t){
    const gpu=this.gpu,gl=gpu.gl,{p,u}=this.shader
    const {w,h}=gpu.still
    gl.useProgram(p)
    gl.uniform1i(u.depth,7);gl.uniform1i(u.coverMap,10)
    gl.uniform3fv(u.coverRegion,gpu.region)
    gl.uniform3fv(u.eye,c.eye);gl.uniform3fv(u.axis,c.c);gl.uniform3fv(u.rightV,c.a);gl.uniform3fv(u.upV,c.b)
    gl.uniform4f(u.lens,2*c.lens/c.aspect,2*c.lens,1-2*c.vp,gpu.near)
    gl.uniform2f(u.screen,w,h)
    const scale=Math.max(.26,Math.min(1.44,c.dist/13.25))
    const reach=Math.min(5.963*scale,c.dist*.49)
    const focus=c.eye.map((q,i)=>q-c.c[i]*reach)
    gl.uniform3fv(u.anchor,focus)
    gl.uniform1f(u.scaleV,scale)
    gl.uniform4f(u.shower,t,gpu.snow?1:0,gpu.strong?1:0,Math.min(1,345/c.span+.13))
    const count=(gpu.snow?5100:14200)*(gpu.strong?1:.334)*Math.max(.57,Math.min(1.62,c.aspect*.72))*Math.min(1.94,Math.max(.61,c.lens*.72))
    gl.bindVertexArray(null)
    gl.drawArraysInstanced(gl.TRIANGLES,0,6,Math.round(count))
  }
}

