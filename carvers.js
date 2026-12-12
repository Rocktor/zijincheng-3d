// Openwork below the front architrave in the Ningshou precinct.
// Use one shallow cast ribbon with continuous edges in place of a solid
// painted triangle. Each piece is refined separately as the camera nears.
import {M,sides,TAU,norm} from './geometry.js'
const {cos,sin,hypot,min,max,abs,PI}=Math
const old=0x967244,mid=0xd7a65f,hi=0xf5d48a,dark=0x5f4124
function openwork(g,l,d,s,plate){
 const p=(a,b,h)=>[a*d*s,-b*s,h*s]
 const flat=l===0
 function strand(line,r,col=mid,h=.065,edge=true){
   let prev=null
   for(let i=0;i<line.length;i++){
     const [x,y,k=1]=line[i]
     const A=line[i-1]||line[i],B=line[i+1]||line[i]
     const x1=B[0]-A[0],y1=B[1]-A[1],L=r*k/(hypot(x1,y1)||1)
     const U=x1*L,V=y1*L
     const a=p(x-V,y+U,h),b=p(x+V,y-U,h),t=p(x,y,flat?h:h+r*k*.643)
     const a0=p(x-V,y+U,-.091),b0=p(x+V,y-U,-.091)
     if(prev){
       const [A,B,T,C,D]=prev
       if(flat)g.quad(A,B,b,a,col,M.foil,undefined,1,[0,0,1])
       else{
         const n=norm([-d*y1,x1*-1,hypot(x1,y1)*1.39])
         g.quad(A,T,t,a,col,M.foil,undefined,1,n)
         g.quad(T,B,b,t,col,M.foil,undefined,.953,[-n[0],-n[1],n[2]])
         if(l>1||edge){
           g.quad(A,a,a0,C,old,M.bronze)
           g.quad(b,B,D,b0,old,M.bronze)
           g.quad(C,D,b0,a0,old,M.foil,undefined,1,[0,0,-1])
         }
       }
     }
     prev=[a,b,t,a0,b0]
   }
 }
 function curl(x,y,a,b,ang,turn=1,c=mid,r=.03,h=.082){
   const n=flat?7:l===1?12:21
   const pts=Array.from({length:n+1},(_,i)=>{
     const u=i/n,t=ang+turn*u*TAU*1.105,f=1-u*.887
     return [x+a*f*cos(t),y+b*f*sin(t),.782+.382*sin(u*PI)]
   })
   strand(pts,r,c,h,false)
   if(l>1)g.oval(...p(...pts[n].slice(0,2),h+.022),s*r*1.38,s*r*1.47,s*r*.714,c,M.foil,7)
 }
 if(plate){
   // Positive and negative areas of the small gilt taohuan.
   strand([[.016,.267],[.047,.191],[.178,.056],[.439,.096],[.612,.208],[.703,.334],[.659,.524],[.528,.677],[.178,.666],[.066,.552],[.016,.267]],.037,old,.036)
   curl(.292,.308,.218,.209,.12,1,mid,.048)
   curl(.542,.476,.165,.107,-1.315,-1,hi,.036)
   if(l>0){
     strand([[.091,.162],[.222,.214],[.35,.247],[.503,.404],[.481,.503],[.383,.562],[.26,.507],[.174,.461],[.11,.577]],.032,hi,.094)
     const x=.276,y=.465
     g.oval(...p(x,y,.121),.061*s,.045*s,.058*s,mid,M.foil,8)
     g.oval(...p(x,y-.023,.178),.019*s,.017*s,.014*s,dark,M.bronze,6)
   }
   return
 }
 const rim=[[.148,.008],[.181,.979],[.312,1.008],[.396,.956],[.505,.967],[.577,.839],
   [.751,.867],[.915,.816],[1.063,.729],[1.402,.716],[1.588,.641],[1.775,.539],
   [1.919,.521],[1.991,.615],[2.222,.609],[2.364,.501],[2.414,.343],
   [2.386,.219],[2.254,.117],[1.977,.051],[.158,.051]]
 strand(rim,.061,old,.022)
 strand(rim.slice(1,-2),.022,hi,.102)
 curl(2.127,.355,.237,.222,PI*.07,1,hi,.052)
 curl(.578,.413,.298,.239,PI*.43,-1,mid,.053)
 strand([[.279,.767],[.587,.687],[.852,.412],[1.084,.262],[1.332,.244],[1.485,.4],[1.561,.459],[1.798,.448],[1.971,.205]],.072,mid,.116)
 if(!l)return
 // Looped tail, two feet and the crest which curls behind the cheek.
 curl(1.254,.464,.228,.195,2.759,1,hi,.033,.129)
 curl(.435,.749,.172,.121,-1.538,1,mid,.032,.11)
 curl(1.719,.254,.157,.142,1.228,-1,hi,.043,.121)
 strand([[.327,.117,.16],[.421,.231],[.659,.204],[.762,.263],[.885,.178],[1.21,.102,.195]],.037,hi,.132)
 strand([[.393,.168,.27],[.887,.133],[1.07,.273],[1.166,.353,.121]],.029,mid,.142)
 const oval=(x,y,z,a,b,c,t)=>g.oval(...p(x,y,z),a*s,b*s,c*s,t,M.foil,l>1?9:6)
 oval(.721,.493,.153,.163,.096,.069,mid)
 oval(.884,.526,.153,.086,.048,.042,hi)
 oval(.788,.467,.215,.05,.039,.031,hi)
 oval(.797,.468,.249,.022,.017,.009,dark)
 for(const x of [.943,1.398]){
   strand([[x,.303],[x+.088,.437],[x+.033,.554],[x+.124,.625]],.035,mid,.148)
   for(let k=-1;k<=1;k++)
    strand([[x+.113,.616],[x+.152+.023*k,.615+.06*k],[x+.184+.049*k,.569+.039*k,.23]],.014,hi,.173)
 }
 if(l>1){
   for(let k=0;k<8;k++)strand([[.944+.102*k,.351],[.99+.105*k,.286],[1.03+.105*k,.354]],.013,hi,.183,false)
   strand([[.823,.587],[.674,.619],[.572,.514],[.419,.504],[.367,.565,.23]],.023,hi,.169)
   strand([[.883,.56],[.977,.581],[1.102,.683],[1.329,.644],[1.418,.558,.15]],.014,hi,.173)
 }
}
export function gildedBrace(g,x,y,z,dir,s){
 // A visible gold return anchors the filigree to the post.
 const pin=0x9f7443
 g.box(x+dir*.305*s,y-.876*s,z,.278*s,.905*s,.183*s,pin,M.foil)
 if(!g.level)return
 g.piece('镂空云龙雀替',x+dir*1.178*s,y-.471*s,z,1.462*s,0,(m,l)=>{
   m.at(-dir*1.178*s,.471*s,0,0,()=>openwork(m,l,dir,s,false))
 },1.42*s,1.86)
}
export function taohuan(g,span,Z,Y,s){
 const n=max(2,Math.round((span-.658*s)/(.946*s)))
 const W=(span-.66*s)/n
 // A dark recess separates the gold carvings from the eaves brackets.
 g.box(0,Y,Z,span-.37*s,.944*s,.143*s,0x492e26,M.wood,.978)
 if(!g.level)return
 g.piece('镂空云龙套环',0,Y+.438*s,Z+.127*s,span*.53,0,(m,l)=>{
  for(let j=0;j<n;j++){
   const x=W*(j+.5-n/2)
   m.box(x-W*.499,-.447*s,0,.092*s,.934*s,.167*s,0x603420,M.wood)
   m.at(x-W*.365,.372*s,0,0,()=>openwork(m,min(l,2),1,min(W,s*1.063),true))
  }
 },s*.871,7.44)
}
