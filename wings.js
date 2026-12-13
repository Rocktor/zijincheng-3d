// The two outer-court halls and the chapel are connected buildings.
// Their floors remain level between the halls. The central raised route
// continues to the southern gate only in the two outer-court compounds.
import {M,C,sides,norm,lerp} from './geometry.js'
import {hall} from './halls.js'
import {plaque} from './tablet.js'
import {stair,rail} from './stone.js'
import {partition,tree} from './district.js'
import {deepGate} from './deepgate.js'
import {littleLight} from './heart-gate.js'
import {bronzeClouds} from './censer.js'
import {vat} from './vessels.js'
import {sunClock,measure} from './bronze.js'
import {paired,ritual,deckRear,deckWidth,frontEdge} from './wings-plan.js'
const {PI,hypot,min,max,abs}=Math
const ash=0xb4a799,stone=0xe9dfcc,white=0xf3e9d7,slate=0x938579,red=0x9b3021
const P=M.marble,W=M.wood
export function part(world,id,title,x,z,r,y,draw,rot=0,range=.722,opts={}){
 return world.add(title,x,z,r,id,g=>g.at(x,0,z,rot,()=>draw(g)),{y,range,...opts})
}
const upright=(g,a,b,h,s=.799,options={})=>rail(g,[a[0],h,a[1]],[b[0],h,b[1]],{s,...options})
// Chamfered plinth, dressed coping and grey flagstones. Avoid two skins
// at the same elevation where a paved way runs into a landing.
export function plinth(g,x,z,width,depth,H,light=false,path=0){
 const top=H-.036
 g.box(x,.009,z,width,H-.06,depth,light?0xded2bf:0x8b7d72,light?M.stone:M.bond,light?2.4:1.722)
 if(g.level){
   if(light)for(const [y,t,w,c,m] of [[.042,.111,.111,ash,P],[.153,.085,.071,white,P],[.238,.063,.041,ash,M.cloud],[.588,.063,.047,ash,P],[.652,.103,.085,white,M.cloud],[.755,.065,.116,stone,P]])
      g.box(x,H*y,z,width+w*2,t*H,depth+.045,c,m,1.96)
   else g.box(x,.05,z,width+.13,.151,depth+.079,ash,M.stone,2.44)
 }
 g.box(x,H-min(.159,H*.178),z,width+.193,min(.159,H*.178)-.043,depth+.092,light?white:stone,P,1.77)
 g.box(x,top-.039,z,width+.19,.078,depth,light?white:stone,P,1.92)
 const w=width-min(.91,width*.124),d=depth-.432
 g.quad([x-w/2,H+.009,z+d/2],[x+w/2,H+.009,z+d/2],[x+w/2,H+.009,z-d/2],[x-w/2,H+.009,z-d/2],
   light?0xc2b7a8:0xb2a799,M.floor,[0,0,w/.865,d/.865],.985,[0,1,0])
 if(path)g.box(x,H+.009,z,path,.016,depth,0xe0d8c8,M.stone,1.426)
}
function crossing(g,p){
 const {step:h,walk:w,id:owner}=p
 const ritual=owner===23,Z0=p.z2+p.bed.d/2,Z1=p.z-p.hall.d/2
 const D=Z1-Z0,d=D/2,a=w*.5
 const e=ritual?6.07:5.973,rise=ritual?4.98:4.029,o=ritual?1.519:1.77
 // There is no freestanding colonnade between the parallel ridges. A
 // cross-roof continues under BOTH eaves and closes both of its long sides.
 g.at(0,0,(Z0+Z1)*.5,0,()=>{
   plinth(g,0,0,w+3.11,D,h,ritual||owner===16)
   g.box(0,h,0,w,.112,D+.29,0xb2a799,M.floor,.865)
   g.box(0,h+e-1.55,0,w,.223,D+.274,0x553421,W,1.987)
   for(let v of sides){
     if(owner!==17)upright(g,[v*(a+1.482),-d],[v*(a+1.482),d],h,.811)
     g.at(v*a,h,0,-v*PI/2,()=>{
       const bays=3,span=D/bays,L=e-1.55
       g.box(0,0,-.119,D,L+.111,.358,red,M.plaster,2.32)
       g.box(0,0,0,D,1.274,.482,0xbaab99,M.bond,1.93)
       for(let j=0;j<bays;j++){
         const x=span*(j-1),H=L-1.466
         if(!ritual)for(let k=0;k<4;k++){
           const u=x+span*(k-1.5)/4,l=(span-.591)/4-.072
           const xx=x+(u-x)*(span-.591)/span
           g.quad([xx-l/2,L-.135,.139],[xx+l/2,L-.135,.139],[xx+l/2,L-.135-H,.139],[xx-l/2,L-.135-H,.139],0xe2cbba,M.linghua,[0,0,l/.957,H/1.197],.866,[0,0,1])
           if(g.level)g.box(xx-l/2-.036,L-.135-H,.111,.083,H,.158,red,W)
         }
         g.box(x,L,.066,span,1.449,.534,C.white,M.beam,0,true)
         if(g.level)g.box(x,L-.044,.349,span-.016,.183,.141,C.white,M.brocade,1.461,true)
         if(j>0)g.post(x-span/2,.097,.128,.174,L+.038,0xad3626,W,g.level?10:5)
       }
       g.box(0,e-.49,o*.487,D,.251,o+.43,red,W,1.54)
       if(g.level)for(let j=0;j<Math.round(D/.35);j++){
         const x=D*((j+.5)/Math.round(D/.35)-.5)
         g.box(x,e-.408,o*.48,.149,.203,o+.135,C.green,W)
         g.box(x,e-.352,o+.029,.106,.13,.046,C.white,M.flyFace)
       }
     })
     // Cross-gables stop under the main slope. Slope meets eave level
     // before its cut edge emerges from the roofs of either hall.
     const edge=a+o,rep=g.level?8:3,L=d+(ritual?4.896:4.499)
     const at=(z,u,q=0)=>[v*edge*(1-u),h+e+rise*(.605*u+.395*u*u)+q,z]
     for(let i=0;i<rep;i++){
       const u=i/rep,l=(i+1)/rep,Y=rise*(.605+.395*(l+u))
       g.quad(at(-L,u),at(L,u),at(L,l),at(-L,l),C.tile,M.tiles,[0,(1-u)*edge*.74,2*L*.793,(1-l)*edge*.74],1,norm([v*Y,edge,0]))
       if(g.level===2)for(let j=0;j<Math.round(2*L/.312);j++){
         const z=2*L*((j+.5)/Math.round(2*L/.312)-.5)
         g.rod(at(z,u,.029),at(z,l,.029),.071,C.tile,M.roll,6)
       }
     }
     g.box(v*(edge-.041),h+e-.248,0,.129,.262,D+.621,C.tile,M.ridge,1.267)
     if(g.level)g.box(v*(edge-.143),h+e-.404,0,.078,.169,D+.621,C.white,M.scroll,1.49)
   }
   g.box(0,h+e+rise-.155,0,.636,.551,D+9.7,0xe4973d,M.ridge,1.34)
   g.rod([0,h+e+rise+.419,-d-4.99],[0,h+e+rise+.419,d+4.99],.167,0xf4b650,M.roll,9)
 })
}
function halls(world,p){
 const {x,z,z2,step:h,id,name,rear}=p
 for(const [key,title,Z,details,sign] of [[id,name,z,p.hall,id],[id*10+1,rear,z2,p.bed,-1]]){
   const r=hypot(details.roofW/2,details.roofD/2,details.height*.5)+2.731
   part(world,id,title,x,Z,r,h+details.height*.48,g=>g.at(0,h,0,0,()=>hall(g,{...details,sign,roomKey:key,gilding:id===23?-2:0})),0,.803)
 }
 const low=deckRear(p),high=p.entry
 const lz=p.z2+p.bed.d*.5,hz=p.z-p.hall.d*.5
 const c=(lz+hz)/2
 part(world,id,name+(id===23?'穿堂':'穿廊'),x,c,hypot(p.walk*.5+1.9,(hz-lz)*.5,7.723),6.137,g=>g.at(0,0,-c,0,()=>crossing(g,p)))
 part(world,id,name+'须弥座',x,(low+high)/2,hypot((high-low)/2,deckWidth(p)*.5)+3,1,g=>g.at(0,0,-(low+high)/2,0,()=>{
   const W=deckWidth(p),A=W/2,light=id!==17
   const B=id===23?A:p.bed.w/2+2.13,k=p.walk/2+1.482
   plinth(g,0,(hz+high)/2,W,high-hz,h,light)
   plinth(g,0,(lz+low)/2,B*2,lz-low,h,light)
   const lateral=id===23?5.334:6.311
   for(let v of sides){
     if(light){
       const bal=(x,Z,X,Z1)=>upright(g,[v*x,Z],[v*X,Z1],h,.817,{skip:1})
       bal(B,low,B,lz);bal(B,lz,k,lz)
       bal(k,hz,A,hz);bal(A,hz,A,high)
       bal(A,high,p.neck/2,high)
       bal(lateral/2,low,B,low)
     }
   }
   stair(g,0,h,low,lateral,h-.071,3.496,{rot:PI,s:.765,rails:id===16})
 }),0,.573)
}

