import {Mesh,TAU,norm,mul,add,rng,M} from './geometry.js'
import {Skyfall} from './weather.js'
import {mouth} from './dragon.js'
import {floorH} from './stone.js'
// Horizontal outlet speed is illustrative. Time of flight is solved from the
// elevation of the next terrace. Radius decreases as the water accelerates.
export function fall(p,strong=true){
  const src=p.jet?[p.x,p.y,p.z]:mouth(p),s=rng(41+p.key*619)
  const speed=p.jet?.311:(1.14+s()*.68)*(strong?1:.49)
  const fall=p.jet?(strong?-4.12:-3.351):.35,ground=p.ground??(p.tier*floorH+(p.tier===0?.069:.009))
  const end=(Math.sqrt(fall*fall+19.62*(src[1]-ground))-fall)/9.81
  const at=t=>[src[0]+p.dx*t*speed,src[1]-fall*t-4.905*t*t,src[2]+p.dz*t*speed]
  const width=p.jet?(strong?.019:.014):(strong?.043:.024)*(.88+.26*s())*(p.size||1)
  return {src,speed,end,at,width,ground,fall}
}
export function streams(cam,visible,strong,onlyFountains=false){
  const g=new Mesh(1),swirl=[0xeaf9ff,0xc8e1e8,0x89afc0,0xc8e1ea]
  for(const {geo} of visible){
    const p=geo.waterwork||geo.spout
    if(!p||onlyFountains&&!p.jet)continue
    const d=Math.hypot(p.x-cam.eye[0],p.z-cam.eye[2])
    if(d>138)continue
    const {speed,end,at,width,fall:dropSpeed}=fall(p,strong)
    const rng1=rng(p.key*436+71)
    const A=[p.dz,0,-p.dx],n=d<7?24:d<20?12:d<43?7:4,parts=d<7?46:d<20?22:d<43?12:6
    const phase=rng1()*5
    let last
    for(let k=0;k<=parts;k++){
      const f=k/parts,t=end*f,center=at(t),down=dropSpeed+9.81*t
      const radius=width*Math.max(1,Math.min(1.57,d*.019))*Math.sqrt((p.jet?3.58:speed)/Math.max(p.jet?2.26:0,Math.hypot(speed,down)))*(1+f*.21)
      const B=norm([p.dx*down,speed,p.dz*down])
      const row=[]
      for(let j=0;j<=n;j++){
        const u=j/n,a=u*TAU,v=add(mul(A,Math.cos(a)),mul(B,Math.sin(a)))
        const r=radius*(1+.065*Math.sin(a*3+f*16+phase)+f*.081*Math.sin(a*5-f*22))
        row.push([add(center,mul(v,r)),v])
      }
      if(last)for(let j=0;j<n;j++){
        const q=[last[j],last[j+1],row[j+1],row[j]]
        g.quad(...q.map(a=>a[0]),swirl[j%4],M.water,[j/n,t-end/parts+phase,(j+1)/n,t+phase],1,q.map(a=>a[1]))
      }
      last=row
    }
    const P=at(end)
    if(d<42){
      // Wet footprint underneath the spray. Use the local radius as the falloff.
      if(!p.jet&&p.ground!==.095)for(let j=0;j<32;j++){
        const on=t=>add(P,[.52*Math.cos(t),.002,.42*Math.sin(t)])
        g.tri(add(P,[0,.002,0]),on(j*TAU/32),on((j+1)*TAU/32),0x98a7ab,M.pave,[0,0,1,0,1,0],1,[0,1,0])
      }
      // Each sprite centre is a world-space ballistic splash, rendered as a small faceted droplet.
      const factor=p.jet?.481:p.size||1,drops=d<10?47:d<20?24:9
      for(let i=0;i<drops;i++){
        const a=rng1()*TAU,r=(.003+.006*rng1())*factor,b=(.17+.32*rng1())*factor,h=(.045+.171*rng1())*factor
        const origin=add(P,[0,.008,0]),dir=[Math.cos(a)*b,h,Math.sin(a)*b]
        const shift=rng1()
        const points=[[r,0,0],[0,0,r],[-r,0,0],[0,0,-r],[0,r*1.5,0],[0,-r*1.5,0]]
        for(let l=0;l<4;l++)for(let j of [4,5]){
          const ids=[l,(l+1)%4,j]
          g.tri(...ids.map(k=>add(origin,points[k])),0xe4f4fa,M.plain,[shift,0,shift,0,shift,0],1,dir)
        }
      }
      for(let j=0;j<3;j++)for(let i=0;i<32;i++){
        const a=i*TAU/32,b=(i+1)*TAU/32
        const pt=(t,s)=>add(P,[Math.cos(t)*s,.006,Math.sin(t)*s])
        g.quad(pt(a,.02),pt(b,.02),pt(b,.03),pt(a,.03),0xbfe6ed,M.stone,[j/3,0,j/3,0,j/3,1,j/3,1],1,[Math.cos(a),0,Math.sin(a)])
      }
    }
  }
  // Short runnels and free-falling beads under the eaves. Absolute positions
  // are supplied by the actual drip tiles, including the swept corners.
  if(!onlyFountains)for(const {drips} of visible){
    if(!drips)continue
    for(const [x,y,z,dx,dz] of drips){
      const d=Math.hypot(x-cam.eye[0],y-cam.eye[1],z-cam.eye[2])
      if(d>23||!cam.intersects({x,y:y-1.5,z,r:2}))continue
      const seed=rng(Math.floor(21357*x+947*z))
      if(seed()>(strong?.86:.27))continue
      const phase=seed(),length=.018+(strong?.23:.053)*seed()
      const size=(.0033+seed()*.0038)*(strong?1:.68)
      const a=[x,y+.008,z],b=[x+dx*.02,y-length,z+dz*.02]
      g.rod(a,b,size*1.19,0xd3edfc,M.wood,5,size*.43)
      const count=strong?5:2
      for(let i=0;i<count;i++){
        const t=phase+(i+.27*seed())/count
        const r=size*(.46+.64*seed())
        const long=.013+.047*seed()
        const normal=[dx*(.085+.1*seed()),-.99,dz*(.085+.1*seed())]
        for(const v of [[1,0,0],[0,0,1]]){
          g.quad(add(b,[0,long,0]),add(b,mul(v,r)),add(b,[0,-long*.41,0]),add(b,mul(v,-r)),
            0xc1eeff,M.stair,[t,0,t,0,t,0,t,0],1,normal)
        }
      }
    }
  }
  return {data:g.finish()}
}


