// Qin'an hall. Separate raked and level rails. Rake follows the stepped
// platform in the journal plan, with each turned post on a vertical axis.
import {qinanGrid as q,qinRails} from './qinan-plan.js'
import {M,C,norm,sides,TAU} from './geometry.js'
import {arabesque} from './bridge-relief.js'
import {stair} from './stone.js'
import {vat} from './vessels.js'
const {cos,sin,PI,abs,hypot}=Math
const ivory=0xebe4d7,top=0xf7f0e0,base=0xe2dac9,dent=0xb9ac98,m=M.marble
import {finial} from './qinan-post.js'
function post(g,x,height=0,z=0){
 const l=g.level,Y=height,u=.218
 const [X,,Z,C,S]=g.tr,a=X+x*C-z*S,b=Z+x*S+z*C,yaw=Math.atan2(S,C)
 const rear=Math.abs(b-q.north)<.001
 const ind=Math.max(0,Math.round(Math.abs(a)/(q.half*2/15)-.5))
 // The dragon–bird rhythm and inward turn follow a published photo
 // study of the rear side. Elsewhere, the local order is an inference.
 const type=rear?[0,1,2,0][ind%4]:Math.round(Math.abs(a)+Math.abs(b)+.293)%2
 const outside=rear?PI:yaw
 const hand=a<0?-1:1
 g.box(x,Y,z,u,.916,u,ivory,m)
 if(!l)return
 g.box(x,Y+.056,z,.231,.094,.231,0xded6c9,m)
 g.box(x,Y+.901,z,.224,.027,.224,top,m)
 // The base visible from a distance is wholly enclosed by the detailed cap.
 g.lathe(x,Y+.928,z,[[0,.073],[.006,.076],[.332,.071],[.35,.044],[.358,0]],ivory,M.cloud,9)
 if(l>1)for(const v of sides)g.at(x,Y,z,v>0?0:PI,()=>{
   // Shallow, elongated recessed cartouche with turned shoulders.
   g.box(0,.152,.109,.108,.669,.0027,0xd1c7bd,m)
   for(const s of sides){
     g.box(.057*s,.148,.111,.009,.657,.008,top,m)
     g.box(.044*s,.155,.111,.004,.625,.005,0xe5ddd0,m)
     const p=(x,y)=>[x*s,y,.112]
     g.line([p(.057,.805),p(.046,.81),p(.044,.824),p(.03,.832),p(.015,.836),p(0,.841)],.0044,top,m,4)
     g.line([p(.044,.78),p(.035,.787),p(.032,.798),p(.018,.804),p(0,.805)],.0021,base,m,4)
   }
 })
 const angle=outside-yaw-.25*hand
 g.piece('龙凤望柱头',x,Y+1.113,z,.248,angle,(m,l)=>finial(m,l,type,hand),.254,15,10)
 const form=g.pieces.at(-1)
 form.detailKey=type?'fengpost':'finial'
 form.form=type
 form.finial=true
}
function railPanel(g,w,k,water=false,short=false,open=true){
 const l=g.level,H=w*.5
 function band(h,r,d,c=top,mat=m,left=-H+.093,right=H-.093){
   const p=(x,t,v)=>[x,h+r*t+k*x,d*v/2]
   for(let v of sides){
     g.quad(p(left,1,v),p(right,1,v),p(right,0,v),p(left,0,v),c,mat,[0,0,1,1],[1,1,.91,.91],[0,0,v])
   }
   if(!l)return
   for(let u of sides)g.quad(p(left,+(u>0),1),p(right,+(u>0),1),p(right,+(u>0),-1),p(left,+(u>0),-1),c,m,[0,0,w,.112],u>0?1:.68,norm([-u*k,u,0]))
 }
 if(!l){band(.009,.85,.16,ivory,M.rail);return}
 band(.007,.133,.317,base,m,-H,H)
 band(.133,.42,.151,ivory)
 band(.531,.061,.198)
 band(.766,.095,.174)
 if(l===2){
   band(.143,.026,.189);band(.56,.051,.177)
   band(.823,.049,.132)
   band(.763,.028,.189)
 }
 const D=w-.237
 // A real gap runs through the upper balustrade above the relief.
 for(const t of (open?[0]:[-.251,.251])){
   const X=t*w,U=k*X
   g.lathe(X,.582+U,0,[[0,.113],[.039,.096],[.065,.069],[.097,.056],
      [.127,.061],[.15,.097],[.168,.112],[.198,.115]],ivory,m,l>1?11:6,.731)
   if(l===2)for(let v of sides){
     g.rod([X,.67+U,0],[X+v*.122,.724+U+v*k*.122,0],.041,top,m,6,.059)
     g.rod([X+v*.076,.724+U+v*.076*k,0],[X+.19*v,U+.772+v*.19*k,0],.037,ivory,m,6,.032)
   }
 }
 if(short)return
 for(const t of sides){
   const a=Math.atan2(g.tr[4],g.tr[3])
   g.piece(water?'双龙戏水栏板':'穿花龙栏板',0,.348,.076*t,hypot(w,w*k)/2+.04,t<0?PI:0,(m,l)=>arabesque(m,l,D,k*t,water),water?.462:.22,11,10)
   g.pieces.at(-1).reliefNormal=[-sin(a)*t,cos(a)*t]
 }
}
function endStone(g,u,base){
 // Termination carved as a descending string of cloud scrolls.
 for(const v of sides){
   const z=v*.079
   for(let j=0;j<3;j++){
      const x=u*(.146+j*.242),y=base+.466-j*.132
      let last
      const steps=g.level===2?24:12
      for(let i=0;i<=steps;i++){
        const t=i/steps,a=TAU*1.23*t-.837,r=.151*(1-t*.904)
        const p=[x+u*r*cos(a),y+r*sin(a),z]
        if(last)g.rod(last,p,.031,top,m,6,.029)
        last=p
      }
      if(v<0)continue
      g.oval(x,y,0,.164,.163,.102,ivory,m,10)
      g.box(x,base-.135,0,.263,.119+y-base,.188,ivory,m)
   }
 }
}
function descend(g,x,z,rot,w,run,main){
 const drop=q.h-.072,k=-drop/run
 stair(g,x,q.h,z,w,drop,run,{rot,center:main?1.656:0,rails:false,s:.693,step:.163,reliefs:[[4,false]],owner:10})
 g.at(x,q.h,z,rot,()=>{
   const N=main?4:3,L=run/(N+.58)
   for(let v of sides){
     g.at(v*w*.5,0,0,-PI/2*v,()=>{
       for(let i=0;i<N;i++){
         const a=L*(i+.5),d=L*(i+1)
         g.at(-v*a,.15+k*a,0,0,()=>railPanel(g,L,-k*v))
         post(g,-v*d,.15+k*d)
       }
       if(g.level)g.at(-v*L*N,.15+k*L*N,0,0,()=>endStone(g,-v,-.088))
     })
   }
 })
}
// The ledges turn with the footprint. Two overlapping rectangular plinths
// would leave a seam under the porch and a cornice across the top step.
function foundation(g){
 const a=q.apron,b=q.half
 const outline=[[-b,q.north],[b,q.north],[b,q.south],[a,q.south],[a,q.front],[-a,q.front],[-a,q.south],[-b,q.south]]
 const l=g.level
 const rows=l?[[.054,.199],[.173,.199],[.215,.156],[.284,.175],[.328,.179],
  [.39,.157],[.453,.116],[.507,.06],[.553,.109],[.591,.106],[.649,.043],[.989,.051],
  [1.064,.112],[1.113,.111],[1.155,.075],[1.238,.137],[1.31,.168],[1.394,.146],[1.443,.116],
  [1.525,.195],[1.609,.209],[1.655,.161],[1.727,.206],[1.946,.201],[q.h,.183]]:[[.06,.13],[q.h,.14]]
 const coords=outline.map(([x,z],i)=>{
   const [a,b]=outline[(i+7)%8],[c,d]=outline[(i+1)%8]
   const dx=Math.sign(d-b),dz=Math.sign(a-c)
   return rows.map(([y,u])=>[x+u*dx,y,z+u*dz])
 })
 for(let i=0;i<8;i++){
   const A=coords[i],B=coords[(i+1)%8],dx=B[0][0]-A[0][0],dz=B[0][2]-A[0][2]
   const w=hypot(dx,dz)
   for(let j=1;j<A.length;j++){
      const [y,u]=rows[j],[a,v]=rows[j-1]
      const p=j%6
      const N=norm([dz/w,(v-u)/(y-a),-dx/w])
      const uv=[0,0,w/2.248,(y-a)/1.604]
      g.quad(A[j],B[j],B[j-1],A[j-1],j===11?0xe6dbca:p===2?base:ivory,m,uv,[.992,.992,.922,.922],N)
   }
 }
 const cap=(x,z,u)=>g.quad([-x,q.h,z],[x,q.h,z],[x,q.h,u],[-x,q.h,u],top,M.stone,[0,0,x/1.368,(u-z)/1.728],1,[0,1,0])
 cap(b+.183,q.north-.183,q.south+.183)
 cap(a+.183,q.south+.183,q.front+.183)
 if(l)for(let v of sides)for(let [w,z] of [[b,q.north],[b,q.south],[a,q.front]]){
    g.box(v*w,.529,z,.32,.694,.32,top,m)
    g.box(v*w,.564,z,.365,.051,.365,base,m)
 }
}
export function qinanStone(world){
 world.add('钦安殿月台',0,-398,19.611,10,g=>{
   foundation(g)
   const posts=new Set()
   for(let {x,z,w,yaw,short,water} of qinRails)g.at(x,q.h,z,yaw,()=>{
     railPanel(g,w,0,water,short)
     for(let v of sides){
        const X=v*w*.5
        const key=Math.round((x+cos(yaw)*X)*1e3)+':'+Math.round((z+sin(yaw)*X)*1e3)
        if(!posts.has(key)){post(g,X);posts.add(key)}
     }
   })
   descend(g,0,q.front,0,q.mainHalf*2,q.mainRun,true)
   for(let v of sides){
     descend(g,v*q.apron,q.side,-v*PI/2,q.sideHalf*2,q.sideRun,false)
     vat(g,v*(q.apron+.853),.068,q.front+.314,false,.715,{angle:.37*v,id:10,code:v>0?'qinan-east':'qinan-west'})
   }
 },{range:.675,y:1.92})
}
