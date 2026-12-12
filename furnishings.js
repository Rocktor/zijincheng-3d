// Free-standing furnishings of the inner court.
// Inspect from either side. The silhouettes, pierced parts and handles are
// cast geometry. Positions on the terrace are estimates from the DPM spheres.
import {C,M,sides,TAU} from './geometry.js'
import {roof} from './roof.js'
const {PI,sin,cos,abs,max,min,round,sqrt}=Math
const dark=0x36261f,edge=0xbc8a41,leaf=0xe8b954,mid=0x785230,light=0xf9d27a
const white=0xf8f4e9,stone=0xe1d6c7,ivory=0xe2d4c1
const gold=M.bail,marble=M.marble

// The short rails around the gate vats are unbroken octagons with a
// pointed lotus bud above each post. They are not the tall dragon posts
// that crown the stairs. Black iron surrounds are used at the north end.
export function sill(g,l,w,m){
 const x=w*.5
 if(m){
   const base=0x2e302e,hi=0x473e30
   for(const y of [.098,.549,.73])g.box(0,y,0,w,.036,.045,y<.7?base:hi,M.bronze)
   g.box(-x,.019,0,.062,.802,.068,base,M.bronze)
   if(!l)return
   g.box(-x,.023,0,.142,.083,.146,base,M.bronze)
   g.box(-x,.778,0,.086,.041,.093,hi,M.bronze)
   g.oval(-x,.864,0,.041,.065,.042,leaf,gold,7)
   const n=round(w/.295)
   for(let j=1;j<n;j++){
     g.box((j/n-.5)*w,.114,0,.029,.446,.039,base,M.bronze)
   }
   if(l>1){
     g.box(0,.755,0,w,.011,.023,edge,gold)
     const n=w>1.34?2:1
     for(let k=0;k<n;k++){
       const x=(k-(n-1)/2)*w/n
       for(let j=0;j<4;j++){
         const t=j*PI/2,pt=(u,v)=>[x+cos(t)*u-sin(t)*v,.339+cos(t)*v+sin(t)*u,.024]
         g.line([pt(0,.012),pt(.052,.073),pt(.052,.12),pt(0,.163),pt(-.052,.12),pt(-.052,.072),pt(0,.012)],.0124,base,M.bronze,4)
       }
     }
   }
   return
 }
 g.box(0,.002,0,w,.076,.244,ivory,marble)
 g.box(0,.072,0,w,.342,.118,white,M.rail)
 g.box(0,.417,0,w,.037,.151,white,marble)
 g.box(0,.603,0,w,.089,.144,white,marble)
 g.box(-x,.022,0,.157,.762,.159,white,marble)
 if(!l){
   g.oval(-x,.838,0,.089,.148,.094,white,marble,6)
   return
 }
 g.box(-x,.735,0,.177,.052,.174,stone,marble)
 g.box(0,.114,.063,w-.269,.24,.019,white,marble)
 for(const u of [x-.14,0,-x+.14]){
    g.oval(u,.489,0,.045,.084,.046,white,marble,6)
    g.oval(u,.567,0,.116,.051,.066,white,M.cloud,8)
    if(l<2)continue
    for(const v of sides)g.oval(u+v*.081,.536,.002,.044,.041,.05,stone,M.cloud,7)
 }
 const heights=[[.766,.061],[.81,.064],[.828,.079],[.856,.084],[.91,.066],[.962,.021],[.996,0]]
 g.lathe(-x,0,0,heights,white,marble,l>1?16:7)
 if(l>1){
   for(let k=0;k<9;k++){
     const a=TAU*k/9
     const pt=(r,y)=>[-x+r*cos(a),y,r*sin(a)]
     g.line([pt(.059,.8),pt(.081,.836),pt(.086,.854),pt(.065,.912),pt(.033,.948)],.0042,stone,marble,5)
   }
 }
}
function fence(g,l,P,metal){
 for(let i=0;i<P.length;i++){
   const a=P[i],b=P[(i+1)%P.length]
   g.wallSegment(...a,...b,w=>sill(g,l,w,metal))
 }
}
export function octagon(g,x,y,z,r,metal=false,owner){
 g.piece(metal?'铜缸铁围栏':'八方白石栏',x,y+.49,z,r+.26,0,(m,l)=>{
   const points=Array.from({length:8},(_,i)=>[r*cos((i+.5)*PI/4),r*sin((i+.5)*PI/4)])
   m.at(0,-.49,0,0,()=>fence(m,l,points,metal))
 },r*.553,4.1,owner)
}
export function squareGuard(g,x,y,z,w,d,metal=true,owner){
 g.piece(metal?'铜器护栏':'白石矮栏',x,y+.49,z,Math.hypot(w,d)*.54+.36,0,(m,l)=>{
   const row=(a,b,X,Z)=>Array.from({length:max(1,round(Math.hypot(a-X,b-Z)/1.428))},(_,j)=>{
     const t=j/max(1,round(Math.hypot(a-X,b-Z)/1.428))
     return [a*(1-t)+X*t,b*(1-t)+Z*t]
   })
   const a=w/2,b=d/2
   const points=[...row(a,b,-a,b),...row(-a,b,-a,-b),...row(-a,-b,a,-b),...row(a,-b,a,b)]
   m.at(0,-.49,0,0,()=>fence(m,l,points,metal))
 },.679,5.1,owner)
}

