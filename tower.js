// A continuous perimeter at each course prevents the two long wings
// from intersecting the small corner eaves. Each of the two lower
// tiers has 12 projecting corners and 8 returns. The crown has four.
import {M,C,sides,TAU,norm,add,sub,mul,lerp,cross} from './geometry.js'
import {towerPlan,towerDepths,groundTower} from './tower-base.js'
import {guardian,hip,eaveRun,bank} from './eaves.js'
import {rafterBay} from './joinery.js'
import {figure} from './figures.js'
import {chiwen} from './chiwen.js'
const {PI,sin,cos,min,max,abs,round,ceil,floor,hypot,atan2}=Math
const gl=0xe6a341,ridge=0xe8a348,shade=0x946132,gold=0xf4cb72,sang=0x8b2b20
// Outer offsets from the post axes, spring height, top of slope, lift.
const tiers=[
 [1.865,-.608,6.514,7.914,.445,.614],
 [1.103,-.859,9.166,10.19,.399,.593],
 [1.014,-1.431,12.591,13.569,.581,.623]
]
const gableHalf=2.8+tiers[1][1],crownHalf=4.365+tiers[2][1]
const tile=0xf0ab44
const normal=(a,b,d)=>{
 let u=norm(cross(sub(b,a),sub(d,a)))
 return u[1]<0?mul(u,-1):u
}
function procession(g,point,scale,angle,length,guide,beasts=3){
 if(!g.level)return
 const gap=min(.583*scale,length*.772/(beasts+1)),f=gap/.55
 for(let j=0;j<=beasts;j++){
   const t=(j+.65)*gap/length,A=point(t),L=add(A,[0,.273*scale,0])
   figure(g,L,angle,f,j,(point(t+.001)[1]-A[1])*1000/length)
   if(guide)g.mark(...add(L,[0,(j===0?.52:j===2?.43:.367)*f,0]))
 }
 const b=point((beasts+1.763)*gap/length)
 if(g.level===2)g.piece('垂兽',...b,1.63*scale,angle,(m,l)=>guardian(m,scale,l),scale*1.35)
 else g.at(...b,angle,()=>{
   g.oval(0,.507*scale,0,.356*scale,.453*scale,.243*scale,ridge,M.enamel,7)
   g.oval(-.291*scale,.553*scale,0,.31*scale,.161*scale,.152*scale,gl,M.enamel,6)
 })
}
function crest(g,pt,s,projecting,guide){
 const a=pt(0),b=pt(1)
 const L=hypot(b[2]-a[2],b[0]-a[0]),phi=atan2(b[2]-a[2],b[0]-a[0])
 if(g.level===2&&projecting)hip(g,s,pt,1,L,phi,3)
 else{
   const n=g.level?7:3
   for(let j=0;j<n;j++){
     const a=pt(j/n),b=pt((j+1)/n)
     g.rod(a,b,(projecting?.206:.141)*s,gl,M.enamel,g.level?7:4)
     if(g.level&&projecting)g.rod(add(a,[0,.189*s,0]),add(b,[0,.189*s,0]),.103*s,ridge,M.enamel,6)
   }
 }
 if(projecting)procession(g,pt,s,phi,L,guide)
 else if(g.level){
   // A shorter turned-up cap in each re-entrant valley.
   const p=pt(-.021)
   g.at(...p,phi,()=>{
     g.oval(0,.034,0,.124,.097,.089,shade,M.enamel,8)
     g.rod([-.09,-.003,0],[-.137,.074,0],.073,gl,M.enamel,7,.038)
   })
 }
}
// Parametric apron. Roof faces are lofted between two offsets of the
// same closed polygon. Convex and re-entrant vertices share their exact
// heights with both adjacent pitches. Tile rolls use the face tangent.
function eaves(g,id,tier){
 const [lo,hi,Y,H,lift,s]=tiers[tier],cap=tier===2
 const a=towerPlan(id,lo,cap),b=towerPlan(id,hi,cap),N=a.length
 const convex=j=>cap||[0,2,3].includes(j%5)
 const divisions=g.level===2?6:g.level?4:2
 const depth=lo-hi
 for(let j=0;j<N;j++){
   const k=(j+1)%N,[A,B]=a[j],[D,F]=a[k]
   const L=hypot(A-D,B-F),angle=atan2(F-B,D-A)
   const dx=(D-A)/L,dz=(F-B)/L,front=[-dz,0,dx]
   const tangent=(u,v)=>u*dx+v*dz
   const left=tangent(b[j][0]-A,b[j][1]-B),right=tangent(b[k][0]-A,b[k][1]-B)
   const width=t=>L+(right-left)*t
   const point=(t,u)=>{
     // A roll projects either side of its centreline. At the last
     // sample its rim can cross the diagonal by up to 1.6 cm.
     const f=min(1,max(0,u))
     const jump=(convex(j)?1:.277)*(1-f)**3.36+(convex(k)?1:.277)*f**3.36
     return [A+(D-A)*u+t*((b[j][0]-A)*(1-u)+(b[k][0]-D)*u),
       Y+(H-Y)*(.531*t+.469*t*t)+jump*lift*(1-t)**2,
       B+(F-B)*u+t*((b[j][1]-B)*(1-u)+(b[k][1]-F)*u)]
   }
   const cols=g.level?min(20,max(4,round(L/.595))):L>5?6:2
   const gap=.1881,texture=1/(8*gap)
   const uv=(t,u)=>[(left*t+u*width(t))*texture,(1-t)*depth*texture]
   for(let i=0;i<cols;i++){
     const p=i/cols,q=(i+1)/cols
     for(let r=0;r<divisions;r++){
       const l=r/divisions,h=(r+1)/divisions
       const a=point(l,p),b=point(l,q),c=point(h,q),d=point(h,p)
       g.quad(a,b,c,d,tile,M.tiles,[...uv(l,p),...uv(l,q),...uv(h,q),...uv(h,p)],1,normal(a,b,d))
     }
     const a=point(0,p),b=point(0,q),c=add(b,[0,-.235*s,0]),d=add(a,[0,-.235*s,0])
     const V=add(c,[0,-.228*s,0]),U=add(d,[0,-.228*s,0])
     const deep=t=>{const x=point(.761,t);x[1]=Y-.533;return x}
     const P=deep(p),Q=deep(q)
     g.quad(a,b,c,d,gl,M.ridge,[p*L,0,q*L,1],.95,front)
     g.quad(d,c,V,U,0x9f3527,M.wood,[p*L,0,q*L,1],.877,front)
     g.quad(U,V,Q,P,g.level?0x724633:0xb2a986,M.caisson,[p*L*.72,0,q*L*.72,1.33],.79,[0,-1,0])
     if(g.level===2)rafterBay(g,U,V,P,Q,angle,s,max(1,round((q-p)*L/(.326*s))))
   }
   if(g.level===2){
     const tips=[]
     for(let l=gap*.45;l<L-.072;l+=gap){
       tips.push(point(0,l/L))
       // Cut the half-rounds precisely where they meet a valley or hip.
       const end=min(1,left>0?(l-.033)/left:1,right<0?(L-l-.033)/(-right):1)
       const coord=(t,v)=>point(t,min(1,max(0,(l+v-t*left)/width(t))))
       const n=max(1,ceil(4*end))
       for(let m=0;m<n;m++){
         const t=m*end/n,T=(m+1)*end/n
         const U=add(coord(t,0),[0,.054,0]),V=add(coord(T,0),[0,.054,0])
         for(const v of sides){
           const u=coord(t,v*.049),w=coord(T,v*.049),outside=norm([v*dx,.511,v*dz])
           const N=normal(U,V,u)
           const top=norm([N[0]*.35,.944,N[2]*.35])
           g.quad(U,V,w,u,gl,M.roll,[0,t*.5,1,T*.5],.981,[top,top,outside,outside])
         }
       }
     }
     if(tips.length){
       bank(g,tips,angle,s,gap)
       for(let l=0;l<tips.length;l+=8)eaveRun(g,tips.slice(l,l+8),angle,s,gap)
     }
   }
   const rib=t=>add(point(t,0),[0,(convex(j)?.113:.034)*s,0])
   crest(g,rib,s,convex(j),cap&&j===0)
   if(!cap){
     const start=point(1,0),end=point(1,1)
     g.rod(start,end,.123,ridge,M.ridge,g.level?8:4)
     if(g.level)g.rod(add(start,[0,.106,0]),add(end,[0,.106,0]),.071,gl,M.enamel,6)
   }
 }
}

