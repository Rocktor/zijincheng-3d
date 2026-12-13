import {M,C,sides,TAU,norm,rng,mix} from './geometry.js'
import {fountains} from './garden-fountains.js'
import {rockery} from './lake-stone.js'
import {roof} from './roof.js'
import {gardenRail} from './garden-pool.js'
import {gardenDoor,crownBeam} from './garden-rooms.js'
import {sculpt} from './ceramic.js'
import {plaque} from './tablet.js'
const PI=Math.PI,marble=0xede5d6,cut=0xa0927c,jetRock=0xc7b69b,base=9.507
// Each side is a single continuous passage with two short landings.
// The same centre line is used to cut the cliff back from the treads.
const controls=[[10.414,7.943,.075],[7.848,6.864,1.323],[7.644,5.981,1.323],[9.317,3.661,2.713],[9.34,2.907,2.713],[7.409,1.316,3.956],[7.358,.483,3.956],[8.682,-1.818,5.319],[8.619,-2.682,5.319],[6.521,-3.828,6.543],[5.984,-3.716,6.543],[5.512,-.711,7.999],[5.513,-.038,7.999],[4.902,2.493,9.507],[3.866,2.719,9.507]]
const walk=controls.slice(1).map(([x,z,y],i)=>{
 const [X,Z,Y]=controls[i],dx=x-X,dz=z-Z,L=Math.hypot(dx,dz)
 return {x:X,z:Z,y:Y,dx,dz,rise:y-Y,L,a:Math.atan2(dz,dx)}
})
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
function mound(stamp){
 const R=rng(1583)
 // Set the lower skirt behind the arch. Clusters of stones are fused by
 // the surface net. Small lateral cuts open the sky between their tips.
 stamp(0,1.233,.812,10.896,4.146,8.247,0)
 stamp(0,4.285,.137,9.235,4.634,6.548,.039)
 stamp(0,7.762,.082,6.911,2.295,4.812,.002)
 for(let i=0;i<43;i++){
   const a=i*2.4,t=R()*.423+.598,b=Math.sin(a),q=Math.cos(a)
   const z=(b>0?7.93:5.547)*b*t+.46,x=10.359*q*t
   const h=(1.238-t*t*.53)*8.287+R()*1.683
   for(let k=0;k<6;k++){
     const u=k/5,dx=R()*.651-.323,f=1-u*u*.367
     const w=.696+.76*R(),v=.571+R()*.721
     stamp(x*f+dx,h*(u*.946+.03),z*f+R()*.698-.323,w,1.261*R()+.798,v,dx*.884)
   }
 }
 for(let j=0;j<24;j++){
   const angle=j*TAU/24,s=Math.cos(angle),c=Math.sin(angle)
   const x=4.418*s,z=4.516*c
   stamp(x,8.032,z,.826,1.616+R()*.832,.869,R()*.455-.164)
 }
 // Irregular pinnacles in front of the high terrace and the strong
 // clefts on each shoulder. Keep the two paths clear in passages().
 const trace=[[-8.67,4.79,4.52,.91],[-7.22,5.69,5.56,1.2],[-6.48,4.44,6.846,.81],
   [-5.31,5.486,8.26,.67],[-4.62,5.197,8.973,.86],[-4.206,4.88,10.326,.44],
   [-3.15,5.173,7.822,.94],[-2.44,4.902,9.865,.816],[-1.732,5.8,9.245,.865],
   [.472,5.61,8.915,.953],[1.27,5.197,9.806,.624],[2.446,5.58,9.356,1.002],
   [3.488,4.853,10.013,.617],[4.124,4.809,9.235,.876],[4.921,4.723,8.425,.84],
   [6.483,4.339,8.245,.887],[7.46,5.182,5.746,.768],[8.469,5.138,5.416,.951]]
 for(let [x,z,H,width] of trace){
   stamp(x,H-1.719,z,width,1.798,width,.221*R()-.113)
   for(let k=0;k<7;k++){
     const y=H-3.341+k*.475,depth=z+Math.min(2.168,(H-y)*.383)+width*R()*.642,r=(R()*.514+.341)*width
     stamp(x+R()*.717-.392,y,depth,r,.312+.388*R(),r*1.49,R()*1.114-.572)
   }
 }
 for(let v of sides){
   for(let k=0;k<29;k++){
     const x=v*(1.63+7.32*R()),y=.243+5.816*R(),z=9.31-y*.357-.089*Math.abs(x)
     stamp(x,y,z,.253+R()*.788,.322+.646*R(),.851+R()*.577,.932*R()-.461)
   }
 }
 for(const [x,z,H,w] of trace){
   for(let k=0;k<6;k++){
     const y=H-R()*4.618
     stamp(x+R()*.491-.597,y,z+(H-y)*.351+w*.528,.092+.363*R(),.136+.484*R(),.514+.973*R(),R()*.853-.347,true)
   }
 }
 for(let i=0;i<83;i++){
   const x=R()*17.32-8.62,y=.427+R()*6.657
   if(Math.abs(x)<1.717&&y<3.971)continue
   const f=R()*.372+.111
   stamp(x,y,9.381-y*.369-.091*Math.abs(x),f,.227+R()*.547,.681+R()*1.157,R()*.817-.311,true)
 }
 for(let i=0;i<271;i++){
   const u=R(),x=(R()-.5)*19.02,z=R()*10.331-1.235
   const a=.198+.526*R()
   stamp(x,.731+u*8.51,z,a,.174+R()*.591,a*1.856,R()*1.392-.667,true)
 }
}
function passages(x,y,z,value,step){
 let t=value
 // Force a strong rim where the brick tunnel meets the lake stone.
 if(z>.092&&z<7.983&&Math.abs(x)<2.812&&y<3.683)t=Math.min(t,Math.max(Math.abs(x)-2.167,y-3.239,z-7.866))
 if(z>-.289)t=Math.max(t,Math.min(1.311-Math.hypot(x,Math.max(0,y-1.784)),z+.25))
 if(z>=7.889&&Math.abs(x)<1.766&&y<3.601)t=Math.max(t,1.629-Math.abs(x))
 if(Math.abs(x)<4.262&&Math.abs(z)<4.287)t=Math.max(t,y-9.419)
 if(z< -4.285)t=Math.max(t,-4.421-z)
 if(Math.abs(Math.abs(x)-4.293)<1.012&&y<2.843)t=Math.max(t,z-8.667)
 if(Math.abs(x)>3.58){
   for(const {x:X,z:Z,y:Y,dx,dz,rise,L} of walk){
     const a=Math.abs(x)-X,b=z-Z
     if(Math.abs(a)>4||Math.abs(b)>4)continue
     const u=Math.min(1,Math.max(0,(a*dx+b*dz)/(L*L)))
     const p=.741-Math.hypot(a-u*dx,b-u*dz),h=y-Y-u*rise
     if(p>-.226){
       t=Math.min(t,Math.max(.182-p,h+.178))
       t=Math.max(t,Math.min(p,h+.089,2.319-h))
     }
   }
 }
 return t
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
 world.add('堆秀山与御景亭',29.25,-420.65,20.982,54,g=>g.at(29.25,0,-420.65,0,()=>{
    rockery(g,{box:[-12.683,-.844,-5.761,25.366,13.415,17.197],steps:[.976,.398,g.macro?.17:.224],field:mound,shape:passages,tint:0x9e9990,rough:1.248})
    apron(g);opening(g)
    for(let v of sides)sidePath(g,v)
    summit(g)
 }),{y:7.874,range:.696})
 fountains(world)
}
