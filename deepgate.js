import {studFace} from './tablet-mounts.js'
// Deep hall gates. Front windows occupy the two end bays. The doors
// close the rear gold-column row. Keep the height of the sill independent
// of the terrace and the front eave line independent of the door screen.
import {C,M,sides} from './geometry.js'
import {plaque} from './tablet.js'
import {rail,stair} from './stone.js'
const {abs}=Math
const red=0x96291e,vermilion=0xaf382d,gold=0xe6b762,deep=0x61231c,green=0x2c5f55
const W=M.wood,B=M.bronze
const box=(g,x,y,z,w,h,d,c=red,m=W)=>g.box(x,y,z,w,h,d,c,m,0,true)
function rule(g,x,y,z,w,h,t,col=gold,mat=B){
 if(w<=0||h<=0)return
 for(const v of sides){
   box(g,x+(w/2-t*.5)*v,y,z,t,h,t*.791,col,mat)
   box(g,x,y+(1+v)*(h-t)*.5,z,w,t,t*.791,col,mat)
 }
}
function endWindow(g,x,w,h,ning,plain=false){
 const sill=h*(plain?.244:.269),t=h*(plain?.986:.779)
 const X=w-.319
 box(g,x,0,0,w,sill,.568,0xe1d0be,M.bond)
 box(g,x,sill-.063,0,w,.119,.633,0xa7a090,M.stone)
 box(g,x,sill,-.053,w,h-sill+.042,.22,deep)
 const panel=(m,x0,y,z,a,b,u,v,oc=.953)=>g.quad([x0-a/2,y+b,z],[x0+a/2,y+b,z],[x0+a/2,y,z],[x0-a/2,y,z],C.white,m,[0,0,u,v],oc,[0,0,1])
 for(let [j,pos,a] of (ning?[[0,-.375,.25],[1,0,.5],[2,.375,.25]]:Array.from({length:4},(_,j)=>[j,(j-1.5)/4,.25]))){
   const A=x+X*pos,L=X*a-.116
   const rect=ning&&j===1
   panel(rect?M.fangyan:ning||plain?M.linghua:M.shuang,A,sill+.073,.078,L,t-sill-.152,rect?1.14:.699,rect?1.288:1.776)
   rule(g,A,sill-.016,.136,L+.144,t-sill+.034,.121,vermilion,W)
   const pitch=X/3
   const a0=x+pitch*(j-1)
   if(!plain&&j<3){
    panel(ning?M.linghua:M.shuang,a0,t+.066,.083,pitch-.112,h-t-.157,.762,.549)
   rule(g,a0,t-.021,.138,pitch+.052,h-t+.014,.118,vermilion,W)
   }
   if(g.level){
     rule(g,A,sill+.097,.151,L-.075,t-sill-.19,.034,0xc35139,W)
     if(!plain&&j<3)rule(g,a0,t+.118,.131,pitch-.182,h-t-.251,.037,0xb85539,W)
     if(rect){
       for(let k=-7;k<=7;k++)box(g,A+k*L/16,sill+.096,.176,.026,t-sill-.212,.027,red)
       for(let k=1;k<14;k++)box(g,A,sill+.1+k*(t-sill-.215)/14,.176,L-.09,.027,.027,red)
     }
   }
 }
 box(g,x,sill-.014,.147,w,.099,.264,vermilion)
 box(g,x,t-.057,.151,w,.126,.233,red)
}
function doorBay(g,x,w,h,open,ning,central,leaves,wing=0){
 const L=w*(central?.557:.582),a=(w-L)*.5,V=h*(central?.659:.649)
 box(g,x,V,0,w,h-V+.145,.414,0x8b251b)
 for(let v of sides){
   const u=x+v*(L+a)*.5
   box(g,u,0,0,a,V,.416,red)
   box(g,x+v*(L*.5+.048),.023,.062,.161,V+.102,.418,0x80271b)
   if(g.level)for(const k of sides){
     const r=a-.522
     rule(g,u,.152,.225*k,r,.244*V,.019)
     rule(g,u,.334*V,.225*k,r,.553*V,.024)
   }
 }
 box(g,x,V-.043,.047,L+.437,.184,.531,0x822520)
 if(g.level){
    for(let v of sides)rule(g,x,V+.33,v*.246,w-.833,h-V-.514,.027)
    for(let j=0;j<4;j++){
      const a=x+(j-1.5)*L*.217
      g.rod([a,V+.143,-.257],[a,V+.143,.451],.115,0xac3a22,W,6)
      g.rod([a,V+.143,.415],[a,V+.143,.473],.126,gold,M.bronze,6)
      studFace(g,a,V+.143,.473,.126,6,red,gold)
    }
 }
 // Within these openings only the leaves, never the frame, rotate.
 // A smooth low-detail leaf already occludes the correct doorway.
 g.at(x,.008,.002,0,()=>leaves(g,L-.108,V-.045,open,true,true))
 if(central&&wing){
   // Different photographed heights over the inner pair of door studs.
   if(wing===41)plaque(g,44,x,V+1.228,.503)
   else plaque(g,45,x,V+1.25,.574)
 }else if(central&&ning)plaque(g,49,x,V+.994,.621)
 else if(central)plaque(g,33,x,V+(h-V)*.57,.578,.782,1.172,.089)
}
export function deepGate(id,leaves){
 const ning=id===37,wingCourt=id===41||id===42?id:0
 return (g,plan,post)=>{
   const {X,Z,D,W:w,plinth:y,h,H,r,s,xx}=plan
   const f=D/2,door=Z[1],rear=-f
   const T=H-y+.113*s
   g.box(0,0,0,w+1.439,y,D+1.293,C.marble,M.marble,2.03)
   g.at(0,y,0,0,()=>{
    for(const x of X){
      for(const z of [f,door,rear])post(g,x,z,0,T+.126,r,g.level,C.post)
      if(!wingCourt&&abs(x)<w*.4)post(g,x,Z[2],0,T+.136,r,g.level,C.post)
      if(g.level){
        box(g,x,T+.083,0,.487*s,.615*s,D,C.white,M.brocade)
        box(g,x,T+.702,0,.632*s,.213*s,D,C.white,M.beam)
      }
    }
    for(let [i,width] of xx.entries()){
      const x=X[i]+width/2,wing=i===0||i===4
      if(wing&&wingCourt){
        g.at(0,0,f,0,()=>endWindow(g,x,width,T,false,true))
        g.at(0,0,-f,Math.PI,()=>endWindow(g,-x,width,T,false,true))
        const u=X[i===0?1:4]
        for(const v of [-1,1])g.at(u,0,D*.25*v,i===0?-Math.PI/2:Math.PI/2,()=>endWindow(g,0,D/2,T,false,true))
        box(g,x,0,door,width,T+.147,.449,0x8d251c)
      }else if(wing){
        g.at(0,0,f,0,()=>endWindow(g,x,width,T,ning))
        // The buff wall has a stone plinth and a green return on both faces.
        const b=T*.261
        box(g,x,0,door,width,b,.583,0xaea398,M.bond)
        box(g,x,b,door,width,T-b+.106,.513,0xd59d66,M.plaster)
        for(let v of sides)rule(g,x,b,door+.273*v,width,T-b,.091,green,M.enamel)
        const u=X[i===0?1:4],z=(f+door)*.5
        const inset=f*.42
        box(g,u,0,z-inset*.5,.306,T+.093,f-door-inset,0x942719)
        box(g,u,.088,f-inset,.441,T+.051,.198,0x892417)
        box(g,u,0,z-inset*.5,.326,b,f-door-inset,0xad9783,M.bond)
      }else g.at(0,0,door,0,()=>doorBay(g,x,width,T,ning?i!==2:i===2,ning,i===2,leaves,wingCourt))
      box(g,x,T,door,width,1.866*s,.362*s,deep)
      if(g.level){
        box(g,x,T+.059,door,width,.712*s,.377*s,C.white,M.hexiPanel)
        const dz=f-door
        for(let k=0;k<3;k++)box(g,x,T+.692,f-dz*(k+.5)/3,width,.085,dz/3,C.white,M.agedCeiling)
      }
    }
    for(let v of sides){
      box(g,v*w*.5,0,0,.726,T+.064,D,0xc04932,M.plaster)
      box(g,v*w*.5,0,0,.767,T*.236,D,0xd3bfa1,M.bond)
    }
   })
 }
}