function makeBurner(g,l){
 const fine=l>2,med=l>1,n=fine?72:med?36:l?18:10
 const turn=(p,c=mid,m=gold)=>g.lathe(0,0,0,p,c,m,n)
 // Lobed, pierced red stone stand with an inset circular cap.
 const brown=0x754f3c,jade=0x4e443e
 turn([[.009,.537],[.061,.549],[.108,.516],[.123,.449],[.149,.427],[.359,.414],[.402,.522],[.466,.536],[.507,.509],[.539,.54],[.584,.54],[.584,0]],brown,M.stone)
 if(l){
   turn([[.558,.55],[.633,.55],[.637,0]],jade,M.bronze)
   turn([[.113,.457],[.128,.469],[.158,.432]],brown,M.bronze)
   for(let j=0;j<(med?10:6);j++)g.at(0,0,0,TAU*j/(med?10:6),()=>{
     g.oval(0,.391,.424,.151,.085,.115,brown,M.stone,med?12:7)
     if(med){
       g.oval(0,.297,.414,.084,.064,.01,0x271f1c,M.bronze,8)
       for(let v of sides){
        const q=[[.118,.346],[.134,.265],[.094,.219],[.047,.239],[.055,.296]]
        g.line(q.map(([x,y])=>[x*v,y,.421-.16*x]),.019,0x986748,M.bronze,6)
       }
     }
   })
 }
 for(let j=0;j<3;j++)g.at(0,0,0,TAU*j/3+PI/3,()=>{
   const a=[0,.635,.365],b=[0,.896,.372],c=[0,1.026,.279]
   g.rod(a,b,.092,mid,gold,Math.floor(n/2),.099)
   g.rod(b,c,.125,edge,gold,Math.floor(n/2),.11)
   if(l){
     g.oval(0,.687,.365,.104,.077,.106,edge,gold,med?15:7)
     g.oval(0,.926,.363,.13,.138,.125,0xc68a32,gold,med?18:8)
     g.lathe(0,.707,.365,[[0,.106],[.021,.109],[.034,.095]],mid,gold,med?18:8)
   }
 })
 turn([[.867,0],[.872,.167],[.919,.263],[1.009,.36],[1.087,.408],[1.18,.427],[1.254,.421],[1.327,.405],[1.382,.372],[1.406,.303],[1.428,.285],[1.431,.279]],0xe5a843)
 turn([[1.42,.3],[1.473,.305],[1.529,.312],[1.643,.317],[1.673,.289],[1.888,.287],[1.914,.355],[1.928,.392],[1.947,.401],[1.99,.293],[2.024,.291],[2.027,0]],dark)
 turn([[1.935,.416],[1.946,.409],[1.991,.283]],edge)
 turn([[2.154,0],[2.156,.368],[2.168,.38],[2.202,.292],[2.232,.143],[2.249,.091],[2.26,.05],[2.29,.047],[2.296,0]],edge)
 g.oval(0,2.341,0,.078,.088,.079,leaf,gold,fine?20:9)
 for(const v of sides){
   // The ears are flattened loops with an open slot. Their top overhangs
   // the stem. A very narrow highlight on the rim catches the sun.
   for(const z of [-.038,.038]){
     const handle=[[.346,1.322],[.394,1.394],[.436,1.537],[.444,1.764],[.51,1.839],[.546,1.857],[.546,1.894],[.429,1.899],[.381,1.824],[.377,1.693],[.345,1.584],[.271,1.581]]
     g.line(handle.map(([X,Y])=>[v*X,Y,z]),.029,edge,gold,med?9:5)
     if(med)g.line(handle.map(([X,Y])=>[v*(X+.021),Y,z*1.59]),.008,light,gold,6)
   }
   g.box(.488*v,1.854,0,.185,.038,.164,leaf,gold)
   g.box(.413*v,1.356,0,.103,.092,.123,edge,gold)
 }
 if(!med){
   turn([[2.018,.289],[2.164,.299]],0x6d5236,M.fret)
   return
 }
 for(let k=0;k<18;k++){
   const a=TAU*k/18
   g.oval(.309*sin(a),1.474,.309*cos(a),.022,.023,.023,mid,gold,fine?11:6)
 }
 for(const [h,r,c] of [[1.418,.304,edge],[1.53,.327,mid],[1.629,.328,edge],[1.65,.321,mid],[1.907,.313,edge],[2.019,.304,edge],[2.148,.305,edge]])
   turn([[h-.009,r-.017],[h,r],[h+.019,r],[h+.023,r-.019]],c)
 // Two courses of cross-shaped openings in the upper tier. The holes
 // transmit light and stay open in silhouette, including the reverse.
 const nx=fine?30:25
 for(let j=0;j<nx;j++){
   const a=j*TAU/nx
   const cap=(x,y)=>[.29*sin(a+x),2.032+y,.29*cos(a+x)]
   const d=TAU/nx
   for(const [v,r] of [[0,.009],[.058,.008],[.117,.007]]){
     g.rod(cap(-d*.5,v),cap(d*.5,v),r,edge,gold,5)
   }
   g.rod(cap(0,0),cap(0,.117),.006,edge,gold,5)
   for(let k=0;k<2;k++){
     const h=k*.058+.029
     for(let v of sides){
        g.rod(cap(v*d*.38,h),cap(v*d*.5,h),.008,mid,gold,5)
        g.rod(cap(v*d*.19,h-.006),cap(v*d*.19,h+.009),.011,mid,gold,5)
     }
   }
 }
 if(fine){
   for(let k=0;k<24;k++){
     const u=k*TAU/24
     const p=(r,h,t=0)=>[r*sin(u+t),h,r*cos(u+t)]
     g.rod(p(.056,2.26),p(.369,2.17),.0035,0xb78138,gold,6)
     if(k%2===0)g.rod(p(.012,2.426),p(.079,2.34),.003,mid,gold,6)
     for(const v of sides)g.line([p(.32,1.553),p(.32,1.59,.083*v),p(.32,1.619)],.004,edge,gold,5)
   }
 }
}
export function burner(g,x,y,z,owner=7){
 g.piece('鎏金香炉',x,y+1.204,z,1.511,0,(m,l)=>m.at(0,-1.204,0,0,()=>makeBurner(m,l)),1.17,1.35,owner)
 squareGuard(g,x,y,z,2.14,1.852,true,owner)
}