// Cut one triangular red pediment into each gable face. The central
// triangular gilt inset, plum studs and curved fascia stand proud of it.
function gable(g,z,w,y,h,upper){
 const N=[0,0,1],L=g.level?10:4
 const profile=(x,d=0,v=0)=>[x*w,y+h*(1-abs(x))**1.287+v,z+d]
 const scale=upper?1:.842
 for(const s of sides){
   for(let j=0;j<L;j++){
     const u=j/L,v=(j+1)/L
     const p=profile(s*u),q=profile(s*v)
     g.quad(p,q,[q[0],y,q[2]],[p[0],y,p[2]],0xa12d21,M.wood,
       [u,.0,v,.0,v,(q[1]-y)/h,u,(p[1]-y)/h],.935,N)
     g.rod(profile(s*u,.006),profile(s*v,.006),.123*scale,gl,M.enamel,g.level?9:4)
     if(!g.level)continue
     g.rod(profile(s*u,.061,-.089),profile(s*v,.061,-.089),.056*scale,gold,M.ridge,7)
     const r=g.level===2?3:1
     for(let k=0;k<r;k++){
       const t=(j+(k+.5)/r)/L
       if(t>.886)continue
       const [X,Y,Z]=profile(s*t,.101,-.171)
       g.rod([X,Y,Z-.05],[X,Y,Z+.066],.046*scale,ridge,M.enamel,7,.053*scale)
       g.oval(X,Y,Z+.072,.047*scale,.048*scale,.019,gold,M.bronze,7)
     }
   }
 }
 const a=[-w*.29,y+.018,z+.013],b=[0,y+.391*h,z+.013],c=[w*.29,y+.018,z+.013]
 g.tri(a,b,c,g.level?0x975527:0xe4b05a,M.bronze,[0,1,.5,.156,1,1],1,N)
 if(g.level){
   g.line([a,b,c],.033,gold,M.bronze,6)
   const P=(u,v,t)=>[w*u,y+h*v,z+t]
   for(const s of sides){
     g.line([P(s*.246,.053,.052),P(0,.364,.052)],.016,0xffe8a9,M.bronze,6)
     g.tri(P(s*.231,.054,.036),P(0,.338,.036),P(0,.054,.036),0xeac47e,M.bronze,[0,0,1,1,0,1],1,N)
     if(g.level===2){
       for(const [x,v,r,count] of [[.077,.133,.051,8],[.152,.097,.023,6],[.024,.237,.017,5]]){
         for(let j=0;j<count;j++){
           const t=TAU*j/count,u=s*(x+r*cos(t)),q=v+r*sin(t)*w/h*.825
           const R=w*r*.271
           g.oval(...P(u,q,.044),R,R*.863,.014,0x65331a,M.bronze,5)
         }
         g.oval(...P(x*s,v,.056),r*w*.538,r*w*.497,.029,gold,M.bronze,7)
       }
     }
   }
   g.oval(...P(0,.289,.054),.044,.055,.035,gold,M.bronze,8)
   for(const s of [-1,0,1]){
     const X=s*w*.288,Y=y+(s?.269:.549)*h
     for(let j=0;j<6;j++){
       const t=j*TAU/6
       g.oval(X+.091*cos(t),Y+.091*sin(t),z+.035,.026,.027,.019,gold,M.bronze,6)
     }
   }
 }
 g.rod([-w,y+.044,z+.041],[w,y+.044,z+.041],.077,gl,M.enamel,g.level?10:5)
}
// The smaller roofs die against the sides of the square lantern. The
// four upper slopes meet on diagonal valleys below the crossed ridges.
function slopes(g,z,w,y,H,cap){
 const n=g.level?8:3,m=g.level?8:2
 const point=(s,u,v)=>{
   const d=cap?u*z:2.853
   const t=z-(z-d)*v
   return [s*w*u,y+(H-y)*(1-u)**1.287-(cap?.187*v*(1-u):.018*v),t]
 }
 for(const s of sides){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const a=i/n,b=(i+1)/n,c=j/m,d=(j+1)/m
     const U=point(s,a,c),V=point(s,a,d),Q=point(s,b,d),P=point(s,b,c)
     const tex=p=>[p[2]/1.494,(abs(p[0])+.25*(H-p[1]))/1.494]
     g.quad(U,V,Q,P,tile,M.tiles,[...tex(U),...tex(V),...tex(Q),...tex(P)],1,normal(U,V,P))
   }
   if(g.level===2)for(let l=.151;l<z-(cap?0:2.853);l+=.182){
     const span=cap?1-l/z:1
     const pt=t=>point(s,t,min(1,l/max(.001,cap?z*(1-t):z-2.853)))
     for(let j=0;j<6;j++){
       const a=add(pt(j*span/6),[0,.026,0]),b=add(pt((j+1)*span/6),[0,.026,0])
       g.rod(a,b,.046,gl,M.roll,5)
     }
   }
 }
 gable(g,z,w,y,H-y,cap)
 const end=cap?0:2.803
 for(const [offset,r,c] of [[0,.165,ridge],[.173,.13,gl],[.296,.062,gold]]){
   g.rod([0,H+offset-(cap?.187:.012),end],[0,H+offset,z+.033],r,c,M.enamel,g.level?9:5)
 }
 if(cap)g.at(0,0,0,-PI/2,()=>chiwen(g,-z,H,1.47,-1))
 else if(g.level){
   g.rod([0,H,z],[0,H+.478,z+.069],.064,gl,M.enamel,7,.011)
   g.oval(0,H+.311,z,.122,.135,.137,ridge,M.enamel,9)
 }
}
function crown(g){
 // Lower diameter 1.10 m. The cast finial rises 1.90 m from its seat.
 const y=15.7,c=0xdb9f42,b=0xb2772e
 const profile=[[0,.55],[.082,.55],[.128,.472],[.197,.385],[.249,.446],[.289,.409],[.346,.291],[.395,.284],[.474,.384],[.579,.45],[.728,.469],[.899,.406],[1.02,.263],[1.064,.196],[1.135,.313],[1.216,.309],[1.239,.21],[1.313,.238],[1.365,.228],[1.411,.132],[1.499,.167],[1.633,.191],[1.798,.116],[1.886,.038],[1.9,0]]
 g.lathe(0,y,0,profile,c,M.bronze,g.level?26:10)
 if(!g.level)return
 for(const [h,r,q] of [[.115,.506,.038],[.257,.437,.023],[.417,.32,.024],[1.053,.214,.018],[1.145,.323,.024],[1.333,.245,.021]]){
   const pts=[]
   for(let j=0;j<=32;j++)pts.push([r*sin(j*TAU/32),y+h,r*cos(j*TAU/32)])
   g.line(pts,q,gold,M.bronze,6)
 }
 for(let j=0;j<14;j++)g.at(0,y,0,j*TAU/14,()=>{
   g.oval(0,.154,.445,.081,.093,.108,b,M.bronze,7)
   g.rod([0,.11,.523],[0,.224,.451],.069,gold,M.bronze,8,.017)
 })
}
export function tower(g,id){
 groundTower(g,id)
 for(let j=0;j<3;j++)eaves(g,id,j)
 for(const [i,d] of towerDepths(id).entries())g.at(0,0,0,-PI*i/2,()=>{
   slopes(g,4.365+d+tiers[1][1],gableHalf,tiers[1][3],11.528,false)
   slopes(g,crownHalf,crownHalf,tiers[2][3],15.44,true)
 })
 crown(g)
}
