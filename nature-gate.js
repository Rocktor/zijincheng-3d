// 养性门, looking north from the back of 宁寿宫. Distances are
// fitted to the doorway photographs, with a clear, deep front porch.
// The outer pair of bays has solid infill. Only three have doors.
import {C,M,sides,TAU} from './geometry.js'
import {hall,plaque} from './halls.js'
import {stair} from './stone.js'
import {stairCourt} from './deepgate.js'
import {lion} from './guardians.js'
const W=M.wood,B=M.bronze,A=M.gilded
const gold=0xe7b565,ochre=0xa4753d,dark=0x513925,iron=0x463e36
const red=0xa12d1f,brick=0x90211a,mulberry=0x621817,stone=0xd2c5b5
const {PI,cos,sin,abs}=Math
const b=(g,x,y,z,w,h,d,c=red,m=W)=>g.box(x,y,z,w,h,d,c,m,0,true)
const X=292.56,Z=-262.04,plinth=1.067
export const gateRows=[3.586,4.069,4.54,4.069,3.586],doorWidths=[0,2.334,2.551,2.334,0]
export const pegs=4,studs=9
const doorPlane=-.592
const court={a:4.236,b:3.066,x:6.32,pass:12.632,center:1.463,scale:.688,relief:2}
function rule(g,x,y,z,w,h,t=.016,c=gold){
 for(let side of sides){
   b(g,x+side*(w-t)*.5,y,z,t,h,.008,c,B)
   b(g,x,y+.5*(1+side)*(h-t),z,w-t*2,t,.008,c,B)
 }
}
// A solid six-sided hairpin with a narrow gold margin. Many axial rods
// elsewhere in the model represent an open moulding, not a capped peg.
export function pin(g,x,y,z,r,d,col=red){
 const point=(i,s,t)=>[x+r*s*cos(i*PI/3),y+r*s*sin(i*PI/3),z+d*t]
 for(let i=0;i<6;i++){
   const a=point(i,.874,0),u=point(i+1,.874,0),p=point(i,1,1),q=point(i+1,1,1)
   const f=point(i,.823,1.023),k=point(i+1,.823,1.023)
   g.quad(a,u,q,p,i<3?col:brick,W,undefined,.98,[cos((i+.5)*PI/3),sin((i+.5)*PI/3),0])
   g.quad(p,q,k,f,gold,B,undefined,1,[0,0,1])
   g.tri([x,y,z+1.023*d],f,k,col,W,undefined,.98,[0,0,1])
 }
}
// Cast escutcheon: lobed plate, upper boss, projecting hinge and drop ring.
export function pull(g,l){
 const n=l>1?36:16,a=i=>i*TAU/n
 const L=(i,y,z,r,t=0)=>[r*cos(a(i)),y+sin(a(i))*r+t,z]
 const border=(y,r,h)=>{
   function p(i,z,f=1){
     const b=a(i)
     const k=1+.044*cos(b*8)
     return [r*k*cos(b)*f,y+h*k*sin(b)*f,z]
   }
   for(let j=0;j<n;j++){
     g.tri([0,y,.023],p(j,.023),p(j+1,.023),ochre,B,undefined,.8,[0,0,1])
     g.quad(p(j,.023),p(j+1,.023),p(j+1,.003),p(j,.003),dark,B)
     if(l)g.rod(p(j,.023,.924),p(j+1,.023,.924),.0035,gold,B,5)
     if(l>1&&j%3===0)g.oval(...p(j,.026,.768),.004,.004,.003,gold,B,5)
   }
 }
 border(.139,.072,.065)
 border(.048,.092,.069)
 if(l){
   for(let v of sides){
     g.oval(.029*v,.149,.043,.029,.014,.02,iron,B,8)
     g.oval(.026*v,.144,.059,.008,.009,.004,gold,B,6)
     g.line([[.01*v,.165,.038],[.041*v,.167,.042],[.053*v,.145,.037]],.007,gold,B,5)
     g.line([[.002*v,.094,.036],[.034*v,.077,.045],[.069*v,.044,.031],[.033*v,.018,.039]],.007,ochre,B,5)
   }
   g.oval(0,.121,.051,.03,.024,.025,ochre,B,12)
   g.oval(0,.044,.058,.026,.03,.042,iron,B,12)
   g.rod([-.024,.038,.095],[.024,.038,.095],.015,iron,B,10)
 }
 g.line(Array.from({length:n+1},(_,i)=>L(i,-.018,.099-.016*sin(a(i)),.054)),.0096,iron,B,l>1?10:5)
}
function nail(g,x,y,z,r,n){
 // Hemispherical head. Model only the visible portion of each stud.
 const p=(i,s,d)=>[x+s*r*cos(i*TAU/n),y+s*r*sin(i*TAU/n),z+r*d]
 const N=i=>[cos(i*TAU/n),sin(i*TAU/n),.091]
 const M=i=>[.61*cos(i*TAU/n),.61*sin(i*TAU/n),.793]
 const top=[x,y,z+r*.944]
 for(let j=0;j<n;j++){
   const a=p(j,1,0),b=p(j+1,1,0),u=p(j,.687,.682),v=p(j+1,.687,.682)
   if(n<6)g.tri(a,b,top,iron,B,undefined,.973,[N(j),N(j+1),[0,0,1]])
   else{
     g.quad(a,b,v,u,iron,B,undefined,.943,[N(j),N(j+1),M(j+1),M(j)])
     g.tri(u,v,top,0x6b5545,B,undefined,1,[M(j),M(j+1),[0,0,1]])
   }
 }
}
export function hardware(g,l,w,h,wrapped=true){
 const n=l>1?12:l?7:5,dy=(h-.342)/8,dx=w/9
 for(let i=0;i<studs;i++)for(let j=0;j<studs;j++)nail(g,(i-4)*dx,.171+j*dy,.003,.037,n)
 if(!l||!wrapped)return
 for(let v of sides){
   const y=v>0?h-.171:.171
   const length=4*dx
   for(let j of sides){
     const x=j*(w-length)*.5
     b(g,x,y-.122,-.006,length-.009,.244,.017,0x987452,B)
     for(let t of sides){
       b(g,x,y+t*.087,.006,length-.012,.009,.007,0xb7925c,B)
       b(g,x,y+t*.064,.005,length-.021,.013,.007,0x674d34,B)
       if(l>1)for(let i=-5;i<=5;i++)g.oval(x+i*dx*.324,y+t*.105,.005,.008,.009,.006,0xc1975e,B,5)
     }
   }
 }
}
export function gateLeaf(g,w,h,main,owner=48){
 for(let v of sides){
   const x=v*w*.25
   b(g,x,.028,0,w*.5-.004,h-.02,.19,0xb93926)
   if(owner!==45)for(let k of [.307,.81])b(g,x,h*k,-.133,w*.5-.031,.104,.089,brick)
   {
     g.piece('门钉与包叶',x,.018+h*.5,.094,Math.hypot(w/4,h/2)+.146,0,(m,l)=>m.at(0,-h*.5,0,0,()=>hardware(m,l,w*.5,h-.03,owner!==45)),1.529,1.984,owner)
     if(g.level)for(let j=1;j<5;j++)b(g,x+w*.5*(j/5-.5),.053,.095,.004,h-.074,.003,0x95291d)
     g.piece('铜门钹',v*w*.057,h*.452,.095,.334,0,(m,l)=>pull(m,l),.39,7.418,owner)
   }
 }
 b(g,0,.023,.094,.009,h-.046,.005,mulberry)
 if(main){
   const y=h*.295
   for(let x of [-.273,-.081,.08,.28])b(g,x,y-.051,.149,.029,.091,.111,iron,B)
   b(g,0,y-.013,.224,.712,.031,.039,iron,B)
   g.line([[-.09,y,.197],[-.116,y-.079,.197],[-.087,y-.152,.21],[-.059,y-.128,.202],[-.057,y-.066,.203]],.01,iron,B,7)
   b(g,-.092,y-.179,.219,.081,.068,.052,ochre,B)
   g.oval(-.095,y-.142,.253,.008,.014,.004,dark,B,6)
 }
}
function opening(g,w,d,h,main){
 const margin=(w-d)*.5,y=main?3.273:3.119
 b(g,0,y,0,w-.056,h-y+.089,.384,red)
 b(g,0,.001,0,d+.08,.084,.556,0x702421)
 for(let v of sides){
   const x=v*(w+d)*.25
   b(g,x,0,0,margin-.008,y,.394,red)
   b(g,v*(d*.5+.064),0,.057,.111,y,.318,brick)
   if(g.level)for(const k of sides){
     const n=margin-.566,X=x-v*.039
     for(let [a,c] of [[.041,.368],[.464,.084],[.603,.398]])rule(g,X,y*a,k*.206,n,y*c-.021)
   }
 }
 if(g.level){
    for(let v of sides){
       rule(g,0,y+.386,v*.202,w-.824,h-y-.484,.022)
       rule(g,0,y+.429,v*.202,w-.91,h-y-.57,.009)
       rule(g,0,.028,.226*v,d+.093,y+.002,.031)
    }
    for(let j=0;j<pegs;j++)pin(g,(j-1.5)*d*.219,y+.328,.184,.125,.413)
 }
 g.at(0,.068,-.024,0,()=>gateLeaf(g,d-.014,y-.096,main))
}
function screen(g,{xx,X,W:w,D,plinth:y,h,H,r},post){
 const f=D/2,u=doorPlane,T=h+.052
 // A conservative inset of the closed door plane. Do not use the
 // space between this row and either colonnade as an occluder.
 if(g.level===1)(g.blocks??=[]).push([g.tr[0],g.tr[1]+y+T*.5,g.tr[2]+u-.014,w*.5-.211,T*.5-.152,.041])
 b(g,0,0,0,w+1.19,y,D+1.179,stone,M.stone)
 g.at(0,y,0,0,()=>{
   for(let x of X){
     for(let z of [-f,u,f])post(g,x,z,0,T+.11,r,g.level,red)
     b(g,x,T+.014,0,.253,.477,D,C.white,M.hexiPanel)
     if(g.level){
       b(g,x,T+.472,0,.335,.166,D,C.white,M.hexiBand)
       b(g,x,T+.627,0,.371,.169,D,0x789178,M.beam)
     }
   }
   for(let i=0;i<5;i++){
     const x=X[i]+xx[i]/2,span=xx[i]
     if(i>0&&i<4)g.at(x,0,u,0,()=>opening(g,span,doorWidths[i],T,i===2))
     else{
       b(g,x,.007,u,span-.052,T+.118,.442,red,M.plaster)
       b(g,x,.024,u,span-.042,.233,.466,0x842419)
     }
     b(g,x,T+.08,u,span,.682,.371,brick)
     if(g.level){
       b(g,x,T+.127,u,span,.507,.422,0xacc0aa,M.hexiPanel)
       b(g,x,T+.615,u,span,.131,.44,C.white,M.hexiBand)
       for(let v of sides){
         const Z=v*f,depth=abs(Z-u)
         const a=X[i],c=X[i+1],y=T+.764
         g.quad([a,y,u],[c,y,u],[c,y,Z],[a,y,Z],C.white,M.agedCeiling,[0,0,2.5,2.5],.952,[0,-1,0])
         if(g.level>1)for(let k=1;k<6;k++){
           const z=u+(Z-u)*k/6
           b(g,x,y-.054,z,span,.059,.046,0x356556)
           if(k<5)b(g,a+k*span/5,y-.047,(u+Z)/2,.043,.052,depth,0x486953)
         }
       }
     }
   }
   for(let v of sides){
     const a=v*(w/2-.078)
     b(g,a,0,0,.416,T+.284,D-.068,C.wall,M.plaster)
     b(g,a,0,0,.451,.349,D-.059,stone,M.bond)
     const x=v*(w/2-1.765)
     b(g,x,.057,f-.021,3.251,1.893,.103,0x982b22)
     if(g.level){
       rule(g,x,.153,f+.047,2.948,1.677,.022)
       b(g,x,1.968,f-.023,3.215,T-1.957,.143,0xc48c71,M.fangyan)
       for(let t of [-1,0,1])b(g,x+t*1.018,1.97,f-.01,.093,T-1.957,.181,brick)
     }
   }
   plaque(g,50,0,T+.014,u+.469,.721,.729,.081)
 })
}
export function natureGate(world){
 world.add('养性门',X,Z,16.641,48,g=>g.at(X,plinth,Z,0,()=>hall(g,{
   w:19.85,d:9.584,n:gateRows,m:[4.2,5.384],edge:1.866,scale:.558,eave:6.342,
   height:11.06,plinth:.063,kind:'gable',ornament:1.073,beasts:5,screen,radius:.226
 })),{y:6.118,range:.792})
 world.add('养性门前阶',X,Z,18.264,48,g=>g.at(X,0,Z,0,()=>{
   const width=23.398,depth=14.47,run=2.281
   stairCourt(g,width,depth,plinth,run,court)
   stair(g,0,plinth,-depth/2,court.pass,plinth-.052,2.087,{rot:PI,step:.176})
   for(let v of sides)lion(g,3.381*v,.065,depth*.5+run+.534,v,.586,true)
 }),{range:.844,y:3.326})
}