// Both octagonal gate enclosures and the straight approach have white
// stone rails. This little gilded pavilion is a different object, sitting
// on the two stone slabs farther north.
function makeShrine(g,l){
 const n=l>2?64:l>1?36:14
 const bands=[[0,1.649,.141,0],[.141,1.516,.068,0],[.209,1.43,.76,1],[.969,1.575,.113,0],[1.082,1.63,.084,0]]
 for(const [h,w,d,p] of bands)g.box(0,h,0,w,d,w,white,p?M.carving:marble)
 g.box(0,1.166,0,1.173,.083,1.173,mid,gold)
 g.box(0,1.249,0,1.15,.706,1.15,dark,gold)
 const leafCol=0xaa773d
 for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
   g.box(0,1.253,.592,1.207,.096,.057,leafCol,gold)
   g.box(0,1.907,.598,1.24,.082,.09,leafCol,gold)
   g.post(-.582,1.266,.582,.05,.727,edge,gold,10)
   if(l)for(let j=-1.5;j<2;j++){
     const u=j*.258
     g.box(u,1.34,.587,.241,.576,.03,leafCol,gold)
     g.box(u,1.544,.601,.202,.331,.022,dark,gold)
     if(l>1){
       g.box(u,1.37,.601,.192,.122,.023,mid,gold)
       g.oval(u,1.434,.62,.061,.047,.013,edge,gold,7)
       for(let q=-2;q<=2;q++)g.box(u+q*.041,1.544,.622,.008,.33,.012,edge,gold)
       for(let q=0;q<8;q++)g.box(u,1.554+q*.044,.622,.208,.008,.012,edge,gold)
       g.oval(u-.064*Math.sign(j),1.526,.619,.014,.019,.017,light,gold,7)
     }
   }
   // The lower brim is square in plan with slightly raised corners.
   const k=l?16:4
   for(let q=0;q<k;q++){
     const pt=(j,t)=>[(j/k-.5)*(1.653-.713*t),2.006+.127*t+.103*(1.-t)*Math.pow(Math.abs(2*j/k-1),4),.8265-.3565*t]
     g.quad(pt(q,1),pt(q+1,1),pt(q+1,0),pt(q,0),edge,gold)
     g.rod(pt(q,0),pt(q+1,0),.031,mid,gold,6)
     if(l>1)g.rod(pt(q,1),pt(q,0),.015,leaf,gold,6)
   }
 })
 g.lathe(0,0,0,[[2.045,.472],[2.149,.438],[2.171,.437],[2.196,.465],[2.232,.449],[2.282,.455],[2.292,.51],[2.319,.593],[2.34,.617],[2.351,.594],[2.382,.411],[2.441,.209],[2.531,.083],[2.553,.112],[2.599,.083],[2.631,.115],[2.718,.069],[2.763,0]],edge,gold,n)
 if(l>1)for(let k=0;k<n;k++){
   const pt=(r,h)=>[r*cos(k*TAU/n),h,r*sin(k*TAU/n)]
   g.line([pt(.089,2.539),pt(.213,2.449),pt(.413,2.391),pt(.616,2.341)],.0086,leaf,gold,5)
   if(k%2===0)g.box(...pt(.452,2.153),.032,.14,.041,mid,gold)
 }
}
export function shrine(g,x,y,z){
 g.piece('鎏金铜亭',x,y+1.389,z,1.892,0,(m,l)=>m.at(0,-1.389,0,0,()=>makeShrine(m,l)),1.28,1.41,7)
}
export function vacantBase(g,x,y,z){
 const color=0xede4d2
 const courses=[[0,1.411,.102],[.102,1.316,.072],[.174,1.16,.116],[.29,1.072,.137],[.427,1.174,.134],[.561,1.244,.093],[.654,1.31,.329]]
 for(const [v,w,h] of courses)g.box(x,y+v,z,w,h,w,color,v===.29?M.cloud:marble)
 if(g.level>1)for(let j=0;j<4;j++)g.at(x,y,z,j*PI/2,()=>{
   for(let k=-3;k<=3;k++){
     g.oval(.171*k,.526,.604,.096,.092,.068,ivory,M.cloud,8)
     g.oval(.171*k,.228,.541,.102,.084,.06,ivory,M.cloud,7)
   }
 })
}

