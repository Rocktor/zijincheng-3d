// Fengxian. Read the sequence from inside the temple enclosure (vp3464).
// Three closed vaulted portals, seven hoods per face and two square gates.
// Chengsu on the west side is the accessible entrance in the museum tour.
// Offset and height of screen walls are estimates from paving and eaves.
import {M,C,sides} from './geometry.js'
import {roof} from './roof.js'
import {part} from './wings.js'
import {ritual} from './wings-plan.js'
import {highWall,archedPassage,glazedHood} from './east.js'
import {glazedLintel,glazedPier} from './heart-gate.js'
const {PI}=Math
const h=6.85,cap=7.207,red=0xb64032,pale=0xe3d6c0,shaded=0x773025
const ox=ritual.x,west=152.701,east=210.741,north=-203.893,south=-111.781,cz=-94.948
const dl=west-ox,dr=224.138-ox
function crown(g,a,b){
 const w=b-a,x=(a+b)/2
 g.box(x,h-.021,0,w+.003,cap-h+.023,3.217,0xb14031,M.plaster,2.617)
 g.box(x,cap-.192,0,w+.068,.22,3.661,0x853622,M.plaster,1.49)
 g.box(x,cap-.296,0,w+.027,.113,3.483,0x315c4a,M.enamel,1.67)
 roof(g,{w:w+.24,d:4.183,y:cap,h:.882,kind:'straight',scale:.681,lift:.031,small:w>48})
}
function gates(g,leaves){
 const outer=13.649,q=1.089
 let l=dl
 for(const [x,r,y] of [[-outer,q,2.961],[-5.951,1.329,1.961],[0,1.762,2.074],[5.951,1.329,1.961],[outer,q,2.961]]){
   highWall(g,l,x-r)
   l=x+r
   if(Math.abs(x)<10){
     archedPassage(g,x,r,y,true)
     continue
   }
   // The flanking doors have level lintels and individual glazed eaves.
   g.box(x,y,0,r*2,h-y,3.21,red,M.plaster,3.86)
   for(const t of sides)g.at(x,0,0,t>0?0:PI,()=>{
     for(let v of sides)g.box(v*(r-.026),.082,.613,.094,y-.082,2.11,shaded,M.wood)
     g.box(0,y-.072,0,2*r+.131,.258,3.252,0x863128,M.wood)
     glazedHood(g,0,3.889,4.343,true)
   })
   g.box(x,.04,0,2*r,.111,3.678,pale,M.marble)
   g.at(x,.127,.638,0,()=>leaves(g,2*r-.129,y-.229,true,true,true))
 }
 highWall(g,l,dr)
 for(const a of [0,PI])g.at(0,0,0,a,()=>{
   glazedHood(g,0,4.874,5.543,true,1)
   for(let v of sides){
     glazedHood(g,5.951*v,4.181,5.068,true)
     glazedHood(g,3.137*v,1.482,4.413,false)
     glazedHood(g,9.027*v,2.112,4.339,false)
   }
 })
 crown(g,dl,dr)
}
function chengsu(g,leaves,closed=false){
 // Keep the heavy masonry and the projecting surround separate. The glazed
 // piers meet the wall below the sill, with a clear path between the leaves.
 const a=2.804,p=1.269,H=3.298,L=3.749,T=1.601
 g.box(0,H,0,2*p,h-H,3.21,red,M.plaster,3.86)
 for(let v of sides){
   const x=v*(a+p)*.5
   g.at(x,0,-.486,0,()=>{
     g.box(0,.062,0,a-p,1.003,2.239,pale,M.marble,1.78)
     g.box(0,1.062,0,a-p,h-1.062,2.239,red,M.plaster,2.958)
   })
   g.at(x,0,1.259,0,()=>glazedPier(g,a-p,.618,L,v,false,23))
   g.box(x,L,1.047,a-p,h-L,1.116,red,M.plaster,2.958)
   g.box(v*(p-.026),.079,0,.156,H-.021,3.225,shaded,M.wood)
   g.box(v*(p-.055),.221,T+.038,.143,H-.065,.186,0xa02b1c,M.wood)
   // Two small squared stone drums under the hinge stiles.
   g.box(v*(p-.025),.089,T+.238,.367,.345,.764,pale,M.marble)
   g.box(v*(p-.025),.383,T+.218,.296,.217,.583,0xc1b6a6,M.cloud)
 }
 g.box(0,.031,.21,2*p+.18,.143,3.79,pale,M.marble)
 g.box(0,H-.073,1.623,2*p+.326,L-H+.087,.534,0x882b22,M.wood)
 g.box(0,H-.073,-1.592,2*p+.326,.254,.471,0x78251c,M.wood)
 g.at(0,.148,1.418,0,()=>leaves(g,p*2-.171,H-.209,!closed,true,true))
 g.at(0,0,1.317,0,()=>{
   for(let j=-1.5;j<2;j++){
     const x=j*.536
     g.rod([x,3.485,.452],[x,3.485,.746],.094,0x8e2d20,M.wood,8)
     g.rod([x,3.485,.746],[x,3.485,.773],.093,0xc79546,M.gilded,8)
     g.rod([x,3.485,.769],[x,3.485,.78],.079,0x914231,M.wood,8)
   }
   glazedLintel(g,2*a+.013,.603,L)
   roof(g,{w:6.354,d:2.814,h:1.01,y:L+1.136,kind:'gable',beasts:1,ornament:.591,scale:.354,lift:.227})
 })
 g.at(0,0,0,PI,()=>glazedHood(g,0,3.808,4.707,true))
}
// The two L-shaped ranges at the corner of the square are low brick
// rooms with grey tile, seen on the left in the VP3205 gate view.
function greyRange(g,w,d,n,dormer=false){
 const E=2.771,H=1.159,h=2.431,b=.253
 const col=0x8c847e,hi=0xb9ac9c,r=0x7e3128
 g.box(0,.041,0,w+.216,.188,d+.373,hi,M.stone,1.258)
 g.box(0,b-.041,0,w-.063,E-b+.047,d-.032,col,M.bond,.956)
 for(let v of sides){
   const A=v*w/2
   g.box(A-.063*v,b,0,.143,E-b,d+.027,col,M.bond,1.038)
   g.tri([A,E,d/2],[A,E+H,0],[A,E,-d/2],col,M.bond,[d/2,0,0,H,-d/2,0],.972,[v,0,0])
   for(let t of sides){
     const a=[A,E-.134,t*(d/2+.34)],c=[A,E+H,0]
     g.rod(a,c,.119,0x766f67,M.stone,6)
     g.rod([A+v*.058,E-.233,a[2]],[A+v*.058,E+H-.176,0],.066,0x706a63,M.stone,6)
   }
 }
 const Z=d/2+.019
 for(let j=0;j<n;j++){
   const L=(w-.419)/n,x=L*(j-(n-1)*.5),door=j===n>>1,y=door?b:.859
   // Front joinery is confined to the courtyard side and stops at the hip.
   g.box(x,y,Z,L-.046,h-y,.118,0x73332c,M.wood,1.661)
   const l=L*.5
   for(let k of sides){
     let u=x+k*l/2
     g.box(u,1.401,Z+.068,l-.124,h-1.511,.023,dormer?0x594144:0x7d7970,M.wood)
     g.box(u,door?b+.127:y+.062,Z+.068,l-.121,door?.936:.322,.03,r,M.wood)
     if(g.level){
       for(let p=-1;p<2;p++)g.box(u+p*l*.211,1.399,Z+.081,.037,h-1.479,.029,r,M.wood)
       for(let Y of [1.556,2.096])g.box(u,Y,Z+.085,l-.079,.037,.028,r,M.wood)
     }
   }
   for(let k of sides)g.box(x+k*(L/2-.007),b,Z,.055,E-b,.192,r,M.wood)
 }
 roof(g,{w:w+.218,d:d+.805,y:E,h:H,kind:'straight',scale:.316,colour:0x736d68,lift:.037,small:true})
}
function courtCorner(world,leaves){
 const x=132.997,z=-112.204
 part(world,23,'前星门',x,z,25.826,3.861,g=>{
   highWall(g,-24.941,-2.804)
   highWall(g,2.804,18.384)
   chengsu(g,leaves,true)
   crown(g,-24.941,18.384)
   g.box(0,.054,1.988,3.815,.181,1.616,pale,M.marble)
   const a=[-1.817,.233,2.793],b=[1.817,.233,2.793],c=[2.063,.096,4.446],d=[-2.063,.096,4.446]
   g.quad(a,b,c,d,pale,M.marble,[0,0,2,1],1,[0,1,.057])
 },0,.666)
 for(const [title,X,Z,rot,w,d,n] of [['诚肃门西北值房',147.788,-105.566,PI/2,8.515,5.972,3],['前星门东值房',141.179,-108.139,0,6.691,3.842,3],['景运门北值房',119.754,-107.75,0,19.676,4.103,8],['前星门西值房',126.313,-103.253,PI/2,4.92,5.110,2]]){
   part(world,23,title,X,Z,w*.54+4,2.342,g=>greyRange(g,w,d,n,true),rot,.441)
 }
}
export function ancestralGates(world,leaves){
 part(world,23,'奉先门',ox,south,43.321,3.903,g=>gates(g,leaves),0,.722)
 const xa=west-1.113,xb=east+1.023,zn=north+1.481,zs=-65.538
 courtCorner(world,leaves)
 part(world,23,'诚肃门',west,cz,8.303,3.926,g=>chengsu(g,leaves),PI/2,.884)
 // Do not let duplicate, unbroken walls run through the gate openings.
 part(world,23,'奉先殿西墙',west,(zn+zs)/2,71.174,3.703,g=>{
   const c=(zn+zs)*.5
   highWall(g,zn-c,south-1.528-c)
   highWall(g,south+1.54-c,cz-2.804-c)
   highWall(g,cz+2.804-c,zs-c)
   crown(g,zn-c,zs-c)
 },PI/2,.383)
 const ze=south-1.539
 part(world,23,'奉先殿东墙',east,(zn+ze)/2,46.74,3.703,g=>{
   highWall(g,(zn-ze)/2,(ze-zn)/2)
   crown(g,(zn-ze)/2,(ze-zn)/2)
 },PI/2,.383)
 part(world,23,'奉先殿北墙',(xa+xb)*.5,north,32.123,3.634,g=>{
   highWall(g,(xa-xb)/2,(xb-xa)/2)
   crown(g,(xa-xb)/2,(xb-xa)/2)
 },0,.336)
 // Set stone paving slightly proud of the court, never over the plinth.
 part(world,23,'奉先殿前石路',ox,-122.448,15.27,.15,g=>{
   g.box(0,.082,0,3.166,0,18.741,0xdfd4c3,M.stone,1.755)
   for(const s of sides)g.box(s*1.653,.085,0,.135,0,18.771,0xc0b5a6,M.stone,1.911)
 },0,.452)
}
