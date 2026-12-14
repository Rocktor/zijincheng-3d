// East-facing study in the Imperial Garden. The tablet belongs to the
// OUTER lintel of the upper gallery. It does not hang over the door below.
// The bay and eaves ratios are photo fits. See docs/tablet-mounts.md.
import {M,C,sides,TAU} from './geometry.js'
import {roof} from './roof.js'
import {stair} from './stone.js'
import {gardenRail} from './garden-pool.js'
import {trim,pane} from './garden-rooms.js'
import {plaque} from './tablet.js'

const wood=M.wood,metal=M.foil,red=0x93362a,dark=0x592622,
 grey=0x78675a,green=0x31726b,brass=0xc2924d,lapis=0x254758
const lower=.524,upper=4.435,eave=8.529
const front=3.022
// Five exposed bays, the returns occupy the two ends of the original seven.
// Columns, rail joints, brackets and window mullions follow these axes.
const axes=[-6.742,-4.541,-1.625,1.625,4.541,6.742]
const middle=(axes[2]+axes[3])*.5
export const studyFront={axes,level:upper,front,eave}

function cord(g,n,x,y,z,rx,ry,d,tint,mat=wood){
 let p=[x+rx,y,z]
 for(let j=1;j<=n;j++){
   const a=j*TAU/n,q=[x+rx*Math.cos(a),y+ry*Math.sin(a),z]
   g.rod(p,q,d,tint,mat,5)
   p=q
 }
}
// Four vertical sashes per main opening. The dark upper lights have a
// square fret and a small ring. A deep reveal separates them from the rail.
function windowBay(g,w,h,up,n){
 const m=(w-.094)/n
 g.box(0,0,-.094,w,h,.141,dark,wood,1)
 for(let j=0;j<n;j++){
   const x=m*(j+.5-n/2)
   const t=up?h-.531:h*.58
   pane(g,x,.064,-.014,m-.068,t-.088,true)
   pane(g,x,t+.042,-.01,m-.068,h-t-.095,!up)
   if(g.level){
     g.box(x-m/2,.035,.007,.058,h-.058,.101,red,wood,.56)
     g.box(x,t-.021,.032,m-.047,.064,.067,red,wood,.47)
   }
   if(g.level&&up){
     g.piece('养性斋 · 卷环窗棂',x,t+.242,.057,m*.63,0,(b,l)=>{
       if(!l)return
       trim(b,0,-.148,0,m-.191,.296,.019,0x4a3d30,.026)
       for(const v of sides)b.box(v*m*.215,-.195,.006,.018,.409,.026,0x3f362b,wood)
       if(l>1){
         cord(b,12,0,.003,.02,.074,.079,.014,0x403532)
         for(const v of sides)b.box(0,v*.115-.037,.023,.016,.077,.023,0x37332a,wood)
       }
     },.289,11)
   }
 }
 if(g.level)trim(g,0,0,.014,w,h,.069,red,.141)
 g.box(0,-.064,.032,w+.064,.104,.188,red,wood,1)
 g.box(0,h-.084,.062,w,.033,.091,brass,wood,.772)
}
function centreDoor(g,w,h){
 const k=w/4
 g.box(0,0,-.064,w,h,.101,dark,wood,1)
 for(let i=0;i<4;i++){
   const side=i===0||i===3,x=(i-1.5)*k,a=side?1.224:1.041
   g.box(x,.029,0,k-.017,h-.073,.087,0x913222,wood,.84)
   pane(g,x,a,.055,k-.132,h-a-(side?.228:.598),true)
   if(!side)pane(g,x,h-.483,.053,k-.085,.29,true)
   if(!g.level)continue
   trim(g,x,a-.023,.069,k-.081,h-a-(side?.164:.543),.044,0x65241d,.054)
   trim(g,x,.102,.068,k-.134,a-.212,.046,0x692619,.073)
   if(!side){
     g.box(x,a-.011,.091,.025,h-a-.536,.029,0x682319,wood)
     const edge=x-Math.sign(x)*(k/2-.106)
     g.box(edge,1.231,.078,.079,.298,.047,0x614021,M.bronze)
     g.rod([edge,1.29,.134],[edge,1.48,.134],.023,brass,M.bronze,7)
   }else{
     g.piece('养性斋 · 门裙团花',x,.673,.114,.43,0,(b,l)=>{
       if(!l)return
       cord(b,20,0,0,0,.247,.251,.012,brass,metal)
       cord(b,16,0,0,.004,.216,.219,.007,brass,metal)
       for(let j=0;j<6;j++){
         const a=j*TAU/6
         cord(b,9,.085*Math.cos(a),.085*Math.sin(a),.014,.065,.065,.01,brass,metal)
       }
       for(let j of sides)b.box(0,j*.341-.012,0,.434,.024,.021,brass,metal)
     },.58,9)
   }
 }
 trim(g,0,0,.038,w+.031,h,.084,red,.2)
 g.box(0,-.002,.038,w,.087,.216,0x604438,wood)
}
function balcony(g,w){
 // The lower register has five gilded panels. The top register is open,
 // with small turquoise and gilt posts, not a continuous opaque surface.
 const n=Math.max(3,Math.round(w/.614)),m=w/n
 g.box(0,.035,0,w,.369,.132,red,wood,.668)
 g.box(0,.377,.009,w,.083,.172,0xb35333,wood,.659,true)
 g.box(0,.835,0,w,.075,.141,red,wood,.71,true)
 for(let j=0;j<=n;j++){
   const x=(j-n/2)*m
   g.box(x,.443,0,.046,.398,.062,0x9d6251,wood,.48)
   if(!g.level)continue
   g.box(x,.724,0,.106,.127,.113,green,wood,.5)
   g.box(x,.688,0,.131,.043,.123,brass,metal)
   g.box(x,.441,0,.082,.055,.084,lapis,wood)
   if(j===n)continue
   g.box(x+m/2,.102,.069,m-.069,.205,.019,0x845124,wood,.373)
   g.box(x+m/2,.133,.082,m-.106,.148,.013,0xf5ca63,M.parkBand)
 }
 if(g.level)g.box(0,.864,.069,w,.024,.028,green,wood,.567)
}

