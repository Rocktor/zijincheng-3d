import {Rain} from './rain.js'
import {SZ} from './materials.js'
import {clamp} from './geometry.js'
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
uniform float dusk;
${shared}
void main(){
  if(mirror.z<0.&&world.y<=-1.)discard;
  float m=material;
  vec4 src=texture(diffuse,vec3(uv,m));
  bool tree=m>=65.&&m<=66.;
  if(tree&&src.a<.39)discard;
  vec3 base=tint*src.rgb;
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
uniform sampler2DArray diffuse,maps;
uniform sampler2D reflected;
uniform sampler2DShadow shadow;
uniform vec3 eye,rect;
uniform vec4 env;
uniform vec3 mirror;
uniform float hasMaps,showers,carved;
${shared}
${weather}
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
  if(mirror.z<0.&&world.y<=-1.)discard;
  vec3 n=normalize(N+vec3(.00000001));
  vec3 L=skyDir;
  vec3 V=normalize(eye-world);
  vec4 albedo=texture(diffuse,vec3(uv,m),m==1.?.68:0.);
  if(m>=65.&&m<=66.&&albedo.a<.392)discard;
  vec3 tex=albedo.rgb;
  float rough=.76;
  float wet=0.,glaze=0.,brass=0.;
  vec3 base=tint*tex;

  bool ornate=m==17.||m==18.||m==19.||m==25.;
  if(carved>.5){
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
      if(m==68.)base*=vec3(.969,.942,.902);
      if(m==67.)base=mix(base,vec3(.445,.281,.136),smoothstep(.68,.84,spot)*.45);
      base+=vec3(.185,.162,.114)*smoothstep(.912,1.,spot)*.73;
    }else base*=vec3(.947,.98,1.08);
  }else if(m==6.||m==12.||m==28.||m==29.||m==70.){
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
    }
    if(m==6.||m==29.){
      rough=.394;
      vec2 grain=vec2(world.x+world.z*.684,world.y);
      float fibres=noise(grain*vec2(16.,1.388));
      base*=.844+.127*edge+.124*fibres;
    }
  }else if(m==20.||m>=65.&&m<=66.){
    base=mix(base,vec3(luma(base)),.18);
  }
  float light=lightAt(normalize(N+.00001));
  float sky=n.y*.5+.5,ndl=max(dot(n,L),0.);
  float view=clamp(dot(n,V),0.,1.);
  float spec=clamp(dot(n,normalize(L+V)),0.,1.);
  vec3 upColor=mix(vec3(.317,.403,.546),vec3(.236,.286,.46),dusk);
  vec3 bounce=mix(vec3(.336,.248,.215),vec3(.279,.158,.114),dusk);
  vec3 ambiance=mix(bounce,upColor,sky);
  vec3 solar=mix(vec3(1.13,.905,.675),vec3(1.591,.884,.402),dusk);
  // Less skylight reaches recessed doors and deep soffits than the outer court.
  float ambientCover=(m==8.||m==9.||m==10.||m==16.||m==29.)?.52:
      (m==7.||m==23.||m==24.||m==11.)?.924:(m==6.?.81:.955);
  vec3 irradiance=ambiance*mix(ambientCover,1.,light)+solar*(.024+.937*ndl)*light;
  vec3 lightBase=base*base;
  vec3 c=lightBase*irradiance*ao*ao;
  // Broad highlights on worn surfaces, tight highlights on glazed clay and lacquer.
  float shininess=2./max(.001,pow(rough,4.))-2.;
  float reflection=.028+pow(1.-view,5.)*.134;
  float power=mix(14.,min(shininess,128.),max(glaze,brass));
  float shine=(.007+reflection*.45)*(1.-rough*.646)*pow(spec,power);
  c+=solar*light*(.0047*pow(spec,16.)+shine*(.8+min(10.,power*.044)));
  if(glaze>.5){
    c+=light*vec3(.044,.044,.033)*pow(spec,9.)*(1.-smoothstep(.46,.8,dusk));
    c+=vec3(.014,.017,.022)*pow(1.-view,4.);
  }
  if(m==67.||m==68.){
    vec3 D=reflect(-V,n);
    vec3 reflectedSky=skyShade(D);
    float fr=.035+.25*pow(1.-view,3.);
    c+=fr*reflectedSky*reflectedSky*smoothstep(-.04,.15,D.y);
    c+=solar*.061*light*pow(spec,48.);
  }
  if(brass>.5){
    c+=vec3(.037,.038,.024)*pow(1.-view,3.);
    c+=solar*.121*light*pow(spec,48.);
  }
  if(m==20.||m>=65.&&m<=66.)c+=base*vec3(.041,.073,.013)*pow(max(0.,dot(-V,L)),3.);
  if(m==14.){
    float wave=noise(world.xz*vec2(1.03,6.78)+.1)*.5+noise(world.xz*vec2(1.17,3.12)+.6)*.45-.48;
    vec3 d=normalize(vec3(wave*.15,1.,(noise(world.xz*2.)-.5)*.118));
    vec3 sky=skyShade(reflect(-V,d));
    vec3 reflectedRGB=sky;
    if(mirror.z>0.){
      vec2 pos=gl_FragCoord.xy*mirror.xy+vec2(.009*wave,.022*wave+.0015*sin(world.z*11.));
      reflectedRGB=mix(sky,texture(reflected,clamp(pos,.002,.998)).rgb,mirror.z);
    }
    c=mix(vec3(.04,.116,.126)*(.46+.51*light),reflectedRGB*reflectedRGB,.38+.6*pow(1.-abs(d.y*V.y),4.));
    c+=solar*pow(max(0.,dot(d,normalize(L+V))),252.)*.575*light;
    c*=.956+.123*wave;
    float wide=smoothstep(.22,1.8,length(fwidth(world.xz)));
    c=mix(c,vec3(.101,.213,.217)*(.744+.25*light+.114*noise(world.xz*.034)),wide);
  }
  if(showers>.5){
    // Rain-darkened stone and a broad sky reflection on polished ledges.
    float flatness=smoothstep(.63,.94,n.y);
    float wetness=.53+.37*noise(world.xz*1.94+world.y*.26);
    float glazeWet=pow(1.-clamp(view,0.,1.),3.)*flatness;
    c=mix(c,base*base*ao*ao*(.26+.44*sky)*vec3(.85,.962,1.05),.38);
    c*=1.-.26*wetness;
    c+=vec3(.48,.64,.74)*glazeWet*wetness*.57;
    c+=vec3(.012,.013,.015)*wetness*pow(spec,11.);
  }
  // Soft highlight shoulder, slight aerial perspective.
  c=sqrt(max(c,vec3(.0001)));
  c=c*(1.+.131*c)/(1.+.161*c*c);
  float haze=1.-exp(-max(0.,distanceV-env.y)*env.z);
  vec3 farColor=mix(vec3(.754,.8,.842),vec3(.876,.707,.597),dusk);
  c=mix(c,farColor,min(.965,haze));
  frag=vec4(c,1.);
}`
const skyFS=`#version 300 es
precision highp float;
in vec2 st;
uniform vec3 rightV,upV,axis,skyDir;
uniform vec4 lens;
uniform float overview,rainSky;
out vec4 frag;
${weather}
void main(){
 vec3 D=normalize(-axis+rightV*(st.x/lens.x)+upV*((st.y-lens.z)/lens.y));
 vec3 sky=skyShade(D);
 vec3 paper=mix(vec3(.199,.276,.263),vec3(.787,.825,.792),clamp(st.y*.41+.56,0.,1.));
 paper+=.035*(noise(st*4.)-.5);
 sky=mix(sky,paper,overview);
 sky=mix(sky,vec3(.654,.704,.734)*(.74+dot(sky,vec3(.086,.19,.034))),rainSky*.84);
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
  c*=1.-min(.295,occlusion*.111);
  vec3 around=(texture(beauty,p+vec2(pixel.x,0.)).rgb+texture(beauty,p-vec2(pixel.x,0.)).rgb+
    texture(beauty,p+vec2(0.,pixel.y)).rgb+texture(beauty,p-vec2(0.,pixel.y)).rgb)/4.;
  float edge=clamp(length(c-around)*2.9-.089,0.,1.);
  c=mix(c,around,.084+.395*edge);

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
 const res=await fetch(new URL('./assets/'+name+'.webp',import.meta.url))
 if(!res.ok)throw Error('材质读取失败 '+name)
 const blob=await res.blob()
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
function program(gl,vs,fs){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s))
    gl.attachShader(p,s);gl.deleteShader(s)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
  const u={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const name=gl.getActiveUniform(p,i).name
    u[name]=gl.getUniformLocation(p,name)
  }
  return {p,u}
}
export class GPU{
  constructor(canvas,gl,assets,images){
    this.canvas=canvas;this.gl=gl
    this.low=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
    this.main=program(gl,mainVS,mainFS)
    this.reflected=program(gl,mainVS,reflectedFS)
    this.leafDepth=program(gl,leafDepthVS,leafDepthFS)
    this.depth=program(gl,shadowVS,shadowFS)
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
    this.memory=this.low?53000000:88000000
    this.backend='WebGL 2'
  }
  draw(mesh,depthOnly=false){
    const gl=this.gl
    if(!mesh.buffer){
      mesh.buffer=gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.STATIC_DRAW)
      mesh.vao=gl.createVertexArray();gl.bindVertexArray(mesh.vao)
      gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0)
      gl.vertexAttribPointer(1,2,gl.FLOAT,false,28,12)
      gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,28,20)
      gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,28,24)
      for(let i=0;i<4;i++)gl.enableVertexAttribArray(i)
    }else gl.bindVertexArray(mesh.vao)
    gl.drawArrays(gl.TRIANGLES,0,mesh.data.length/7)
  }
  uniforms(shader,cam,invert){
    const {p,u}=shader,gl=this.gl
    gl.useProgram(p)
    const dir=a=>invert?[a[0],-a[1],a[2]]:a
    gl.uniform3fv(u.rightV,dir(cam.a));gl.uniform3fv(u.upV,dir(cam.b));gl.uniform3fv(u.axis,dir(cam.c))
    gl.uniform4f(u.lens,2*cam.lens/cam.aspect,2*cam.lens,1-2*cam.vp,this.near)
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
  pass(cam,visible,out,invert,mirror){
    const gl=this.gl,{span,dist,eye}=cam
    gl.bindFramebuffer(gl.FRAMEBUFFER,out.fb)
    gl.viewport(0,0,out.w,out.h)
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const pass=invert?this.reflected:this.main
    this.uniforms(pass,cam,invert)
    const u=pass.u
    gl.uniform1f(u.rollFade,this.rollFade)
    gl.uniform3fv(u.eye,invert?[eye[0],-2.08-eye[1],eye[2]]:eye)
    gl.uniform3fv(u.rect,this.rect)
    gl.uniform1i(u.diffuse,0);gl.uniform1i(u.shadow,1);gl.uniform1i(u.maps,2)
    gl.uniform1f(u.showers,this.wet?1:0)
    gl.uniform1f(u.hasMaps,1-smoothstepJS(260,420,span))
    gl.uniform1i(u.reflected,mirror&&!invert?4:3)
    gl.uniform3f(u.mirror,1/out.w,1/out.h,invert?-1:mirror)
    gl.uniform4f(u.env,1/this.res,cam.walking?74:dist*.79,cam.walking?.00168:Math.min(.00238,.154/span),invert?0:1)
    let isCarved=false
    gl.uniform1f(u.carved,0)
    for(const m of visible){
      if(invert&&(!m.geo.cast||Math.hypot(m.geo.x-cam.x,m.geo.z-cam.z)>168+m.geo.r))continue
      if(isCarved!==!!m.geo.spout){isCarved=!isCarved;gl.uniform1f(u.carved,isCarved?1:0)}
      this.draw(m,true)
    }
    this.uniforms(this.sky,cam,invert);gl.uniform1f(this.sky.u.rainSky,this.wet?1:0);gl.uniform1f(this.sky.u.overview,clamp((span*Math.min(1,cam.aspect*1.57)-240)/411,0,1))
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
  }
  setRain(cam,visible,strong,time){
    if(!this.output||!this.still)return
    this.rain??=new Rain(this,program,skyVS)
    this.rain.stage(cam,visible,strong)
    this.rain.paint(time)
  }
  render(world,cam,visible){
    const {w,h,span,dist}=cam,gl=this.gl
    world.evict(m=>{
      if(m.buffer){gl.deleteBuffer(m.buffer);gl.deleteVertexArray(m.vao)}
    },this.memory)
    const ratio=devicePixelRatio||1
    // Allocate once per viewport. Never clear or resize the canvas on pointer release.
    const factor=Math.min(ratio*1.28,Math.sqrt((this.low?940000:1880000)/(w*h)),1.85)
    const W=Math.max(1,Math.round(w*factor)),H=Math.max(1,Math.round(h*factor))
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
    const radius=cam.walking?(this.dusk?152:111):clamp(span*Math.max(1,cam.aspect)*.871,this.dusk?64:32,this.dusk?720:633)
    // Snap the shadow projection to world texels so slow pans do not shift its sample grid.
    const width=2*radius, unit=width/this.res
    const snap=n=>Math.round(n/unit)*unit
    const rect=[snap(centerX),snap(centerZ),width]
    this.rollFade=smoothstepJS(.017,.046,span/h)
    const key=[this.dusk,this.rollFade,...rect,...visible.filter(t=>t.geo.cast).map(t=>t.geo.key*4+t.level).sort((a,b)=>a-b)].join(',')
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.skies[this.dusk])
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
    if(this.key!==key){
      this.key=key;this.rect=rect
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb)
      gl.viewport(0,0,this.res,this.res);gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.useProgram(this.depth.p);gl.uniform3fv(this.depth.u.rect,rect);gl.uniform3fv(this.depth.u.skyDir,sun)
      gl.uniform1f(this.depth.u.rollFade,this.rollFade)
      gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.08,1.)
      for(const m of visible)if(m.geo.cast&&!m.geo.leaves)this.draw(m,true)
      const p=this.leafDepth
      gl.useProgram(p.p);gl.uniform3fv(p.u.rect,rect);gl.uniform3fv(p.u.skyDir,sun)
      gl.uniform1i(p.u.diffuse,0)
      for(const m of visible)if(m.geo.cast&&m.geo.leaves)this.draw(m,true)
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    }
    const mirror=(1-smoothstepJS(202,258,span))*smoothstepJS(0,1,cam.eye[1])*
      Math.max(smoothstepJS(257,316,cam.z),smoothstepJS(275,335,Math.abs(cam.x)),smoothstepJS(370,431,-cam.z))
    const ref=mirror?this.target('reflection',Math.max(1,Math.round(W*.422)),Math.max(1,Math.round(H*.422)),4):null
    if(ref)this.pass(cam,visible,ref,true,0)
    const target=this.target('output',W,H,6)
    this.pass(cam,visible,target||{w:W,h:H,fb:null},false,ref?mirror:0)
    if(target){
      const back=this.wet?this.target('still',W,H,8):null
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