// Three individual stairways leave two real gaps at ground level for
// the pair of guardians. The northern edge opens onto a raised path.
export function stairCourt(g,w,d,h,run,settings){
 const {a,b,x,pass,center,scale,relief=1}=settings,z=d*.5
 g.box(0,.018,0,w,h-.031,d,0xe3d3c0,M.stone,2.792)
 g.box(0,h-.202,0,w+.174,.203,d+.18,0xf3ead9,M.marble,1.884)
 g.box(0,.039,0,w+.19,.154,d+.209,0xccc0a9,M.stone,1.809)
 const flight=(x,width,carved=0)=>stair(g,x,h,z,width,h-.058,run,{rails:true,s:scale,step:.137,center:carved,reliefs:[[relief,false]]})
 flight(0,a,center)
 for(let v of sides){
   flight(v*x,b)
   const k=(u,U,Z)=>rail(g,[v*u,h,Z],[v*U,h,Z],{s:scale})
   k(a/2,x-b/2,z)
   k(x+b/2,w/2,z)
   if(relief!==2)k(pass/2,w/2,-z)
   rail(g,[v*w/2,h,z],[v*w/2,h,-z],{s:scale})
 }
}
export const ningCourt={a:5.186,b:3.941,x:7.167,pass:8.82,center:1.877,scale:.832}
