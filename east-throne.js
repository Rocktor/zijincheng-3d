import {goldMask} from './seat.js'
// 皇极殿明间。带折角的七扇座屏、双龙横披、宝座和前面的三路踏跺。
// The faces of the panels and the cylinder are parameterised separately.
// The diffuse atlas is only requested inside this room.
import {M,C,sides,TAU,lerp} from './geometry.js'
import {sculpt} from './ceramic.js'
import {crownScroll,royalSeat} from './fret.js'
const {sin,cos,min,max,abs,PI}=Math
const lacquer=M.wood,gold=M.gold,dark=0x59201a,bronze=0x674a23,russet=0x8d3921,brass=0xc88b3c,gilt=0xe4b469,light=0xffdf8f,rail=0xd23b20,vermilion=0xc3321b
const samples={
 dragons:[8,8,782,258],
 axis:[8,280,137,253],inner:[161,280,117,253],mid:[294,280,117,253],outer:[426,280,98,253],
 innere:[540,280,118,253],mide:[674,280,117,253],
 border:[8,550,352,63],flower:[374,550,188,64],rope:[576,550,214,64],
 hexi:[8,628,476,89],lintel:[499,628,291,89],tile:[8,735,166,147],cap:[191,735,155,92],
 jewel:[360,735,219,84],kick:[592,735,198,84],skirt:[8,896,490,91],end:[511,896,283,91]
}
function tile(name,mirror=false){
 const [a,b,w,h]=samples[name],l=(a+.7)/1024,r=(a+w-.7)/1024
 return [mirror?r:l,(b+.68)/1024,mirror?l:r,(b+h-.68)/1024]
}
function coat(g,x,y,z,w,h,key,mirror=false,colour=C.white){
 const X=x-w/2,U=x+w/2
 g.quad([X,y+h,z],[U,y+h,z],[U,y,z],[X,y,z],colour,M.chased,tile(key,mirror),1,[0,0,1])
}
function mould(g,x,y,z,w,h,t,c,d=t){
 for(const v of sides){
   g.box(x+v*(w-t)*.5,y,z,t,h,d,c,gold,0,true)
   g.box(x,y+(h-t)*(.5+v*.5),z,w-2*t,t,d,c,gold,0,true)
 }
}
function layered(g,x,y,z,w,h,name,l,flip){
 coat(g,x,y,z,w,h,name,flip)
 mould(g,x,y-.032,z+.011,w+.071,h+.064,.033,russet,.054)
 mould(g,x,y-.052,z+.017,w+.113,h+.104,.019,gilt,.055)
 if(l>0){
   mould(g,x,y-.004,z+.017,w+.009,h+.008,.011,light,.023)
   mould(g,x,y-.044,z+.036,w+.094,h+.088,.008,brass,.021)
 }
}
function flower(g,x,y,z,r,l){
 g.oval(x,y,z,r,r,r*.34,bronze,gold,l>1?9:6)
 const count=l?8:4
 for(let k=0;k<count;k++){
   const a=k*TAU/count
   g.oval(x+r*.638*cos(a),y+r*.638*sin(a),z+.32*r,r*.296,r*.284,r*.314,gilt,gold,6)
 }
 g.oval(x,y,z+.369*r,.394*r,.387*r,.427*r,light,gold,7)
}
function crowns(g,l,x,y,z,w,v){
 g.at(x,y,z,0,()=>{
   const {thread:T,bead:B,scroll:Q}=sculpt(g,w,l,gold)
   T([[-.546,.014,0],[-.46,.112,-.005],[-.215,.063,.04],[-.132,.176,.038],[.044,.309,0],[.286,.053,.045],[.469,.11,0],[.54,.022,0]],.045,bronze,.617)
   for(let k of sides){
     T([[.47*k,.057,.021],[.358*k,.211,.073],[.167*k,.287,.073],[.053*k,.192,.057],[.206*k,.121,.078],[.238*k,.19,.093]],.023,brass,.617)
     if(l)Q(k*.433,.139,.038,.112,1,.019,gilt,.746*k,k)
     if(l>1){
       for(let j=0;j<3;j++)Q(k*(.104+j*.128),.043,.049,.058,1,.011,brass,.847,-k)
       T([[.097*k,.19,.068],[.12*k,.297,.061],[.08*k,.348,.08],[.059*k,.392,.027]],.027,bronze,.3)
     }
   }
   if(!v)B(0,.164,.096,.069,.072,.068,gilt,10)
 })
}
function seven(g,l){
 const spans=[.981,.849,.719,.613],heights=[3.156,2.964,2.626,2.367]
 for(let j=-3;j<=3;j++){
   const i=abs(j),v=Math.sign(j),w=spans[i],h=heights[i]
   const x=v*[0,.896,1.653,2.241][i],z=[0,.049,.211,.486][i]
   const key=['axis',v<0?'inner':'innere',v<0?'mid':'mide','outer'][i]
   g.at(x,0,z,v*[0,.119,.317,.578][i],()=>{
     g.box(0,.021,0,w,.078+h,.207,dark,lacquer,0,true)
     g.box(0,.035,.06,w-.043,h,.132,0xbb6832,gold,0,true)
     const open=w-.237
     layered(g,0,.935,.139,open,h-1.344,key,l,v>0&&i===3)
     layered(g,0,.514,.143,open,.171,'flower',l,v===1)
     layered(g,0,h-.233,.141,open,.184,'cap',l,v===1)
     coat(g,0,.241,.146,w-.201,.139,'rope')
     for(let d of sides){
       const r=d*(w/2-.057)
       g.box(r,.021,.126,.085,h+.085,.168,0x9f401e,gold)
       g.box(r,.066,.207,.047,h+.041,.018,gilt,gold)
       if(l>1)g.box(r,.07,.218,.012,h+.02,.011,light,gold)
     }
     for(let y of [.147,.426,.759,h-.322,h+.061]){
       g.box(0,y,.14,w+.04,.081,.147,0xae5729,gold,0,true)
       g.box(0,y+.024,.215,w+.008,.027,.037,gilt,gold)
     }
     if(l)crowns(g,l,0,h+.134,.117,w+.068,v)
   })
 }
 g.box(0,.005,.174,4.869,.149,1.238,bronze,gold,0,true)
 coat(g,0,.071,.797,4.67,.083,'skirt')
}
function lowIncense(g,l){
 const rusty=0x534532,m=M.bronze,n=l>1?22:10
 g.lathe(0,.078,0,[[0,.069],[.029,.186],[.086,.26],[.193,.259],[.211,.246],[.232,.284],[.258,.287],[.272,.234],[.288,.204],[.349,.175],[.386,.046],[.436,.042],[.473,.024],[.478,0]],rusty,m,n)
 if(l)for(let v of sides){
   g.rod([.203*v,.237,0],[.327*v,.319,0],.027,rusty,m,7)
   g.oval(.322*v,.326,0,.033,.043,.022,bronze,m,6)
 }
 for(let j=0;j<3;j++){
   const a=j*TAU/3
   g.post(.113*sin(a),.022,.113*cos(a),.035,.105,rusty,m,7)
 }
 if(l>1)for(let i=0;i<23;i++){
   const a=i*TAU/23
   g.oval(.202*cos(a),.382,.202*sin(a),.012,.021,.014,0x352617,m,6)
 }
}
function terminal(g,x,y,z,l){
 g.box(x,y,z,.111,.758,.119,0x962b1a,lacquer)
 for(let h of [0,.52,.74])g.box(x,y+h,z,.138,.056,.144,gilt,gold)
 g.lathe(x,y+.79,z,[[0,.081],[.024,.089],[.047,.057],[.112,.087],[.163,.069],[.196,.015],[.201,0]],brass,gold,l?9:6)
 if(l)for(let i=0;i<5;i++){
   const a=TAU*i/5
   g.oval(x+.067*sin(a),y+.935,z+.064*cos(a),.028,.054,.026,gilt,gold,6)
 }
}
function stairs(g,l){
 const rise=1.283,top=.145,bottom=2.653,run=bottom-top,n=8
 const h=rise/n,d=run/n
 g.box(0,0,-2.071,8.73,rise-.049,4.432,0x7f2e21,lacquer)
 g.box(0,rise-.06,-2.061,8.802,.064,4.445,0xb59470,M.floor,.987)
 // Three distinct cream-coloured stair runs. Gold aprons separate
 // adjacent flights. The newels preserve the breaks in the lower rail.
 for(const v of sides){
   const x=v*1.451,w=.832
   g.box(x,.005,top+run/2,w,rise-.012,run-.01,vermilion,lacquer)
   for(let j=0;j<3;j++){
     const y=.064+j*.379
     layered(g,x,y+.019,bottom+.016,w-.152,.215,j===1?'jewel':'kick',l,v===1)
     g.box(x,y+.299,bottom,w+.031,.068,.142,gilt,gold)
   }
   for(let j=0;j<6;j++){
     const z=top+(j+.5)*run/6
     g.box(x,rise+.006,z,w,.026,run/6-.01,0x9e3021,lacquer)
     g.box(x,rise+.029,z,w*.917,.015,run/6-.068,0xb6772b,gold)
     if(l)g.oval(x,rise+.083,z,.089,.051,.091,light,gold,7)
   }
   g.box(3.923*v,.017,top+run/2,1.011,rise-.016,run,rail,lacquer)
   for(let j=0;j<3;j++)layered(g,3.921*v,.084+j*.404,bottom+.013,.829,.27,'jewel',l,v>0)
 }
 for(let i=0;i<n;i++)for(let v=-1;v<=1;v++){
    const x=v*2.671,w=v?1.584:2.057,y=h*(i+1),z=bottom-d*(i+.5)
    g.box(x,.006,z,w,y-.005,d+.02,0xefce8e,M.board,.852)
    g.box(x,y-.023,z+d*.48,w+.003,.029,.059,0xf7d89a,M.board)
 }
 function rake(A,B,v){
   const R=[0,.25,.5,.75,1].map(f=>lerp(A,B,f))
   for(let j=0;j<=4;j++){
     const [x,y,z]=R[j]
     if(j===0||j===4||j===2)terminal(g,x,y,z,l)
     if(!j)continue
     const [X,Y,Z]=R[j-1],plane=.068*v
     for(let u of [.097,.304,.521,.739]){
       const t=u>.68?.057:.034
       g.rod([x,y+u,z],[X,Y+u,Z],t,rail,lacquer,l?7:5,t)
       if(l&&u>.68)g.rod([x+plane*.76,y+u-.02,z],[x+plane*.76,Y+u-.02,Z],.009,gilt,gold,5)
     }
     if(j%2===1)g.box(x,y+.102,z,.059,.613,.061,vermilion,lacquer)
   }
 }
 for(let v of sides){
   for(let a of [1.011,1.889,3.456,4.318]){
     const x=a*v
     rake([x,.021,bottom+.09],[x,rise,top],v)
     if(a>4)rake([x,rise,top],[x,rise,-3.786],v)
   }
 }
 return rise
}
export function huangjiSeat(g,l){
 const y=stairs(g,l)
 g.at(0,y+.019,-3.164,0,()=>seven(g,l))
 g.at(0,y+.018,-1.668,0,()=>{
   const n=g.n
   royalSeat(g,min(l,2))
   g.box(0,.864,-.438,1.014,.928,.163,russet,gold)
   g.box(0,.461,0,2.207,.317,1.301,brass,gold)
   g.box(0,.802,0,2.168,.095,1.212,light,gold)
   layered(g,0,.183,.832,1.959,.317,'border',l,false)
   layered(g,0,.942,-.193,.816,.836,'axis',l,false)
   g.box(0,.018,.861,1.651,.186,.802,brass,gold)
   coat(g,0,.052,1.266,1.584,.112,'skirt')
   for(let v of sides){
     for(let j=0;j<3;j++){
       const z=.567-j*.466,X=.896*v
       g.lathe(X,.859,z,[[0,.096],[.081,.075],[.297,.056],[.388,.09],[.452,.078],[.536,.043],[.606,.066],[.727,.038],[.758,0]],brass,gold,l?9:6)
       if(l)flower(g,X,1.393,z+.073,.073,1)
     }
     for(let t of [1.148,1.431])g.rod([.895*v,t,.537],[.895*v,t,-.494],.046,gilt,gold,7)
   }
   // The bronze appliqués on the screen occupy more area than the
   // chair. Scale the seat around its feet, keeping floor contact.
   const [x0,y0,z0]=g.tr
   for(let i=n;i<g.n;i+=7){
     g.data[i]=x0+(g.data[i]-x0)*.774
     g.data[i+1]=y0+(g.data[i+1]-y0)*.781
     g.data[i+2]=z0+(g.data[i+2]-z0)*.799
   }
 })
 for(let v of sides)g.at(v*4.859,0,1.611,0,()=>lowIncense(g,l))
}
export function huangjiBack(g,l){
 const z=-3.993
 const w=6.986
 g.box(0,4.091,z,7.482,1.902,.311,0x691910,lacquer)
 layered(g,0,4.343,z+.168,w,1.477,'dragons',l,false)
 g.box(0,.025,z,7.366,4.062,.146,0xc1bca8,M.board)
 for(const v of sides){
   g.box(3.672*v,.027,z,.214,7.553,.322,dark,lacquer)
   g.box(3.613*v,.122,z+.172,.023,5.706,.032,brass,gold)
   if(l)for(let j=0;j<6;j++)flower(g,v*(3.389-j*.193),4.183,z+.177,.039,0)
 }
 for(let j=0;j<4;j++){
   const Y=5.965+j*.394
   g.box(0,Y,z,7.41,.382,.394,0x684732,M.hexiPanel,2.494,true)
   coat(g,0,Y+.024,z+.206,7.407,.333,'lintel')
 }
}
function orbit(g,y,r,n,angle,t,col,mat,b=0){
 const p=a=>[sin(a)*(r+(b&&Math.round((a-angle)*n/TAU)%2===0?b:0)),y,cos(a)*(r+(b&&Math.round((a-angle)*n/TAU)%2===0?b:0))]
 for(let i=0;i<n;i++)g.rod(p(angle+i*TAU/n),p(angle+(i+1)*TAU/n),t,col,mat,6)
}
// Rising octagonal brackets. The carved ribs are separate from the
// frieze. A small central pendant is hanging from the mouth.
export function huangjiWell(g,l){
 const midnight=0x163553,cream=0xedd6a7
 g.box(0,7.408,0,5.823,.125,5.823,0xefe2cd,M.agedCeiling,.839,true)
 for(const v of sides)for(const u of sides){
   const x=v*2.451,z=u*2.451,h=.398
   g.quad([x-h,7.383,z+h],[x+h,7.383,z+h],[x+h,7.383,z-h],[x-h,7.383,z-h],C.white,M.chased,tile('tile'),1,[0,-1,0])
 }
 for(let j=0;j<3;j++)orbit(g,6.952+.029*j,2.632-.067*j,16,0,j?.027:.073,[midnight,cream,brass][j],j?gold:M.enamel,.372)
 for(let j=0;j<8;j++){
   const a=(j+.5)*TAU/8
   g.at(0,0,0,-a,()=>{
     g.box(0,6.953,2.367,2.054,.401,.295,0x652c18,gold,.738,true)
     g.at(0,7.003,2.21,PI,()=>coat(g,0,0,0,1.86,.285,'hexi'))
     if(l)for(let i=-3;i<=3;i++){
       g.box(i*.264,6.968,2.141,.164,.158,.278,gilt,gold,0,true)
       g.box(i*.264,7.099,2.109,.216,.158,.344,bronze,gold,0,true)
       if(l>1)g.oval(i*.264,6.974,2.128,.061,.092,.068,brass,gold,7)
     }
   })
 }
 for(let i=0;i<6;i++)orbit(g,6.911+i*.09,2.515-i*.15,i>2?32:8,0,.072,[brass,gilt,bronze,light,gilt,bronze][i],gold)
 g.lathe(0,7.29,0,[[0,0],[0,1.99],[.052,2.02]],0x5d2511,M.fret,32)
 for(let i=0;i<3;i++)orbit(g,7.253-i*.067,1.63-i*.093,36,0,.058,i===2?gilt:brass,gold)
 if(l)for(let j=0;j<52;j++){
   const a=j*TAU/52
   g.at(1.784*sin(a),7.251,1.784*cos(a),-a,()=>{
     g.box(0,-.173,0,.124,.197,.219,bronze,gold,0,true)
     g.box(0,-.207,-.066,.066,.239,.092,gilt,gold,0,true)
   })
 }
 coil(g,l)
}
// The coiling body rises into the recess. Carve the overlapping scales in
// the pitch of the spine, project the limbs forward and turn the head down.
function coil(g,l){
 const {thread:T,sweep:S}=sculpt(g,1,l,gold)
 const n=l>1?144:l?76:42,path=[]
 const ring=(a,y,r)=>[sin(a)*r,y,cos(a)*r]
 function spine(t,f=0,behind=0){
   const u=TAU*(2.06*t+.177)
   const r=.218+t*1.047+.082*sin(u*3+.233)+.099*sin(u-.98)
   const d=(1-.63*t**3)*.172
   return [...ring(u,6.893+.317*t+.081*cos(u*3.77)-d*f,r+behind*d),d]
 }
 for(let i=0;i<=n;i++)path.push(spine(i/n))
 S(path,0xc08232,l>1?12:8,1,[0,1,0])
 for(let q of [-.742,.736])T(path.map((_,i)=>spine(i/n,.642,q).slice(0,3)),.02,gilt,.14,5)
 if(l){
   const count=l===1?61:103
   for(let q=-1;q<=1;q++)for(let i=1;i<count;i++){
     const t=(i-(q?.5:0))/count
     const a=q*.477,s=1/count
     const key=k=>spine(t+(1-abs(k))*.589*s,.993-(a+k*.237)**2*.573,a+k*.237).slice(0,3)
     const r=spine(t)[3]
     T([key(-1),key(0),key(1)],.041*r,i%3?brass:light,.27,4)
     if(q===1&&i%3===1){
       const pt=(dt,dy)=>spine(t+dt*s,.32,dy).slice(0,3)
       T([pt(0,.85),pt(-.175,1.309),pt(-1.44,1.724),pt(-1.57,1.958)],r*.183,gilt,.183,4,2)
     }
   }
 }
 for(let v of sides)for(let k of sides){
   const X=v*.953,Z=k*.554
   const limb=[[X*.482,6.991,Z*.871,.117],[X*.621,6.867,Z*.981,.085],[X*.876,6.871,Z*.499,.073],[X,6.862,Z*.731,.052],[X,6.881,Z,.049],[X*1.035,6.883,Z*1.128,.079]]
   S(limb,brass,7,l?3:1)
   if(l)for(let j=-2;j<3;j++){
     const p=(x,y,z,r)=>[X*x,6.886+y,Z*z,r]
     const e=j*.114,z=1.344-.063*abs(j)
     S([p(1.017,.01,1.089,.024),p(1.019+e*.457,-.013,1.143,.03),p(1.019+e*.866,-.032,z,.019),p(1.033+e,-.008,z+.147,.014),p(1.021+e,.035,z+.197,.001)],gilt,6,2)
   }
 }
 // Turn a carved mask to face down into the hall. Normal bytes rotate
 // with the vertices, including the horns and the projecting whiskers.
 const n0=g.n,[x0,y0,z0]=g.tr
 goldMask(g,Math.min(2,l),0,0,0,2.68,0)
 for(let i=n0;i<g.n;i+=7){
    const y=g.data[i+1]-y0,z=g.data[i+2]-z0
    g.data[i+1]=y0+6.857-z
    g.data[i+2]=z0+y
    const p=i*4+25,Ny=g.bytes[p],Nz=g.bytes[p+1]
    g.bytes[p]=254-Nz;g.bytes[p+1]=Ny
 }
 for(let v of sides)for(let i=0;i<(l>1?7:3);i++){
   const d=.045*i
   T([[.097*v,6.526,.049],[.25*v,6.513,.104+d],[.423*v,6.669,.157+d],[.56*v,6.702,.393+d],[.76*v,6.83,.511+d]],i?.012:.022,i%2?brass:gilt,.24,5,l?3:1)
 }
 g.post(0,6.072,0,.038,.393,brass,gold,8)
 g.lathe(0,6.109,0,[[0,.078],[.062,.116],[.092,.111],[.124,.054],[.242,.047]],0x926a35,gold,11)
 g.oval(0,6.067,0,.146,.159,.146,0xf4e5bf,M.mirrorOrb,14)
}
