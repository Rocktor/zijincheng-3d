// Qin'an Hall. The 2004 survey and the supplementary column-head
// measurements of 2013 describe different storeys. The current south
// annexe is separately framed and has its own cross doors and stairs.
import {C,M,TAU,sides,norm,sub,cross} from './geometry.js'
import {belt,plaque,hexi} from './halls.js'
import {roof} from './roof.js'
import {chiwen} from './chiwen.js'
import {qinanGrid as q} from './qinan-plan.js'
const {cos,sin,PI,max}=Math
const red=0xa73529, plum=0x6e221b, deep=0x51251d, rust=0x953124, ochre=0xd49a4c
const white=0xe2d3bb, pale=0xded2c4, copper=0x287865, dark=0x344136, green=0x186e61
const P=M.plaster,W=M.wood,G=M.bronze,T=M.marble
const lines=a=>a.reduce((r,x)=>[...r,r.at(-1)+x],[-a.reduce((v,x)=>v+x,0)*.5])
const gilt=0xd8aa55
function moulding(g,x,y,z,w,h,s,d,col,m=W){
 g.box(x,y,z,w,s,d,col,m,w/1.721,true)
 g.box(x,y+h-s,z,w,s,d,col,m,w/1.721,true)
 for(const v of sides)g.box(x+v*(w-s)*.5,y+s,z,s,h-2*s,d,col,m,h/1.622,true)
}
function windowLeaf(g,x,y,z,w,h,door,lattice){
 const l=g.level
 const bottom=door?y+1.191:y+.034
 const top=y+h-.066
 const H=top-bottom
 if(!l){
   g.box(x,y,z,w,h,.061,C.white,door?M.door:M.window,0,true)
   return
 }
 g.box(x,y,z-.031,w,h,.093,plum,W,1.411,true)
 moulding(g,x,y+.002,z+.017,w-.006,h-.004,.052,.073,rust)
 moulding(g,x,y+.043,z+.067,w-.089,h-.085,.012,.018,ochre,G)
 const d=w-.16
 if(door){
   g.box(x,y+.081,z+.039,w-.163,1.047,.025,0x7c241e,P,1.333,true)
   g.box(x,y+.842,z+.075,w-.099,.076,.067,rust,W)
   for(let [Y,K] of [[y+.083,.761],[y+.913,.231]]){
     moulding(g,x,Y,z+.083,w-.142,K,.028,.041,red)
     if(l>1)moulding(g,x,Y+.028,z+.104,w-.204,K-.056,.009,.014,ochre,G)
   }
 }
 g.box(x,bottom-.022,z+.061,w-.071,.064,.064,rust,W)
 // Fangyan square windows on the porch, deeper lozenges in the sides
 // of the principal hall. Use real stiles over a recessed light layer.
 g.quad([x-d*.5,top,z+.022],[x+d*.5,top,z+.022],[x+d*.5,bottom,z+.022],[x-d*.5,bottom,z+.022],
   lattice||l<2?C.white:0x41322b,lattice?M.linghua:l<2?M.fangyan:M.plaster,[0,0,1,1],.794,[0,0,1])
 moulding(g,x,bottom,z+.061,d+.059,H,.034,.056,rust)
 if(l>1&&!lattice){
   const nu=max(5,Math.round(w/.156)),nv=max(8,Math.round(H/.151))
   for(let j=1;j<nu;j++)g.box(x+d*(j/nu-.5),bottom,z+.036,.029,H,.036,0x853427,W,.731,true)
   for(let j=1;j<nv;j++)g.box(x,bottom+j*H/nv,z+.038,d,.031,.039,0x8e372a,W,.647,true)
 }
}
function bay(g,x,w,z,y,H,count,first=-1,lattice=false){
 const l=g.level,u=w/count,base=y+.113
 g.box(x,y-.053,z-.197,w+.085,H+.152,.357,0x561d16,P,1.731,true)
 for(let i=0;i<count;i++){
   const a=x-w*.5+(i+.5)*u
   const door=first>=0&&(i===first||i===first+1)
   if(!door)g.box(a,base-.115,z,u,1.337,.198,rust,P,1.88,true)
   const h=door?0:1.19
   windowLeaf(g,a,base+h,z+.098,u-.002,H-h-.134,door,lattice)
 }
 if(!l)return
 g.box(x,y,z+.128,w+.07,.11,.225,0x67251a,W,1.463,true)
 if(first>=0){
   const a=x-w*.5+(first+1)*u
   for(const v of sides){
     const b=a+v*.105
     g.oval(b,y+1.217,z+.243,.047,.076,.024,gilt,G,9)
     g.rod([b,y+1.207,z+.264],[b,y+1.147,z+.296],.012,0x846341,G,6)
     g.oval(b,y+1.151,z+.291,.026,.036,.022,gilt,G,8)
     g.box(a+v*(u+.042),base,z+.217,.061,H-.121,.072,rust,W)
   }
   g.box(a,base+H-.34,z+.231,2*u+.146,.068,.112,rust,W)
   if(l>1)for(let j=-6;j<=6;j++)g.box(a+j*u/7,base+H-.32,z+.21,.027,.2,.048,plum,W)
 }
 for(const v of sides){
   g.box(x+v*w*.5,base,z+.144,.068,H-.091,.138,plum,W)
   g.box(x+v*(w*.5-.025),base,z+.215,.013,H-.091,.011,ochre,G)
 }
}
function redWall(g,w,h,b){
 g.box(0,0,0,w,h,.688,0xb54632,P,3.025)
 g.box(0,0,0,w+.081,.582,.748,0x96897e,M.stone,1.954)
 if(!g.level)return
 g.box(0,.538,0,w+.147,.127,.829,0xc0af9b,T,1.775)
 g.box(0,h-.267,0,w+.093,.129,.84,0x942e20,P,2.579)
 if(b)g.box(0,.078,0,w+.173,.053,.862,white,T,1.321)
}
function shaft(g,x,z,h,r=.233,col=red){
 if(!g.level){g.box(x,0,z,r*1.866,h,r*1.866,col,W);return}
 // The net 4.29 m is set from the top of the base to the timbers.
 const n=g.level>1?20:10
 g.lathe(x,0,z,[[.004,r*1.358],[.046,r*1.33],[.055,r*1.26],[.091,r*1.173],[.114,r*1.257],[q.base,r*1.138]],white,T,n)
 g.lathe(x,q.base,z,[[0,r],[h*.46,r*.987],[h,r*.947]],col,W,n)
}
function lower(g){
 const b=q.base,t=b+q.eave,e=b+q.lowerPurlin[1]+.176
 const z=q.d*.5,w=q.w*.5,s=(e-t)/3.55
 const X=lines(q.footX),Z=lines(q.footZ)
 const face=q.porch-q.center
 g.box(0,0,0,2*w+.38,.079,2*z+.292,pale,T,1.429)
 // The rear is a continuous wall. No copied front elevation and no
 // invented lean-to or line of free-standing columns along this face.
 g.at(0,0,-z,PI,()=>redWall(g,q.w+.483,t+.197,true))
 // Six northern axes complete the perimeter inside the solid wall.
 for(const x of X)shaft(g,x,-z,q.eave)
 for(let v of sides)g.at(v*w,0,0,-v*PI/2,()=>{
   for(let i=0;i<3;i++){
     const x=-v*(Z[i]+Z[i+1])*.5,d=q.footZ[i]
     bay(g,x,d-.382,-.156,.086,t-.047,i===1?8:1,-1,true)
   }
   // The front and rear runs own all corners. A side run contributes
   // only the two intermediate posts, on both sides of the deep bay.
   for(let i=1;i<3;i++)shaft(g,-v*Z[i],0,q.eave)
 })
 // Plan, fig. 2. Four inner supporting columns survive the reduction.
 // Their foot positions can be represented without inferring the altars.
 for(const v of sides)for(const u of sides)shaft(g,v*X[4],u*Z[2],q.gold,.255)
 for(let i=0;i<5;i++){
   const w0=q.footX[i]
   bay(g,(X[i]+X[i+1])*.5,w0-.386,z-.184,.091,t-.093,4,i===2?1:-1,true)
 }
 for(const x of X)shaft(g,x,z,q.eave)
 belt(g,q.footX,q.footZ,e,q.w+4.94,q.d+4.94,s,false,true,null,-2,q.lowBrackets)
 const apronTop=b+q.gold+.019
 roof(g,{w:q.w+4.94,d:q.d+4.94,y:e,h:apronTop-e,kind:'apron',topW:q.upperW-.052,topD:q.upperD-.053,scale:.55,lift:.562,beasts:5})
 if(g.level===1){
   const [x,y,z0]=g.tr
   ;(g.blocks??=[]).push([x,y+2.675,z0,10.138,2.501,4.968],[x,y+6.68,z0,8.478,2.097,3.153],
     [x,y+2.033,z0+(z+face)*.5,10.064,1.852,(face-z)*.5-.281])
 }
}
function awning(g){
 const front=q.porch-q.center,A=q.w*.5
 const d=front-q.d*.5,X=lines(q.footX)
 const h=3.462,f=front+.053
 for(let i=0;i<5;i++){
   const x=(X[i]+X[i+1])*.5,w=q.footX[i]
   bay(g,x,w-.513,front-.389,.067,h-.106,4,i===2?1:-1)
   if(g.level){
     hexi(g,x,h-.007,front+.015,w,.331,.434)
     g.box(x,h+.32,front-.051,w,.184,.23,0x63271c,W,1.325,true)
   }
 }
 for(let v of sides)g.at(v*A,0,(front+q.d*.5)*.5,-v*PI/2,()=>{
   const count=6,dh=d-.507
   for(let i=0;i<count;i++){
     const x=-v*dh*((i+.5)/count-.5),u=dh/count
     // The eastern opening is offset toward the front of the wing.
     const door=i===3||i===4
     if(!door)g.box(x,0,-.312,u,1.31,.266,rust,P,1.157)
     g.box(x,0,-.443,u,h,.191,plum,W)
     const bottom=door?.153:1.342
     windowLeaf(g,x,bottom,-.172,u-.006,h-bottom,door,false)
   }
   g.box(0,0,-.204,d-.108,.155,.311,white,T,1.736)
   if(g.level){
     hexi(g,0,h,-.059,d-.179,.299,.496)
     g.box(0,h+.289,-.085,d,.235,.296,plum,W)
   }
 })
 for(const x of X)shaft(g,x,front,h+.571,.167,0xa13427)
 // A front and two returning eaves, not a pavilion roof through the hall.
 const roofW=A+1.275,F=front+1.364,B=q.d*.5-.148
 const l=g.level,n=l===2?36:l?22:8
 const p=(x,z)=>{
   const k=Math.min(1,(F-z)/(F-B))
   const edge=Math.max(0,(Math.abs(x)-A+.734)/2.009)
   return [x,4.036+1.741*(.527*k+.473*k*k)+.117*(x/A)**6-.306*edge**1.41*k,z]
 }
 const tiles=(length,width,cols,rows)=>{
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
     const a=length*(i/cols-.5),b=length*((i+1)/cols-.5),z=F-width*j/rows,t=F-width*(j+1)/rows
     const A=p(a,z),B=p(b,z),D=p(a,t),E=p(b,t)
     g.quad(A,B,E,D,C.tile,M.tiles,[a/1.7,z/1.683,b/1.7,t/1.683],1,norm(cross(sub(B,A),sub(D,A))))
     g.quad(...[A,D,E,B].map(([x,y,z])=>[x,y-.196,z]),plum,W,[0,0,1,1],.719,[0,-1,0])
   }
 }
 tiles(2*roofW,F-B,n,l?9:2)
 g.box(0,3.721,(front+B)*.5,q.w+.33,.29,front-B+.374,0x76402e,W,1.594)
 for(let v of sides){
   const x=v*roofW
   for(let j=0;j<12;j++){
     const z=F+(B-F)*j/12,r=F+(B-F)*(j+1)/12
     const a=p(x,z),b=p(x,r)
     g.quad(a,b,[x,3.715,r],[x,3.715,z],red,P,[0,0,.315,.629],1,[v,0,0])
     g.rod(a,b,.069,C.tile,M.tiles,8)
     if(l)g.rod([x+v*.031,a[1]-.194,z],[x+v*.031,b[1]-.194,r],.061,C.gold,M.ridge,7)
   }
   if(l){
     for(let j=0;j<34;j++){
       const z=F-(j+.5)*(F-B)/34
       const y=p(x,z)[1]
       g.rod([x-.378*v,y-.187,z],[x+.103*v,y-.11,z],.063,0x824638,W,6)
       g.rod([x+.093*v,y-.11,z],[x+.115*v,y-.108,z],.061,C.gold,G,8)
     }
   }
   g.rod([v*11.516,0,F-.031],[v*11.484,3.854,F],.061,green,M.copper,8)
 }
 // A slim, green metal rain gutter fronts the yellow tile ends. Keep
 // these colours separate from the timber beams and the blue sign.
 for(let i=0;i<n;i++){
   const x=roofW*(2*i/n-1),X=roofW*(2*(i+1)/n-1)
   const y=p(x,F)[1],Y=p(X,F)[1]
   const at=(a,b)=>[a,b,F+.083]
   g.quad(at(x,y+.004),at(X,Y+.004),at(X,Y-.268),at(x,y-.268),copper,G,[0,0,.54,.141],.93,[0,0,1])
   g.rod(at(x,y+.012),at(X,Y+.012),.021,0x3a735c,G,5)
   g.rod(at(x,y-.272),at(X,Y-.272),.019,0x29534a,G,5)
   if(l&&!(i%2))g.rod(at(x,y+.03),at(x,y-.275),.009,dark,G,5)
 }
 if(l)for(let i=-54;i<=54;i++){
   const x=i*2*roofW/109,y=p(x,F)[1]
   g.rod([x,y+.03,F-.305],[x,y+.086,F+.033],.091,C.tile,M.ridge,l>1?11:6)
   const o=(a,b)=>[x+a,y+.087+b,F+.036]
   if(l>1)g.quad(o(-.068,.068),o(.068,.068),o(.068,-.068),o(-.068,-.068),C.white,M.roundFace,[0,0,1,1],1,[0,0,1])
 }
}

