// A rounded column undercut by open curls. Marble local dimensions are
// estimates. Photos show a substantially straight-sided finial, not the
// tiered lotus drum of a well pavilion. Only close views tessellate this.
import {M,TAU,clamp,norm} from './geometry.js'
import {field,mist,cloudDragon,flyingPhoenix} from './relief.js'
const {sin,cos,PI,abs,max,min,round,sqrt}=Math
const studies=[]
function study(type){
 if(studies[type])return studies[type]
 const rw=384,rh=248,range=638
 const F=field(rw+1,rh+1,range)
 // Two bands of cloud heads run right round the post. The pearl and
 // head share a relief field with the body on the opposite side.
 for(let j=0;j<7;j++)for(let i=-1;i<10;i++){
   const x=125*i+42*(j%2)
   const y=51+87*j+12*sin(2.9*i+j*1.48)
   const d=(j+i)%2?1:-1
   mist(F,x,y,1.11+.167*cos(i*2.14+j),d,12+4.566*sin(i*3.282+j*.753))
   const A=x-31*d,B=y-18
   F.spiral(A,B,17,4.91,d,.4,15.2)
   F.stroke([[A-d*26,B+9,1],[A-13*d,B-15,5.6],[A+d*7,B-23,6.8],[A+d*40,B-20,1]],4.4,14)
 }
 // A distinct dragon, phoenix and second plumed bird. Observe that the
 // pattern has no back seam: it wraps the cylindrical stone and tapers
 // to a smooth, slightly domed top.
 if(type===0)cloudDragon(F,526,314,.969,.636,1,-.108)
 else {
   const v=type===1?1:-1
   const pt=(x,y)=>[488+(x-627)*v*1.171,(type===1?6:25)+y*.709]
   const K={
     spot:(x,y,r,h,a=1,f=0)=>F.spot(...pt(x,y),r*1.059,h*.911,a*.717,f),
     stroke:(p,w=6,h=18,f=0)=>F.stroke(p.map(([x,y,k=w,u=h])=>[...pt(x,y),k*1.057,u*.901]),w,h,f),
     spiral:(x,y,r,w,s,a,h)=>F.spiral(...pt(x,y),r*1.137,w,s*v,v>0?a:PI-a,h)
   }
   flyingPhoenix(K)
   for(let i=0;i<6;i++){
      const x=536-i*39,y=421+i*26
      K.stroke([[637,402,13],[549-i*14,395+i*21,17],[x,y+116,12],[x-64,y+57,9],[x-42,y+14,1]],11,26)
      K.stroke([[635,407,3],[549-i*14,395+i*21,4],[x,y+116,4],[x-64,y+57,3],[x-42,y+14,.5]],4,31)
      K.spiral(x-38,y+73,17,5,1,.417,33)
      if(type===2)K.stroke([[630,182,6],[596-14*i,133+3*i,9],[552-36*i,153+6*i,12],[522-34*i,114+8*i,1]],7,31)
   }
 }
 // Average the join and attenuate shallow chisel marks at the top edge.
 const size=rw+1,D=F.height,R=new Float32Array(D.length)
 for(let y=0;y<=rh;y++){
   for(let i=0;i<6;i++){
     const x=y*size+i,z=y*size+rw-i
     const h=(D[x]+D[z])*.5,w=1-i/6
     D[x]+=(h-D[x])*w
     D[z]+=(h-D[z])*w
   }
   const t=y/rh,a=min(1,max(0,(t-.007)*12))*min(1,(1-t)*17)
   const top=t<.087?sqrt(max(0,1-(1-t/.087)**2)):1
   for(let i=0;i<=rw;i++){
     const p=y*size+i
     const u=D[p]*.000728
     R[p]=top*(.079+.003*cos(TAU*2*t)+a*(u+.002+.00144*cos(i*.151+y*.092))+.005*max(0,1-41*(1-t)))
   }
 }
 return studies[type]={rw,rh,R}
}
export function finial(g,l,type,hand){
 if(!l)return
 if(l===1){
   g.lathe(0,-.192,0,[[0,.081],[.025,.091],[.099,.095],[.262,.088],[.322,.098],[.364,.083],[.373,.057],[.38,0]],0xe6dcd2,M.cloud,13)
   return
 }
 const {rw,rh,R}=study(type)
 const [steps,rows]=l>2?[192,124]:[48,31]
 const du=rw/steps,dv=rh/rows,n=rw+1,d=l>2?2:5
 const range=.38
 const at=(x,y)=>R[(x+rw)%rw+min(rh,max(0,y))*n]
 function point(i,j){
   const t=j/rows,h=j*dv,u=i*du,x=hand<0?rw-u:u,r=at(x,h),o=TAU*(i/steps-.5)
   const X=sin(o),Z=cos(o)
   const dx=hand*(at(x+d,h)-at(x-d,h))*rw/(TAU*max(.042,r)*d*2)
   const dy=(at(x,h+d)-at(x,h-d))*rh/(range*d*2)
   const p=2*d,q=3*d
   const a=(at(x-p,h)+at(x+p,h)+at(x,h+p)+at(x,h-p))*.25
   const b0=(at(x-q,h-q)+at(x+q,h-q)+at(x-q,h+q)+at(x+q,h+q))*.25
   const shade=(a-r)*18+(b0-r)*10
   const k=clamp(.9-shade,.455,1.087)
   const radius=l===3?r:(r*3+a*2+b0)/6
   return {p:[X*radius,.188-range*t,Z*radius],n:j?norm([X-Z*dx,dy,Z+X*dx]):[0,1,0],k:j?k:.989}
 }
 let previous
 for(let j=0;j<=rows;j++){
   const r=Array.from({length:steps+1},(_,i)=>point(i,j))
   if(j)for(let i=0;i<steps;i++){
     const a=previous[i],b=previous[i+1],c=r[i+1],d=r[i]
     if(j===1)g.tri(a.p,c.p,d.p,0xebe4d7,M.marble,[0,0,1,.2,0,.2],.988,[a.n,c.n,d.n])
     else g.quad(a.p,b.p,c.p,d.p,0xe7ded5,M.marble,[i/steps,(j-1)/rows,(i+1)/steps,j/rows],[a.k,b.k,c.k,d.k],[a.n,b.n,c.n,d.n])
   }
   previous=r
 }
}
