import {studFace} from './tablet-mounts.js'
// Gates across the Inner Golden River. Outside means the approach from
// Wenhua / Wuying. Local +Z faces the outside. Both plaza ramps flare south.
// The two documented approach lengths are in plan, not along the incline.
import {M,C,sides,norm,rng} from './geometry.js'
import {part,light} from './wings.js'
import {hall} from './halls.js'
import {plaque} from './tablet.js'
import {rail} from './stone.js'
import {tree} from './arbor.js'
const {PI,abs}=Math
const stone=0xdbd0bd,white=0xeee4d4,panel=0xa7392c,shade=0x81241c,ash=0x756e6a
const S=M.stone,P=M.marble,W=M.wood
export const approach={height:2.62,length:17.75,depth:13.146,half:13.493,width:21.978,plaza:[29.9,28.367]}
const {height:H,length:R,depth:T,half:B,width:top}=approach
const mid=390.11
const span=[4.338,4.655,6.354,4.655,4.338]
const z0=4.675,scale=.624
function landing(g){
 g.box(0,.001,0,B*2-.203,H-.214,T-.14,ash,M.bond,1.725)
 g.box(0,.033,0,B*2,.369,T+.035,0xb6aca0,S,1.75)
 g.box(0,H-.373,0,B*2,.167,T-.012,0x918578,S,2.63)
 g.box(0,H-.219,0,B*2+.076,.219,T,stone,P,1.84)
 for(let u of sides)for(let v of sides){
   const l=top/2-.237
   rail(g,[u*l,H,v*T/2],[u*B,H,v*T/2],{s:.924,gap:2.74,skip:1})
   rail(g,[u*B,H,v*T/2],[u*B,H,v*4.68],{s:.914,gap:2.818})
 }
}
// The risers of a staircase would be a serious error here. Make the flat
// facets and shallow transverse ridges a continuous nonuniform incline.
function incline(g,idx,out){
 const width=out?top:approach.plaza[idx]
 const south=out?(idx?1:-1):(idx?-1:1)
 const flare=width-top,Y=.128,K=H-Y
 const point=(v,t,b=0,a=0)=>[v*(top*.5+(v===south?t*flare:0)-a),H-K*t+b,R*t]
 const n=norm([0,R,K])
 const l=g.level,N=l>1?108:l?54:1
 for(let i=0;i<N;i++){
   const t=i/N,u=(i+1)/N
   const mesh=(a,b,p,q,color)=>{
     const L=top+a*flare,V=top+b*flare,X=south<0?(L-top):0,Z=south<0?(V-top):0
     g.quad(point(-1,a,p,.464),point(1,a,p,.464),point(1,b,q,.464),point(-1,b,q,.464),color,S,
       [-X/2.654,a*R/1.92,(L-X)/2.654,a*R/1.92,(V-Z)/2.654,b*R/1.92,-Z/2.654,b*R/1.92],1,n)
   }
   if(l){
     const v=t+.821/N
     mesh(t,v,0,.012,l>1&&i%7===1?0xb3a89e:0xb8aea3)
     mesh(v,u,.012,0,l>1?0x968b7e:0xaba091)
   }else mesh(0,1,0,0,0xb6ac9f)
 }
 for(let v of sides){
   const A=point(v,0),D=point(v,1),L=[A[0],.003,0],K=[D[0],.003,R],U=norm([v*R,0,v===south?-flare:0])
   const q=point(v,0,0,.465),o=point(v,1,0,.465)
   g.quad(A,D,K,L,0x8f857b,M.bond,[0,0,R/2.16,0,R/2.16,Y/2.16,0,H/2.16],.923,U)
   g.quad(A,D,o,q,stone,P,[0,0,R/1.848,.356],1,n)
   if(l){
     const a=point(v,0,.027,-.022),b=point(v,1,.027,-.022)
     g.quad(a,b,point(v,1,.027,.447),point(v,0,.027,.447),white,P,[0,0,R/1.673,.24],1,n)
     g.quad(a,b,point(v,1,-.143,-.022),point(v,0,-.143,-.022),0xb4a696,S,[0,0,R/1.673,.21],1,U)
   }
   rail(g,point(v,1,.027,.237),point(v,0,.027,.237),{s:.922,gap:2.359,skip:1})
 }
 g.quad(point(-1,1),point(1,1),point(1,1,-.112),point(-1,1,-.112),stone,P,[0,0,width/2.56,.069],1,[0,0,1])
}
function endBay(g,x,w,h){
 const win=w-.577,Y=h*.242,A=h*.783,B=h-.157
 const line=(u,y,z,s,b,t,c)=>g.box(x+u,y,z,s,b,t,c,W,.905)
 // One broad light over six red casements, with the sill in grey brick.
 g.box(x,0,0,w,Y,.561,0xb5afa5,M.bond,1.372)
 g.box(x,Y-.116,0,w,.146,.673,0xb6ada3,S,1.112)
 line(0,Y,-.042,w,h-Y,.258,shade)
 const pane=(a,b,u,v,k,r)=>{
   g.quad([x+a-u/2,b+v,.104],[x+a+u/2,b+v,.104],[x+a+u/2,b,.104],[x+a-u/2,b,.104],C.white,M.linghua,[0,0,k,r],.921,[0,0,1])
 }
 for(let i=0;i<6;i++){
   const u=win*(i-2.5)/6
   pane(u,Y+.138,win/6-.083,A-Y-.228,.491,1.587)
   if(g.level)line(u-win/12,Y,.103,.096,A-Y,.138,panel)
 }
 pane(0,A+.103,win-.053,B-A-.141,2.916,.594)
 for(let y of [Y,A-.061,A+.023,B-.013])line(0,y,.105,win+.136,.102,.163,panel)
 for(const v of sides)line(v*win*.5,Y,.107,.137,h-Y,.158,panel)
}
// The doors are under the ridge, not on the outer line of posts. The
// tablet hangs above the four hexagonal pins facing the outside approach.
function middle(g,x,w,h,id,central,leaves){
 const X=w*(central?.417:.422),H=h*(central?.776:.737)
 const t=w/2-X
 for(const v of sides){
   g.box(x+v*(X+t/2),0,0,t,H,.457,panel,W)
   g.box(x+v*X,.093,.036,.193,H-.034,.61,shade,W)
   if(g.level){
     const a=x+v*(X+t*.5),b=t-.261
     for(const j of sides)g.box(a+j*b*.5,.283,.234,.019,H-.638,.022,0xc99050,M.bronze)
     for(let y of [.29,H*.338,H-.366])g.box(a,y,.236,b,.018,.027,0xab834d,M.bronze)
   }
 }
 g.box(x,H-.023,0,w,h-H+.413,.433,panel,W,1.63)
 g.box(x,H-.037,.123,2*X+.376,.296,.481,shade,W)
 g.box(x,H+.283,.082,w,.171,.369,C.white,M.beam)
 for(let j=0;j<4;j++){
   const b=x+X*(j-1.5)*.507,y=H+.117
   g.rod([b,y,-.321],[b,y,.509],.124,shade,W,6)
   g.rod([b,y,.501],[b,y,.541],.134,0xc79856,M.bronze,6)
   studFace(g,b,y,.541,.134,6,panel,0xc79856)
 }
 // A documentary view of the closed outside face and the horizontal bar
 // inside. Access at a closed leaf is intentionally blocked.
 g.at(x,.028,0,0,()=>leaves(g,2*X-.155,H-.092,false,true,true))
 if(g.level)for(let u of [-1,1]){
   g.box(x+u*X*.5,.21,-.218,X-.065,.271,.133,0x9e652d,M.bronze)
   g.box(x+u*X*.5,1.138,-.227,X-.027,.124,.14,0x71231e,M.wood)
   for(let b of [-1,1])g.box(x+u*X*.5+b*(X/2-.144),.338,-.181,.134,H-.397,.147,shade,W)
 }
 if(central)plaque(g,id===33?28:29,x,H+(id===33?1.012:1.054),id===33?.621:.492)
}
const bayWall=(id,leaves)=>(g,plan,post)=>{
 const {X,Z,D,W:w,plinth:y,h,H,r,s,xx}=plan
 g.box(0,0,0,w+1.763,y,D+2.128,0xdbd0be,S,1.748)
 g.at(0,y,0,0,()=>{
   for(let x of X){
     for(let z of Z)post(g,x,z,0,h+.07,r,g.level,C.post)
     if(g.level){
       g.box(x,h+.059,0,.466,h*.139,D,C.white,M.beam)
       g.box(x,h+.613,0,.617,.219,D,C.white,M.brocade)
     }
   }
   for(let [i,u] of xx.entries()){
     const x=X[i]+u/2,v=i>1?1:-1
     if(i===0||i===4){
       for(let t of sides)g.at(x,0,t*D/2,t>0?0:PI,()=>endBay(g,0,u,h))
       g.box(v*(w/2-.031),0,0,.469,h+.219,D,0xbb392c,M.plaster,2.661)
       g.box(v*(w/2-.033),0,0,.484,1.089,D,0xa59484,M.bond,1.453)
       const side=X[i?4:1]
       for(let t of sides)g.at(side,0,t*D*.25,PI*.5*v,()=>{
         if(id===34&&t<0){
           const a=D*.25-.776
           for(const j of sides)g.box(j*(.776+a*.5),0,0,a,h,.376,panel,W,1.616)
           g.box(0,2.806,0,1.564,h-2.811,.376,panel,W)
           g.box(0,.061,0,1.54,2.744,.16,0x902819,W)
           for(let j of sides){
             g.box(j*.713,.037,.073,.092,2.774,.109,0x6c2119,W)
             if(g.level)g.oval(j*.124,1.216,.129,.056,.061,.036,0xb09061,M.bronze,7)
           }
         }else g.box(0,0,0,D/2,h,.249,0xb53829,M.plaster,2.215)
       })
     }else middle(g,x,u,h,id,i===2,leaves)
     for(const v of sides)g.box(x,h+.988,v*D*.25,u,.16,D*.5-.077,C.white,M.agedCeiling,2.51)
   }
 })
}
function squareRoof(g,id,leaves){
 hall(g,{w:24.34,d:9.35,scale,n:span,m:2,eave:6.829,height:11.43,
  edge:2.149,plinth:.071,radius:.287,kind:'gable',ornament:1.059,beasts:5,
  portico:false,screen:bayWall(id,leaves),gilding:-1})
}
export function plazaGates(world,leaves){
 for(let v of sides){
   const id=v===1?33:34,idx=id-33,x=v*105,angle=-v*PI/2,title=v===1?'协和门':'熙和门'
   part(world,id,title,x,mid,19.541,7.151,g=>g.at(0,H,0,0,()=>squareRoof(g,id,leaves)),angle,.795)
   part(world,id,title+'台基',x,mid,16.026,2.071,landing,angle,.487)
   for(let u of sides){
     const f=u===1,c=(T+R)/2
     part(world,id,title+(f?'外慢道':'广场慢道'),x+u*v*c,mid,23.044,1.732,
       g=>g.at(0,0,-R/2,0,()=>incline(g,idx,f)),angle+(f?0:PI),.567)
   }
   const foot=105+T/2+R
   for(let i=0;i<3;i++)for(let j of sides){
      const X=v*(foot+.841+i*5.753),Z=mid+j*(i===2?5.204:5.286)
      part(world,id,title+'引路灯',X,Z,1.811,1.386,g=>light(g,0,0,id),0,.583)
   }
 }
}