import {beadTop,crestTile,ties} from './qinan-crown.js'
function flatRoof(g){
 const w=q.upperW,d=q.upperD,Y=q.base+q.gold
 const e=q.base+q.upperPurlin[1]+.218
 const t=q.base+q.upperBoard[1],U=12.965,V=3.621
 const s=(e-Y)/3.34
 belt(g,q.headX,q.headZ,e,w+5.491,d+5.491,s,true,true,null,0,q.highBrackets)
 g.box(0,Y-.241,0,w-.187,e-Y+.147,d-.195,C.white,M.brocade,1.571)
 g.box(0,Y+.11,0,w+.073,.088,d+.035,green,W,1.87,true)
 roof(g,{w:w+5.491,d:d+5.491,y:e,h:t-e,kind:'flat',topW:U,topD:V,beasts:5,scale:.604,lift:.583})
 // The plaque hangs at the upper eave. The lower eave is clear.
 plaque(g,10,0,Y+.332,d*.5+2.226,.866,1.093,.124)
 const l=g.level
 for(let v of sides)for(let u of sides){
   if(l)g.at(v*(U*.5+.084),t+.165,u*V*.5,0,()=>chiwen(g,0,.016,.959,v))
   else g.box(v*U*.5,t+.237,u*V*.5,.61,.951,.454,C.tile,M.ridge)
   if(l)ties(g,t,U,V,v,u)
 }
 for(let v of sides){
   for(let [theta,L,R] of [[v<0?PI:0,U,V],[-v*PI/2,V,U]])g.at(0,0,0,theta,()=>{
     crestTile(g,L,R,t)
   })
 }
 g.piece('钦安殿宝顶',0,t+1.551,0,2.069,0,(m,l)=>beadTop(m,-1.551,l),1.331,.1,10)
}
export function qinanHall(world){
 world.add('钦安殿',0,q.center,19.299,10,g=>g.at(0,q.h,q.center,0,()=>{
   lower(g)
   flatRoof(g)
 }),{range:.879,y:7.396})
 world.add('钦安殿前抱厦',0,q.porch-2.651,13.308,10,g=>g.at(0,q.h,q.center,0,()=>awning(g)),{range:.753,y:4.371})
}