// The upper beam below the round tile ends is weathered timber with an
// inset rail of open carving. Keep the carving in a separate near mesh.
function lintelRelief(g,l,w){
 if(!l)return
 const n=8,m=(w-.216)/n
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*m
   g.box(x,-.069,.01,m-.022,.133,.022,0x3c342c,wood,.286)
   if(l>1){
     const pts=[[-.453,-.018],[-.31,.031],[-.21,.032],[-.112,.014],[-.158,-.018],[-.248,-.009],[-.203,.011]]
     for(let sign of sides){
       let p=[x+sign*pts[0][0]*m,pts[0][1],.029]
       for(let j=1;j<pts.length;j++){
         const q=[x+sign*pts[j][0]*m,pts[j][1],.034]
         g.rod(p,q,.012,0x796958,wood,5);p=q
       }
     }
     g.box(x,-.027,.032,.043,.061,.022,0x8e7964,wood,.108)
   }
 }
}
function beam(g,w,above,principal){
 const paint=above?grey:0x626850
 // Here y=0 is the lower edge of the beam.
 g.box(0,.014,0,w,.591,.226,paint,wood,.81,true)
 g.box(0,0,0,w,.106,.279,above?0x716661:0x473f35,wood,.54,true)
 g.box(0,.346,.003,w,.188,.255,above?0x635a52:0x92896c,M.parkBand,0,true,.822)
 g.box(0,.543,0,w,.116,.262,above?0x675445:0x3c5840,wood,.912,true)
 if(g.level){
   const n=above?0x544538:0x594f39
   g.box(0,.122,.104,w-.091,.203,.053,n,wood,.341)
   for(const sign of sides){
     const x=w*sign*.5
     for(let j=0;j<3;j++){
       // Each short return steps outwards beneath the cross beam.
       const width=Math.min(.283+.118*j,w*.213)
       g.box(x-sign*width/2,-.173+j*.055,.021,width,.068,.167,paint,wood,.363,true)
     }
     g.box(x-sign*w*.223,.108,.132,.051,.229,.066,0x897766,wood,.561)
   }
   if(principal)g.piece('养性斋 · 镂花绦环板',0,.218,.137,w*.526,0,(b,l)=>lintelRelief(b,l,w),.49,5)
 }
}
function bay(g,x,w,level,principal,terminal=false){
 const up=level===upper,y=level,windowZ=up?-1.074:-.192
 const door=principal&&!up
 const H=(up?7.533:3.386)-y
 const count=terminal||w<2.33?3:4
 if(door)g.at(x,y,windowZ,0,()=>centreDoor(g,w-.238,H))
 else{
   g.box(x,y,windowZ-.085,w,.796,.213,up?0x845340:0x82422e,M.bond,1.051)
   g.at(x,y+.798,windowZ,0,()=>windowBay(g,w-.204,H-.78,up,count))
 }
 if(up)g.at(x,y,0,0,()=>balcony(g,w-.176))
 g.at(x,y+H,0,0,()=>beam(g,w,up,principal&&up))
}
function range(g,stops,main=false,end=false,join=false){
 const w=stops.at(-1)-stops[0],mid=(stops.at(-1)+stops[0])/2
 g.box(mid,4.003,-.056,w,.379,.303,0xbf9150,M.parkBand,0,true)
 g.box(mid,4.381,-.023,w,.062,.453,0x9c8464,wood,.846,true)
 g.box(mid,4.421,-.57,w,.035,1.451,0x82675f,M.plank,.581,true)
 for(const y of [lower,upper]){
   for(let i=0;i<stops.length;i++){
     const x=stops[i]
     if(i>0)bay(g,(x+stops[i-1])/2,x-stops[i-1],y,main&&i===3,end)
     if((join===1&&i===0||join===-1&&i===stops.length-1)||(end&&(i===0||i===stops.length-1)))continue
     const h=y===upper?3.686:3.473
     g.box(x,y,0,.239,h,.239,red,wood,.788,true)
     if(g.level){
       g.box(x,y+h-.537,0,.242,.538,.242,y===upper?grey:0x44524b,wood,.24)
       if(y===upper){
         g.box(x,.491+y,.123,.093,.127,.016,brass,metal)
         g.box(x,.512+y,.134,.054,.086,.009,0x843c26,wood)
       }
     }
   }
 }
}
function ledge(g,w,d){
 g.box(0,8.116,0,w+.886,.284,d+.826,0x594637,wood,1.334,true)
 roof(g,{w:w+1.367,d:d+1.432,y:eave,h:3.162,kind:'hip',beasts:3,scale:.452,lift:.613,ornament:.957})
}