// Ceramic peonies are separate pieces so a close-up can resolve the veins
// without forcing all four corner sprays into the city-wide mesh.
const emerald=0x245841,deepGreen=0x214e42,fresh=0x38704e,ochre=0xa76827,clay=0xd68a32
function flower(g,l,x,y,z,r,angle,col){
 const k=col===clay?0x9b4b1c:0x754424
 const petals=l>1?9:7
 g.oval(x,y,z,r*.89,r*.89,.076*r,k,M.enamel,l?12:8)
 if(!l)return
 for(let j=0;j<petals;j++){
   const a=angle+j*TAU/petals,s=sin(a),c=cos(a)
   const pt=(u,v,h)=>[x+r*(u*c-v*s),y+r*(s*u+c*v),z+r*h]
   const A=pt(.06,0,.121),B=pt(.56,-.312,.212),T=pt(.739,0,.31),D=pt(.587,.292,.163)
   g.tri(A,B,T,col,M.enamel);g.tri(A,T,D,k,M.enamel)
   g.quad(B,pt(.88,-.232,.29),pt(1.,-.076,.274),T,col,M.enamel)
   g.quad(T,pt(.978,.121,.257),pt(.842,.249,.299),D,col,M.enamel)
   if(l>2){
     const t=pt(.663,0,.31)
     g.rod(A,t,.024*r,ochre,M.enamel,5)
     g.rod(t,pt(.997,.021,.27),.021*r,leaf,M.enamel,5)
     g.line([pt(.254,0,.153),pt(.516,-.133,.329),pt(.637,-.071,.356),pt(.614,.121,.346),pt(.452,.163,.262)],r*.043,clay,M.enamel,6)
   }
 }
 g.oval(x,y,z+.139*r,.316*r,.33*r,.195*r,clay,M.enamel,l>1?11:7)
 if(l>1)for(let j=0;j<9;j++){
   const a=TAU*j/9
   g.oval(x+.196*r*sin(a),y+.196*r*cos(a),z+.314*r,.055*r,.057*r,.05*r,leaf,M.enamel,5)
 }
}
function rosette(g,l,W,H,phase){
 const n=l>1?144:l?48:18
 const pt=(t,R,z)=>[(.935+.039*cos(12*t)+.031*cos(8*t))*W*.5*R*cos(t),(.936+.067*cos(12*t))*H*.5*R*sin(t),z]
 for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(i+1)*TAU/n
   g.tri([0,0,.047],pt(a,1,.047),pt(b,1,.047),deepGreen,M.enamel,undefined,.84,[0,0,1])
   g.quad(pt(a,1,.047),pt(b,1,.047),pt(b,1.02,.004),pt(a,1.02,.004),ochre,M.enamel)
   if(l)g.rod(pt(a,.989,.068),pt(b,.989,.068),.027,clay,M.enamel,l>1?8:4)
 }
 for(let k=0;k<6;k++){
   const a=k*TAU/6
   const [x,y]=pt(a,.577,.104)
   flower(g,l,x,y,.128,min(H,W)*.132,a+phase,k%2?clay:ochre)
   if(!l)continue
   for(const d of sides){
     const path=[]
     for(let j=0;j<=14;j++){
       const t=j/14,angle=t*5.422-2.9
       const b=a+d*(.349+.175*cos(angle)*(1-t*.82)),r=.612+.27*sin(angle)*(1-t*.82)
       path.push(pt(b,r,.122+.024*sin(t*TAU)))
     }
     g.line(path,l>1?.028:.044,k%2?emerald:fresh,M.enamel,l>1?7:4)
     if(l>1)for(let j=0;j<3;j++){
       const A=pt(a+.235*d,.327+.244*j,.11),B=pt(a+.541*d,.213+.228*j,.153)
       const P=pt(a+.268*d,.241+.254*j,.155),Q=pt(a+.436*d,.373+.235*j,.188)
       g.tri(A,Q,B,emerald,M.enamel)
       g.tri(A,P,B,fresh,M.enamel)
       g.rod(A,B,.008,edge,M.enamel,5)
     }
   }
 }
 flower(g,l,0,0,.19,H*.184,phase,clay)
}
export function wallBand(g,v,w,large){
 const H=large?6.648:5.96,L=large?1.141:1.294,T=large?1.037:.902
 const field=large?0xd7634c:0xcc553d
 g.box(0,0,0,w,L,T+.28,0xa9753e,M.stone,1.721)
 g.box(0,L,0,w,H-L,T,field,M.plaster,3.51)
 for(const [y,h,d,c] of [[.089,.14,.286,0xe49b3d],[.358,.076,.189,0xe49b3d],[L-.159,.124,.383,0x9b5c2b],[L-.038,.116,.343,0xe2a042],[H-.768,.061,.193,0xbf7e29],[H-.681,.227,.159,emerald],[H-.41,.082,.283,clay],[H-.252,.267,.417,mid]])
   g.box(0,y,0,w+.117,h,T+d,c,M.enamel)
 const n=round(w/.343)
 if(g.level)for(let i=0;i<n;i++){
   const x=w*((i+.5)/n-.5)
   if(i%3===0){
     g.box(x,H-.669,.5*T+.107,.162,.18,.051,edge,M.enamel)
     g.oval(x,H-.578,.5*T+.146,.067,.07,.022,ochre,M.enamel,7)
   }
   g.box(x,H-.332,.5*T+.179,.157,.245,.251,0x764b2b,M.wood)
   g.box(x,H-.16,.5*T+.22,.29,.063,.293,edge,M.enamel)
   if(g.level>1)for(const j of sides)g.rod([x,H-.319,.5*T+.322],[x+.14*j,H-.14,.5*T+.373],.038,clay,M.enamel,5)
 }
 const A=w*.5-.083,Y=(H-.807+L+.093)*.5,S=(H-.807-L-.093)*.5
 g.piece('琉璃团花',0,Y,T*.5+.022,large?2.28:1.504,0,(m,l)=>rosette(m,l,large?3.967:1.593,large?2.174:1.548,.103),1.815,2.61)
 for(const p of sides)for(const q of sides){
   const U=large?2.232:1.026,V=large?1.238:.811
   const map=(x,y,depth=.02)=>[p*(A-x*U),Y+q*(S-y*V),T*.5+depth]
   g.tri(map(0,0),map(1,0),map(0,1),emerald,M.enamel,undefined,1,[0,0,1])
   g.rod(map(.019,1,.024),map(1,0,.024),.033,ochre,M.enamel,5)
   if(g.level)for(const [x,y,r] of [[.228,.269,.176],[.595,.142,.125],[.127,.63,.121]]){
     const [X,B,Z]=map(x,y,.067)
     flower(g,g.level===2?1:0,X,B,Z,r*V,0,ochre)
   }
 }
 if(large){
   // Short return on the exposed end of each screen.
   g.at(v*w/2,0,0,-v*PI/2,()=>{
     g.box(0,L,0,T+.219,H-L-.29,.262,field,M.plaster,1.96)
     g.piece('端面团花',0,Y,.138,.752,0,(m,l)=>rosette(m,l,.971,1.221,.2),.89,4.8)
     for(const d of sides)g.box(.54*d,L,.141,.08,H-L-.341,.046,clay,M.enamel)
   })
 }
 roof(g,{w:w+1.052,d:T+1.08,h:large?.703:.571,y:H,scale:.311,lift:large?.178:.062,small:true,kind:large?'hip':'straight',colour:0xe3a446})
}
export function screenWalls(g,v){
 const a=.537,span=11.31,J=20.748
 g.at(v*17.28,0,-126.69,0,()=>wallBand(g,v,7.083,false))
 g.at(v*(J+.5*span*cos(a)),0,-126.69+span*.5*sin(a),a*v,()=>wallBand(g,v,span,true))
 g.box(v*40.88,0,-120.884,20.968,5.592,.963,C.wall,M.plaster,3.73)
 g.at(v*40.88,5.592,-120.884,0,()=>roof(g,{w:21.226,d:1.779,h:.528,y:0,scale:.28,lift:.018,small:true,kind:'straight'}))
}
