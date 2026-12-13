import {M,C,sides,TAU,norm,mix} from './geometry.js'
import {fountains} from './garden-fountains.js'
import {walk,carve,hillX,hillZ} from './hill-source.js'
import {cachedSurface,hillPreloader} from './hill-cache.js'
import {roof} from './roof.js'
import {gardenRail} from './garden-pool.js'
import {gardenDoor,crownBeam} from './garden-rooms.js'
import {sculpt} from './ceramic.js'
import {plaque} from './tablet.js'
const PI=Math.PI,marble=0xede5d6,cut=0xa0927c,jetRock=0xc7b69b,base=9.507
// Each side is a single continuous passage with two short landings.
// The same centre line is used to cut the cliff back from the treads.
function sidePath(g,v){
 for(let [i,{x,z,y,dx,dz,rise,L,a}] of walk.entries()){
   const n=Math.max(1,Math.round(rise/.172)),w=rise?1.024:1.243
   g.at(x*v,y,z,v>0?a:PI-a,()=>{
     for(let j=0;j<n;j++){
       const h=rise*(j+1)/n,p=(j+.5)*L/n
       g.box(p,-.698,0,L/n+.035,h+.624,w,0x97826b,M.stone,.651)
       g.box(p,h-.089,0,L/n+.041,.089,w+.037,j%3?0xc7b6a5:0xb3a390,M.stone,.741)
     }
   })
 }
}
function opening(g){
 const front=8.127,H=1.799,r=1.086,U=1.428,n=g.level?36:12
 for(let v of sides){
   g.box(v*(r+U)*.5,.038,front/2,U-r,H,front,0xaaa394,M.bond,1.06)
   g.box(v*(r+U)*.5,.031,front,U-r+.046,H,.164,0xd5c9b4,M.marble,1.181)
   g.box(v*(r+U)*.5,1.692,front-.008,.448,.123,.296,marble,M.marble)
 }
 g.box(0,.047,front/2,2.384,.059,front+.84,marble,M.pave,1.007)
 for(let j=0;j<n;j++){
   const p=(f,R,z)=>[R*Math.cos(f*PI/n),H+R*Math.sin(f*PI/n),z]
   const a=(j+.5)*PI/n
   g.quad(p(j,r,.047),p(j+1,r,.047),p(j+1,r,front+.079),p(j,r,front+.079),0x877c69,M.bond,[0,0,.19,5.396],.713,[-Math.cos(a),-Math.sin(a),0])
   g.quad(p(j,r,front+.08),p(j+1,r,front+.08),p(j+1,U,front+.08),p(j,U,front+.08),j%3?0xd5c9b8:0xc8bdae,M.stone,undefined,1,[0,0,1])
 }
 g.box(0,.082,.114,2.785,3.167,.316,0x463f32,M.bond,1.271)
 g.box(0,3.087,8.099,1.651,.547,.191,0xb2a18b,M.marble,1.25)
 // The bilingual lintel inscription is still being checked. Do not
 // invent an inscription on the visible stone.
}
function summitPearl(g,y){
 const n=g.level?32:10
 g.lathe(0,y,0,[[-.168,.207],[-.081,.304],[-.051,.458],[.031,.482],[.126,.421],[.171,.329],
    [.209,.271],[.273,.249],[.306,.312],[.339,.354],[.386,.329]],0x9e7850,M.bronze,n)
 if(g.level)for(let i=0;i<14;i++)g.at(0,y,0,i*TAU/14,()=>{
   for(let v of sides)g.oval(v*.032,.061,.448,.05,.054,.021,0x9d7456,M.bronze,7)
   g.oval(0,.132,.414,.075,.066,.025,0xb59761,M.bronze,8)
 })
 const profile=[]
 for(let k=1;k<=14;k++){
    const a=k*PI/14
    profile.push([.662-.399*Math.cos(a),.377*Math.sin(a)])
 }
 g.lathe(0,y,0,profile,0xffdf83,M.foil,n)
}
function apron(g){
 g.box(0,.052,9.994,23.463,.032,6.188,0xd4cabe,M.pave,1.544)
 for(let v of sides){
   const x=11.718*v,z=11.809,d=1.704,h=.164
   g.box(6.613*v,.061,z,10.24,.104,.52,0xc9bcac,M.stone,1.313)
   g.box(x,.061,6.81,.479,.104,10.354,0xc9bcac,M.stone,1.313)
   for(let j=0;j<6;j++){
     g.at((1.494+d*(j+.5))*v,h,z,v>0?0:PI,()=>gardenRail(g,d,0,j===5,1.338))
     g.at(x,h,z-(j+.5)*d,v<0?-PI/2:PI/2,()=>gardenRail(g,d,0,j===5,1.338))
   }
 }
}
function summit(g){
 g.box(0,8.686,0,8.163,.691,8.109,0xbbafa0,M.bond,1.518)
 g.box(0,9.352,0,8.348,.155,8.309,marble,M.marble,1.27)
 g.at(0,base,0,0,()=>{
   for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
     for(let j=0;j<4;j++){
       if(i%2&&(i===1?j===3:j===0))continue
       g.at((j-1.5)*2.005,0,4.02,0,()=>gardenRail(g,2.005,0,j===3||i===1&&j===2,.954))
     }
     g.lathe(-2.638,.017,2.638,[[0,.248],[.038,.266],[.062,.244],[.135,.201],[.173,.185]],marble,M.marble,12)
     g.post(-2.638,.166,2.638,.19,3.982,0xb34231,M.wood,12)
     g.at(0,.106,2.631,0,()=>gardenDoor(g,4.951,2.845,6,2))
     g.box(0,.009,2.639,5.095,.119,.188,0x883225,M.wood)
     crownBeam(g,5.264,2.969,2.627)
     g.box(0,3.617,2.669,5.294,.375,.282,0xe6cd9e,M.hexiPanel,0,true)
     for(let j=-4;j<=4;j++){
       const x=j*.575
       g.box(x,3.991,2.669,.16,.167,.218,0x355e5b,M.wood,.366,true)
       g.box(x,4.119,2.691,.441,.079,.22,0x276052,M.wood,.387,true)
       for(let v of sides)g.box(x+v*.151,4.197,2.672,.117,.08,.214,0x4d695a,M.wood,.277,true)
     }
     g.box(0,4.267,2.886,5.519,.132,1.856,0x436352,M.wood,1.473,true)
   })
   g.box(0,.122,0,4.894,3.891,4.886,0x503128,M.wood)
   roof(g,{w:8.294,d:8.294,y:4.562,h:2.813,kind:'point',colour:0x418d66,beasts:3,scale:.423,lift:.602,tipTop:summitPearl})
   plaque(g,59,0,3.431,3.574,.498,.944,.148)
 })
}
export function hill(world){
 const obj=world.add('堆秀山与御景亭',hillX,hillZ,20.982,54,g=>g.at(hillX,0,hillZ,0,()=>{
    if(!cachedSurface(world,g))carve(g)
    apron(g);opening(g)
    for(let v of sides)sidePath(g,v)
    summit(g)
 }),{y:7.874,range:.696})
 world.primeHill=hillPreloader(world,obj)
 fountains(world)
}