function terrace(g){
 const b=2.186,r=front+4.992
 g.box(0,.025,0,25.604,.482,6.704,0xe3d7c6,M.marble,1.693)
 g.box(0,.026,5.196,25.159,.462,5.964,0x827870,M.floor,1.051)
 g.box(0,.47,5.196,25.284,.046,6.025,0x92877b,M.pave,1.418)
 stair(g,0,.509,8.211,4.304,.438,1.217,{step:.116})
 for(const v of sides){
   const segment=(axes.at(-1)-b-.105)*.5
   for(let j=0;j<2;j++){
     const a=v*(b+(j+.5)*segment)
     g.at(a,.522,r,0,()=>gardenRail(g,segment,0,j===(v>0?1:0),1.06))
   }
   const slope=(begin,end,y,dy)=>g.at(v*b,y,(begin+end)/2,Math.PI/2,
     ()=>gardenRail(g,end-begin,dy,true,1.038))
   slope(r+.142,9.387,.295,-.44)
 }
}
export function galleryStudy(g){
 const corner=axes.at(-1),nose=8.803
 const width=22.753,depth=6.478
 terrace(g)
 g.box(0,.517,-.708,width,7.708,5.079,0xb54a32,M.wall,1.712)
 g.box(0,4.22,0,width+.246,.181,depth+.108,0x7c3026,wood,1.675,true)
 g.at(0,0,front,0,()=>range(g,axes,true))
 ledge(g,width,depth)
 for(const v of sides){
   const axle=width/2-.078
   const returnWidth=axle-corner,centre=(axle+corner)*.5
   const W=nose-front
   // The turns share the corner posts. Retain a continuous gallery floor.
   const turns=[0,1.928,3.849,W].map(x=>x*v).sort((a,b)=>a-b)
   g.at(v*corner,0,front,v*Math.PI/2,()=>range(g,turns,false,false,v))
   g.box(v*(centre+.556),.517,4.701,returnWidth-1.045,7.706,5.907,0xb04832,M.wall,1.71)
   g.box(v*centre,4.205,4.563,returnWidth+.207,.193,8.526,0x7b3026,wood,1.32,true)
   g.at(v*centre,0,nose,0,()=>range(g,[-returnWidth*.5,0,returnWidth*.5],false,true))
   g.box(v*axle,lower,nose,.242,7.589,.242,red,wood,.872)
   g.box(v*axle,.523,4.859,.209,7.627,7.856,0x983726,M.wall,1.361)
   g.at(v*centre,0,3.998,v*Math.PI/2,()=>ledge(g,9.745,returnWidth+.432))
 }
 // Upper transverse beam at z=front. Front edge of its moulding is 3.192.
 // The plaque is tilted down, so the feet sit a little closer to the beam.
 plaque(g,64,middle,7.845,front+.248)
}