// Handle the iron basins, square stone lights and two-legged bail castings
// independently. They belong to different axes and change size by court.
export function light(g,x,z,id,h=.086){
 g.piece('方灯',x,h+1.297,z,1.488,0,(m,l)=>m.at(0,-1.297,0,0,()=>littleLight(m,l)),1.039,1.534,id)
}
function incense(g,x,h,z,id){
 g.piece('双檐铜香炉',x,h+1.487,z,1.947,0,(m,l)=>m.at(0,-1.487,0,0,()=>bronzeClouds(m,l)),1.189,2.179,id)
}
// A true parallelogram in plan. A rotated rectangle leaves a tapered
// gap at both ends, where the lantern rails meet the landing.
function way(g,W,d,u,h,bright){
 const edge=(x,y,t)=>[x+t*u,y,t*d],n=norm([d,0,-u])
 function pave(w,y,m,c,k){
   g.quad(edge(-w/2,y,0),edge(w/2,y,0),edge(w/2,y,1),edge(-w/2,y,1),c,m,[0,0,w/k,d/k],.983,[0,1,0])
 }
 function band(w,y,Y,m,c,k=1.731){
   for(const v of sides){
     const a=w/2*v
     g.quad(edge(a,Y,0),edge(a,Y,1),edge(a,y,1),edge(a,y,0),c,m,[0,0,d/k,(Y-y)/k],1,n.map(x=>x*v))
   }
 }
 band(W,.011,h-.059,bright?P:M.bond,bright?0xe4d5c1:0x8b7d72)
 if(g.level&&bright)for(const [t,y,k,c,m] of [[.042,.111,.111,ash,P],[.153,.085,.071,white,P],[.238,.063,.041,ash,M.cloud],[.588,.063,.047,ash,P],[.652,.103,.085,white,M.cloud],[.755,.065,.116,stone,P]])
    band(W+k*2,h*t,h*(t+y),m,c,1.96)
 band(W+.196,h-.159,h,P,bright?white:stone)
 pave(W+.196,h,P,bright?white:stone,1.93)
 pave(W-.91,h+.009,M.floor,bright?0xc2b7a8:0xb2a799,.865)
 pave(1.536,h+.025,M.stone,0xe0d8c8,1.426)
}
function path(g,p){
 const {id,gate:q,x,z,entry,step:h,neck:W}=p
 const front=frontEdge(p),wu=id===16
 // The surveyed outlines are not coaxial to the centimetre. Keep their
 // separate world centres and close the small offset in the long causeway.
 const U=q.x-x,d=q.z-q.deck/2-front,T=Math.hypot(d,U)
 const neck=W/2,L=entry-z,R=front-z
 plinth(g,0,(L+R)/2,W,R-L,h,wu,1.541)
 for(let v of sides){
   if(wu){
     // Landing on the broad front edge, with a break to either stair.
     upright(g,[neck*v,L],[neck*v,R],h,.758)
   }else incense(g,v*(neck-.892),h+.021,L+2.705,id)
 }
 g.at(0,0,R,0,()=>way(g,W,d,U,h,wu))
 g.at(U/2,0,R+d/2,-Math.atan2(U,d),()=>{
   // Set the two outer stair pairs into the sides of the raised path.
   const first=-T/2+.358,second=T/2-.381,run=p.gap+.055,flight=wu?4.037:4.432
   for(let v of sides){
     const a=v*neck
     for(let C of [first+flight/2+.074,second-flight/2-.048]){
       stair(g,a,h,C,flight,h-.073,run,{rot:-v*PI/2,s:.632,rails:wu,step:.148})
     }
     if(wu)upright(g,[a,first+flight+.074],[a,second-flight-.048],h,.772)
   }
 })
}
function gateway(g,p,leaves){
 const {gate:q,step:H,id}=p,wu=id===16
 const {w,d,deck,top,stair:B,pos:X,ctr:A,run,edge,eave,beams,s,r,height}=q
 const T=deck/2
 plinth(g,0,0,top*2,deck,H,wu)
 g.at(0,H,0,0,()=>hall(g,{w,d,n:beams,m:[d/2,d/2],scale:s,height,eave,radius:r,edge,plinth:.089,
   kind:'gable',screen:deepGate(q.id,leaves),beasts:wu?5:7,ornament:1.58}))
 stair(g,0,H,T,A,H-.069,run,{center:q.ramp,s:.809,rails:wu,reliefs:[[1,false]],owner:q.id})
 for(let v of sides){
   const x=v*X
   stair(g,x,H,T,B,H-.069,run,{s:.757,rails:wu,step:.145})
   // Inner stone rail of the ramp flanks the relief, not the outer steps.
   const a=(q.ramp/2+.16)*v
   rail(g,[a,H+.181,T],[a,.231,T+run],{s:.69,gap:2.62})
   if(wu){
     const bal=(x,X,t=T,t1=t)=>upright(g,[x*v,t],[X*v,t1],H,.811)
     bal(A/2,X-B/2);bal(X+B/2,top);bal(top,top,T,-T)
     bal(top,p.neck/2,-T)
     incense(g,v*5.2,.081,T+run*.627,q.id)
     for(let j=0;j<2;j++)vat(g,v*(12.614+j*1.813),.081,T+1.19,false,.786,{iron:true,id:q.id,code:'武英门前'})
     light(g,v*13.524,T+run*.756,q.id)
   }else{
     vat(g,v*13.247,.077,T+1.264,false,.829,{iron:true,id:q.id,code:'文华门前'})
     light(g,v*16.783,T+2.68,q.id)
   }
   const Z=wu?2.701:6.422
   g.at(v*(w/2+2.114),0,Z,0,()=>partition(g,4.252,wu?4.177:4.364,.926))
 }
}
function gateBridge(g){
 // Three adjacent single-span bridges across the bend in the inner river.
 // Their barrel openings and abutments are open beneath the sloping flags.
 const A=.372
 for(let [x,w] of [[0,5.938],[-8.153,4.78],[8.153,4.78]]){
   const n=g.level?16:6,L=17.97,X=w*.5
   const edge=(t)=>L*(t-.5),y=t=>.093+A*Math.sin(PI*t)
   const vault=t=>-1.376+1.573*Math.sqrt(Math.max(0,1-((t-.5)/.273)**2))
   for(let j=0;j<n;j++){
     const u=j/n,v=(j+1)/n,z=edge(u),Z=edge(v),h=y(u),H=y(v)
     const a=vault(u),b=vault(v)
     g.quad([x-X,h,z],[x+X,h,z],[x+X,H,Z],[x-X,H,Z],0xe1d6c6,M.stone,[0,7*u,w/1.452,7*v],1,norm([0,Z-z,h-H]))
     for(let t of sides){
       const r=x+X*t
       g.quad([r,h,z],[r,H,Z],[r,b,Z],[r,a,z],0xcbbba5,P,[0,6*u,1,6*v],1,[t,0,0])
     }
     if(g.level)g.quad([x-X,a,z],[x+X,a,z],[x+X,b,Z],[x-X,b,Z],0x988e83,M.stone,[0,6*u,w/2,6*v],.791,norm([0,z-Z,b-a]))
   }
   for(let v of sides)for(let j=0;j<8;j++){
     const p=t=>[x+v*(X-.16),y(t),edge(t)]
     rail(g,p(j/8),p((j+1)/8),{s:.772,gap:3.2,skip:j<7})
   }
 }
}
function wings(world,p){
 for(let [X,Z,title] of p.flanks){
   const e=X>p.x,v=e?1:-1,wu=p.id===16,y=wu?.843:.821
   const w=wu?22.69:22.381,d=wu?7.721:7.467
   part(world,p.id,title,X,Z,17.642,5.82,g=>{
     plinth(g,0,0,w+2.93,d+2.984,y)
     stair(g,0,y,d/2+1.492,6.039,y-.066,2.366,{step:.163,s:.585})
     const plan={w,d,n:[w*.188,w*.202,w*.22,w*.202,w*.188],m:2,radius:.228,plinth:.089,
       portico:false,roomKey:wu?162:172,height:10.447,scale:.576,eave:5.84,beasts:3,
       kind:'gable',ornament:1.184,edge:1.987}
     g.at(0,y,0,0,()=>hall(g,plan))
     if(!wu)plaque(g,e?54:55,0,y+4.356,d/2+1.013,.683,1.077,.076)
   },v*PI/2,.561)
 }
 const wu=p.id===16
 const plots=wu?[[-14.19,309.986,3.277,2938],[14.327,310.237,3.567,1915],[-17.73,323.557,3.061,3179],[16.69,323.192,3.521,4952]]:
    [[-11.933,306.88,3.916,3478],[11.597,307.64,3.866,3895],[-11.312,321.37,3.398,3896],[12.722,322.18,3.448,3962]]
 for(let [u,z,r,k] of plots){
   const x=p.x+u
   part(world,p.id,p.name+'庭树',x,z,8.622,5.921,g=>{
     g.box(0,.053,0,r*1.447,.048,r*1.415,wu?0x777356:0x7a7e50,M.grass,1.643)
     tree(g,0,0,r,k,'square')
   },0,.431,{leaves:true})
 }
}
export function lateralCourts(world,leaves){
 for(const p of paired){
   const {id,gate:q}=p
   halls(world,p)
   const c=(p.entry+q.z-q.deck/2)/2
   part(world,id,p.name+'甬路',p.x,c,23.617,1.96,g=>g.at(0,0,p.z-c,0,()=>path(g,p)),0,.551)
   part(world,q.id,q.name,q.x,q.z,24.17,6.221,g=>gateway(g,p,leaves),0,.817)
   wings(world,p)
 }
 part(world,41,'武英门前三桥',paired[0].gate.x,364.43,16.528,1.011,gateBridge,0,.459)
}

