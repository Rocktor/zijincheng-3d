// Opposing views from the two Huiyin doors show all three front
// flights landing on the same high pavement. The side flights
// of the terrace descend separately to the lower courtyard.
// Dimensions apart from bay counts are fitted to the museum photographs.
import {C,M,sides} from './geometry.js'
import {hall} from './halls.js'
import {stair,rail,deck} from './stone.js'
import {vat} from './vessels.js'
import {burner,wallBand,sill} from './furnishings.js'
const {PI,cos,sin}=Math
export const cx=-223.44,cz=-117.01,pass=6.16
export const ciCourt={a:5.18,b:3.07,x:6.43,pass,center:1.886,scale:.739,relief:2}
export const qilinX=(ciCourt.a*.5+ciCourt.x-ciCourt.b*.5)*.5
const L=19.09,D=12,H=1.93,walk=1.089
export const front=cz+20.13/2+13.51,pathWidth=27.406,pathTop=walk
const land=7.397,W=4.547
// A pair of short returns separates each animal from the ramp. The outer
// panels terminate in carved lotus buds. Leave the back open at the stair.
export function plinthRails(g,d,run){
 const z=d/2+run-.234,end=z+2.137
 const A=ciCourt.a*.5,B=ciCourt.x-ciCourt.b*.5
 g.piece('莲蕾望柱石围栏',0,.52,z,5.614,0,(m,l)=>{
   function link(x,z,X,Z,n=1){
     const t=(a,b,k)=>a+(b-a)*k/n
     for(let i=0;i<n;i++)
       m.wallSegment(t(x,X,i),t(z,Z,i),t(x,X,i+1),t(z,Z,i+1),w=>sill(m,l,w,false))
   }
   m.at(0,-.453,-z,0,()=>{
     for(const v of sides){
       link(v*A,z,v*A,end,2)
       link(v*A,end,v*B,end,2)
       link(v*B,end,v*B,z,2)
       link(v*B,z,v*(B-.46),z)
     }
     link(-A,z+.524,A,z+.524,3)
   })
 },2.113,13.19,38)
}
export function gateWing(g,v){
 // Short skew wall, followed by the long panel with a floral lozenge.
 const a=.596,w=4.29,u=12.113,z=3.271
 const j=u+w*cos(a),k=z+w*sin(a)
 g.at(v*(j+u)/2,0,(z+k)/2,v*a,()=>wallBand(g,v,w,false))
 g.at(v*(j+5.409),0,k,0,()=>wallBand(g,v,10.818,true))
}
function dais(g){
 deck(g,L*2,D,H)
 const tread=(x,w,h,r,dir=0,off=D/2)=>{
   const drop=H-h
   stair(g,x,H,off,w,drop,r,{rails:true,s:.766,step:.153,rot:dir})
 }
 tread(0,pass,walk,2.178)
 for(let v of sides){
   const span=(a,b)=>rail(g,[a*v,H,D/2],[b*v,H,D/2],{s:.778})
   const side=(a,b)=>rail(g,[v*L,H,a],[v*L,H,b],{s:.778})
   span(pass/2,land-W/2)
   span(land+W/2,L)
   side(D/2,1.756)
   side(-1.756,-D/2)
   tread(v*land,W,walk,2.178)
   tread(v*L,3.512,.064,4.121,-v*PI/2,0)
   for(const a of [4.092,10.954])burner(g,a*v,H,4.321,20)
   vat(g,12.195*v,walk,8.519,false,.972,{code:'慈宁宫月台',id:20,angle:v*.22})
   const x=v*20.345,z=-D/2-.36
   rail(g,[L*v,H,-D/2],[x,H,z],{s:.773})
   rail(g,[x,H,z],[x,H,z-23.016],{s:.783})
 }
}
// West/east galleries turn into the north side of the gate. Each inner
// front is a continuous run of sill windows interrupted at door bays.
function verge(world,side){
 const rot=side*PI/2
 const x=cx+side*34.533,z=-91.595
 const unit=(name,x,z,az,w,d,n,key,rise=.956)=>{
   world.add(name,x,z,w*.68+3,20,g=>g.at(x,0,z,az,()=>{
     const a=key===202
     deck(g,w+1.1,d+1.26,rise,{stairs:key===204?0:a?4.315:3.1,run:2.119,s:.65})
     g.at(0,rise,0,0,()=>hall(g,{w,d,n,m:2,roomKey:key,kind:a?'gable':'straight',scale:a?.53:.421,portico:false,plinth:.081,
        roofW:a?w+2.612:w+1.158,edge:a?1.749:1.169,eave:a?5.221:4.295,height:a?9.26:7.301,
        radius:a?.194:.16,ornament:a?.878:0,beasts:a?5:0,lift:a?.737:.115}))
   }),{detail:1,range:.467,y:4.714})
 }
 unit(side>0?'徽音左门':'徽音右门',x,z,rot,16.73,10.15,[5.16,6.41,5.16],202)
 unit('转角庑',cx+side*25.696,-68.14,PI,25.901,6.376,5,201)
 unit('南庑',x,-77.122,rot,11.917,6.646,3,203)
 unit('北庑',x,-126.984,rot,54.33,6.646,15,204)
}
export function westPalace(world){
 world.add('慈宁宫月台',cx,front-6,27,20,g=>g.at(cx,0,front-6,0,()=>dais(g)),{y:2.531,range:.74})
 for(let v of sides)verge(world,v)
}
