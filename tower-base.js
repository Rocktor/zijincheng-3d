// One closed, twenty-edge plan per corner tower. See the museum entry
// and Jiang Boguang, DPM Journal 1986/1, pp. 93–96. The northwest tower
// survey supplies the post, primary bay, dougong and finial references.
// Published corner-tower dimensions take precedence over rounded spans.
import {C,M,TAU,sides,norm,add,sub,lerp} from './geometry.js'
import {bracketSet} from './joinery.js'
import {rail,stair} from './stone.js'
const {PI,abs,hypot,round,sign,cos,sin,min,max,atan2}=Math
const base=1.22,half=8.73/2,wing=5.6/2
const red=0x912b22,wine=0x681f1a,light=0xc95536,pine=0x184944,oil=0x684125,gold=0xedc06a
const cream=0xddceb7,marble=0xe8d9c5,stone=0xcbbda9,W=M.wood,E=M.enamel
const ring=[24,25,26,27]
// Face order +Z, +X, -Z, -X. The long arms face the court.
export function towerDepths(id){
 const corner=ring.indexOf(id)
 if(corner<0)throw Error('Unknown turret')
 const south=corner<2,east=corner===0||corner===3
 return [south,east,!south,!east].map(outward=>outward?1.60:3.98)
}
export function towerPlan(id,t=0,cap=false){
 const out=[]
 for(const [i,d] of towerDepths(id).entries()){
   const u=wing+t,k=half+t,p=k+d
   const corners=cap?[[-k,k]]:[[-k,k],[-u,k],[-u,p],[u,p],[u,k]]
   for(const [a,b] of corners)out.push([[a,b],[b,-a],[-a,-b],[-b,a]][i])
 }
 return out
}
export function around(g,points,visit){
 for(let j=0;j<points.length;j++){
   const [a,b]=points[j],[c,d]=points[(j+1)%points.length]
   const w=hypot(a-c,b-d),phi=atan2(d-b,c-a)
   g.at((a+c)/2,0,(b+d)/2,phi,()=>visit(w,j,a,b,c,d))
 }
}
// Mouldings on the exposed stone edge follow the podium, including
// the returns. Generate a single cap, no coincident horizontal slabs.
function pedestal(g,id){
 const d=towerDepths(id),K=6.526,U=4.321
 const cap=(w,z,l)=>g.box(0,0,z,w,base,l,stone,M.marble,1.751)
 cap(K*2,0,K*2)
 for(const [i,depth] of d.entries())g.at(0,0,0,-PI*i/2,()=>{
   const long=depth>3,F=half+depth+1.428,T=F-K
   cap(U*2,(K+F)/2,T)
   const edge=(a,b,c,d,guard,omit=true)=>{
     g.wallSegment(a,b,c,d,w=>{
       for(const [y,h,off,col] of [
        [0,.141,.157,stone],[.135,.064,.118,marble],[.199,.104,.072,stone],[.292,.093,.044,marble],
        [.379,.403,.023,stone],[.782,.101,.049,marble],[.883,.123,.104,stone],[1.006,.089,.171,marble],[1.095,.125,.209,marble]
       ]){
         if(!g.level&&y<.88)continue
         g.box(0,y,.006,w+off*1.97,h,2*off,col,M.marble,1.629)
       }
       if(g.level){
         const n=Math.max(1,round(w/1.245))
         for(let l=0;l<n;l++){
           const x=(l+.5-n/2)*w/n
           g.box(x,.432,.037,w/n-.133,.305,.041,0xd9cebe,M.stone,1.15)
           g.box(x,.469,.061,w/n-.229,.235,.016,0xc7bcab,M.marble,1.098)
         }
       }
     })
     if(guard)rail(g,[a,base,b],[c,base,d],{s:.822,gap:1.94,skip:omit?1:0})
   }
   edge(-K,K,-U,K,true);edge(-U,K,-U,F,true)
   if(long){
     const a=1.732
     edge(-U,F,-a,F,true);edge(a,F,U,F,true)
     stair(g,0,base,F,2*a,base,2.424,{rails:true,s:.83,step:.154})
   }else edge(-U,F,U,F,true)
   edge(U,F,U,K,true);edge(U,K,K,K,true)
 })
}
function post(g,x,z){
 const n=g.level===2?20:g.level?10:6
 const start=g.n
 g.lathe(x,base,z,[[0,.278],[.049,.301],[.089,.261],[.106,.239]],0xc9b5a0,M.marble,n)
 g.lathe(x,base,z,[[.106,.24],[1.11,.241],[3.95,.225]],0xaa3329,W,n)
 if(g.level){
   g.lathe(x,base,z,[[.111,.247],[.154,.247]],wine,W,n)
   g.lathe(x,base,z,[[3.702,.232],[3.754,.232]],0xc18e46,M.bronze,n)
 }
 // Inclination is fitted within the measured 10–13 cm range.
 const [,Y,,c,s]=g.tr
 for(let k=start;k<g.n;k+=7){
   const t=max(0,(g.data[k+1]-Y-base-.106)/(3.95-.106))
   g.data[k]-=(c*sign(x)-s*sign(z))*.078*t
   g.data[k+2]-=(c*sign(z)+s*sign(x))*.078*t
 }
}
// Six petals at each joint of the lattice. Only allocate the rounded
// nails and intersection bars in the part of the window under inspection.
function detail(m,l,w,h,nx,ny){
 if(!l)return
 const dx=w/nx,dy=h/ny
 for(let j=0;j<=ny;j++){
   const y=(j-ny/2)*dy,spare=j%2
   if(j&&j<ny)m.box(0,y-.009,-.004,w,.018,.018,red,W)
   for(let i=0;i<=nx-spare;i++){
     const x=(i+spare/2-nx/2)*dx
     if(j<ny)for(let v of sides){
       const u=x+v*dx/2
       if(abs(u)>w/2+.0001)continue
       m.rod([x,y,-.003],[u,y+dy,-.003],.0103,red,W,l===3?6:4)
     }
     if(j===ny||!j||abs(x)>w*.4999)continue
     if(l>1)for(let k=0;k<6;k++){
       const a=TAU*(k+.5)/6
       m.rod([x,y,0],[x+.039*cos(a),y+.039*sin(a),.004],.014,0xaa4231,W,4,.006)
     }
     m.oval(x,y,.013,.017,.017,.012,0xf4c976,M.bronze,l===3?7:4)
   }
 }
}
function sash(g,x,y,w,h,door=false){
 const t=door?1.078:0
 const w0=w-.146,h0=h-t-.168,v=y+t+.076
 g.box(x,y,-.018,w-.019,h,.111,wine,W)
 const nx=max(3,round(w0/.187)),ny=max(4,round(h0/.163))
 g.quad([x-w0/2,v+h0,.043],[x+w0/2,v+h0,.043],[x+w0/2,v,.043],[x-w0/2,v,.043],
    0xefe4d8,M.linghuaPaper,[0,0,nx/8,ny/8],.959,[0,0,1])
 if(!g.level)return
 for(const s of sides){
   g.box(x+s*(w-.086)/2,y,.023,.067,h,.095,red,W)
   g.box(x,y+(s+1)*(h-.077)/2,.023,w-.049,.077,.095,red,W)
   g.box(x+s*(w0+.019)/2,v-.015,.064,.013,h0+.03,.012,light,W)
 }
 if(door){
   g.box(x,y+.119,.039,w0,.693,.046,red,W)
   for(const Y of [.085,.805,1.072])g.box(x,y+Y,.041,w-.118,.059,.082,red,W)
   g.box(x,y+.889,.039,w0,.168,.039,0xa03526,W)
 }
 if(g.level===2)g.piece('三交六椀菱花',x,v+h0/2,.052,h0*.72,0,(m,l)=>detail(m,l,w0,h0,nx,ny),.488,50)
}
function lights(g,w,j,open){
 const wide=j%5===2,door=wide&&open
 const H=3.63,L=w-.465,bottom=door?.154:1.012
 const n=wide?4:w>3?4:1
 g.box(0,base,-.066,w-.152,bottom,.191,red,W)
 if(!door){
   g.box(0,base,-.078,w-.265,.728,.259,0x967d6c,M.wall,1.041)
   g.box(0,base+.701,-.063,w-.169,.078,.312,cream,M.marble,1.77)
   g.box(0,base+.769,-.036,w-.135,.233,.24,wine,W)
   if(g.level)g.box(0,base+.935,.044,w-.099,.067,.15,red,W)
 }
 const a=.122
 for(const s of sides)g.box(s*(L+a)*.5,base,-.05,a,H,.242,wine,W)
 g.box(0,base+H-.097,-.075,w-.031,.143,.229,red,W)
 const d=L/n
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*d,y=base+bottom+.021,h=H-bottom-.137
   // The two inside doors fold inward. The short arms only have windows.
   if(door&&(i===1||i===2)){
     const s=i===1?-1:1
     g.at(s*(d-.063),0,-d/2,-s*PI/2,()=>sash(g,0,y,d,h,true))
   }else sash(g,x,y,d,h,door)
 }
 if(!g.level)return
 for(const s of sides){
   g.box(s*L/2,base+bottom,.083,.019,H-bottom-.079,.019,gold,M.bronze)
   g.box(0,base+(s>0?H-.118:bottom),.083,L,.015,.019,gold,M.bronze)
 }
}