// At Fengxian the 40 by 12 metre platform starts in front of the base.
// The two vessels stand on the paving, not on the platform or in a stair.
export function ancestralCourt(world){
 const p=ritual,{x,z,id,step:H}=p
 halls(world,p)
 part(world,id,'奉先殿月台',x,p.entry+6,22.174,1.967,g=>{
   plinth(g,0,0,40,12,H,true,1.934)
   const W=6.196,X=10.025,B=4.956,t=6,r=4.486
   stair(g,0,H,t,W,H-.089,r,{rails:true,center:2.238,s:.922,step:.16,reliefs:[[0,false]],owner:id})
   for(let v of sides){
     const bal=(x,z,X,Z)=>upright(g,[v*x,z],[v*X,Z],H,.922)
     bal(W/2,t,X-B/2,t);bal(X+B/2,t,20,t)
     bal(20,t,20,1.603);bal(20,-1.926,20,-t)
     stair(g,v*X,H,t,B,H-.089,r,{rails:true,s:.922,step:.163})
     stair(g,v*20,H,-.161,3.529,H-.067,3.755,{rot:-v*PI/2,rails:true,s:.807})
     vat(g,v*5.397,.085,9.149,false,1.168,{angle:v*.023,single:true,id,code:'奉先殿月台前'})
   }
   // The museum lists both instruments. Their exact historical offsets
   // are unknown. Keep them back from the flights and the path.
   sunClock(g,16.388,H+.019,2.741)
   measure(g,-16.286,H+.019,2.768)
 },0,.737)
}