// The city is drawn once per camera change. Reuse the complete still and its depth
// for all water frames so the rest of the screen remains identical when paused.
const vs=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 uv;
layout(location=2) in vec4 pigment;
layout(location=3) in vec4 direction;
uniform vec3 eye,rightV,upV,axis;
uniform vec4 lens;
uniform float clockV;
out vec3 normal,view;
out vec2 tex;
out float age;
flat out float kind;
void main(){
  kind=pigment.w;
  normal=(direction.xyz-127.)/126.;
  vec3 q=pos;
  tex=uv;
  age=0.;
  if(kind==14.){
    float a=uv.x*6.2831853;
    float f=(uv.y-clockV*.69);
    q+=normal*(.0026*sin(a*3.+f*42.)+.0012*sin(a*5.-f*112.));
  }else if(kind==22.){
    float u=fract(uv.x+clockV*1.074);
    q+=normal*vec3(u,4.24*u*u+.52*u,u);
    age=u;
  }else if(kind==6.){
    age=.174+.174*sin(uv.y*9.-clockV*17.);
  }else if(kind==4.){
    age=uv.x;
  }else if(kind==0.){
    float u=fract(uv.x+clockV*1.57);
    q+=normal*vec3(u,4.*u*(1.-u),u);
    age=u;
  }else{
    float u=fract(uv.x+clockV*.71);
    q+=normal*u*.32;
    age=u;
  }
  vec3 r=q-eye;
  view=-r;
  float d=-dot(r,axis);
  gl_Position=vec4(dot(r,rightV)*lens.x,dot(r,upV)*lens.y+lens.z*d,d-2.*lens.w,d);
}`
const fs=`#version 300 es
precision highp float;
in vec3 normal,view;
in vec2 tex;
in float age;
flat in float kind;
out vec4 frag;
uniform sampler2D still,depth;
uniform float clockV;
void main(){
  vec2 p=gl_FragCoord.xy/vec2(textureSize(still,0));
  if(gl_FragCoord.z>texture(depth,p).r+.00000011)discard;
  if(kind==4.){
    vec3 col=texture(still,p).rgb;
    frag=vec4(col*vec3(.47,.56,.64),.68*(1.-smoothstep(.12,1.,age)));return;
  }
  if(kind!=14.){
    if(kind==6.){
      vec3 V=normalize(view);
      float F=pow(1.-clamp(dot(normalize(normal),V),0.,1.),2.6);
      if(dot(normalize(normal),V)<0.)discard;
      float flow=tex.y-clockV*2.41;
      float wave=.53*sin(flow*9.+tex.x*19.)+.27*sin(flow*31.+tex.x*5.);
      vec3 tinted=texture(still,p+normal.xy*.008*(1.+.23*wave)).rgb*vec3(.74,.86,.92);
      vec3 color=mix(tinted,vec3(.638,.797,.881),.195+F*.55)+.067*wave+.224*pow(.5+.5*sin(tex.x*6.283+wave),9.);
      frag=vec4(color,.831*(1.-smoothstep(.66,1.,tex.y)));return;
    }
    float a=kind==0.?.64:kind==22.?.66:.39;
    frag=vec4(.87,.946,.97,a*(1.-smoothstep(.48,1.,age)));return;
  }
  vec3 N=normalize(normal),V=normalize(view);
  float c=dot(N,V);
  if(c<0.)discard;
  float a=tex.x*6.2831853,t=tex.y-clockV*.69;
  float b=sin(7.*a+1.3*sin(t*48.))*.52+sin(19.*a-t*47.)*.19+.29*sin(3.*a+t*62.);
  vec2 offset=N.xy*(.005+.002*b)+vec2(.002*b);
  vec3 bg=texture(still,clamp(p+offset,.001,.999)).rgb;
  float fresnel=pow(1.-clamp(c,0.,1.),2.3);
  float sheen=pow(max(0.,cos(4.*a+b*.92+.28*sin(t*36.))),7.);
  vec3 water=mix(bg*vec3(.64,.78,.84),vec3(.67,.82,.91),.28+.51*fresnel);
  water+=.12*b+(.39*sheen+.1*fresnel)*vec3(.87,.94,.96);
  frag=vec4(water,.93);
}`
const copy=`#version 300 es
precision highp float;
uniform sampler2D still;
out vec4 frag;
void main(){frag=texelFetch(still,ivec2(gl_FragCoord.xy),0);}`
export class Rain{
  constructor(gpu,compile,skyVS){
    this.gpu=gpu
    const gl=gpu.gl
    this.skyfall=new Skyfall(gpu,compile)
    this.shader=compile(gl,vs,fs)
    this.back=compile(gl,skyVS,copy)
  }
  stage(cam,visible,strong){
    const gpu=this.gpu,gl=gpu.gl
    this.cam=cam
    if(this.mesh?.buffer){gl.deleteBuffer(this.mesh.buffer);gl.deleteVertexArray(this.mesh.vao)}
    this.mesh=gpu.wet||gpu.fountain?streams(cam,visible,strong,!gpu.wet):null
    gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,gpu.still.color)
  }
  paint(t){
    const gpu=this.gpu,gl=gpu.gl,cam=this.cam
    gl.disable(gl.DEPTH_TEST)
    gl.useProgram(this.back.p);gl.uniform1i(this.back.u.still,8)
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
    const {p,u}=this.shader
    gl.useProgram(p)
    gl.uniform1i(u.still,8);gl.uniform1i(u.depth,7)
    gl.uniform3fv(u.eye,cam.eye);gl.uniform3fv(u.axis,cam.c)
    gl.uniform3fv(u.upV,cam.b);gl.uniform3fv(u.rightV,cam.a)
    gl.uniform4f(u.lens,2*cam.lens/cam.aspect,2*cam.lens,1-2*cam.vp,gpu.near)
    gl.uniform1f(u.clockV,t)
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    if(this.mesh?.data.length)gpu.draw(this.mesh)
    if(gpu.wet||gpu.snow)this.skyfall.paint(cam,t)
    gl.disable(gl.BLEND)
  }
}
