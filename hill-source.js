// The same surface generator feeds both synchronous and prefetched
// detail. This module has no renderer or DOM dependency.
import {TAU,rng,Mesh,sides} from './geometry.js'
import {rockery} from './lake-stone.js'
export const hillX=29.25,hillZ=-420.65
const controls=[[10.414,7.943,.075],[7.848,6.864,1.323],[7.644,5.981,1.323],[9.317,3.661,2.713],[9.34,2.907,2.713],[7.409,1.316,3.956],[7.358,.483,3.956],[8.682,-1.818,5.319],[8.619,-2.682,5.319],[6.521,-3.828,6.543],[5.984,-3.716,6.543],[5.512,-.711,7.999],[5.513,-.038,7.999],[4.902,2.493,9.507],[3.866,2.719,9.507]]
export const walk=controls.slice(1).map(([x,z,y],i)=>{
 const [X,Z,Y]=controls[i],dx=x-X,dz=z-Z,L=Math.hypot(dx,dz)
 return {x:X,z:Z,y:Y,dx,dz,rise:y-Y,L,a:Math.atan2(dz,dx)}
})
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
// Horizontal offsets from the two mountain paths are identical at every
// height. Reuse one row of x,z profiles instead of projecting every
// voxel against fourteen tread segments. Preserve operation order in y.
function passages(){
 const row=[],tunnel=[]
 return (x,y,z,value,step,i,j,k)=>{
   let t=value
   // Force a strong rim where the brick tunnel meets the lake stone.
   if(z>.092&&z<7.983&&Math.abs(x)<2.812&&y<3.683)t=Math.min(t,Math.max(Math.abs(x)-2.167,y-3.239,z-7.866))
   if(z>-.289){
      const profile=tunnel[j]??=[]
      const height=profile[i]??=1.311-Math.hypot(x,Math.max(0,y-1.784))
      t=Math.max(t,Math.min(height,z+.25))
   }
   if(z>=7.889&&Math.abs(x)<1.766&&y<3.601)t=Math.max(t,1.629-Math.abs(x))
   if(Math.abs(x)<4.262&&Math.abs(z)<4.287)t=Math.max(t,y-9.419)
   if(z< -4.285)t=Math.max(t,-4.421-z)
   if(Math.abs(Math.abs(x)-4.293)<1.012&&y<2.843)t=Math.max(t,z-8.667)
   if(Math.abs(x)>3.58){
     const path=row[i]??=[]
     if(j===1){
       path.length=0
       for(const {x:X,z:Z,y:Y,dx,dz,rise,L} of walk){
         const a=Math.abs(x)-X,b=z-Z
         if(Math.abs(a)>4||Math.abs(b)>4)continue
         const u=Math.min(1,Math.max(0,(a*dx+b*dz)/(L*L)))
         const p=.741-Math.hypot(a-u*dx,b-u*dz)
         if(p>-.226)path.push(p,Y,u*rise)
       }
     }
     for(let at=0;at<path.length;at+=3){
       const p=path[at],h=y-path[at+1]-path[at+2]
       t=Math.min(t,Math.max(.182-p,h+.178))
       t=Math.max(t,Math.min(p,h+.089,2.319-h))
     }
   }
   return t
 }
}

export function carve(g){
    rockery(g,{box:[-12.683,-.844,-5.761,25.366,13.415,17.197],steps:[.976,.398,g.macro?.17:.224],field:mound,shape:passages(),tint:0x9e9990,rough:1.248})
}
export const surfaceBudget=level=>(level===3?313000:199000)*84
export function prepareSurface(level){
 const g=new Mesh(2,surfaceBudget(level)/84)
 g.macro=level===3
 g.at(hillX,0,hillZ,0,()=>carve(g))
 return {level,n:g.n,data:g.data}
}
