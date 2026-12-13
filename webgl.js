import {turnLimit} from './turn-cache.js'
import {emulated,visibility,dimensions,idsVertex,idsFragment} from './coverage.js'
import {clippedDraw,drawRange,vertexBase,bindElements} from './indexed.js'
import {waterWindows,reflectedTest} from './water.js'
import {viewTest,shadowTest} from './visibility.js'
import {resource} from './resource.js'
import {engraving,carvingSize,styles} from './relief.js'
import {mantle} from './weather.js'
import {Rain} from './rain.js'
import {SZ} from './materials.js'
import {clamp,M} from './geometry.js'
// Orthographic shadow coordinates. +X is east, +Z is south, up is Y.
function smoothstepJS(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const shared=`
uniform vec3 skyDir;
vec3 lightSpace(vec3 p,vec3 frame){
  vec2 slope=-skyDir.xz/skyDir.y;
  return vec3(((p.xz+slope*p.y)-frame.xy)/frame.z+.5,(80.-p.y)/100.);
}`
const weather=`
uniform sampler2D cloudMap;
uniform float dusk;
uniform vec2 climate;
vec3 skyShade(vec3 D){
  float angle=atan(D.x,D.z)-atan(skyDir.x,skyDir.z);
  float u=angle/6.2831853+mix(.601,.664,dusk);
  float h=max(-.005,D.y);
  float v=.496-asin(h)*.31831;
  vec3 cloud=textureLod(cloudMap,vec2(u,v),0.).rgb;
  float g=max(0.,dot(D,skyDir));
  vec3 horizon=mix(vec3(.712,.784,.861),vec3(.99,.839,.7),dusk);
  vec3 sky=cloud*mix(vec3(.811,.978,1.145),vec3(1.07,.989,.918),dusk);
  sky=mix(sky,horizon,1.-smoothstep(-.063,.152,D.y));
  sky+=vec3(.251,.222,.158)*pow(g,12.)+vec3(.29,.185,.093)*pow(g,220.);
  if(climate.x+climate.y>0.){
    float density=dot(cloud,vec3(.206,.621,.173));
    float horizonH=1.-smoothstep(-.03,.31,D.y);
    float k=.61+.39*(climate.x+climate.y);
    vec3 snowLayer=vec3(.847,.887,.951)*(.764+.247*density+.088*horizonH);
    vec3 rainLayer=vec3(.651,.704,.76)*(.606+.404*density+.179*horizonH);
    sky=mix(sky,climate.y>0.?snowLayer:rainLayer,k);
  }
  return sky;
}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),t.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),t.x),t.y);
}`
// A curved roll spans ~14 cm. Blend into the prefiltered tile surface before
// individual highlights fall below a couple of display pixels. Match shadow geometry.
const roofRelief=`
uniform float rollFade;
vec3 loft(vec3 p,float m){
  if(m==68.)p.y-=.13*rollFade;
  return p;
}`
const shadowVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=2) in vec4 colorMat;
uniform vec3 rect;
${shared}
${roofRelief}
void main(){gl_Position=vec4(lightSpace(loft(pos,colorMat.a),rect)*2.-1.,1.);if(colorMat.a==68.&&rollFade>=1.)gl_Position=vec4(2.,2.,2.,1.);}`
const shadowFS=`#version 300 es
precision highp float;
void main(){}`
const leafDepthVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 tex;
layout(location=2) in vec4 colorMat;
out vec2 uv;
flat out float material;
uniform vec3 rect;
${shared}
void main(){uv=tex;material=colorMat.a;gl_Position=vec4(lightSpace(pos,rect)*2.-1.,1.);}`
const leafDepthFS=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec2 uv;
flat in float material;
uniform sampler2DArray diffuse;
void main(){
 if(material>=65.&&texture(diffuse,vec3(uv,material)).a<.43)discard;
}`
const reflectedFS=`#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec2 uv;
in vec3 tint,N,world;
in float ao,distanceV;
flat in float material;
out vec4 frag;
uniform sampler2DArray diffuse;
uniform sampler2DShadow shadow;
uniform vec3 eye,rect,mirror;
uniform vec4 env;
uniform float dusk,mirrorLevel;
uniform vec2 climate;
${shared}
void main(){
  if(mirror.z<0.&&world.y<=mirrorLevel+.04)discard;
  float m=material;
  vec4 src=texture(diffuse,vec3(uv,m));
  bool tree=((m>=65.&&m<=66.)||m==194.);
  if((tree||m==223.)&&src.a<.39)discard;
  vec3 base=tint*src.rgb;
  if(m>=195.&&m<200.||m>=228.&&m<233.)base=vec3(src.b)*tint;
  if(m==1.)base=mix(tint*vec3(.94,.89,.77),base,.65)*vec3(.873,.887,1.08);
  if(m==4.)base=tint*vec3(.845,.854,.893)*mix(vec3(1.),src.rgb,.23);
  if(m==2.||m==3.||m==5.||m==22.||m==21.)base=tint*mix(vec3(1.),src.rgb,.16)*.95;
  vec3 st=lightSpace(world,rect);
  st.z-=.00031+env.x*rect.z*.0078;
  float light=texture(shadow,clamp(st,.001,.999));
  light=mix(light,1.,smoothstep(.427,.5,max(abs(st.x-.5),abs(st.y-.5))));
  float t=dot(N,skyDir);
  vec3 sky=mix(vec3(.326,.371,.446),vec3(.237,.222,.313),dusk);
  sky+=vec3(.02,.097,.16)*N.y;
  vec3 sun=mix(vec3(1.08,.917,.71),vec3(1.67,.85,.413),dusk);
  vec3 outColor=base*ao*sqrt(sky+sun*light*(.041+max(t,0.)));
  outColor=mix(outColor,base*ao*vec3(.63,.69,.737),climate.x*.54);
  outColor=mix(outColor,vec3(.87,.91,.96)*ao,smoothstep(.46,.91,N.y)*climate.y*.94);
  if(m==14.)outColor=mix(vec3(.27,.446,.451),vec3(.55,.631,.632),light*.75);
  float haze=1.-exp(-max(0.,distanceV-env.y)*env.z);
  vec3 farColor=mix(vec3(.754,.8,.842),vec3(.876,.707,.597),dusk);
  frag=vec4(mix(outColor,farColor,min(.965,haze)),1.);
}`
const mainVS=`#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec2 tex;
layout(location=2) in vec4 colorMat;
layout(location=3) in vec4 normalAO;
uniform vec3 eye,rightV,upV,axis;
uniform vec4 lens;
out vec2 uv;
out vec3 tint,N,world;
out float ao,distanceV;
flat out float material;
${roofRelief}
void main(){
  world=loft(pos,colorMat.a);
  vec3 r=world-eye;
  float d=-dot(r,axis);
  gl_Position=vec4(dot(r,rightV)*lens.x,dot(r,upV)*lens.y+lens.z*d,d-2.*lens.w,d);
  if(colorMat.a==68.&&rollFade>=1.)gl_Position=vec4(2.,2.,2.,1.);
  uv=tex;tint=colorMat.rgb/255.;
  material=colorMat.a;N=(normalAO.xyz-127.)/126.;
  ao=normalAO.w/224.;distanceV=d;
}`
const mainFS=`#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec2 uv;
in vec3 tint,N,world;
in float ao,distanceV;
flat in float material;
out vec4 frag;
uniform sampler2DArray diffuse,maps,carvedMap;
uniform sampler2D rampMap,wallMap,postMap,seatMap;
uniform float wallLoaded,postReady,seatReady;
uniform sampler2D reflected;
uniform sampler2DShadow shadow;
uniform vec3 eye,rect;
uniform vec4 env;
uniform vec3 mirror;
uniform float hasMaps,mirrorLevel,carved;
${shared}
${weather}
${mantle}
float lightAt(vec3 n){
 vec3 st=lightSpace(world,rect);
 float edge=max(abs(st.x-.5),abs(st.y-.5));
 if(edge>.50)return 1.;
 float texel=env.x;
 float bias=rect.z*texel*(.19+.47*(1.-abs(dot(n,skyDir))));
 st.z-=(.006+bias)/100.;
 float light=texture(shadow,st);
 if(env.w>.5){
   vec2 v=vec2(.85,.294)*texel;
   light=(light*2.+texture(shadow,st+vec3(v,0.))+texture(shadow,st-vec3(v,0.))+
     texture(shadow,st+vec3(-v.y,v.x,0.))+texture(shadow,st+vec3(v.y,-v.x,0.)))/6.;
 }
 return mix(light,1.,smoothstep(.457,.5,edge));
}
vec3 normalMap(vec3 n,vec2 st,vec2 b,float strength){
  vec3 k=abs(n.y)>.73?normalize(vec3(1.,-n.x/n.y,0.)):normalize(cross(vec3(0.,1.,0.),n));
  vec3 v=normalize(cross(k,n));
  return normalize(n+strength*(b.x*k+b.y*v));
}
float luma(vec3 C){return dot(C,vec3(.23,.61,.16));}
void main(){
  float m=material;
  if(mirror.z<0.&&world.y<=mirrorLevel+.04)discard;
  vec3 n=normalize(N+vec3(.00000001));
  vec3 L=skyDir;
  vec3 V=normalize(eye-world);
  vec4 albedo=texture(diffuse,vec3(uv,m),m==1.?.68:0.);
  if(((m>=65.&&m<=66.)||m==194.||m==223.)&&albedo.a<.392)discard;
  vec3 tex=albedo.rgb;
  float rough=.76;
  float wet=0.,glaze=0.,brass=0.;
  vec3 base=tint*tex;
  bool pane=m==6.&&tint.r>.201&&tint.r<.206&&tint.b>.321&&tint.b<.33;

  bool ornate=m==17.||m==18.||m==19.||m==25.;
  bool tileRelief=m>=100.&&m<109.;
  if(m>=195.&&m<200.||m>=228.&&m<233.){
    vec2 delta=(albedo.rg-vec2(.50196))*5.731;
    vec2 du=dFdx(uv),dv=dFdy(uv);
    vec3 dx=dFdx(world),dy=dFdy(world);
    float det=sign(du.x*dv.y-du.y*dv.x);
    vec3 tang=normalize((dx*dv.y-dy*du.y)*det+vec3(.00000000001));
    vec3 down=normalize((dy*du.x-dx*dv.x)*det+vec3(.00000000001));
    vec3 up=normalize(cross(down,tang)+vec3(.00000000001));
    up=up*sign(dot(up,n));
    vec3 N=normalize(up+.826*(delta.x*tang+delta.y*down));
    float mask=1.-smoothstep(.0104,.049, max(length(du),length(dv)));
    n=normalize(mix(n,N,.827*mask));
    vec2 p=world.zy+world.x*vec2(.327,.883);
    float age=noise(p*13.6)*.603+noise(p*56.7)*.277+noise(p*176.)*.12;
    base=tint*(.673+age*.213+albedo.b*.283)*mix(.534+albedo.b*.676,1.,.98-mask*.961);
    rough=.702;
  }else if(m==200.){
    // Limestone beds, solution pits and moss trace the overhangs, without
    // straight masonry joints or a preferred plan projection.
    vec3 w=n*n;w=w*w;w/=max(.001,w.x+w.y+w.z);
    vec2 p=vec2(world.x+.294*world.z,world.y+.31*world.z-.13*world.x);
    float s=noise(p*1.327),t=noise(3.57*p+vec2(s*1.386));
    vec3 q=world*vec3(14.4,11.3,13.8)+t*1.16;
    float pits=dot(w,vec3(noise(q.zy),noise(q.xz),noise(q.xy)));
    float holes=.53*pits+.303*noise(p*29.732+t*.327)+.167*noise(p*77.);
    float seam=1.-smoothstep(.016,.054,abs(.485-noise(q.xz*.18+q.y*.192+pits*.083)));
    float seams=smoothstep(.391,.48,t)*(1.-smoothstep(.48,.642,t));
    float hard=smoothstep(.285,.681,.76*holes+.175*seams+.19*s);
    float ochre=noise(world.xy*.507+world.zz*.923);
    vec2 v=vec2(noise(p*16.)*.41+pits*.59,noise(p*24.9)*.43+.57*noise(q.yz+q.x*.893))-.516;
    n=normalize(n+vec3(v,.37*holes-.131)*.368);
    float plant=smoothstep(.474,.667,s*.91+holes*.308)*smoothstep(.09,.841,n.y);
    base=tint*(.648+.476*hard+.266*ochre+.092*seams-.182*seam-.499*(1.-smoothstep(.178,.428,holes)));
    base=mix(base,vec3(.164,.194,.096),plant*.357);
    rough=.859;
  }else if(tileRelief){
    float code=m-100.;
    vec2 at=(vec2(mod(code,3.),floor(code/3.))+uv)/3.;
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    float footprint=max(length(dx),length(dy));
    // Cross-fade to the proxy before mip levels can run past its gutter.
    float fine=wallLoaded*(1.-smoothstep(.0039,.012,footprint));
    if(fine>.001){
      vec2 a=dx/3.,b=dy/3.;
      vec3 col=textureGrad(wallMap,at,a,b).rgb;
      base=mix(base,col,fine);
      vec2 shift=vec2(1./2688.,0.);
      float gx=luma(textureGrad(wallMap,at+shift,a,b).rgb)-luma(textureGrad(wallMap,at-shift,a,b).rgb);
      float gy=luma(textureGrad(wallMap,at+shift.yx,a,b).rgb)-luma(textureGrad(wallMap,at-shift.yx,a,b).rgb);
      n=normalize(n+vec3(gx,gy,0.)*fine*.37);
    }
    rough=.5;
  }else if(m==84.||m==85.){
    vec2 du=dFdx(uv),dv=dFdy(uv);
    vec3 ax=dFdx(world),ay=dFdy(world);
    float det=du.x*dv.y-du.y*dv.x;
    float dir=sign(det);
    vec3 T=(ax*dv.y-ay*du.y)*dir;
    vec3 Q=(ay*du.x-ax*dv.x)*dir;
    vec3 across=normalize(vec3(T.x,0.,T.z)+vec3(.000000001,0.,0.));
    float style=floor(.5*uv.x+.02);
    vec2 st=vec2(uv.x-2.*style,uv.y);
    vec4 cut=style>1.5?textureGrad(rampMap,st,du,dv):textureGrad(carvedMap,vec3(st,style),du,dv);
    vec2 slope=clamp((cut.rg-vec2(.50196))*5.795,vec2(-2.85),vec2(2.85));
    float cavity=clamp(cut.a*1.172,.47,1.14);
    vec2 p=vec2(world.x+world.z*.64,world.y+world.z*1.13);
    float age=noise(p*2.68)*.495+noise(p*10.83)*.318+noise(p*45.1)*.187;
    float grain=mix(noise(p*175.),.5,smoothstep(.003,.024,length(fwidth(p))));
    if(m==84.){
      vec3 down=normalize(vec3(Q.x,0.,Q.z)+vec3(0.,0.,.000000001));
      float aspect=style>2.5?1.:clamp(length(T.xz)/max(.00000000000001,length(Q.xz)),.16,1.26);
      vec3 detail=normalize(vec3(0.,1.,0.)+down*((style>3.5?.286:style>2.5?.162:.332)+.81*slope.y*aspect)+across*slope.x*.81);
      n=normalize(mix(n,detail,.872));
      n=normalize(n+vec3(grain-.5,age-.5,.5-grain)*.085);
      base=tint*(.768+age*.209+grain*.128+.022*cut.b)*mix(1.,cavity,.811);
      base=mix(base,vec3(.397,.375,.303),.281*(1.-smoothstep(.16,.43,age))*(1.-cut.b));
      rough=.76;
    }else{
      vec3 tangent=normalize(T+vec3(.000000001,0.,0.));
      vec3 down=normalize(Q+vec3(0.,.000000001,0.));
      n=normalize(n+.435*(slope.x*tangent+slope.y*down));
      float leaf=clamp(.171+1.27*cut.b+age*.32+.17*(grain-.5),.0,1.);
      base=mix(vec3(.665,.294,.061),vec3(1.,.84,.417),leaf)*cavity*tint;
      rough=.55-.286*leaf;brass=.95;
    }
  }else if(m==184.){
    // A dry, weathered carving and a gilt surround have different
    // roughness. Re-light the relief under the moving local normal.
    bool gilt=world.x>0.;
    base=tint;
    if(abs(seatReady-(gilt?5.:6.))<.1){
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      vec2 x=vec2(.000977,0.),y=vec2(0.,.000801);
      vec3 t=textureGrad(seatMap,uv,dx,dy).rgb;
      float a=textureGrad(seatMap,uv-x,dx,dy).g-textureGrad(seatMap,uv+x,dx,dy).g;
      float b=textureGrad(seatMap,uv-y,dx,dy).g-textureGrad(seatMap,uv+y,dx,dy).g;
      float scale=1.-smoothstep(.008,.017,max(length(dx),length(dy)));
      n=normalMap(n,uv,vec2(a,b),scale*(gilt?1.18:.75));
      vec3 value=gilt?t*vec3(1.018,.995,.936):t*vec3(.843,.873,.94);
      base=mix(tint*.633,value,smoothstep(.027,.16,t.r));
    }
    rough=gilt?.391:.863;
    brass=gilt?.921:.14;
  }else if(m==172.){
    vec2 du=dFdx(uv),dv=dFdy(uv);
    bool east=world.x>200.,west=world.x< -70.;
    bool gate=west&&world.z> -166.;
    bool stateHall=abs(world.x)<6.6&&(abs(world.z+33.48)<8.12||abs(world.z-25.18)<7.29);
    bool innerCourt=stateHall||abs(world.z+226.94)<7.81&&abs(world.x)<18.1;
    vec2 px=vec2(east||west||innerCourt?1./1024.:1./1280.,0.),py=vec2(0.,gate?1./736.:east||west||innerCourt?1./1024.:1./1944.);
    float detail=abs(seatReady-(stateHall?8.:innerCourt?7.:gate?4.:west?3.:east?2.:1.))<.2?(1.-smoothstep(.0076,.023,max(length(du),length(dv)))):0.;
    bool carpet=west?uv.y>.787:!east&&uv.x>.649&&uv.y>.471&&uv.y<.711;
    bool monogram=!west&&!east&&uv.x>.649&&uv.x<.776&&uv.y>.778&&uv.y<.861;
    vec3 under=carpet?vec3(.676,.196,.105):monogram?vec3(1.,.75,.259):vec3(.472,.242,.126)+tex*.122;
    if(west){
      under=uv.y<.419&&uv.x<.397?vec3(.26,.19,.16):uv.x<.23&&uv.y<.576?vec3(.156,.253,.53):uv.y<.609&&uv.x<.398?vec3(.78,.544,.222):uv.y>.785?vec3(.677,.591,.464):uv.y>.591?vec3(.442,.27,.282):vec3(.432,.22,.121);
    }
    if(gate)under=world.z> -161.?vec3(.461,.317,.18):uv.x<.24&&uv.y<.53?vec3(.58,.41,.182):vec3(.263,.383,.284);
    if(innerCourt){
      carpet=false;monogram=false;
      under=tint*(.61+.32*tex.g);
    }
    base=under;
    if(detail>.001){
      vec3 tone=textureGrad(seatMap,uv,du,dv).rgb;
      float sx=textureGrad(seatMap,uv-px,du,dv).r-textureGrad(seatMap,uv+px,du,dv).r;
      float sy=textureGrad(seatMap,uv-py,du,dv).r-textureGrad(seatMap,uv+py,du,dv).r;
      n=normalMap(n,uv,vec2(sx,sy),detail*(gate?.96:west?.58:1.31));
      vec3 gain=uv.y<.471?vec3(1.224,1.197,1.052):uv.x>.79&&uv.y<.844||uv.y>.884?vec3(1.181,1.412,1.56):vec3(1.287,1.306,1.148);
      if(carpet)gain=vec3(1.169,1.203,1.296);
      if(monogram)gain=vec3(1.412,1.433,1.384);
      if(east)gain=uv.y<.26?vec3(.914,.856,.853):vec3(1.135,1.079,1.066);
      if(west)gain=uv.x>.236&&uv.x<.398&&uv.y>.425&&uv.y<.619?vec3(1.21,1.18,1.253):uv.y>.786?vec3(1.15,1.194,1.193):vec3(.939,1.034,1.005);
      if(gate)gain=world.z> -161.?vec3(.952,.941,.924):uv.x<.236&&uv.y>.688?vec3(.61,.674,.646):vec3(1.035,1.052,1.052);
      if(innerCourt)gain=uv.y>.524&&uv.y<.879?vec3(1.08,1.117,1.161):vec3(1.048,1.076,1.166);
      if(stateHall)gain=uv.y>.83?vec3(.872,.891,.938):uv.y>.178&&uv.y<.382?vec3(1.073,1.089,1.072):vec3(1.06,1.062,1.134);
      base=mix(under,tone*gain,detail);
      base*=.936+.108*noise(world.xy*87.61);
    }
    rough=carpet||monogram||west?.814:.466;brass=carpet||monogram||west?.064:.832;
    if(innerCourt){brass=uv.x<.231&&uv.y>.23&&uv.y<.41?.04:.77;rough=.505;}
    if(stateHall){bool matte=uv.y>.177&&uv.y<.381||uv.y>.83;rough=matte?.732:.422;brass=matte?.09:.723;}
    if(gate){bool metal=world.z> -161.;rough=metal?.465:.523;brass=metal?.779:.237;}
  }else if(m==98.||m==99.){
    vec2 stepUV=vec2(.00390625,0.);
    float x=luma(texture(diffuse,vec3(uv+stepUV,m)).rgb)-luma(texture(diffuse,vec3(uv-stepUV,m)).rgb);
    float y=luma(texture(diffuse,vec3(uv+stepUV.yx,m)).rgb)-luma(texture(diffuse,vec3(uv-stepUV.yx,m)).rgb);
    n=normalMap(n,uv,vec2(-x,y),.477);
    rough=.51;brass=.71;
  }else if(m>=79.&&m<84.){
    // North-facing marble. The photographed inscription has already been
    // separated from the light on the source stone; relight it in the scene.
    vec2 du=vec2(.00390625,0.);
    float ax=luma(texture(diffuse,vec3(uv+du,m)).rgb)-luma(texture(diffuse,vec3(uv-du,m)).rgb);
    float ay=luma(texture(diffuse,vec3(uv+du.yx,m)).rgb)-luma(texture(diffuse,vec3(uv-du.yx,m)).rgb);
    n=normalMap(n,uv,vec2(ax,ay),.227);
    rough=.76;
  }else if(carved>.5){
    vec2 p=vec2(world.x+world.z*.83,world.y+world.z*.51);
    float cloud=noise(p*6.)*.36+noise(p*19.)*.25+noise(p*43.)*.22+noise(p*183.)*.17;
    float patina=noise(p*2.9);
    float pits=1.-smoothstep(.12,.32,cloud);
    vec2 scratch=vec2(noise(p*127.),noise(p*197.))-.5;
    base=tint*vec3(.93,.943,.954)*(.89+.19*cloud+.067*patina-.19*pits);
    n=normalize(n+vec3(scratch,.034)*.079);
    rough=.66;
  }else if(m==2.||m==3.||m==4.||m==5.||m==21.||m==22.||ornate){
    vec2 space=abs(n.y)>.72?world.xz:vec2(abs(n.z)>.5?world.x:world.z,-world.y);
    bool coat=m==21.;
    bool slab=m==5.||m==22.||ornate;
    bool brick=m==2.||m==4.;
    if(hasMaps>.0){
      vec3 baseFar=base;
      float slice=coat?4.:slab?0.:brick?6.:2.;
      vec2 size=coat?vec2(6.35):brick?vec2(4.4,4.82):slab?vec2(7.16,4.78):vec2(5.6,3.94);
      vec2 s=space/size;
      if(slab&&m==22.)s=space/3.;
      vec3 scan=texture(maps,vec3(s,slice)).rgb;
      vec4 map=texture(maps,vec3(s,slice+1.));
      vec2 bump=map.xy*2.-1.;
      if(slab)bump-=vec2(.062);
      rough=clamp(map.a,.42,1.);
      float diff=luma(scan);
      float f=coat?.458:slab?.492:brick?.403:.493;
      float variation=(diff-f)*(coat?1.43:slab?1.02:1.24);
      if(slab){
        // Staining follows exposed ledges and vertical drainage channels.
        float weather=.55*noise(space*vec2(1.12,.55))+.45*noise(space*.178);
        float streak=noise(space*vec2(5.57,.615))-.5;
        variation+=(weather-.5)*.191+streak*(1.-abs(n.y))*.091;
        if(abs(n.y)<.75)variation-=.036+.056*smoothstep(.51,.85,weather);
      }
      if(m==4.)variation+=.092*(noise(space/4.82)-.5)+.09*(noise(space/17.)-.5);
      float stain=1.;
      if(abs(n.y)<.655){
        float line=1.-smoothstep(.36,2.75,world.y);
        stain=1.-line*clamp(.145+(.52-noise(space*1.53))*.34,.016,.36);
      }
      vec3 tintStone=slab?vec3(.934,.937,.931):coat?vec3(.94,.933,.917):brick?vec3(.802,.815,.865):vec3(.876,.885,.897);
      vec3 grains=vec3(variation)+.259*(scan-diff)*vec3(.43,.61,.74);
      base=tint*(tintStone+grains)*stain;
      if(ornate)base*=tex*1.02;
      if(!coat&&!ornate)base*=mix(vec3(1.),tex,slab?.42:.105);
      if(coat){
        float fade=smoothstep(.025,.5,noise(space*.23));
        base=mix(base,vec3(luma(base))+.052,.068+.124*fade);
      }
      base=mix(baseFar,base,hasMaps);
      n=normalMap(n,s,bump,hasMaps*(coat?.47:slab?.52:brick?.38:.5));
    }
  }else if(m==1.||m==15.||m==30.||m==67.||m==68.){
    glaze=1.;
    rough=.27;
    vec2 space=world.xz;
    if(m==1.){
      float channel=fract(uv.x*8.);
      float t=(channel-.138)*6.28318;
      float roll=cos(t);
      float fade=1.-smoothstep(.012,.046,fwidth(uv.x));
      // Limit very high spatial frequencies on glazed tiles at grazing angles.
      base=mix(tint*vec3(.834,.755,.61),base,.34+.66*fade);
      float k=sin(t)*(.314+.16*roll)*fade;
      vec3 dir=length(n.xz)>.02?normalize(vec3(n.z,0.,-n.x)):vec3(1.,0.,0.);
      n=normalize(n+dir*k);
      float weathered=noise(space*.554)*.054+noise(space*.148)*.081;
      float streak=hash(vec2(floor(uv.x*8.),floor(uv.y*8.)));
      base=mix(tint*vec3(.93,.87,.782),base,.61)*(.847+weathered+streak*.088*fade);
      base*=vec3(1.,1.019,1.23);
      base+=vec3(.11,.084,.052)*(.5-noise(space*2.45));
      base*=vec3(.872,.793,.751);
      base*=.972+.071*noise(world.xz*1.172);
      float groove=1.-smoothstep(.024,.125,abs(fract(uv.y*8.+.5)-.5));
      base*=1.-.12*groove*(1.-smoothstep(.021,.068,fwidth(uv.y)));
    }else if(m==67.||m==68.){
      float relief=noise(vec2(world.x+world.z*.65,world.y+world.x*.56)*4.71);
      float spot=noise(vec2(world.x+world.y,world.z)*41.);
      rough=.186+.123*relief;
      base*=vec3(.937,.883,.909)*(.782+.239*relief+.165*spot);
      if(m==68.){
        // The overlap of two barrel tiles casts a narrow lip and a wider
        // contact shadow. Fade it with the pixel footprint, not with input.
        float t=uv.y*12.;
        float width=fwidth(t);
        float read=1.-smoothstep(.09,.44,width);
        float joint=fract(t);
        float lip=smoothstep(.921,.99,joint);
        float under=1.-smoothstep(.007,.077,joint);
        float fired=hash(vec2(floor(t),floor(world.x*.27+world.z*.24)));
        float chips=1.-smoothstep(.026,.154,spot);
        base*=vec3(.982,.959,.912)*(.973+read*(.07*(fired-.5)+lip*.094-under*.32));
        base+=vec3(.218,.202,.197)*chips*read*.36;
      }
      if(m==67.){
        // Glaze runs collect in grooves. Break up highlights in world space
        // so a small sculpture never looks like evenly shaded painted wood.
        vec2 p=vec2(world.x+.624*world.z,world.y-.69*world.z);
        float pixel=length(fwidth(p));
        float grit=noise(p*156.);
        float wear=smoothstep(.61,.826,relief*.4+spot*.32+grit*.28);
        float pits=smoothstep(.72,.93,grit)*(1.-smoothstep(.002,.012,pixel));
        base=tint*vec3(.986,.942,.882)*(.909+.124*spot+.052*grit+.044*relief);
        base=mix(base,vec3(.55,.323,.147),.5*wear);
        base+=vec3(.149,.173,.181)*pits*.71;
        n=normalize(n+vec3(grit-.5,spot-.5,.39-relief)*.052*(1.-smoothstep(.003,.025,pixel)));
        rough=.221+.22*wear+.085*spot;
      }else base+=vec3(.185,.162,.114)*smoothstep(.912,1.,spot)*.53;
    }else base*=vec3(.947,.98,1.08);
    if(world.y>5.958&&abs(world.x)<5.53&&abs(world.z+375.13)<3.452&&(m==67.||m==68.||m==1.||m==15.)){
      // Uneven amber glaze, pale clay on worn edges and patches of old
      // turquoise. Anchor distress to the mould, with antialiased pores.
      vec2 plate=vec2(world.x+world.z*.543,world.y-world.z*.971);
      float blind=1.-smoothstep(.003,.021,length(fwidth(plate)));
      float flaw=noise(plate*29.2);
      float mottling=noise(plate*15.8+flaw*.427);
      float salt=noise(plate*124.4);
      float scorch=noise(plate*2.23)*.59+flaw*.41;
      float pit=smoothstep(.584,.766,.41*salt+.39*mottling+.2*flaw);
      float dry=pit*(.196+.565*blind);
      vec3 dust=mix(vec3(.357,.276,.22),vec3(.902,.79,.613),mottling);
      float ochre=smoothstep(-.003,.161,tint.r-tint.g);
      float darken=1.-smoothstep(.219,.726,scorch);
      base*=mix(vec3(.894,.949,.927),vec3(.892,.89,.932),ochre);
      base=mix(base,dust,.056+.183*dry+.11*scorch);
      base*=1.-darken*(.113+.182*ochre);
      float toe=smoothstep(.58,.68,scorch)*smoothstep(.55,.83,salt);
      base+=vec3(.183,.137,.107)*toe*blind;
      rough=mix(rough,.718,.286+.482*dry);
    }
    if((m==1.||m==68.)&&tint.r<.263&&tint.b>tint.r*1.426){
      float pigment=luma(base);
      base=mix(base,vec3(.962,1.,1.051)*pigment,.781)+vec3(.037,.043,.043);
    }
    if((m==1.||m==68.)&&tint.g>tint.r*1.22){
      if(abs(world.x)<78.&&world.z< -336.){
        // Copper green, not the grey-blue wash used on the older tiles.
        float grain=noise(vec2(world.x+world.y,world.z)*4.);
        base=base*vec3(.881,1.275,.871)+vec3(.031,.062,.079)*(.72+.58*grain);
        rough=.28+.125*grain;
      }else base=base*vec3(.865,1.128,1.523)+vec3(.004,.047,.053);
    }
  }else if(m==28.){
    vec2 st=uv*vec2(6.973,1.774);
    float h=noise(st*.63);
    float roughness=noise(st*vec2(2.6,1.54)+h*1.694);
    float strands=noise(st*vec2(7.9,1.473)+vec2(h*4.94,roughness*.583));
    float cut=smoothstep(.519,.772,strands*.679+roughness*.321);
    float lichen=smoothstep(.579,.769,noise(world.xz*3.626+world.y*.831)*.732+roughness*.268);
    float age=noise(world.xy*1.46+world.z*1.21);
    float closeRange=1.-smoothstep(.016,.111,length(fwidth(uv)));
    base=tint*vec3(1.066,1.108,1.155)*(.758+.197*age+.361*roughness+(.284*strands-.336*cut)*closeRange);
    base=mix(base,vec3(.449,.49,.362),lichen*.415);
    bool fork=abs(world.x)<9.432&&abs(world.z+383.39)<1.314;
    if((fork||abs(world.x)<2.22&&abs(world.z+356.712)<1.16)&&world.y<7.592){
      // Old juniper. Pick out a few bleached edges and deep fissures.
      // The longer seams follow the bark UV, weathering is fixed in metres.
      vec2 p=vec2(world.x*12.1+world.z*9.76,world.y*4.53-world.x*3.64);
      float burr=noise(p*.43+.471*age);
      float ash=noise(p*2.43+1.3*burr);
      float zone=.293*age+.347*burr+.183*ash+.177*roughness;
      float split=smoothstep(.588,.738,cut*.279+strands*.321+zone*.4);
      float fade=smoothstep(.387,.656,zone-.076*roughness+.057*n.y);
      float bleach=clamp(.293+.753*fade-.347*split,.0,1.);
      vec3 bone=vec3(.742,.678,.581)*(.852+.245*ash);
      vec3 live=mix(vec3(.276,.204,.132),vec3(.491,.414,.337),strands);
      base=mix(base,mix(live,bone,bleach),.533)*(.959+.145*ash-.126*cut);
      vec2 micro=p*.736+vec2(14.*roughness,2.6*strands);
      float hole=noise(micro*2.74);
      base*=1.-.239*smoothstep(.672,.923,hole)*closeRange;
      if(fork){
        vec2 q=vec2(uv.x*37.58,uv.y*8.738);
        float fiber=noise(q+vec2(1.84*roughness+.44*burr,5.731*h));
        float pale=smoothstep(.599,.826,.52*ash+.28*strands+.2*hole);
        float fissure=smoothstep(.496,.715,fiber*.779+noise(q*.37)*.221);
        base=mix(base*vec3(.98,.874,.826),bone,pale*.417);
        base*=1.+(.174*strands+.149*ash-.443*fissure)*closeRange;
        n=normalMap(n,uv,vec2((fiber-.5)*.647,.059*(ash-.45)),.634*closeRange);
      }
      rough=.749+.16*burr;
    }

    if(tint.r>.66){
      // Pale, flaking bark with soft patches of ochre and grey.
      vec2 p=vec2(world.y*7.24+world.z*3.41,world.x*9.197+world.z*6.03);
      float fine=noise(p*4.65+.496*roughness);
      float zone=noise(p+.892*noise(p*2.32)+fine*.301)*.677+.167*age+.156*fine;
      float blur=clamp(.077*length(fwidth(p)),.009,.224);
      vec3 cortex=mix(vec3(.376,.331,.244),vec3(.566,.564,.451),smoothstep(.384-blur,.384+blur,zone));
      cortex=mix(cortex,vec3(.759,.757,.672),smoothstep(.49-blur,.49+blur,zone));
      cortex=mix(cortex,vec3(.882,.857,.782),smoothstep(.66-blur,.66+blur,zone));
      base=mix(base,cortex,.848)*(.904+.163*roughness+.046*strands);
      base*=1.-.108*(1.-smoothstep(.0,blur+.021,abs(zone-.49)))*closeRange;
    }
    n=normalMap(n,uv,vec2(.52-strands,roughness-.48),.297*closeRange);
    rough=.898;
  }else if(m==6.||m==12.||m==29.||m==70.){
    float edge=noise(world.xy*2.671+world.z*.66);
    if(m==12.||m==70.){
      brass=1.;
      vec2 p=world.xy+vec2(.661,.837)*world.z;
      float patches=noise(p*9.1)*.43+noise(p*41.1)*.284+noise(p*3.37)*.286;
      float pitting=noise(p*127.37);
      float rust=smoothstep(.536,.796,patches+.134*(pitting-.5));
      rough=.303+.267*rust+.051*pitting;
      base*=.771+.281*edge+.175*pitting;
      vec3 oxidized=tint.g>tint.r?vec3(.361,.516,.404):vec3(.473,.318,.17);
      base=mix(base,oxidized,rust*.62);
      if(m==12.&&abs(world.x)<.855&&abs(world.z+361.72)<.861){
        // A conserved bronze vessel, partly worn back to brown metal.
        // Occluded recesses and exposed raised rims weather differently.
        float fleck=noise(world.xz*31.+world.y*vec2(15.,-7.));
        float oxid=smoothstep(.59,.834,patches+.24*(fleck-.5)+.086*n.y);
        vec3 copper=mix(vec3(.201,.189,.168),vec3(.389,.35,.297),edge*.7+fleck*.3);
        vec3 tarnish=mix(vec3(.181,.212,.183),vec3(.293,.374,.324),pitting);
        vec3 worn=mix(copper,tarnish,oxid);
        float metal=clamp((tint.r-.31)*5.93,.0,1.);
        base=(.316*base+.684*worn)*(.843+.209*metal+.154*patches);
        base=mix(base,vec3(.573,.444,.288)*(.562+.317*edge),metal*.43);
        rough=.28+.132*oxid+.058*pitting;
      }
      if(m==12.&&abs(world.x+109.18)<6.&&abs(world.z+173.508)<1.22){
        base=mix(base,vec3(.916,1.,1.022)*luma(base),.641);rough+=.115;
      }
    }
    if(m==6.||m==29.){
      rough=.394;
      vec2 grain=vec2(world.x+world.z*.684,world.y);
      float fibres=noise(grain*vec2(16.,1.388));
      base*=.844+.127*edge+.124*fibres;
      if(pane){
        vec3 dir=reflect(-V,n);
        float glass=smoothstep(-.32,.29,dir.y+.12*edge-.035);
        base=mix(vec3(.151,.126,.105),vec3(.317,.301,.265),glass)*(.912+.114*edge);
        rough=.162;brass=.277;
      }
    }
  }else if(m==20.||((m>=65.&&m<=66.)||m==194.)){
    base=mix(base,vec3(luma(base)),.109);
    float tip=noise(world.xz*3.265+world.y*1.25);
    base*=vec3(1.292,1.224,1.104)*(.897+.187*tip);
    base+=vec3(.016,.024,.017)*smoothstep(.423,.881,tip);
  }
  bool basin=m>=165.&&m<=169.;
  bool gildedBasin=m==165.||m==166.||m==169.;
  if(basin){
    vec2 st=m==169.?vec2(world.x+.661*world.z,world.y-.438*world.z-.028*world.x):uv*vec2(5.241,1.215)+.011*world.xz;
    float q=noise(st*8.26)*.461+noise(st*23.42)*.354+noise(st*70.141)*.185;
    float spots=noise(st*139.)*.24+q*.76;
    vec2 metres=uv*vec2(5.244,1.216);
    float magnify=1.-smoothstep(.0039,.017,max(length(dFdx(metres)),length(dFdy(metres))));
    float coat=smoothstep(.488,.775,1.-uv.y);
    float haze=noise(vec2(uv.x*174.,uv.y*4.9));
    float cracks=noise(vec2(uv.x*350.,uv.y*38.));
    float pitted=smoothstep(.694,.746,spots+.128*(haze-.5));
    float rime=noise(st*35.)-.51;
    float s=noise(vec2(metres.x*1.43,2.891))-.5;
    float scar=0.;
    if(m==166.||m==165.){
      // The worn layer is broken by radial tool marks. Give the
      // detailed streaks a filter falloff so they do not sparkle in motion.
      float t=metres.x+metres.y*(s*.151+.088)+rime*.00042;
      float incision=noise(vec2(t*216.,metres.y*5.6));
      float line=smoothstep(.761,.908,incision)*magnify;
      float chain=noise(vec2(t*61.,metres.y*4.1));
      scar=clamp(line*(.41+.7*chain)+.72*smoothstep(.658,.83,chain)*(.251+cracks),0.,1.);
      if(m==165.)scar*=.21;
      float bright=clamp((m==166.?.023:.073)+(m==166.?.578:.883)*coat+1.255*(spots-.517)+.193*(haze-.46)-.578*pitted-.179*scar,.008,1.);
      float rim=smoothstep(.938,.978,1.-uv.y);
      vec3 buffed=mix(vec3(.735,.543,.331),vec3(1.,.794,.432),bright+rim*.187);
      vec3 darkBronze=mix(vec3(.097,.089,.071),vec3(.264,.205,.13),spots);
      darkBronze=mix(darkBronze,vec3(.139,.167,.145),pitted*.85);
      base=mix(darkBronze,buffed,clamp(bright+.202*rim,0.,1.));
      base*=.938+.046*cracks+.147*scar;
      if(m==166.)base=mix(base,darkBronze,.382+.106*coat);
      base+=vec3(.254,.196,.103)*scar*mix(1.,-.844,bright);
      rough=.438-.214*bright+.167*pitted+scar*.096;
      brass=.63-.38*scar;
    }else if(m==169.){
      float burnish=smoothstep(.348,.671,spots);
      base=tint*(.493+.673*burnish+.116*rime-.419*pitted);
      rough=.246+.189*pitted;
      brass=.788;
    }else{
      vec3 bare=m==167.?vec3(.168,.155,.122):vec3(.192,.147,.131);
      vec3 patina=m==167.?vec3(.291,.393,.329):vec3(.364,.246,.175);
      base=mix(bare,patina,smoothstep(.364,.737,spots+.07*haze))*(.776+.329*coat+.141*cracks);
      rough=m==167.?.517+.16*pitted:.693+.18*pitted;
    }
    n=normalMap(n,uv,vec2((haze-.5)*.493+(scar-.23)*.826,rime*.693),m==169.?.064:.131*magnify);
  }
  bool guardian=m>=109.&&m<=115.;
  bool giltLion=m==110.||m==114.||(m==113.||m==115.)&&tint.r>tint.g*1.13;
  bool gardenXie=m==110.&&abs(abs(world.x)-4.09)<.45&&abs(world.z+367.478)<.697;
  bool gardenElephant=m==110.&&abs(abs(world.x+.24)-7.411)<.931&&abs(world.z+415.61)<.573;
  bool ciBeast=guardian&&giltLion&&abs(abs(world.x+223.44)-3.743)<.97&&abs(world.z+56.946)<1.221;
  bool ningLion=guardian&&giltLion&&abs(abs(world.x-292.62)-3.902)<1.06&&abs(world.z+119.441)<1.22;
  bool mindLion=guardian&&giltLion&&abs(abs(world.x+109.18)-2.63)<.843&&abs(world.z+159.604)<.776;
  if(guardian){
    vec2 st=vec2(world.x-.717*world.z,world.y+.523*world.z+.271*world.x);
    float r=noise(st*3.11)*.33+noise(st*9.3)*.39+noise(st*33.4)*.28;
    float grit=noise(st*151.72),pits=smoothstep(.812,.98,grit);
    float rainTracks=noise(st*vec2(46.813,5.313));
    float scale=smoothstep(.463,.846,r+.181*(grit-.48)+.111*rainTracks);
    vec3 copper=tint*vec3(.887,.884,.88)*(.804+.282*r+.129*grit);
    vec3 patina=mix(vec3(.371,.442,.384),vec3(.619,.779,.673),r);
    vec3 alloy=mix(copper,patina,(.178+.589*scale)*smoothstep(.148,.372,tint.g));
    if(giltLion){
       vec3 worn=tint*vec3(.438,.417,.37);
       alloy=mix(tint*vec3(1.043,1.029,.957)*(.672+.451*r+.174*grit),worn,.82*smoothstep(.369,.997,scale));
    }
    vec2 d=vec2(1./256.,0.);
    if(m>=111.&&m<115.){
      float ax=luma(texture(diffuse,vec3(uv+d,m)).rgb)-luma(texture(diffuse,vec3(uv-d,m)).rgb);
      float ay=luma(texture(diffuse,vec3(uv+d.yx,m)).rgb)-luma(texture(diffuse,vec3(uv-d.yx,m)).rgb);
      n=normalMap(n,uv,vec2(-ax,-ay),.674);
      alloy*=.52+.63*tex.r;
    }
    if(m==115.){
      // The volume is modelled. These much finer engraved lines wind
      // around it, attenuating continuously below the pixel footprint.
      float r=1.-uv.y;
      float arc=uv.x-1.136*r;
      float weave=arc*6.+cos(arc*6.2831853)*.286+3.*r;
      float ridgeAA=(1.-smoothstep(.134,.422,fwidth(weave)))*smoothstep(.06,.23,r);
      float cut=cos(weave*6.2831853);
      vec3 du=dFdx(world),dv=dFdy(world);
      vec3 U=cross(dv,n),W=cross(n,du);
      vec3 across=U*dFdx(weave)+W*dFdy(weave);
      vec3 lift=normalize(across+vec3(0.000000001))*sign(dot(du,U));
      n=normalize(n+lift*.29*sin(weave*6.2831853)*ridgeAA);
      alloy*=.93+ridgeAA*(.069-.242*pow(max(0.,cut),3.));
    }
    base=alloy*(1.-.221*pits);
    rough=giltLion?.218+.242*scale:.343+.317*scale;
    if(mindLion){
      // Wear at the 养心门 pair. Gilt survives on the brow, ears,
      // nose, claws and the bosses of the collar. The lower legs
      // are largely dark bronze, with no plated armour pattern.
      vec3 q=(world-vec3(-109.18,.997,-159.604))/.433;
      q.x=abs(q.x)-6.074;
      vec2 coord=q.xy+vec2(.336,-.493)*q.z;
      float px=max(length(dFdx(coord)),length(dFdy(coord)));
      float fine=1.-smoothstep(.006,.049,px);
      float fleck=.494*noise(coord*4.153)+.307*noise(coord*12.76)+.199*noise(coord*42.3);
      float brow=1.-smoothstep(.492,1.15,length((q-vec3(-.014,2.149,.752))*vec3(2.717,6.463,4.948)));
      float shoulder=1.-smoothstep(.489,1.236,length((vec3(abs(q.x),q.yz)-vec3(.521,1.164,.341))*vec3(4.071,5.371,2.519)));
      float haunch=(1.17-.98*smoothstep(-.421,-.131,q.z))*smoothstep(.301,.574,abs(q.x))*smoothstep(.273,.579,q.y);
      float nape=(1.-smoothstep(-.41,-.146,q.z))*smoothstep(.98,1.369,q.y)*(1.-smoothstep(1.656,1.997,q.y));
      float ear=1.-smoothstep(.433,.931,length((vec3(abs(q.x),q.yz)-vec3(.476,2.065,.681))*vec3(5.37,5.23,3.676)));
      float nose=(1.-smoothstep(.093,.227,abs(q.y-1.753)))*smoothstep(.719,1.06,q.z);
      float toe=(1.-smoothstep(.123,.39,q.y))*smoothstep(.65,.984,q.z);
      float glint=max(max(max(.914*brow,ear),max(nose*.29,toe*.394)),max(max(shoulder*.833,haunch),nape*.864));
      float lightness=clamp((tint.r-.46)*2.7,0.,1.);
      float chin=1.-smoothstep(.247,.535,length((q-vec3(-.041,1.907,.816))*vec3(.864,2.151,1.151)));
      float shoulderGold=smoothstep(.934,1.171,q.y)*(1.-smoothstep(1.184,1.481,q.y))*smoothstep(.49,.726,abs(q.x));
      float under=smoothstep(-.11,.141,q.y)*(1.-smoothstep(.454,.799,q.y))*(1.-smoothstep(.19,.6,abs(q.x)));
      float age=.239*lightness+.647*glint+.209*max(n.y,0.)+.183*r+1.167*(fleck-.485)+.321*fine*(grit-.53)+.31*chin+.16*shoulderGold+.137*under;
      float leaf=smoothstep(.611,.871,age);
      if(m==113.||m==114.)leaf=max(leaf,.17);
      vec3 metal=mix(vec3(.145,.148,.172),vec3(.418,.367,.299),smoothstep(.249,.793,fleck+.166*n.y+.126*lightness));
      metal=mix(metal,vec3(.132,.185,.175),smoothstep(.64,.783,r));
      vec3 leafCol=mix(vec3(.532,.292,.116),vec3(.93,.658,.317),clamp(.527*lightness+.375*glint+.39*fleck,0.,1.));
      base=mix(metal,leafCol,leaf)*(.66+.484*tint.r)*(1.-.362*pits*fine);
      if(tint.r<.32)base*=.611;
      if(m==113.||m==114.)base*=.621+.606*tex.r;
      rough=.37-.19*leaf+.12*scale;
    }
    if(ciBeast){
      // Lost gilding shows as the darker oxidised metal on the chest,
      // lower jaw and recesses. The relief of the scales catches light.
      vec3 q=(world-vec3(-223.44,.338,-56.946))/.947;
      q.x=abs(q.x)-3.743;
      vec2 island=q.xy+q.z*vec2(.45,-.62);
      float px=max(length(dFdx(island)),length(dFdy(island)));
      float fine=1.-smoothstep(.002,.022,px);
      float islets=.49*noise(island*5.43)+.34*noise(island*14.61)+.17*noise(island*52.3);
      float top=1.-smoothstep(.49,1.1,length((q-vec3(-.032,1.761,.586))*vec3(3.51,5.74,3.37)));
      float face=1.-smoothstep(.53,1.11,length((q-vec3(-.056,1.487,.882))*vec3(3.713,6.25,6.352)));
      float foot=1.-smoothstep(.074,.187,q.y);
      float crown=smoothstep(1.822,2.137,q.y);
      float high=max(max(top,face),.729*max(crown,foot));
      float wear=clamp((tint.r-.327)*2.53,.0,1.);
      float ridge=.421*high+.39*wear+.158*max(.0,n.y)+.092*smoothstep(.32,.47,abs(q.x))-.174*crown;
      float g=smoothstep(.441,.823,ridge+.873*(islets-.47)+.279*r+.167*grit*fine);
      vec3 bronze=mix(vec3(.149,.119,.098),vec3(.432,.341,.263),smoothstep(.12,.844,islets+.16*n.y));
      bronze=mix(bronze,vec3(.171,.289,.238),smoothstep(.702,.839,islets-.16*n.y));
      vec3 glint=mix(vec3(.513,.298,.107),vec3(.935,.747,.415),.155+.223*high+.366*wear+.166*rainTracks);
      base=mix(bronze,glint,g)*(1.-.372*pits*fine)*(.934+.153*grit*fine);
      if(tint.r<.152)base*=.32;
      rough=.456-.259*g+.042*rainTracks;
    }
    if(ningLion){
      // Actual wear is concentrated on the forehead, the flat folds of
      // both ears, the nostrils, claws and high points of the mane.
      // Evaluate in statue space. Nothing follows the eye or changes
      // over time. Smooth small relief noise at long viewing distances.
      float side=world.x<292.62?-1.:1.;
      vec3 q=(world-vec3(292.62+side*3.902,.702,-119.441))/.818;
      q.x*=side;
      vec2 island=vec2(q.x+.564*q.z,q.y-.314*q.z);
      float px=max(length(dFdx(island)),length(dFdy(island)));
      float small=1.-smoothstep(.003,.047,px);
      float det=mix(.49,grit,small)-.49;
      float erosion=.31*noise(island*4.3)+.45*noise(island*14.3)+.22*noise(island*51.)+.183*det;
      float top=1.-smoothstep(.61,1.2,length((q-vec3(-.038,2.113,.749))*vec3(2.55,4.11,3.58)));
      float ear=1.-smoothstep(.6,1.1,length((vec3(abs(q.x),q.y,q.z)-vec3(.528,2.11,.628))*vec3(4.235,4.187,4.104)));
      float pad=smoothstep(.74,.96,q.z)*(1.-smoothstep(.095,.235,abs(q.y-1.793)));
      float toe=(1.-smoothstep(.13,.51,q.y))*smoothstep(.688,1.,q.z);
      float paw=smoothstep(.186,.452,abs(q.x))*(1.-smoothstep(.146,.274,q.y))*smoothstep(.676,.8,q.z);
      float glint=max(max(max(top*1.24,ear*1.19),pad),max(toe*.683,paw));
      float ridges=(tint.r-.695)*1.49;
      float age=.12+.32*max(.0,n.y)+ridges*.335+.552*glint+.18*max(.0,n.z)*glint;
      float leaf=smoothstep(.589,.769,age+(erosion-.414)*.982+.168*rainTracks-.09*pits);
      float brow=smoothstep(.65,.86,max(ear,top));
      leaf=max(leaf,brow*.901);
      if(m==113.)leaf=max(leaf,.67);
      if(m==115.)leaf*=.44;
      vec3 metal=mix(vec3(.163,.153,.135),vec3(.406,.335,.242),smoothstep(.32,.73,erosion+.2*n.y));
      metal=mix(metal,vec3(.185,.236,.214),smoothstep(.631,.825,r+.13*rainTracks));
      metal*=.82+.21*rainTracks+.175*det;
      vec3 leafCol=mix(vec3(.672,.431,.216),vec3(1.,.831,.463),clamp(glint*.824+.28*r+.38*ridges,0.,1.));
      base=mix(metal,leafCol,leaf)*clamp(.497+.838*tint.r,.173,1.16);
      if(tint.r<.32)base*=.52;
      if(m==114.||m==113.)base*=.563+.761*tex.r;
      if(m==115.)base=mix(base,alloy,.264);
      float scar=smoothstep(.786,.923,noise(island*vec2(153.,6.67)))*small;
      base*=1.-.207*scar-.293*pits*small;
      rough=.473-.264*leaf+.104*scar;
    }
    // The pair below Chengguang Gate has broad preserved gilding on
    // the flanks. The face, tips of the trunk and breast fittings show
    // much darker bronze. Keep the corrosion fixed on the sculpture.
    if(gardenXie){
      // Dark bronze shows through the fragile gold layer on the muzzle,
      // chest and tips. Intact patches follow the high relief, not UVs.
      vec3 q=vec3(abs(world.x)-4.09,world.y-.707,world.z+367.478);
      float s=sign(world.x);
      vec2 a=vec2(q.x+s*.827*q.z,q.y-.451*q.z), b=vec2(q.z-.47*q.x,q.y+.155*q.x);
      float small=1.-smoothstep(.001,.008,length(fwidth(a)));
      float plane=.327*noise(a*6.252)+.338*noise(b*8.73)+.217*noise(a*24.451)+.118*noise(b*62.51);
      float dust=mix(.5,.702*noise(a*149.1)+.298*noise(b*353.7),small);
      float run=noise(b*vec2(59.373,6.59));
      float throat=(1.-smoothstep(.105,.184,abs(q.x)))*smoothstep(.211,.356,q.z)*(1.-smoothstep(.724,.84,q.y));
      float lips=smoothstep(.497,.577,q.z)*(1.-smoothstep(.844,.909,q.y));
      float mane=smoothstep(.989,1.241,q.y)*(1.-smoothstep(.071,.312,q.z));
      float eye=(1.-smoothstep(.021,.043,length(vec2(abs(q.x)-.077,q.y-.96))))*smoothstep(.435,.506,q.z);
      float brow=(1.-smoothstep(.021,.047,abs(q.y-1.015)))*smoothstep(.47,.527,q.z);
      float goldLip=(1.-smoothstep(.007,.026,abs(q.y-.782+.012*pow(abs(q.x)*10.,1.56))))*smoothstep(.559,.603,q.z);
      float temple=smoothstep(.106,.194,abs(q.x))*smoothstep(.788,.953,q.y)*(1.-smoothstep(.265,.435,q.z));
      float toes=smoothstep(.141,.197,abs(q.x))*(1.-smoothstep(.067,.186,q.y));
      float flank=smoothstep(.153,.246,abs(q.x))*smoothstep(.265,.6,q.y);
      float polish=.153*max(0.,n.y)+.064*abs(n.x)+.072*flank+.047*abs(n.z);
      float mixGold=.697*plane+.143+.163*(run-.5)+.19*(dust-.5)+polish;
      mixGold-=.412*throat+.231*lips+.244*mane+.171*eye+.077*toes+.167*temple;
      mixGold+=.183*brow+.282*goldLip+.041*smoothstep(.68,.88,ao);
      float foil=smoothstep(.299,.697,mixGold+.255*(ao-1.));
      vec3 oxide=mix(vec3(.102,.085,.074),vec3(.289,.237,.19),plane);
      oxide=mix(oxide,vec3(.218,.267,.237),smoothstep(.635,.879,plane+.173*run)*.642);
      vec3 gold=mix(vec3(.476,.312,.131),vec3(.963,.78,.411),clamp(.017+plane*.779+.329*dust+.143*n.y,0.,1.));
      base=mix(oxide,gold,foil)*(.853+.221*dust)*clamp(.232+.866*ao,.425,1.);
      float hairline=smoothstep(.837,.935,noise(a*vec2(500.,10.2)))*small;
      base*=1.-.214*hairline;
      rough=.398-.21*foil+.068*dust;
    }
    if(gardenElephant){
      float s=sign(world.x+.24);
      vec3 q=vec3(s*(world.z+415.61),world.y-.659,7.411-abs(world.x+.24));
      vec2 a=vec2(q.z+q.x*.357,q.y+q.x*.278);
      float small=1.-smoothstep(.0018,.009,length(fwidth(a)));
      vec2 ca=vec2(q.x+q.y*.571,q.z-.313*q.y),cb=vec2(q.y+.272*q.x,q.x-.431*q.z);
      float coarse=noise(ca*5.916)*.371+noise(cb*8.358)*.231+noise(a*12.32)*.25+noise(ca*46.36)*.148;
      float chip=mix(.49,noise(a*167.1)*.754+noise(a*371.8)*.246,small);
      float face=smoothstep(.237,.443,q.z)*smoothstep(.921,1.26,.95+q.z-q.y*.354);
      float cheek=smoothstep(.371,.563,q.z)*smoothstep(.607,.732,q.y)*(1.-smoothstep(.868,1.022,q.y));
      float paws=(1.-smoothstep(.026,.191,q.y))*smoothstep(.31,.563,abs(q.z));
      float rim=smoothstep(.265,.389,abs(q.x))*smoothstep(.189,.46,q.y);
      // Gilding survives along narrow high spots while recesses on the
      // forehead, saddle and breast band retain a bronze patina.
      float ornament=smoothstep(.253,.363,abs(q.x))*(1.-smoothstep(-.056,.029,q.z))*smoothstep(-.493,-.435,q.z);
      float rimLight=smoothstep(.49,.858,abs(n.y)+abs(n.x)*.675);
      float wear=clamp(.562*face+.17*cheek+.167*paws+.18*rim+.078*ornament-.154*rimLight,0.,1.);
      float foil=smoothstep(.274,.581,coarse+.142*(chip-.529)+.074*n.y-.472*wear+.137*abs(n.x));
      vec3 brown=vec3(.257,.189,.142)*(.836+.446*coarse);
      vec3 oxide=mix(brown,vec3(.283,.354,.32),smoothstep(.283,.785,chip*.58+coarse*.42)*wear);
      vec3 honey=mix(vec3(.619,.417,.168),vec3(.975,.776,.399),clamp(.175+.731*coarse+.244*chip+.152*n.y,0.,1.));
      float ridgeShade=.889+.171*dot(n,normalize(vec3(.232,.818,.536)))+.09*rimLight;
      base=mix(oxide,honey,foil)*(.955+.117*chip)*ridgeShade*clamp(.15+ao*.938,.53,1.);
      rough=.431-.211*foil+.059*chip;
    }
    brass=.74;
  }
  // A gilt bronze vessel and repoussé canopy crown the flat roof.
  // Evaluate alloy and wear in its own small coordinate frame. Keep
  // sky and wall reflections continuous across the metal's UV seam.
  bool mount=m==12.&&abs(world.z+403.85)<1.05&&abs(world.x)<1.298&&world.y>12.69;
  if(mount){
    vec3 p=world-vec3(0.,12.719,-403.85);
    vec2 s=vec2(p.x+.532*p.z,p.y-.413*p.z);
    float cloud=.48*noise(s*4.3)+.278*noise(s*12.664)+.242*noise(s*43.81);
    float grain=noise(s*167.56)-.5;
    float blemish=smoothstep(.684,.913,cloud+grain*.128-.063*n.y);
    vec3 metal=mix(vec3(.758,.522,.222),vec3(1.,.842,.433),clamp(.429+cloud*.514+.138*n.y+.097*grain,0.,1.));
    base=mix(metal,vec3(.431,.292,.153),blemish*.599)*(.445+.611*tint.r);
    rough=.207+.163*blemish+.061*grain;
    brass=1.;
  }
  bool signMip=m>=32.&&m<=64.||m>=116.&&m<=128.||m>=133.&&m<=135.||m==183.||(m>=185.&&m<=187.)||(m>=190.&&m<=191.)||(m>=211.&&m<=219.);
  bool board=m>=129.&&m<=132.;
  if(signMip||board){
    vec2 st=vec2(world.x-.717*world.z,world.y+.57*world.z+.19*world.x);
    vec2 grain=st*vec2(27.,193.);
    float scale=1.-smoothstep(.24,1.3,length(fwidth(grain)));
    float p=noise(st*5.78)*.536+noise(st*25.32)*.464;
    float fibre=(noise(grain)-.5)*scale;
    vec3 body=board?tint:tex;
    base=body*(.919+.146*p+.094*fibre);
    if(m==129.&&abs(world.x+109.18)<.28&&abs(world.z+161.522)<.062&&abs(world.y-4.161)<.33){
      // The long paint break in the dark blue field, visible between
      // the two scripts. Only shade the ground, never the lettering.
      float p=uv.x-.592-.034*noise(vec2(1.02,uv.y*7.4))-.023*noise(vec2(12.5,uv.y*49.));
      float r=(1.-smoothstep(.003,.012,abs(p)))*smoothstep(.116,.263,uv.y);
      float s=1.-smoothstep(.462,.502,abs(fract(12.1*uv.y+.371*noise(uv*24.))-.5));
      float erode=(1.-s)*smoothstep(.42,.96,uv.y)*(1.-smoothstep(.079,.311,abs(p)));
      base*=1.-(.53*r+.286*erode)*(1.-smoothstep(.007,.039,length(fwidth(uv))));
      base+=vec3(.057,.043,.037)*noise(uv*17.6)*uv.y;
    }
    if(m==130.){
      rough=.36+.149*p;
      brass=.61;
      float age=noise(st*52.72+noise(st*9.3)*.64);
      base*=1.-.246*smoothstep(.802,.975,age);
      if(abs(world.x)<2.853&&abs(world.z+230.078)<.006&&world.y>7.84&&world.y<8.971){
        // Chased scales along the gilded band below 正大光明.
        // A continuous local field fades before it can sparkle on zoom.
        vec2 q=world.xy*vec2(43.6,66.4);
        float fade=1.-smoothstep(.22,1.08,length(fwidth(q)));
        q+=vec2(.21*sin(world.y*29.),.243*sin(world.x*14.));
        float f=fract(q.y),u=fract(q.x+.5*mod(floor(q.y),2.))-.5;
        float line=abs(f-.259-1.85*u*u);
        float flake=1.-smoothstep(.043,.21,line);
        base*=1.+fade*(.059-.308*flake+.062*(.5-f));
        rough+=.099*fade*flake;
      }
    }else{
      rough=m==132.?.535:.611;
      if(m!=131.)base+=vec3(.021,.025,.031)*p;
    }
    if(abs(world.x)<.721&&abs(world.y-6.223)<.779&&abs(world.z+372.19)<.327){
      // Tianyi. The coherent lacquer breaks at different scales on the
      // panel, on the weather side of the rim and on the lettering.
      // Fade the thin lines at their screen-space limit.
      vec2 planeUV=vec2(world.x,world.y+.006*world.z);
      vec2 cell=planeUV*vec2(12.439,15.161);
      float distanceToEye=1.-smoothstep(.049,.243,length(fwidth(cell)));
      float r=noise(cell*.781);
      float worn=noise(cell*2.179+4.8*r)+.096*noise(cell*9.089);
      float dust=noise(cell*5.43+worn*2.42);
      float skim=smoothstep(.423,.697,worn*.57+r*.43+dust*.038);
      float s=0.;
      if(distanceToEye>.001){
        vec2 a=cell+vec2(.169*noise(cell*2.569),.127*noise(cell*4.97));
        float net=noise(a)+.152*noise(a*3.821)+.093*noise(a*6.785);
        float cracking=abs(net-.609);
        s=(1.-smoothstep(.0024,.032,cracking))*distanceToEye;
        s*=.24+.76*smoothstep(.18,.88,r*.29+dust*.71);
      }
      if(m==130.){
        brass=.389+.112*worn;
        rough=.48+.139*skim;
        base*=.935+.13*dust-.238*skim-.28*s;
        base=mix(base,vec3(.298,.191,.104),.693*distanceToEye*smoothstep(.752,.857,.687*dust+.313*worn));
      }else if(m==129.||m==132.||signMip){
        float ground=m==129.?1.:0.;
        float lift=smoothstep(.639,.824,.518*worn+.208*r+.274*dust);
        base*=.873+.247*r+.082*dust-.52*s;
        base=mix(base,mix(vec3(.39,.172,.132),vec3(.318,.416,.583),ground),lift*distanceToEye*.524);
        base+=vec3(.143,.114,.096)*s*skim;
        rough=.537+.086*dust;
      }
    }
  }
  if(m==153.||m>=156.&&m<=163.||m==181.||m==182.||m==193.){
    vec2 dir=vec2(.00390625,0.);
    vec2 du=dFdx(uv),dv=dFdy(uv);
    float f=max(length(du),length(dv));
    if(f<.123){
      float a=luma(textureGrad(diffuse,vec3(uv+dir,m),du,dv).rgb)-luma(textureGrad(diffuse,vec3(uv-dir,m),du,dv).rgb);
      float b=luma(textureGrad(diffuse,vec3(uv+dir.yx,m),du,dv).rgb)-luma(textureGrad(diffuse,vec3(uv-dir.yx,m),du,dv).rgb);
      n=normalMap(n,uv,vec2(-a,b),.812*(1.-smoothstep(.016,.121,f)));
    }
    float w=noise(world.xy*4.362+world.z*1.258);
    if(m==153.){
      brass=.683;
      rough=.421;
      base*=vec3(.983,.959,.873)*(.783+.297*w);
    }else if(m==161.){
      base*=.908+.243*w;
      rough=.939;
    }else{
      base*=.858+.27*w;
      rough=.739;
    }
  }
  float light=lightAt(normalize(N+.00001));
  float sky=n.y*.5+.5,ndl=max(dot(n,L),0.);
  float view=clamp(dot(n,V),0.,1.);
  float spec=clamp(dot(n,normalize(L+V)),0.,1.);
  vec3 upColor=mix(vec3(.317,.403,.546),vec3(.236,.286,.46),dusk);
  vec3 bounce=mix(vec3(.336,.248,.215),vec3(.279,.158,.114),dusk);
  vec3 ambiance=mix(bounce,upColor,sky);
  if(m>=79.&&m<84.)ambiance+=vec3(.315,.353,.399);
  bool polychrome=(m>=220.&&m<=226.)||m>=201.&&m<=210.||m==7.||m==23.||m==11.||m==24.||m>=71.&&m<78.||m==164.||m==188.||m==189.||m==192.||m==6.&&tint.b>tint.r;
  if(polychrome){
    float woodAge=noise(vec2(world.x+world.z*.746,world.y)*2.89);
    float smallGrain=noise(vec2(world.x+world.z*.661,world.y)*77.);
    float goldLeaf=smoothstep(.442,.78,base.r)*smoothstep(.103,.43,base.r-base.b);
    float scuff=smoothstep(.54,.93,.49*woodAge+.51*smallGrain);
    base*=vec3(1.03,1.08,1.118)*(.881+.137*woodAge+.097*smallGrain);
    base=mix(base,vec3(.342,.25,.16),scuff*goldLeaf*.426);
    ambiance=ambiance*1.19+vec3(.077,.117,.138);
    ambiance*=.804+.24*sky+.056*woodAge;
    ambiance+=goldLeaf*vec3(.156,.137,.097)*(.531+.46*woodAge);
    rough=.664-.34*goldLeaf;
    // Exposed lime and paint loss at the older, low-gloss beam faces.
    // Position in the complex is fixed, independent of camera motion.
    bool coreEntry=abs(world.x)<29.4;
    bool older=coreEntry&&((world.z>9.8&&world.z<39.62&&world.y>12.72)||
      (abs(world.z+33.48)<14.76&&world.y>13.3)||
      (abs(world.z+226.94)<14.55&&world.y>7.374)||
      (abs(world.z+264.06)<10.86&&world.y>7.023)||
      (abs(world.z+296.06)<12.754&&world.y>6.756));
    bool eastCourt=abs(world.x-292.62)<24.51&&(abs(world.z+131.42)<8.68||abs(world.z+195.)<14.71||abs(world.z+226.33)<10.217);
    bool study=(abs(world.x+109.18)<20.82&&abs(world.z+186.36)<12.57||abs(world.x-292.72)<17.27&&abs(world.z+294.81)<12.77)&&world.y>4.58;
    if(older||eastCourt||study){
      float bleached=clamp(.715+.536*scuff+.155*(woodAge-.5),.51,.916);
      float tone=luma(base);
      vec3 lime=vec3(.911,.883,.771)*tone+vec3(.072,.104,.085);
      base=mix(base,lime,bleached)*(.772+.22*smallGrain);
      rough=.815;
      ambiance*=.84;
    }
  }
  // The red and gilt door panels on the sunlit southern side are
  // abraded. Keep their high-frequency drawing below the grille.
  if(abs(world.x-292.62)<23.7&&abs(world.z+187.715)<.51&&m==153.){
    float wear=noise(vec2(world.x,world.y)*6.22);
    base=mix(base,vec3(.414,.287,.211),.236)*(.637+.167*wear);
  }
  if(abs(world.x-292.62)<22.4&&abs(world.z+222.2)<.534&&(m==6.||m==156.))ambiance*=1.476;
  vec3 solar=mix(vec3(1.13,.905,.675),vec3(1.591,.884,.402),dusk);
  // Less skylight reaches recessed doors and deep soffits than the outer court.
  float ambientCover=(m==8.||m==9.||m==10.||m==16.||m==29.||m==153.||m>=156.&&m<=160.||m==162.||m==163.)?.535:
      (m==7.||m==23.||m==24.||m==11.)?.924:(m==6.?.81:.955);
  vec3 irradiance=ambiance*mix(ambientCover,1.,light)+solar*(.024+.937*ndl)*light;
  float storm=clamp((climate.x+climate.y)*.46+.54*step(.1,climate.x+climate.y),0.,1.);
  vec3 diffuseSky=mix(vec3(.308,.289,.29),vec3(.536,.593,.692),sky);
  diffuseSky*=mix(.769,1.,light)*mix(ambientCover,1.,light);
  diffuseSky+=vec3(.126,.13,.132)*ndl*light;
  irradiance=mix(irradiance,diffuseSky,storm*.916);
  solar*=1.-.811*storm;
  if(m==21.||m==6.||m==29.)base*=vec3(1.+storm*.174,1.-storm*.037,1.);
  // Daylight enters through the latticed doors, leaving the gallery darker
  // than the centre. The illumination is attached to the room, not the eye.
  vec3 P=world-vec3(0.,8.47,89.52);
  bool core=abs(P.x)<26.79&&P.z<13.37&&P.z> -14.49&&P.y>-.011&&P.y<11.81;
  bool indoors=core;
  if(!core&&world.y<16.65&&world.y>.83){
    vec3 origin=vec3(0.);
    if(abs(world.x)<21.){
      if(abs(world.z-25.18)<8.182&&abs(world.x)<8.182)origin=vec3(0.,9.101,25.18);
      if(abs(world.z+33.48)<7.499&&abs(world.x)<20.991)origin=vec3(0.,8.745,-33.48);
      if(abs(world.z+226.94)<7.731&&abs(world.x)<18.464)origin=vec3(0.,3.201,-226.94);
      if(abs(world.z+264.06)<7.083&&abs(world.x)<7.071)origin=vec3(0.,3.198,-264.06);
    }else if(abs(world.z+188.57)<6.077&&abs(world.x+109.18)<18.05)origin=vec3(-109.18,1.421,-188.57);
    else if(abs(world.x-292.62)<19.25&&abs(world.z+195.)<7.231)origin=vec3(292.62,2.151,-195.);
    else if(abs(world.x+151.14)<8.533&&abs(world.z+290.93)<4.435)origin=vec3(-151.14,1.153,-290.93);
    if(origin.y>.1&&world.y>origin.y&&world.y<origin.y+(origin.x<0.?5.894:7.636)){
      P=world-origin;
      indoors=true;
    }
  }
  if(indoors){
    float pool=exp(-.017*(P.x*P.x+.37*(P.z+1.7)*(P.z+1.7)));
    float penumbra=1.-.349*smoothstep(4.2,core?11.831:7.414,P.y);
    vec3 windowL=normalize(vec3(-.764,.17,.819));
    vec3 windowR=normalize(vec3(.857,.06,.849));
    float wrap=clamp(.178+.59*dot(n,windowL)+.265*dot(n,windowR)-.047*n.y,0.,1.);
    float doorEdge=step(11.84,abs(P.z));
    float inner=(1.-.238*dusk-.124*storm)*penumbra;
    float skylight=clamp(.107+.269*pool+.087*smoothstep(2.,10.,P.z),0.,1.);
    irradiance=vec3(.881,.746,.673)*inner*skylight*(.771+.949*wrap);
    irradiance+=vec3(.093,.115,.168)*(.59+.429*abs(n.x))*inner;
    if(m==85.||m==92.||m==172.||m>=86.&&m<=91.||m==98.||m==99.||m>=136.&&m<=153.){
      float age=.935+.137*(noise(world.xy*3.439+world.z*.935)-.53);
      base*=age;
      irradiance+=vec3(.397,.317,.214)*(.287+.669*wrap+.19*pool)*inner;
      irradiance+=vec3(.102,.091,.082)*clamp(n.z-.2,0.,1.);
    }
    if(m>=86.&&m<=91.||m>=136.&&m<146.)irradiance+=vec3(.302,.262,.154);
    if(m==7.||m>=71.&&m<78.||m==24.||m==155.)irradiance+=vec3(.091,.116,.143)*inner;
    if(m==8.||m==16.||m==154.||m==158.){
      float through=m==154.||m==158.?1.:doorEdge*(1.-smoothstep(4.379,4.491,P.y))*smoothstep(1.627,1.879,P.y);
      float paper=m==154.||m==158.?smoothstep(.43,.802,tex.g):1.-smoothstep(.23,.485,tex.r);
      base=mix(base,vec3(.803,.839,.93),through*paper);
      irradiance+=vec3(.796,.927,1.135)*paper*through*(1.-.62*dusk);
    }
    if(core&&m==6.){
      irradiance+=vec3(.184,.121,.098)*(.763+.23*wrap)*inner;
      base*=.943+.095*noise(world.xz*2.57+world.y*.84);
    }
    if(core&&(m==0.||m==171.))irradiance+=vec3(.34,.319,.284)*inner;
    if(core&&(m==154.||m==158.))irradiance+=vec3(.796,.859,.977)*smoothstep(.41,.809,tex.g)*inner;
    if(abs(world.z-25.18)<8.182){
      // In the square hall light enters on all four sides. Keep the
      // north screen warm and model the softer return from the sides.
      float fillLight=.62+.38*smoothstep(0.,6.7,abs(P.x));
      if(m==6.||m==155.){
        irradiance+=vec3(.157,.143,.123)*inner*fillLight;
        if(m==155.)base=mix(base,vec3(luma(base)),.29);
      }
      if(m==172.){
        float damp=uv.y<.177?.191:.08;
        irradiance+=vec3(.268,.183,.099)*wrap*inner;
        base*=1.-damp*(1.-smoothstep(.114,.838,base.g));
      }
      if(m==93.)irradiance+=vec3(.074,.113,.145)*inner*fillLight;
    }
    if(m==237.||m==238.){
      // Diffuse back-light on the paper only. Preserve the small
      // muntin shadows and allow the transom to read a stop darker.
      float t=smoothstep(.398,.902,tex.g);
      base=mix(base,vec3(.885,.871,.846),t*(m==238.?.41:.78));
      irradiance+=mix(vec3(.061,.072,.097),vec3(.571,.667,.851),t)*(m==238.?.678:1.)*(1.-.61*dusk-.24*storm);
    }
    if(m==239.){
      vec2 q=P.xz-vec2(0.,-1.51);
      float shade=1.-smoothstep(.3,1.29,length(q*vec2(.88,1.21)));
      shade+=.678*(1.-smoothstep(.03,.74,length(vec2(max(abs(q.x)-1.36,0.),q.y+1.052))));
      vec2 s=vec2(abs(P.x),P.z);
      shade+=.89*(1.-smoothstep(.08,.43,min(length(s-vec2(2.744,1.439)),length(s-vec2(1.492,-1.775)))));
      shade+=.88*(1.-smoothstep(.084,.416,min(length(s-vec2(1.204,2.726)),length(s-vec2(3.568,2.63)))));
      irradiance=(irradiance+vec3(.304,.322,.324)*inner)*(1.-min(.627,.568*shade));
    }
    if(m==93.)irradiance*=.835;
    if(m==149.||m==173.||m==174.||m==175.)irradiance+=vec3(.249,.315,.332);
    if(core&&m==172.)irradiance+=vec3(.162,.101,.043);
    if(core&&m==176.)irradiance+=vec3(.161,.098,.059);
    if(m==150.||m==151.)irradiance+=vec3(.114,.124,.062);
    if(m==142.||m==143.){
      if(tex.r>.712)discard;
      float stroke=1.-smoothstep(.294,.685,tex.r);
      base=mix(vec3(.142,.079,.058),vec3(.539,.245,.142),stroke);
    }
    if(m==6.)irradiance+=vec3(.062,.047,.044)*pool;
    light*=.154;
  }
  if(m==65.||m==66.||m==194.){
    float top=clamp(n.y*.51+.49,0.,1.);
    irradiance+=vec3(.113,.188,.137)*top;
  }
  // The north-facing glazed wall is lit mostly by light reflected off the
  // opposite gate and the courtyard. Elevation above the bedding clay
  // modulates the sky fill, even when the sun is behind the screen.
  bool glazedScreen=m==67.&&abs(world.x-292.78)<15.32&&abs(world.z+30.5)<1.12;
  if(board||signMip||m==184.){
    vec3 ambient=mix(vec3(.786,.794,.846),vec3(.559,.411,.278),dusk);
    vec3 diffuse=ambient*mix(1.,.809,storm)+solar*light*.44*ndl;
    irradiance=mix(irradiance,diffuse,.716);
    if(m==130.||m==184.&&world.x>0.)irradiance+=vec3(.129,.108,.093)*sky;
  }
  if(glazedScreen){
    vec3 windowKey=normalize(vec3(.82,.65,-.44));
    float bounced=max(0.,dot(n,windowKey));
    float lift=smoothstep(.022,.189,-.282-(world.z+30.5)-.00518*(world.x-292.78));
    vec3 diffuse=vec3(.164,.171,.188)+vec3(.791,.832,.828)*bounced;
    irradiance=mix(irradiance,diffuse*(.8+.4*lift),(.815-.456*storm)*(1.-.52*dusk));
  }
  if(tileRelief){
    // Diffuse northern sky with a soft warm bounce from the opposite wall.
    // Keep tone mapping independent of view motion and of the source LOD.
    vec3 skyKey=normalize(vec3(.72,.83,-.62));
    float bounce=dot(n,skyKey);
    float elevation=-.278-(world.z+30.5)-.00518*(world.x-292.78);
    float reach=smoothstep(.015,.15,elevation);
    vec3 day=vec3(.535,.555,.607)+max(-.35,bounce)*vec3(.541,.537,.505)+.076*reach;
    vec3 duskLight=day*vec3(.814,.706,.62);
    vec3 winter=vec3(.513,.575,.644)+.247*bounce+.091*reach;
    irradiance=mix(mix(day,duskLight,dusk),winter,storm);
    light*=.084;
  }
  // Real skylights in the upper drum admit indirect light from twelve
  // directions. Attenuate it below the octagon. No exposure or shadow
  // parameter depends on whether the user is currently dragging.
  vec2 pc=world.xz-(world.x>0.?vec2(52.41,-381.44):vec2(-54.93,-381.67));
  bool spring=dot(pc,pc)<21.7&&world.y>4.203&&world.y<8.741;
  if(spring){
    float r=length(pc);
    float bowl=(1.-smoothstep(3.861,4.28,r))*(1.-.47*storm)*(1.-.46*dusk);
    float bore=smoothstep(4.194,5.557,world.y)*bowl;
    float falloff=bore*(.794+.206*max(0.,-n.y));
    irradiance+=vec3(.418,.401,.353)*falloff;
    irradiance+=vec3(.172,.183,.214)*bowl;
    if(m==10.&&world.y>6.594&&world.y<7.31&&r>3.522){
      float inside=1.-smoothstep(3.672,4.05,length(eye.xz-(world.xz-pc)));
      base=mix(vec3(.54,.452,.383),vec3(.933,.858,.711),inside);
      irradiance+=mix(vec3(.093,.077,.066),vec3(2.453,2.261,2.193),inside)*(.83-.506*storm-.36*dusk);
    }
    if(m==12.&&r<2.049&&world.y>7.111){
      vec3 key=normalize(vec3(-.69,-.39,.73));
      float v1=dot(n,key),v2=dot(n,normalize(vec3(.843,-.113,-.51)));
      float reach=1.-smoothstep(7.93,8.563,world.y);
      float wear=noise(world.xz*12.+world.y*4.37)*.647+.353*noise(world.xz*69.+world.y*37.);
      float broken=smoothstep(.554,.857,wear+.177*max(0.,n.y));
      base=mix(tint*vec3(.979,.925,.879),vec3(.227,.169,.122),broken*.81);
      base*=.879+.186*noise(world.xz*74.+world.y*67.);
      float side=.473+.21*reach+.538*v1+.201*v2-.181*n.y;
      irradiance=vec3(.959,.919,.867)*max(.106,side)*(.92-.478*storm-.38*dusk);
      rough=.401+.145*broken;
    }
  }
  vec3 lightBase=base*base;
  vec3 c=lightBase*irradiance*ao*ao;
  if(pane){
    // Lightweight, world-anchored projection of the opposite gate and
    // eave line on the panes. Occluded areas keep the dark interior.
    vec3 dir=reflect(-V,n);
    float h=world.y+dir.y*18./max(.31,dir.z);
    float x=world.x+(world.x<0.?109.18:-292.56)+dir.x*18./max(.31,dir.z);
    float top=3.02+2.346*(1.-smoothstep(2.82,3.27,abs(x)))+1.637*(1.-smoothstep(5.017,5.47,abs(x)))*smoothstep(2.87,3.39,abs(x));
    if(world.x>0.)top=4.02+4.91*(1.-smoothstep(9.62,10.31,abs(x)))+1.632*(1.-smoothstep(5.76,9.73,abs(x)));
    float warped=(noise(world.xy*3.23)-.52)*.171;
    float leaves=smoothstep(.29,.86,noise(vec2(x,h)*1.917)+noise(vec2(x,h)*4.12)*.233)*(1.-smoothstep(1.1,4.745,abs(abs(x)-6.13)));
    float open=smoothstep(top-.117,top+.147,h+warped)*(.99-.879*leaves);
    float shade=clamp((world.x< -103.19&&world.x<0.?.324:.931)-.5*smoothstep(.38,.583,dir.y),.114,1.);
    float floor=1.-smoothstep(-.127,.114,h);
    vec3 tone=mix(vec3(.216,.13,.085),vec3(.412,.39,.361),floor);
    tone=mix(tone,skyShade(dir),open);
    float edge=smoothstep(.312,.886,max(abs(uv.x-.5),abs(uv.y-.5))+.023*noise(world.xy*131.));
    c+=tone*tone*shade*(.162+.194*pow(1.-view,3.))*(1.-.528*edge);
  }
  if(tileRelief){
    float lobe=max(dot(reflect(-V,n),normalize(vec3(.227,.733,-.55))),0.);
    c+=vec3(.028,.029,.031)*pow(lobe,29.)*(1.-.52*dusk);
  }
  if(glazedScreen){
    float wetGlint=pow(max(0.,dot(reflect(-V,n),normalize(vec3(.563,.57,-.785)))),57.);
    c+=vec3(.089,.088,.085)*wetGlint*(1.-.68*storm)*(1.-.68*dusk);
  }
  // Broad highlights on worn surfaces, tight highlights on glazed clay and lacquer.
  float shininess=2./max(.001,pow(rough,4.))-2.;
  float reflection=.028+pow(1.-view,5.)*.134;
  float power=mix(14.,min(shininess,128.),max(glaze,brass));
  float shine=(.007+reflection*.45)*(1.-rough*.646)*pow(spec,power);
  c+=solar*light*(.0047*pow(spec,16.)+shine*(.8+min(10.,power*.044)));
  if(m==184.&&world.x>0.){
    vec3 r=reflect(-V,n);
    float bright=pow(max(0.,dot(r,normalize(vec3(.49,.319,.896)))),11.);
    c+=vec3(.98,.731,.319)*(.014+.042*max(0.,r.y)+.073*bright)*(1.-dusk*.38);
  }
  if(m==130.){
    vec3 r=reflect(-V,n);
    c+=vec3(.93,.654,.271)*(.037+.091*max(0.,r.y)+.084*pow(max(0.,dot(r,normalize(vec3(.59,.44,.88)))),13.))*(1.-dusk*.38);
  }
  if(spring&&m==12.&&dot(pc,pc)<4.15&&world.y>7.11){
    vec3 v=reflect(-V,n);
    float a=pow(max(0.,dot(v,normalize(vec3(-.62,-.29,.744)))),13.);
    float b=pow(max(0.,dot(v,normalize(vec3(.823,-.28,-.494)))),22.);
    float window=pow(max(0.,1.-abs(v.y+.215)),11.);
    float rim=pow(1.-view,2.7);
    float sheen=pow(max(0.,cos(12.*atan(v.z,v.x))),6.);
    float wear=noise(world.zy*69.+world.x*52.);
    vec3 leaf=vec3(1.,.79,.494)*(.353*a+.287*b+.146*rim+.169*window*(.424+.576*sheen));
    c+=(.167+.833*base.r)*leaf*(.572+.501*wear)*(1.-.522*storm-.472*dusk);
  }
  if(m==177.&&spring){
    // Specular pearl with the pale window band and a dark reflection of
    // the carving above. Reflection direction changes with the visitor.
    vec3 d=reflect(-V,n);
    float band=exp(-11.2*(d.y+.12)*(d.y+.12));
    float pane=pow(.5+.5*cos(12.*atan(d.z,d.x)),3.64);
    float sparkle=pow(max(0.,dot(d,normalize(vec3(-.371,-.304,.541)))),18.);
    float glow=pow(max(0.,dot(d,normalize(vec3(.62,-.492,-.691)))),6.);
    c=vec3(.081,.087,.096)+vec3(.123,.166,.212)*(.51-.497*d.y);
    c+=vec3(.561,.536,.479)*band*(.144+.633*pane)+vec3(.87,.906,.956)*sparkle;
    c+=vec3(.61,.376,.186)*glow+vec3(.285,.237,.225)*pow(1.-view,3.);
    c*=1.-.43*dusk-.274*storm;
  }
  if(m==12.&&world.y>4.6&&world.y<5.15&&world.z< -407.&&world.z> -413.&&abs(abs(world.x)-53.5)<2.4){
    // Secondary light through the four open bays grazing the carving.
    vec3 away=reflect(-V,n);
    float glint=pow(max(0.,dot(away,normalize(vec3(.54,-.63,.38)))),9.);
    float sheen=pow(max(0.,dot(away,normalize(vec3(-.46,-.22,.83)))),21.);
    float edge=pow(1.-view,2.)*.67;
    float stain=noise(world.xz*19.+world.y*23.);
    c+=base*base*(.191+.23*stain+.17*edge)+vec3(.72,.519,.295)*(.21*glint+.16*sheen);
  }
  if(glaze>.5){
    c+=light*vec3(.044,.044,.033)*pow(spec,9.)*(1.-smoothstep(.46,.8,dusk));
    c+=vec3(.014,.017,.022)*pow(1.-view,4.);
  }
  if(m==67.||m==68.){
    vec3 D=reflect(-V,n);
    vec3 reflectedSky=skyShade(D);
    float fr=m==67.?.066+.38*pow(1.-view,3.):.035+.25*pow(1.-view,3.);
    c+=fr*reflectedSky*reflectedSky*smoothstep(-.04,.15,D.y);
    c+=solar*.061*light*pow(spec,48.);
    if(m==67.){
      c+=vec3(.24,.216,.165)*light*pow(spec,126.);
      c+=vec3(.07,.076,.075)*pow(max(0.,dot(D,normalize(vec3(-.5,.31,.69)))),37.);
      c+=base*base*vec3(.114,.089,.04)*(1.-light);
    }
  }
  if(mount){
    vec3 d=reflect(-V,n);
    float h=smoothstep(-.08,.62,d.y);
    float glow=.83+.17*light;
    vec3 sky=skyShade(d);
    float edge=pow(1.-view,3.);
    float horizon=1.-smoothstep(.031,.116,abs(d.y-.045));
    float flare=pow(max(0.,dot(d,normalize(vec3(-.38,.69,.63)))),28.);
    vec3 env=mix(vec3(.41,.192,.061),sky*sky*vec3(1.,.785,.361),h);
    c=c*(.548+.165*h)+glow*(env*(.343+.593*edge)+vec3(1.,.827,.431)*(.545*flare+.137*horizon));
    c+=vec3(1.,.853,.427)*light*.226*pow(spec,96.);
  }
  if(guardian){
    vec3 d=reflect(-V,n);
    float F=pow(1.-view,4.);
    float slope=smoothstep(-.19,.42,d.y);
    vec3 sky=mix(vec3(.32,.222,.124),vec3(.571,.708,.854),slope);
    float warm=pow(max(0.,dot(d,normalize(vec3(-.42,.54,.864)))),24.);
    vec3 metal=giltLion?vec3(1.,.713,.335):vec3(.75,.789,.78);
    float lum=smoothstep(.071,.367,tint.r);
    if(mindLion)c+=base*base*(.127+.08*max(0.,n.y));
    if(gardenElephant||gardenXie||ningLion||ciBeast||mindLion){metal=mix(vec3(.689,.727,.76),vec3(1.,.851,.564),smoothstep(.353,.745,base.r));lum*=.81+.234*base.r;}
    c+=lum*metal*((.009+F*.052)*sky+(.282*warm+.024*max(0.,d.y))*pow(1.-rough,1.4));
    c+=lum*metal*.012*max(0.,n.y);
    c+=lum*metal*max(0.,d.y)*smoothstep(.18,.33,d.y)*.026*pow(1.-rough,2.);
    c+=base*base*.165*(1.-light)+lum*metal*.16*pow(1.-rough,1.9)*pow(max(0.,dot(d,normalize(vec3(.23,.72,.65)))),13.);
    if(gardenElephant||gardenXie){
      float polish=smoothstep(.238,.862,base.r);
      float shoulder=1.-smoothstep(.014,.215,abs(d.y-.262));
      vec3 sky=skyShade(d);
      c+=metal*ao*(.014+.031*shoulder+.122*polish*sky*sky*smoothstep(.04,.55,d.y));
    }
    if(giltLion)c+=lum*metal*.154*pow(max(0.,dot(d,normalize(vec3(-.82,.21,.41)))),16.)*mix(.97,.28,rough);
  }
  if(basin){
    vec3 d=reflect(-V,n);
    float sky=smoothstep(-.081,.503,d.y);
    vec3 skyglow=mix(vec3(.498,.323,.174),vec3(.818,.868,1.),sky);
    vec3 warm=gildedBasin?vec3(1.,.794,.46):vec3(.591,.599,.534);
    float f=pow(1.-view,3.);
    float edge=1.-smoothstep(.04,.144,abs(d.y-.34));
    float glint=pow(max(dot(d,normalize(vec3(-.421,.361,.721))),0.),33.);
    float shine=pow(1.-rough,2.)*smoothstep(.082,.536,m==169.?tint.r:base.r);
    c+=warm*skyglow*shine*(.044+.402*glint+.173*sky+.221*edge+.119*f);
    c+=shine*vec3(.514,.451,.397)*(.046+.153*sky)*light;
    c+=.137*base*base*(1.-light);
  }
  if(brass>.5){
    c+=vec3(.037,.038,.024)*pow(1.-view,3.);
    c+=solar*.121*light*pow(spec,48.);
    if(m==12.&&abs(world.x)<.855&&abs(world.z+361.72)<.861){
      // Stone paving fills the shadow under the ash pan. Narrow vertical
      // gaps in the surrounding cypress canopy reflect on the raised lip.
      vec3 d=reflect(-V,n);
      float q=pow(max(0.,dot(d,normalize(vec3(.234,.743,.729)))),11.);
      float u=pow(max(0.,dot(d,normalize(vec3(-.71,.049,.55)))),6.);
      float fres=.27+.73*pow(1.-view,2.);
      vec3 cool=mix(vec3(.157,.146,.104),vec3(.204,.248,.295),smoothstep(-.209,.517,d.y));
      float lift=(.17+.14*n.y+q*.17+u*.079)*(1.-.421*light);
      c+=base*base*(.177+lift)+cool*fres*(.139+q*.53+u*.42)*(.661+.22*ao);
      c+=vec3(.044,.039,.032)*u*(.908-rough);
    }
  }
  if(m==20.||((m>=65.&&m<=66.)||m==194.))c+=base*vec3(.041,.073,.013)*pow(max(0.,dot(-V,L)),3.);
  if(m==14.){
    float wave=noise(world.xz*vec2(1.03,6.78)+.1)*.5+noise(world.xz*vec2(1.17,3.12)+.6)*.45-.48;
    vec3 d=normalize(vec3(wave*.15,1.,(noise(world.xz*2.)-.5)*.118));
    vec3 sky=skyShade(reflect(-V,d));
    vec3 reflectedRGB=sky;
    if(mirror.z>0.&&(mirrorLevel<-.98||abs(mirrorLevel-.095)<.002)){
      vec2 pos=gl_FragCoord.xy*mirror.xy+vec2(.009*wave,.022*wave+.0015*sin(world.z*11.));
      reflectedRGB=mix(sky,texture(reflected,clamp(pos,.002,.998)).rgb,mirror.z);
    }
    c=mix(vec3(.04,.116,.126)*(.46+.51*light),reflectedRGB*reflectedRGB,.38+.6*pow(1.-abs(d.y*V.y),4.));
    c+=solar*pow(max(0.,dot(d,normalize(L+V))),252.)*.575*light;
    if(abs(world.x-186.51)<18.451&&abs(world.z-243.11)<5.05){
      float clarity=.75+.15*noise(world.xz*.963)+.21*wave;
      vec3 jade=vec3(.123,.223,.064)*clarity*(.419+.581*light);
      c=mix(jade,c,.247+.536*pow(1.-abs(d.y*V.y),4.));
    }
    vec2 pool=abs(world.xz-(world.x<0.?vec2(-53.82,-410.58):vec2(53.27,-410.194)));
    if(pool.x<9.52&&pool.y<4.14){
      // Only the bridge pool has a .095 m waterline. Light falls off
      // beneath the arch, including the narrow band of reflected sky.
      float openWater=smoothstep(2.94,5.2,pool.x);
      float fringe=1.-smoothstep(0.,.54,min(9.43-pool.x,4.1-pool.y));
      float fresnel=pow(1.-abs(d.y*V.y),3.);
      vec3 pond=vec3(.048,.098,.062)*(.48+.39*light+.11*wave)*(.94-.21*fringe);
      c=mix(pond,reflectedRGB*reflectedRGB,.151+.311*fresnel)*(.029+.971*openWater);
    }
    c*=.956+.123*wave;
    float wide=smoothstep(.22,1.8,length(fwidth(world.xz)));
    c=mix(c,vec3(.101,.213,.217)*(.744+.25*light+.114*noise(world.xz*.034)),wide);
  }
  if(indoors){
    vec3 d=reflect(-V,n);
    float glint=pow(max(0.,dot(d,normalize(vec3(.62,.34,.99)))),16.);
    glint+=.62*pow(max(0.,dot(d,normalize(vec3(-.337,-.174,.683)))),32.);
    if(m==92.||m==85.||m==172.||m==98.||m==99.||m==149.||m==150.){
      if(m==98.||m==99.)glint*=tex.r;
      if(m==172.)glint*=base.r*.62;
      c+=vec3(.225,.164,.079)*glint;
      c+=vec3(.072,.054,.027)*pow(1.-view,2.);
      c*=.842+.153*noise(world.xy*26.+world.z*12.);
    }
    if(m==177.){
      // Soft reflections of the paper doors on the aged mirror balls.
      float windowBand=exp(-12.*d.y*d.y);
      float apertures=smoothstep(.32,.67,abs(d.z))*windowBand;
      vec3 env=vec3(.046,.047,.052)+vec3(.081,.072,.056)*(.63-d.y*.319);
      env+=vec3(.249,.211,.146)*(.51*windowBand+.613*apertures+.21*glint);
      env+=vec3(.159,.163,.169)*pow(1.-view,3.);
      c=env*tint*vec3(1.14,1.201,1.324);
      if(abs(world.z+230.47)<.36&&abs(abs(world.x)-5.815)<.82){
        // Rectangular mirrors within the screens. An analytic image of
        // the southern lattice changes with the reflected direction.
        float t=8.69/max(.24,d.z);
        vec2 r=P.xy+t*d.xy;
        float entry=1.-smoothstep(2.04,2.76,abs(r.y-2.91));
        float stiles=smoothstep(.031,.086,abs(fract(r.x*.567+.5)-.5));
        float centre=1.-smoothstep(.22,.74,abs(abs(r.x)-3.69));
        float smudge=noise(uv*vec2(11.13,5.53));
        float light=entry*mix(.23,.94,stiles)*(1.-.78*centre);
        c=vec3(.016,.022,.038)+vec3(.129,.176,.241)*light;
        c+=vec3(.081,.063,.036)*centre;
        c*=.681+.54*smudge+.037*noise(uv*254.);
        c+=vec3(.083,.109,.114)*smoothstep(.37,.44,abs(uv.x-.5));
      }
    }
    if(m==93.){
      float bay=pow(abs(cos((P.x+2.686)*.561)),12.);
      float fade=1.-smoothstep(.5,11.,abs(P.z-7.));
      float shade=1.-smoothstep(.02,1.016,max(abs(P.x)-3.31,P.z-.981));
      c+=vec3(.11,.127,.163)*(.081+.441*bay+.29*glint)*fade;
      c*=1.-.531*shade;
      if(mirror.z>0.&&(core&&mirrorLevel>8.4||abs(mirrorLevel-3.263)<.02&&abs(P.z-world.z-226.94)<.03)){
        vec2 st=gl_FragCoord.xy*mirror.xy;
        vec2 seam=abs(fract(uv)-.5);
        float joint=smoothstep(.476,.5,max(seam.x,seam.y));
        vec2 b=vec2(.00193,.00338);
        vec2 q=st+b*(.55*noise(P.xz*2.4)+.8*noise(P.xz*5.37)-.653);
        vec3 reflection=.322*texture(reflected,q).rgb+.226*texture(reflected,q+b).rgb+
             .226*texture(reflected,q-b).rgb+.113*texture(reflected,q+vec2(-b.x,b.y)*2.39).rgb+
             .113*texture(reflected,q+vec2(b.x,-b.y)*2.39).rgb;
        float gloss=(.133+.185*pow(1.-view,4.))*(1.-.48*joint);
        c+=gloss*reflection*reflection*(.681+.39*noise(P.xz*1.512));
      }
    }
    if(abs(world.z-25.18)<8.182){
      if(m==6.&&tint.r>.31&&abs(n.y)<.25){
        float windowLobe=pow(max(.0,.86*abs(d.x)+.13*d.z),11.);
        c+=vec3(.091,.069,.057)*(.28*glint+.68*windowLobe)*(.69+.23*noise(P.xy*1.857));
      }
      if(m==130.&&P.y<2.36){
        float band=smoothstep(.42,.943,abs(d.x))*(1.-smoothstep(.11,.61,abs(d.y)));
        c+=vec3(.145,.102,.064)*(glint*.92+band)*(.586+.229*base.r);
      }
    }
    if(core&&m==6.&&abs(n.y)<.26){
      float reflection=pow(max(0.,dot(d,normalize(vec3(.583,.03,.87)))),32.);
      c+=vec3(.114,.076,.071)*(glint*.321+reflection*.877)*(.576+.38*noise(P.xy*3.6+P.z));
    }
  }
  if(climate.x>0.&&m!=14.&&!indoors&&!tileRelief){
    float exposure=cover(world);
    float flatness=smoothstep(.63,.94,n.y);
    float wetness=climate.x*(.53+.37*noise(world.xz*1.94+world.y*.26))*(.33+.67*exposure);
    float glazeWet=pow(1.-clamp(view,0.,1.),3.)*flatness;
    c*=1.-.375*wetness;
    c+=vec3(.399,.481,.587)*glazeWet*wetness*.424;
    c+=vec3(.012,.013,.015)*wetness*pow(spec,11.);
    if(mirror.z>0.&&mirrorLevel>-.1&&world.y<.245&&n.y>.69){
      float pool=noise(world.xz*.52)*.36+noise(world.xz*.157)*.47+noise(world.xz*1.77)*.17;
      vec2 ripple=vec2(noise(world.xz*vec2(2.,9.)),noise(world.xz*vec2(6.,17.)))-.5;
      vec2 loc=gl_FragCoord.xy*mirror.xy+ripple*vec2(.002,.012);
      vec3 puddle=texture(reflected,clamp(loc,.002,.998)).rgb;
      float depth=smoothstep(.267,.659,pool)*(.178+.527*pow(1.-view,2.));
      c=mix(c,puddle*puddle,mirror.z*wetness*depth*flatness);
    }
  }
  if(climate.y>0.&&!indoors&&!tileRelief){
    float snow=m==78.?1.:mantleAmount(m,world,normalize(N+vec3(.00001)),uv,climate.y,cover(world));
    c=settledSnow(c,world,n,snow,light,ao,sky);
  }
  // Taihe | 沥粉贴金. A very shallow, brushed relief on one cylindrical
  // ground. Light is reflected from the doors, paving and the central bay.
  // All noise is attached to the building. Never vary the exposure by frame.
  if(m==170.){
    vec2 du=dFdx(uv),dv=dFdy(uv);
    vec3 axis=normalize(vec3(N.x,0.,N.z));
    bool oriental=world.x>200.;
    float f=world.x<(oriental?292.62:0.)?1.:-1.;
    vec3 tang=vec3(axis.z,0.,-axis.x)*f;
    vec2 q=uv*vec2(3.142,10.450);
    vec2 place=vec2(world.x+.76*world.z-.035*world.y,world.y-.038*world.z);
    float texel=max(length(du*vec2(3.142,10.45)),length(dv*vec2(3.142,10.45)));
    float close=1.-smoothstep(.0028,.016,texel);
    float h=.32,lap=0.;
    vec2 slope=vec2(.0);
    if(oriental&&seatReady>1.5&&seatReady<2.5){
      // Three cylindrical sectors. Interpolate across the seams with
      // a soft turn on the hidden side of the column. The map records
      // the raking relief of the right hand column in the source.
      float t=(uv.x-.5)*3.+.5;
      float s=1.-abs(fract(t*.5)*2.-1.);
      float d=fract(t*.5)<.5?1.:-1.;
      vec2 at=(vec2(819.,10.)+vec2(195.*s,1002.*uv.y))/1024.;
      vec2 stride=vec2(.571*d,.978),u=vec2(.00098,.0),v=u.yx;
      vec2 dx=du*stride,dy=dv*stride;
      h=textureGrad(seatMap,at,dx,dy).r;
      float E=textureGrad(seatMap,at+u,dx,dy).r;
      float W=textureGrad(seatMap,at-u,dx,dy).r;
      float S=textureGrad(seatMap,at+v,dx,dy).r;
      float A=textureGrad(seatMap,at-v,dx,dy).r;
      slope=vec2(d*(W-E),S-A)*.763;
      lap=clamp(4.*h-E-W-A-S,-.45,.45);
    }else if(!oriental&&postReady>.5){
      vec2 a=1./vec2(textureSize(postMap,0));
      vec2 u=vec2(a.x,0.),v=vec2(0.,a.y);
      h=textureGrad(postMap,uv,du,dv).r;
      float E=textureGrad(postMap,uv+u,du,dv).r;
      float W=textureGrad(postMap,uv-u,du,dv).r;
      float S=textureGrad(postMap,uv+v,du,dv).r;
      float A=textureGrad(postMap,uv-v,du,dv).r;
      slope=vec2(W-E,S-A);
      lap=clamp(4.*h-E-W-A-S,-.48,.48);
    }
    float patchwork=noise(place*vec2(3.7,6.5))*.46+noise(place*vec2(12.,19.))*.36+noise(place*47.)*.18;
    float fleck=(noise(place*121.)-.5)*close;
    float diffuseAge=noise(place*vec2(4.7,8.9))*.47+noise(place*vec2(9.31,35.7))*.34+noise(place*vec2(18.4,104.1))*.19;
    float leaf=smoothstep(.293,.595,h);
    // Slightly uneven leaf boundaries and isolated repairs. Longitudes
    // carry exactly 34 beats. Near grazing angles fade lines by footprint.
    vec2 paper=uv*vec2(34.,113.)+vec2(.137,.094)+.17*(patchwork-.5)+.071*(diffuseAge-.5);
    paper.x+=hash(vec2(floor(paper.y),floor(world.z*.147)))*.61;
    float fleck2=hash(floor(paper))-.5;
    vec2 seam=abs(fract(paper)-.5);
    float line=smoothstep(.454,.499,max(seam.x,seam.y))*close*smoothstep(.208,.817,diffuseAge);
    float wrist=abs(fract(q.y*2.3+patchwork*.044)-.5);
    float band=smoothstep(.485,.5,wrist)*(.249+.751*close);
    vec2 daub=vec2(fleck,noise(place*71.)-.5)*vec2(.077,.074);
    vec2 relief=slope*(oriental?.974:postReady>1.5?1.017:.558)+daub;
    vec3 normal=normalize(axis+tang*relief.x+vec3(.0,relief.y,0.));
    vec3 L1=normalize(vec3(.604*f,-.32,.887));
    vec3 L2=normalize(vec3(.738*f,.134,-.768));
    float lightA=dot(normal,L1),lightB=dot(normal,L2);
    float y=oriental?clamp((world.y-2.442)/5.96,.0,1.):clamp((world.y-8.6)/10.45,.0,1.);
    float reach=.879-.292*y+.102*(1.-smoothstep(.05,.78,y));
    vec3 gold=mix(vec3(.736,.469,.259),vec3(.897,.633,.268),clamp(.165+.488*leaf+.252*patchwork,0.,1.));
    float ground=.948+.386*(patchwork-.5)+.19*(diffuseAge-.5)+.061*fleck2+.145*fleck-.092*line-.103*band;
    float bowl=.235+.362*max(-.29,lightA)+.26*max(-.09,lightB)+.094*max(.0,normal.y);
    bowl+=.183*dot(normal,normalize(vec3(.3*f,.78,.6)))+.144;
    vec3 refl=reflect(-V,normal);
    float windows=pow(max(.0,dot(refl,normalize(vec3(.552*f,-.207,.987)))),11.);
    float farSide=pow(max(.0,dot(refl,normalize(vec3(-.51*f,.09,.795)))),18.);
    float aisle=pow(max(.0,dot(refl,normalize(vec3(.963*f,-.166,-.277)))),8.);
    float polish=.254*windows+.073*farSide+.137*aisle;
    float worn=1.-.712*smoothstep(.59,.892,patchwork);
    c=gold*gold*clamp(bowl,.164,1.37)*ground*ground;
    c+=vec3(1.,.764,.364)*polish*(.653+.44*leaf)*worn;
    c*=clamp(.979+lap*.63+(h-.314)*.17,.48,1.46)*reach;
    c*=mix(vec3(1.),vec3(.762,.633,.433),dusk)*(1.-.268*storm);
    // Porcelain-white irises and ink pupils. Smaller than the eyesockets.
    vec2 iris=vec2(q.x-1.608,abs(q.y-3.144)-.112);
    float rad=length(iris*vec2(1.,1.084));
    float aa=max(.0016,texel*.64);
    vec3 irisColor=mix(vec3(.082,.051,.027),vec3(.651,.474,.272),smoothstep( .012-aa,.014+aa,length(iris-vec2(.004,-.002))));
    float spark=1.-smoothstep(.003,.006+aa,length(iris-vec2(.008,-.012)));
    c=mix(c,(irisColor+.106*spark)*(.31+bowl*.55)*(1.-.273*storm-.203*dusk),
        (oriental?0.:1.)*(1.-smoothstep(.031-aa,.033+aa,rad))*(1.-smoothstep(.04,.116,texel)));
    if(oriental)c*=mix(vec3(1.114,1.066,.975),vec3(.719,.63,.585),y);
  }
  // Soft highlight shoulder, slight aerial perspective.
  c=sqrt(max(c,vec3(.0001)));
  c=c*(1.+.131*c)/(1.+.161*c*c);
  float haze=1.-exp(-max(0.,distanceV-env.y)*env.z);
  vec3 farColor=mix(vec3(.754,.8,.842),vec3(.876,.707,.597),dusk);
  farColor=mix(farColor,climate.y>.0?vec3(.855,.9,.943):vec3(.613,.677,.732),storm);
  c=mix(c,farColor,min(.965,haze));
  frag=vec4(c,1.);
}`
const skyFS=`#version 300 es
precision highp float;
in vec2 st;
uniform vec3 rightV,upV,axis,skyDir;
uniform vec4 lens;
uniform float overview;
out vec4 frag;
${weather}
void main(){
 vec3 D=normalize(-axis+rightV*(st.x/lens.x)+upV*((st.y-lens.z)/lens.y));
 vec3 sky=skyShade(D);
 vec3 paper=mix(vec3(.199,.276,.263),vec3(.787,.825,.792),clamp(st.y*.41+.56,0.,1.));
 paper+=.035*(noise(st*4.)-.5);
 sky=mix(sky,paper,overview);
 frag=vec4(sky,1.);
}`
const skyVS=`#version 300 es
out vec2 st;
void main(){
  st=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  gl_Position=vec4(st,1.,1.);
}`
const finishFS=`#version 300 es
precision highp float;
in vec2 st;
uniform sampler2D beauty,depth;
uniform vec4 lens;
uniform vec4 focus;
out vec4 frag;
float depthAt(vec2 coord){return lens.z/max(.000001,1.-texture(depth,coord).r);}
vec3 position(vec2 p){
 float d=depthAt(p);
 return vec3((p-.5)*lens.xy*d,-d);
}
void main(){
 vec2 p=st*.5+.5;
 vec2 pixel=1./vec2(textureSize(beauty,0));
 vec3 center=position(p);
 float d=-center.z;
 vec3 c=texture(beauty,p).rgb;
 vec3 dx=dFdx(center),dy=dFdy(center);
 vec3 n=normalize(cross(dx,dy));
 float grain=.39;
 vec2 v=vec2(cos(grain*6.283),sin(grain*6.283));
 if(d<min(7000.,focus.x*2.16+150.)&&focus.y>.5){
  float radius=clamp(d*.0134,.16,2.7);
  float size=clamp(radius/(d*lens.y*pixel.y),3.1,28.);
  float occlusion=0.;
  for(int j=0;j<8;j++){
   float k=(.6+float(j))*.118;
   vec2 q=p+v*pixel*size*k;
   vec3 gap=position(q)-center;
   float dist=length(gap);
   occlusion+=max(.0,dot(n,gap)/max(.001,dist)-.092)*(1.-smoothstep(radius*.11,radius*1.6,dist));
   v=mat2(-.7374,.67549,-.67549,-.7374)*v;
  }
  c*=1.-min(.39,occlusion*.143);
  vec3 around=(texture(beauty,p+vec2(pixel.x,0.)).rgb+texture(beauty,p-vec2(pixel.x,0.)).rgb+
    texture(beauty,p+vec2(0.,pixel.y)).rgb+texture(beauty,p-vec2(0.,pixel.y)).rgb)/4.;
  float edge=clamp(length(c-around)*2.9-.089,0.,1.);
  c=mix(c,around,.065+.33*edge);

 }
 if(focus.z>.01&&d<10000.){
   vec3 b=vec3(0.);
   float coc=clamp(abs(d-focus.x)/d,0.,1.);
   float weight=0.;
   for(int i=0;i<10;i++){
     vec2 q=p+v*pixel*focus.z*coc*(.4+float(i)*.067);
     float a=step(d*.68,depthAt(q));
     b+=a*texture(beauty,q).rgb;weight+=a;
     v=mat2(-.7374,.67549,-.67549,-.7374)*v;
   }
   c=mix(c,b/max(weight,.001),smoothstep(.01,.58,coc)*.88*step(.1,weight));
 }
 float vignette=1.-.076*dot(st,st)*.695;
 float li=dot(c,vec3(.223,.669,.108));
 c=mix(vec3(li),c,.964);
 c=(c-.41)*1.119+.404;
 c+=vec3(.012,.007,.015)*(1.-li);
 c=clamp(c*vignette,0.,1.);
 frag=vec4(c,1.);
}`
const files=['flags','flags-n','ashlar','ashlar-n','plaster','plaster-n','brick','brick-n']
async function bitmap(name,small=false){
 const blob=await resource('./assets/'+name+'.webp',response=>{
   if(response.headers.get('content-type')?.includes('text/html'))throw Error('材质读取失败 '+name)
   return response.blob()
 })
 const panorama=name==='sky'||name==='evening'
 const resolution=small?(panorama?2048:512):(panorama?3072:1024)
 try{
   return await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none',
    resizeWidth:resolution,resizeHeight:panorama?resolution/2:resolution,resizeQuality:'high'})
 }catch{
   const img=new Image();img.src=URL.createObjectURL(blob)
   try{await img.decode();return img}finally{URL.revokeObjectURL(img.src)}
 }
}
export async function surfaces(){
 const small=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
 return Promise.all([...files,'sky','evening'].map(k=>bitmap(k,small)))
}
// Submit all links while the bitmaps and carved surfaces are being prepared.
const queuedPrograms=new WeakMap()
export function warmPrograms(gl){
  const tasks=new Map()
  queuedPrograms.set(gl,tasks)
  for(const [vs,fs] of [[mainVS,mainFS],[mainVS,reflectedFS],[leafDepthVS,leafDepthFS],
    [shadowVS,shadowFS],[skyVS,skyFS],[skyVS,finishFS]])tasks.set(fs,linkProgram(gl,vs,fs))
}
function linkProgram(gl,vs,fs){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
    gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p)
  return p
}
function program(gl,vs,fs){
  const pending=queuedPrograms.get(gl)
  const p=pending?.get(fs)||linkProgram(gl,vs,fs)
  pending?.delete(fs)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p)+' '+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join(' '))
  const u={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const name=gl.getActiveUniform(p,i).name
    u[name]=gl.getUniformLocation(p,name)
  }
  return {p,u}
}
// Flat material labels are stored as exact bytes. A software driver may
// JIT the entire fragment program at the first real draw, including every
// inaccessible room, ornament and relief. Fold only constant comparisons
// proven by the selected triangle labels. Retain the original program for
// any later view outside this finite domain. Other WebGL drivers do not
// use the software coverage pass and always follow the original path.
function specialize(source,materials){
  const marker='float m=material;',start=source.indexOf(marker)
  if(start<0||!source.includes('flat in float material;'))return source
  const body=source.slice(start+marker.length)
  if(/\b(?:float|int|uint|bool|vec[234])\s+m\b|\bm\s*[-+*/]?=(?!=)/.test(body))return source
  const domain=[]
  for(let i=0;i<materials.length;i++)if(materials[i])domain.push(i)
  if(!domain.length)return source
  const fold=(original,test)=>{
    const first=test(domain[0])
    return domain.every(m=>test(m)===first)?String(first):original
  }
  return source.slice(0,start)+source.slice(start)
    .replace(/\bm>=(\d+)\.&&m(<|<=)(\d+)\.(?!\d)/g,(s,lo,op,hi)=>
      fold(s,m=>m>=+lo&&(op==='<'?m<+hi:m<=+hi)))
    .replace(/\bm(==|!=|>=|<=|<|>)(\d+)\.(?!\d)/g,(s,op,k)=>
      fold(s,m=>op==='=='?m===+k:op==='!='?m!==+k:op==='>='?m>=+k:op==='<='?m<=+k:op==='>'?m>+k:m<+k))
}
// Split only the submissions, never the source mesh or its level.
// Non-indexed gl_VertexID includes the first vertex of drawArrays, so
// the coverage pass keeps the original triangle IDs and winding order.
const sectionWords=96*21
function sections(d){
  const out=[]
  for(let j=0;j<d.length;j+=sectionWords){
    let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
    const end=Math.min(j+sectionWords,d.length)
    for(let i=j;i<end;i+=7){
      x=Math.min(x,d[i]);y=Math.min(y,d[i+1]);z=Math.min(z,d[i+2])
      X=Math.max(X,d[i]);Y=Math.max(Y,d[i+1]);Z=Math.max(Z,d[i+2])
    }
    // The tiled rolls can be displaced downward by 13 cm.
    out.push([x,y-.13,z,X,Y,Z])
  }
  return out
}
export class GPU{
  constructor(canvas,gl,assets,images){
    this.canvas=canvas;this.gl=gl
    this.low=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
    this.main=program(gl,mainVS,mainFS)
    this.reflected=program(gl,mainVS,reflectedFS)
    this.leafDepth=program(gl,leafDepthVS,leafDepthFS)
    this.depth=program(gl,shadowVS,shadowFS)
    if(emulated(gl))try{this.occlude=program(gl,idsVertex(mainVS),idsFragment)}catch{}
    this.sky=program(gl,skyVS,skyFS)
    this.finish=program(gl,skyVS,finishFS)
    const tex=gl.createTexture()
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex)
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,SZ,SZ,assets.length)
    for(let j=0;j<assets.length;j++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,j,SZ,SZ,1,gl.RGBA,gl.UNSIGNED_BYTE,assets[j])
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    const anis=gl.getExtension('EXT_texture_filter_anisotropic')
    if(anis)gl.texParameterf(gl.TEXTURE_2D_ARRAY,anis.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    gl.activeTexture(gl.TEXTURE11)
    const carvings=gl.createTexture()
    // Bind a complete one-pixel placeholder while away from the rear stair.
    gl.activeTexture(gl.TEXTURE12)
    this.ramps=[]
    this.rampTex=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,this.rampTex)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.activeTexture(gl.TEXTURE11)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,carvings)
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1+Math.floor(Math.log2(carvingSize)),gl.RGBA8,carvingSize,carvingSize,styles)
    for(let i=0;i<styles;i++){
      const {pixels}=engraving(i)
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,carvingSize,carvingSize,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,edge,gl.CLAMP_TO_EDGE)
    if(anis)gl.texParameterf(gl.TEXTURE_2D_ARRAY,anis.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    this.diffuse=tex
    this.installMaps(images)
    this.dusk=0
    const size=this.res=Math.min(this.low?1536:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE))
    this.shadow=gl.createTexture()
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.shadow)
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
    const fb=this.fb=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadow,0)
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Depth buffer unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    this.region=[0,0,1]
    const overhead=this.overhead={size:this.low?1024:1536,tex:gl.createTexture(),fb:gl.createFramebuffer()}
    gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,overhead.tex)
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,overhead.size,overhead.size)
    for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE)
    for(const term of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,term,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,overhead.fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,overhead.tex,0)
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Shelter map unavailable')
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    this.memory=this.low?53000000:88000000
    this.backend='WebGL 2'
  }
  replaceLayers(first,layers){
    const gl=this.gl
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.diffuse)
    layers.forEach((layer,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,first+i,SZ,SZ,1,gl.RGBA,gl.UNSIGNED_BYTE,layer))
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
  }
  installMaps(images){
    const gl=this.gl,anis=gl.getExtension('EXT_texture_filter_anisotropic')
    const previous=this.skies,old=this.masonry
    gl.activeTexture(gl.TEXTURE2)
    const array=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,array)
    const size2=images[0].width
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(size2)+1,gl.RGBA8,size2,size2,files.length)
    for(let i=0;i<files.length;i++){
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,size2,size2,1,gl.RGBA,gl.UNSIGNED_BYTE,images[i])
      images[i].close?.()
    }
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    if(anis)gl.texParameterf(gl.TEXTURE_2D_ARRAY,anis.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    gl.activeTexture(gl.TEXTURE3)
    this.skies=images.slice(-2).map(img=>{
      const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,img)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      img.close?.();return tex
    })
    this.masonry=array
    if(previous)for(const tex of previous)gl.deleteTexture(tex)
    if(old)gl.deleteTexture(old)
    gl.activeTexture(gl.TEXTURE0)
  }
  draw(mesh,depthOnly=false,clip){
    const gl=this.gl
    if(!mesh.buffer){
      mesh.buffer=gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW)
      mesh.vao=gl.createVertexArray();gl.bindVertexArray(mesh.vao)
      if(mesh.index)bindElements(this,mesh)
      const pages=mesh.index?.pages
      if(pages)mesh.extraVaos=[]
      for(let j=0;j<(pages?.length||1);j++){
        const offset=j?vertexBase(mesh.index,pages[j])*28:0
        if(j){
          const vao=gl.createVertexArray()
          mesh.extraVaos.push(vao)
          gl.bindVertexArray(vao)
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.elements)
        }
        gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,offset)
        gl.vertexAttribPointer(1,2,gl.FLOAT,false,28,offset+12)
        gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,28,offset+20)
        gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,28,offset+24)
        for(let i=0;i<4;i++)gl.enableVertexAttribArray(i)
      }
    }else gl.bindVertexArray(mesh.vao)
    if(mesh.index){
      const type=mesh.index.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT
      if(!clippedDraw(gl,mesh,type,clip))drawRange(gl,mesh,type,0,mesh.index.length)
      return
    }
    const count=mesh.data.length/7
    if(!clip||mesh.data.length<sectionWords*2||!this.occlude){
      gl.drawArrays(gl.TRIANGLES,0,count)
      return
    }
    const boxes=mesh.ranges??=sections(mesh.data)
    let start=-1
    for(let i=0;i<boxes.length;i++){
      if(clip(boxes[i])){
        if(start<0)start=i*(sectionWords/7)
      }else if(start>=0){
        gl.drawArrays(gl.TRIANGLES,start,i*(sectionWords/7)-start)
        start=-1
      }
    }
    if(start>=0)gl.drawArrays(gl.TRIANGLES,start,count-start)
  }
  uniforms(shader,cam,invert){
    const {p,u}=shader,gl=this.gl
    gl.useProgram(p)
    const dir=a=>invert?[a[0],-a[1],a[2]]:a
    gl.uniform3fv(u.rightV,dir(cam.a));gl.uniform3fv(u.upV,dir(cam.b));gl.uniform3fv(u.axis,dir(cam.c))
    gl.uniform4f(u.lens,2*cam.lens/cam.aspect,2*cam.lens,1-2*cam.vp,this.near)
    const intensity=this.strong?1:.52
    gl.uniform2f(u.climate,this.wet?intensity:0,this.snow?intensity:0)
    gl.uniform3fv(u.skyDir,this.sun);gl.uniform1i(u.cloudMap,3);gl.uniform1f(u.dusk,this.dusk)
  }
  target(name,w,h,texture){
    const gl=this.gl
    const prev=this[name]
    if(prev&&prev.w===w&&prev.h===h)return prev
    if(prev){
      gl.deleteFramebuffer(prev.fb)
      gl.deleteTexture(prev.color);gl.deleteTexture(prev.depth)
      this[name]=null
    }
    const a={fb:gl.createFramebuffer(),color:gl.createTexture(),depth:gl.createTexture(),w,h}
    gl.bindFramebuffer(gl.FRAMEBUFFER,a.fb)
    for(let isDepth of [false,true]){
      gl.activeTexture(gl.TEXTURE0+texture+(isDepth?1:0))
      const t=isDepth?a.depth:a.color
      gl.bindTexture(gl.TEXTURE_2D,t)
      const format=isDepth?(name==='reflection'?gl.DEPTH_COMPONENT16:gl.DEPTH_COMPONENT24):gl.RGBA8
      gl.texStorage2D(gl.TEXTURE_2D,1,format,w,h)
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,isDepth?gl.NEAREST:gl.LINEAR)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,isDepth?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)
    }
    gl.drawBuffers([gl.COLOR_ATTACHMENT0])
    const status=gl.checkFramebufferStatus(gl.FRAMEBUFFER)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    if(status!==gl.FRAMEBUFFER_COMPLETE){
      console.warn('WebGL framebuffer',name,w,h,status,gl.isContextLost(),gl.getError())
      gl.deleteFramebuffer(a.fb);gl.deleteTexture(a.color);gl.deleteTexture(a.depth)
      return null
    }
    return this[name]=a
  }
  lighting(selected){
    const use=selected?.materials
    if(!use)return this.main
    if(!this.localized){
      const source=specialize(mainFS,use)
      let pass=this.main
      if(source!==mainFS)try{pass=program(this.gl,mainVS,source)}catch{}
      this.localized={pass,allow:use}
      if(pass!==this.main)performance.mark('opening-materials')
    }
    const {pass,allow}=this.localized
    for(let i=0;i<use.length;i++)if(use[i]&&!allow[i])return this.main
    return pass
  }
  pass(cam,visible,out,invert,mirror,windows){
    const gl=this.gl,{span,dist,eye}=cam
    gl.bindFramebuffer(gl.FRAMEBUFFER,out.fb)
    gl.viewport(0,0,out.w,out.h)
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const selected=!invert&&this.occlude?visibility(this,cam,visible,out):null
    const pass=invert?this.reflected:this.lighting(selected)
    this.uniforms(pass,cam,invert)
    const u=pass.u
    gl.uniform1f(u.rollFade,this.rollFade)
    gl.uniform3fv(u.eye,invert?[eye[0],2*this.mirrorLevel-eye[1],eye[2]]:eye)
    gl.uniform3fv(u.rect,this.rect)
    gl.uniform1i(u.diffuse,0);gl.uniform1i(u.shadow,1);gl.uniform1i(u.maps,2)
    gl.uniform1f(u.mirrorLevel,this.mirrorLevel)
    if(!invert){
      gl.uniform3fv(u.coverRegion,this.region)
      gl.uniform1i(u.coverMap,10);gl.uniform1i(u.carvedMap,11);gl.uniform1i(u.rampMap,12)
      gl.uniform1i(u.seatMap,this.seatMap?15:3);gl.uniform1f(u.seatReady,this.seatMap?this.seatRegion:0)
      gl.uniform1i(u.postMap,this.postTier?14:3);gl.uniform1f(u.postReady,this.postTier||0)
      gl.uniform1i(u.wallMap,this.wallReady?13:3);gl.uniform1f(u.wallLoaded,this.wallReady?1:0)
    }
    gl.uniform1f(u.hasMaps,1-smoothstepJS(260,420,span))
    gl.uniform1i(u.reflected,mirror&&!invert?4:3)
    gl.uniform3f(u.mirror,1/out.w,1/out.h,invert?-1:mirror)
    const weather=this.wet||this.snow
    const fog=weather?(this.snow?.00663:.00737)*(this.strong?1:.672):.00238
    gl.uniform4f(u.env,1/this.res,cam.walking?(weather?13:74):dist*(weather?.73:.79),
       cam.walking?(weather?fog:.00168):Math.min(fog,(weather?.267:.154)/span),invert?0:1)
    // Apply the reflected camera's frustum. Mirroring only the eye is
    // insufficient: up and forward have flipped vertically as well.
    const passes=invert?reflectedTest(cam,this.mirrorLevel,windows):viewTest(cam)
    let isCarved=false
    gl.uniform1f(u.carved,0)
    for(const m of visible){
      if(passes&&m.bounds&&!passes(m.bounds))continue
      if(invert&&(!m.geo.cast||m.bounds&&m.bounds[4]<this.mirrorLevel-.02||Math.hypot(m.geo.x-cam.x,m.geo.z-cam.z)>168+m.geo.r))continue
      // The long and paired stones share a texture unit. They are
      // bound only in the draw calls which actually sample each relief.
      if(m.geo.name==='六龙丹陛石'||m.geo.name==='龙凤御路石'||m.geo.name==='九龙大石雕'){
        const style=m.geo.name==='六龙丹陛石'?4:m.geo.name==='龙凤御路石'?2:3
        if(this.boundRamp!==style){
          gl.activeTexture(gl.TEXTURE12)
          let tex=this.ramps[style]
          if(!tex){
            const {size,rows,pixels}=engraving(style)
            tex=this.ramps[style]=gl.createTexture()
            gl.bindTexture(gl.TEXTURE_2D,tex)
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,size,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,edge,gl.CLAMP_TO_EDGE)
            gl.generateMipmap(gl.TEXTURE_2D)
          }else gl.bindTexture(gl.TEXTURE_2D,tex)
          gl.activeTexture(gl.TEXTURE0)
          this.boundRamp=style
        }
      }
      if(isCarved!==!!m.geo.spout){isCarved=!isCarved;gl.uniform1f(u.carved,isCarved?1:0)}
      const draw=selected?.get(m)
      if(!draw)this.draw(m,true,m.index?passes:undefined)
      else if(draw.n){
        gl.bindVertexArray(m.vao)
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.selectBuf)
        gl.drawElements(gl.TRIANGLES,draw.n,gl.UNSIGNED_INT,draw.first*4)
      }
    }
    this.uniforms(this.sky,cam,invert);gl.uniform1f(this.sky.u.overview,clamp((span*Math.min(1,cam.aspect*1.57)-240)/411,0,1))
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
  }
  // No high-resolution screen texture or allocation in the initial scene.
  // A close approach triggers a single upload. Keep the aligned proxy
  // visible while the atlas is in transit. Release it after leaving.
  async screenTexture(){
    if(this.wallReady||this.wallRequest)return this.wallRequest
    const gl=this.gl,coarse=this.low||gl.getParameter(gl.MAX_TEXTURE_SIZE)<2688
    this.wallRequest=resource('./assets/'+(coarse?'jiulong-compact':'jiulong')+'.webp',r=>r.blob())
      .then(async blob=>{
        if(this.wallAway){this.wallRequest=null;return}
        let img
        try{img=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}
        catch{
          img=new Image();img.src=URL.createObjectURL(blob)
          try{await img.decode()}finally{URL.revokeObjectURL(img.src)}
        }
        try{
          if(this.wallAway){this.wallRequest=null;return}
          if(gl.isContextLost()||img.width>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Unsupported wall texture')
          gl.activeTexture(gl.TEXTURE13)
          this.wallMap=gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D,this.wallMap)
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,img)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.generateMipmap(gl.TEXTURE_2D)
          gl.activeTexture(gl.TEXTURE0)
          this.wallReady=true
        }finally{img.close?.()}
      }).catch(()=>{this.wallRequest=null;if(!this.wallAway)this.wallFail=performance.now()})
    return this.wallRequest
  }
  releaseScreen(){
    this.wallAway=true
    clearTimeout(this.wallRelease);this.wallRelease=0
    if(this.wallReady){
      this.gl.deleteTexture(this.wallMap)
      this.wallReady=false;this.wallMap=this.wallRequest=null
    }
  }
  trackScreen(cam,view,render){
    const near=cam.place===35||view.some(v=>v.geo.name==='琉璃蟠龙'&&v.level>1)
    if(near){
      this.wallAway=false;this.wallPlace=cam.place
      clearTimeout(this.wallRelease);this.wallRelease=0
      if(!this.wallRequest&&!this.wallReady&&(!this.wallFail||performance.now()-this.wallFail>30000))
        this.screenTexture().then(()=>{if(this.wallReady)render()})
    }else if(this.wallRequest&&!this.wallAway){
      if(this.wallPlace!==cam.place)this.releaseScreen()
      else if(!this.wallRelease)this.wallRelease=setTimeout(()=>this.releaseScreen(),24000)
    }
  }
  setRain(cam,visible,strong,time){
    if(!this.output||!this.still)return
    this.rain??=new Rain(this,program,skyVS)
    this.rain.stage(cam,visible,strong)
    this.rain.paint(time)
  }
  shelter(cam,visible,key){
    const gl=this.gl,{fb,size}=this.overhead
    const width=cam.walking?148:clamp(cam.span*Math.max(1,cam.aspect)*1.91,32,1330)
    const tile=width/size
    const snap=x=>Math.round(x/tile)*tile
    const region=cam.walking?[snap(cam.eye[0]),snap(cam.eye[2]),width]:[snap(cam.x),snap(cam.z),width]
    const id=key+' '+region
    const roofs=visible.filter(m=>{
      const a=m.geo
      return a.cast&&!a.leaves&&Math.abs(a.x-region[0])<=width*.5+a.r&&Math.abs(a.z-region[1])<=width*.5+a.r
    })
    if(this.coverKey===id&&roofs.length===this.roofCount&&roofs.every(m=>m.coverTag===this.coverTag))return
    this.coverTag={};this.roofCount=roofs.length
    for(const m of roofs)m.coverTag=this.coverTag
    this.region=region;this.coverKey=id
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    gl.viewport(0,0,size,size)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    const {p,u}=this.depth
    gl.useProgram(p);gl.uniform3fv(u.rect,region);gl.uniform3fv(u.skyDir,[0,1,0])
    gl.uniform1f(u.rollFade,this.rollFade)
    for(const m of roofs)this.draw(m,true)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  async prepareCoverage(cam,visible){
    const [w,h]=dimensions(this.low,cam.w,cam.h)
    this.near=Math.max(.075,cam.dist*.00425)
    this.rollFade=smoothstepJS(.017,.046,cam.span/cam.h)
    try{await visibility(this,cam,visible,this.target('output',w,h,6),true)}
    catch{this.occlude=null}
  }
  render(world,cam,visible){
    const {w,h,span,dist}=cam,gl=this.gl
    // Once outside the northern courts, give buffers of the garden
    // back to the driver. A modest hysteresis prevents cache churn at
    // the boundary. Never release current views or hidden sun casters.
    const away=this.visitedGarden&&(cam.z> -231||Math.abs(cam.x)>226)
    if(cam.z< -333&&Math.abs(cam.x)<130)this.visitedGarden=true
    if(away)this.visitedGarden=false
    world.primeHill?.(cam,this)
    let limit=this.memory
    if(away){
      let active=0
      for(const m of world.loaded){
        if(m.stamp===world.frame)active+=m.data.byteLength+(m.index?.byteLength||0)
        else if(m.geo.z< -333&&Math.abs(m.geo.x)<130&&m.buffer)world.releaseBuffers(m,gl)
      }
      limit=Math.min(limit,active+12e6)
    }
    limit=turnLimit(this,world,cam,limit,away)
    world.evict(m=>world.releaseBuffers(m,gl),limit)
    const [W,H]=dimensions(this.low,w,h)
    if(this.canvas.width!==W||this.canvas.height!==H){this.canvas.width=W;this.canvas.height=H}
    this.near=Math.max(.075,cam.dist*.00425)
    const angle=this.dusk?1.13:.659,alt=this.dusk?.307:.558
    const sun=this.sun=[-Math.sin(angle)*Math.cos(alt),Math.sin(alt),Math.cos(angle)*Math.cos(alt)]
    // From ground level the visible subject may be a large court away.
    // Cover the eye and the far facade even when looking up from the steps.
    const reach=cam.walking?63:dist
    const height=cam.walking?10:cam.y
    const centerX=cam.eye[0]-reach*cam.c[0]-height*sun[0]/sun[1]
    const centerZ=cam.eye[2]-reach*cam.c[2]-height*sun[2]/sun[1]
    const radius=cam.walking?(this.dusk?152:111):clamp(span*Math.max(1,cam.aspect)*.871,this.dusk?43:11,this.dusk?720:633)
    // Snap the shadow projection to world texels so slow pans do not shift its sample grid.
    const width=2*radius, unit=width/this.res
    const snap=n=>Math.round(n/unit)*unit
    const rect=[snap(centerX),snap(centerZ),width]
    this.rollFade=smoothstepJS(.017,.046,span/h)
    const projects=shadowTest(rect,sun)
    const casters=visible.filter(m=>m.geo.cast&&(!m.bounds||projects(m.bounds)))
    const key=[this.dusk,this.rollFade,...rect].join(',')
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.skies[this.dusk])
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
    // Mesh identity includes the actual generation after asynchronous
    // upgrades. Tag the exact set rather than sorting a thousand numeric
    // keys into a string for every pointer move.
    if(this.key!==key||casters.length!==this.casterCount||casters.some(m=>m.shadowTag!==this.shadowTag)){
      this.shadowTag={};this.casterCount=casters.length
      for(const m of casters)m.shadowTag=this.shadowTag
      this.key=key;this.rect=rect
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb)
      gl.viewport(0,0,this.res,this.res);gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.useProgram(this.depth.p);gl.uniform3fv(this.depth.u.rect,rect);gl.uniform3fv(this.depth.u.skyDir,sun)
      gl.uniform1f(this.depth.u.rollFade,this.rollFade)
      gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.08,1.)
      for(const m of casters)if(!m.geo.leaves)this.draw(m,true,projects)
      const p=this.leafDepth
      gl.useProgram(p.p);gl.uniform3fv(p.u.rect,rect);gl.uniform3fv(p.u.skyDir,sun)
      gl.uniform1i(p.u.diffuse,0)
      for(const m of casters)if(m.geo.leaves)this.draw(m,true,projects)
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    if(this.wet||this.snow)this.shelter(cam,visible,this.dusk+' '+this.rollFade)
    const river=(1-smoothstepJS(202,258,span))*smoothstepJS(0,1,cam.eye[1])*
      Math.max(smoothstepJS(257,316,cam.z),smoothstepJS(275,335,Math.abs(cam.x)),smoothstepJS(370,431,-cam.z))
    const puddles=this.wet?(1-smoothstepJS(135,214,span))*(1-smoothstepJS(13,26,cam.y))*smoothstepJS(.1,1.2,cam.eye[1]):0
    // Use a small planar reflection inside the hall only when the floor
    // can be in frame. A separate, clipped pass reflects the actual posts.
    const floor=cam.courtInterior&&(cam.pitch>-.023||cam.y<12.9)&&cam.pitch+.51/cam.lens>0.
    const garden=cam.z< -385&&cam.z> -429&&Math.abs(Math.abs(cam.x)-53.5)<25&&span<56
    const palaceFloor=cam.lining?.id===7?cam.lining.y-(3.793-.019)*cam.lining.S:0
    const polished=palaceFloor>0&&cam.eye[1]>palaceFloor+.17&&
      cam.pitch+Math.atan((1-cam.vp)/cam.lens)>Math.atan2(cam.eye[1]-palaceFloor,Math.max(2.2,cam.dist+3.74))
    this.mirrorLevel=floor?8.48:polished?palaceFloor:garden?.095:river>0?-1.04:0
    const underSky=cam.pitch+.54/cam.lens>0||cam.eye[1]<1
    const mirror=cam.lining?(polished?1:0):cam.courtInterior?(floor?1:0):garden?(underSky?1:0):river>0?river:puddles
    // With the river plane at -1.04, only material 14 can sample the
    // reflection. The floor and puddle branches use different planes.
    // Main-pass coverage already accounts for cutouts and occlusion.
    // On emulated WebGL do the already-required coverage pass first.
    // This also skips reflection on changed cameras with no visible
    // water. The main pass reuses the exact same coverage by identity.
    const target=this.target('output',W,H,6)
    const rw=Math.max(1,Math.round(W*.422)),rh=Math.max(1,Math.round(H*.422))
    const riverPass=mirror&&this.mirrorLevel===-1.04
    const windows=riverPass?waterWindows(cam,visible,rw,rh):null
    const dryRiver=riverPass&&(windows?.length===0||this.occlude&&
      visibility(this,cam,visible,target)?.materials?.[M.water]===0)
    const ref=mirror&&!dryRiver?this.target('reflection',rw,rh,4):null
    if(away&&!ref&&this.reflection){
      const {color,depth,fb}=this.reflection
      gl.deleteFramebuffer(fb);gl.deleteTexture(color);gl.deleteTexture(depth)
      this.reflection=null
    }
    if(ref)this.pass(cam,visible,ref,true,0,windows)
    this.pass(cam,visible,target||{w:W,h:H,fb:null},false,ref?mirror:0)
    if(target){
      const back=(this.wet||this.snow||this.fountain)?this.target('still',W,H,8):null
      gl.bindFramebuffer(gl.FRAMEBUFFER,back?.fb??null);gl.viewport(0,0,W,H)
      gl.disable(gl.DEPTH_TEST)
      const {p,u}=this.finish
      gl.useProgram(p);gl.uniform1i(u.beauty,6);gl.uniform1i(u.depth,7)
      gl.uniform4f(u.lens,cam.aspect/cam.lens,1/cam.lens,this.near,span)
      gl.uniform4f(u.focus,dist,1,cam.dof||0,0)
      gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
  }
}