// Posts and intercolumnar sets are enumerated independently. The
// lower rail has six sets across an arm. Its return has four or one.
export function sets12(depth,j,tier){
 if(tier===2)return 6
 const k=j%5
 return k===2?(tier?4:6):k===1||k===3?depth>3?4:1:1
}
function frame(g,id,tier){
 const upper=tier===2,d=towerDepths(id)
 const [top,offset,h,reach]=[[5.374,-.076,.841,1.126],[8.121,-.752,.804,1.072],[11.263,-1.495,1.044,1.545]][tier]
 const ring=towerPlan(id,offset,upper)
 around(g,ring,(w,j,a,b,c,e)=>{
   const n=sets12(d[j/5|0],j,tier),div=w/(n+1)
   const y=tier===1?7.263:top-.681,H=top-y
   const col=tier?0x746351:0x927b63
   g.box(0,y,-.024,w+.093,H,.331,0x334849,W,1.176,true)
   if(tier)g.box(0,y-.594,-.136,w+.102,.644,.268,0x32403a,M.plank,1.53,true)
   g.box(0,top-.098,.034,w+.066,.115,.367,0xa68d63,M.brocade,1.414,true)
   g.box(0,top+.018,-.042,w+.037,h,.228,0x254439,M.beam,1.746,true)
   const L=w-.043
   const band=(a,b,mat,u=0,v=1)=>{
     g.quad([a,top-.111,.149],[b,top-.111,.149],[b,y+.023,.149],[a,y+.023,.149],
       g.level?0xe7e3da:0xb8ba99,mat,[u,0,v,1],.913,[0,0,1])
   }
   if(!g.level){
     band(-L/2,L/2,w>2.01?M.hexiPanel:M.hexiFlank)
     return
   }
   if(w<2.01)band(-L/2,L/2,M.xuanWing)
   else{
     const b=L*(w>5?.193:.225)
     band(-L/2,-b,M.xuanWing)
     band(-b,0,M.xuanHeart)
     band(0,b,M.xuanHeart,1,0)
     band(b,L/2,M.xuanWing,1,0)
   }
   g.box(0,y-.018,.073,w+.049,.051,.231,oil,W)
   g.box(0,top+h-.063,reach*.749,w+.283,.16,.269,0xb6a56e,M.brocade,1.68,true)
   g.box(0,top+h+.09,reach*.782,w+.342,.086,.296,pine,W,1.581,true)
   for(let k=0;k<=n;k++){
     const x=(k-(n+1)/2)*div
     if(g.level<2){
       for(let r=0;r<(upper?4:3);r++){
         const t=upper?4:3,A=top+r*h/t,Z=reach*(r+1)/t
         g.box(x,A,Z*.497,.161,h*.618/t,Z+.081,r%2?0x2c6857:0x1d3950,W)
         g.box(x,A+h*.584/t,Z-.091,div*.724,h*.42/t,.174,0xa7b891,M.brocade,1.161)
       }
     }else{
       const out=upper||!k&&j%5!==1&&j%5!==4
       const arm=k?0:out?PI/4:-PI/4
       g.at(x,0,0,arm,()=>bracketSet(g,0,.04,top+.012,min(.916,div),h,reach*(k?1:1.198),upper,!k))
     }
   }
   if(tier===2||[0,2,3].includes(j%5)){
     const x=-w/2
     g.box(x,y+.067,.141,.359,H-.172,.471,0x79745a,M.cornerPaint,1.168,true)
     g.box(x,y+.089,.376,.351,H-.218,.106,0x9b8563,M.brocade,1.18,true)
   }
 })
}
export function groundTower(g,id){
 pedestal(g,id)
 const outline=towerPlan(id),d=towerDepths(id)
 for(const [x,z] of outline)post(g,x,z)
 around(g,outline,(w,j)=>lights(g,w,j,d[j/5|0]>3))
 // No four free-standing centre columns. Leave the room legible from
 // either entrance without inventing inaccessible furnishings.
 g.box(0,base+.001,0,8.613,.088,8.611,0x685346,M.pave,1.16)
 g.box(0,4.908,0,8.696,.157,8.696,0x877962,M.caisson,1.108,true)
 for(let j=0;j<4;j++)g.at(0,0,0,-j*PI/2,()=>{
   const t=d[j]
   g.box(0,base+.003,half+t/2,5.558,.094,t+.165,0x685346,M.pave,1.161)
   g.box(0,4.903,half+t/2,5.497,.221,t+.059,0x877962,M.caisson,1.12,true)
   g.box(0,4.699,half,5.615,.318,.332,0x8aa195,M.beam,1.79,true)
 })
 for(let i=0;i<3;i++)frame(g,id,i)
}
