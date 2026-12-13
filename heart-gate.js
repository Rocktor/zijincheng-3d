// 养心门 · Looking north. The two lanterns stand farther apart and closer
// to the gate than the two seated lions. The open screen beyond the doors
// is an independent wooden screen, not a second masonry gate.
import {M,sides} from './geometry.js'
import {roof} from './roof.js'
import {tree,partition} from './district.js'
import {plaque} from './tablet.js'
import {vat} from './vessels.js'
import {squareGuard} from './furnishings.js'
import {lion} from './guardians.js'
import {glazeFlower,flowerCorners,inset} from './gate-inlay.js'
const {PI}=Math
const plaster=0xb54435,red=0x982b1d,dark=0x6d261f,green=0x356344,
  teal=0x335847,yellow=0xd29139,ochre=0xd0a062,iron=0x342f2c,
  high=0x665e4d,stone=0xc2b5a1,pale=0xe6d8c4,shade=0x7b5b4c
const rust=0x8e362a,gray=0x4e4942
const W=M.wood,E=M.enamel,B=M.bronze,L=M.marble
const strip=(g,x,y,z,w,h,d,c=red,m=W)=>g.box(x,y,z,w,h,d,c,m,0,true)
const P=1.439,D=.741,A=2.868,Y=3.684
export const lionGrid={x:2.63,z:3.326,s:.433,y:.389}
const X=-109.18,Z=-162.93
function head(g,w,d,y,side=false){
 const h=side?.286:.677
 strip(g,0,y,0,w,h,d*2,green,E)
 for(let v of sides)g.at(0,y,0,v>0?0:PI,()=>{
   const n=side?1:2,H=(h-.058)/n
   for(let j=0;j<n;j++){
     if(!side){
       for(let k of sides)inset(g,j?'upper':'lower',k*w*.25,.013+j*H,d+.008,w*.5,H,k>0)
     }else inset(g,'lozenge',0,.011,d+.011,w-.086,h-.014)
     strip(g,0,.003+j*H,d,w,.023,.043,yellow,E)
   }
   strip(g,0,h-.048,d,w+.057,.053,.064,teal,E)
   if(!side)strip(g,0,h*.5-.068,d,w+.011,.067,.051,yellow,E)
   if(g.level)for(let j=0;j<=Math.round(w/.416);j++){
     const x=w*(j/Math.round(w/.416)-.5)
     strip(g,x,h+.01,d-.128,.17,.185,.372,0x564335,W)
     strip(g,x,h+.158,d+.004,.239,.122,.365,green,E)
     strip(g,x,h+.251,d+.061,.313,.097,.509,teal,E)
     if(g.level>1){
       strip(g,x,h+.279,d+.29,.117,.112,.192,ochre,E)
       strip(g,x,h+.168,d+.127,.182,.047,.191,0x996332,E)
       strip(g,x,h+.059,d+.068,.096,.089,.128,teal,E)
     }
   }
 })
 strip(g,0,y+h,0,w+.052,.332,2*d-.054,0x704732,W)
 strip(g,0,y+h+.327,0,w+.26,.081,2*d+.551,0x637654,E)
 strip(g,0,y+h+.403,0,w+.296,.074,2*d+.633,0x705441,W)
}
function dado(g,w,d,h,wing){
 strip(g,0,.024,0,w,.192,d+.226,stone,L)
 strip(g,0,.194,0,w-.113,h-.281,d-.067,stone,L)
 strip(g,0,h-.162,0,w+.049,.161,d+.287,pale,L)
 if(!g.level)return
 strip(g,0,h-.228,0,w+.016,.071,d+.249,stone,L)
 strip(g,0,h-.319,0,w-.043,.11,d+.161,pale,M.cloud)
 strip(g,0,.136,0,w+.032,.061,d+.181,pale,L)
 strip(g,0,.192,0,w-.027,.113,d+.069,pale,M.cloud)
 if(g.level>1)for(let t of sides){
   let N=Math.round(w/.107)
   for(let j=0;j<N;j++){
     const x=w*((j+.5)/N-.5)
     g.oval(x,.278,t*(d/2+.017),.054,.077,.026,pale,L,6)
     g.oval(x,h-.264,t*(d/2+.065),.057,.055,.036,stone,L,6)
   }
 }
}
export {head as glazedLintel,reveal as glazedPier}
function reveal(g,w,d,y,t,wing=false,owner=47){
 const base=wing?.747:.86,span=w-.282,height=y-base-.079
 dado(g,w,2*d,base,wing)
 strip(g,0,base,0,w,y-base,d*2,plaster,M.plaster)
 for(let v of sides){
   strip(g,v*(w-.134)*.5,base,0,.143,y-base,2*d+.091,yellow,E)
   if(g.level)for(let j=1;j<9;j++)strip(g,v*(w-.134)*.5,base+(y-base)*j/9,0,.144,.006,2*d+.094,0xa67030,E)
 }
 strip(g,0,base,0,w,.047,d*2+.073,ochre,E)
 const cy=base+.049+.5*height
 g.at(0,cy,d+.022,0,()=>{
   if(g.level)flowerCorners(g,height,span,.014,wing?1.102:1,owner===23)
   g.piece(owner===23?'诚肃门琉璃花心':wing?'养心门花鸟':'养心门九花',0,0,.013,1.03,0,(m,l)=>glazeFlower(m,l,wing,owner===23),1.121,0,owner)
 })
 if(wing)strip(g,0,.402,d+.003,w,.271,.129,green,M.brocade)
}
export function littleLight(g,l){
 // Two square, convex courses, a very small finial and a stone support
 // with a cross-shaped section. Each face is a separate pane of glass.
 const block=(y,w,h,d,c=stone,m=L)=>strip(g,0,y,0,w,h,d,c,m)
 block(0,.527,.145,.548)
 block(.136,.475,.102,.491)
 block(.229,.341,.927,.171,pale)
 block(.229,.171,.927,.341,pale)
 block(1.125,.401,.117,.423)
 block(1.224,.496,.085,.502,pale)
 block(1.301,.679,.067,.679,iron,B)
 block(1.367,.61,.683,.607,0x96806a,W)
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   strip(g,.281,1.328,.281,.061,.741,.061,iron,B)
   strip(g,.005,1.326,.317,.039,.75,.025,iron,B)
   for(let k of sides){
     const a=k*.13
     g.quad([a-.115,1.992,.308],[a+.115,1.992,.308],[a+.115,1.388,.308],[a-.115,1.388,.308],
       0xceb598,M.plain,[0,0,1,1],[.444,.576,.831,.678],[0,0,1])
     if(l){
       strip(g,.236*k,1.368,.311,.01,.643,.016,high,B)
       strip(g,.126*k,1.964,.318,.225,.022,.017,high,B)
       strip(g,.126*k,1.394,.318,.225,.018,.017,high,B)
     }
   }
   if(l){
     strip(g,0,.24,.156,.074,.974,.035,0xa69781,L)
     const arc=[[.092,.724],[.144,.872],[.224,1.041],[.242,1.17],[.282,1.225]]
     for(let k=0;k<4;k++){
       const [a,b]=arc[k],[c,d]=arc[k+1]
       for(const s of sides)g.quad([.055*s,b,.066],[.055*s,b,a],[.055*s,d,c],[.055*s,d,.066],pale,L,undefined,1,[s,0,0])
       strip(g,0,b,a,.113,d-b,c-a+.035,pale,L)
     }
     g.oval(0,1.108,.232,.059,.072,.04,stone,L,8)
   }
 })
 block(2.024,.731,.061,.728,iron,B)
 for(let j=0;j<2;j++){
   const w=j?.325:.454,h=j?.227:.203,y=2.061+j*.185
   for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
     const p=(s,t)=>[s*(w*(1-t)+.043*t),y+h*t*t+.031*s*s*(1-t),w*(1-t)+.043*t]
     for(let a=0;a<6;a++){
       const t=a/6,T=(a+1)/6
       for(let k=0;k<4;k++){
         const u=k*.5-1
         g.quad(p(u,t),p(u+.5,t),p(u+.5,T),p(u,T),gray,B)
       }
       if(l)g.rod(p(1,t),p(1,T),.009,high,B,6)
     }
     g.rod(p(-1,0),p(1,0),.012,iron,B,5)
   })
 }
 g.oval(0,2.498,0,.078,.079,.078,iron,B,l?13:6)
}
function foldingScreen(g){
 const w=6.981,floor=.188,H=3.477
 strip(g,0,.01,0,w+.729,floor,.998,stone,L)
 for(let s of sides){
   let x=s*2.481
   strip(g,x,floor,0,2.093,H,.132,dark)
   strip(g,x,.612,.083,1.708,2.66,.07,0x8a3627)
   for(let j=0;j<2;j++){
     const u=1.72-j*.24,v=2.672-j*.24
     for(let a of sides){
       strip(g,x+a*u/2,.604+j*.12,.123,.024,v,.025,ochre)
       strip(g,x,.604+j*.12+v*(1+a)/2,.123,u,.023,.023,ochre)
     }
   }
   strip(g,s*3.473,.012,0,.26,3.841,.221,rust)
   strip(g,s*1.442,.043,0,.182,3.767,.212,rust)
   strip(g,s*1.141,floor,0,.536,H,.142,dark)
   strip(g,s*1.141,.397,.076,.411,2.586,.047,0xad8151,M.lattice)
   strip(g,s*.899,.176,.074,.076,2.895,.074,ochre)
   for(let x of [.931,1.347])strip(g,s*x,.354,.104,.026,2.674,.037,ochre)
   g.at(.849*s,floor,.043,s*1.386,()=>{
     const q=-s*.409
     strip(g,q,0,0,.817,2.918,.118,dark)
     strip(g,q,.999,.038,.71,1.77,.114,0xa58162,M.lattice)
     strip(g,q,.13,.051,.702,.749,.113,0x9a6248,M.redSkirt)
     for(let v of sides)strip(g,q+v*.369,.142,.109,.03,2.72,.034,ochre)
   })
 }
 strip(g,0,2.816,0,2.817,.871,.155,0xab8d68,M.lattice)
 strip(g,0,3.656,0,w+.21,.193,.279,dark)
 for(let h of [.129,.492])for(let k of sides)strip(g,2.481*k,h,.086,2.017,.054,.115,rust)
 for(let h of [3.129,3.657])strip(g,0,h,.086,w,.054,.115,rust)
 strip(g,0,3.833,0,w+.333,.09,.579,0x824336,W)
 roof(g,{w:7.737,d:1.263,h:.397,y:3.931,kind:'straight',scale:.226,colour:0xd99a68,lift:.048,small:true})
}
// Handles and the turned pin ends are attached to the reveal instead of
// the ceiling of the adjoining screen. The passage floor stays level.
export function mindGate(world,leaves){
 world.add('养心门',X,Z,19.07,47,g=>g.at(X,0,Z,0,()=>{
   const w=A-P
   for(let s of sides){
     // Keep the centre passage open and the two reveals separate.
     if(g.level===1)(g.blocks??=[]).push([X+s*(P+A+2.516)*.5,1.924,Z+.131,(A-P+2.516)*.49,1.025,.353])
     g.at(s*(A+P)*.5,0,0,0,()=>reveal(g,w,D,Y,s))
     strip(g,s*(P+.033),.09,.064,.159,Y,.347,dark)
     g.at(s*(A+1.258),0,.131,0,()=>{
       reveal(g,2.516,.401,3.237,s,true)
       head(g,2.55,.41,3.231,true)
       roof(g,{w:2.94,d:1.96,h:.734,y:3.984,kind:'straight',scale:.266,lift:.148,small:true})
     })
     g.at(s*11.69,0,.029,0,()=>partition(g,12.664,3.057,.59))
     const x=s*lionGrid.x
     g.piece('养心门方灯',s*4.234,1.337,1.793,1.432,0,(m,l)=>m.at(0,-1.297,0,0,()=>littleLight(m,l)),1.063,1.619,47)
     strip(g,x,.019,lionGrid.z,1.273,.106,1.42,stone,L)
     strip(g,x,.123,lionGrid.z,1.191,.146,1.32,pale,M.cloud)
     strip(g,x,.256,lionGrid.z,1.104,.131,1.259,stone,L)
     lion(g,x,lionGrid.y,lionGrid.z,s,lionGrid.s,true,'mind')
     squareGuard(g,x,.046,lionGrid.z,2.071,2.257,true,47)
     // Leave an aisle on either side of the wooden screen.
     vat(g,s*8.476,.046,-4.514,false,.986,{iron:true,id:47,angle:0})
     if(g.level){
       const b=s*6.289
       strip(g,b,.006,-2.377,1.919,.182,2.131,0xbcb3a2,M.stone)
       strip(g,b,.179,-2.377,1.771,.053,1.986,0x645239,M.grass)
     }
   }
   strip(g,0,3.198,0,2*P+.078,Y-3.195,2*D,dark)
   strip(g,0,.046,0,2.946,.149,1.794,stone,L)
   strip(g,0,.161,.142,P*2,.176,.139,red)
   g.at(0,.194,.053,0,()=>leaves(g,2*P-.098,3.024,true,true))
   for(let j=-1.5;j<2;j++){
     const a=j*.624
     g.rod([a,3.427,D-.18],[a,3.427,D+.141],.106,red,W,6)
     g.rod([a,3.427,D+.132],[a,3.427,D+.155],.11,0xe4b054,E,6)
     g.rod([a,3.427,D+.15],[a,3.427,D+.162],.088,0x9f3726,W,6)
   }
   head(g,A*2+.061,D,Y)
   roof(g,{w:6.658,d:2.874,h:1.041,y:4.826,kind:'gable',beasts:1,ornament:.626,scale:.374,lift:.231})
   plaque(g,41,0,4.161,1.408,.528,.627,.107)
   g.at(0,0,-3.786,0,()=>foldingScreen(g))
 }),{y:3.324,range:.837})
 // Leaf silhouettes apply only to the adjacent trees. Both sides of
 // the gate must still cast on the court and shelter visitors in rain.
 for(let s of sides){
   const x=X+s*6.289,z=Z-2.377
   world.add('养心门树木',x,z,8.281,47,g=>tree(g,x,z,s<0?3.436:3.273,8452+s,'square'),{leaves:true,range:.496,y:4.711})
 }
}
