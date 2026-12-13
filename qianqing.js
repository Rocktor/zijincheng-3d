// Interior of Qianqing Gong. Dimensions are sight-line fits to museum
// plate 1523 and the view from the south, not a measured column survey.
// The timber grid comes from frames.js. The two front hangings are carried
// by the curved red facings at the dais, independent of the omitted shafts.
import {M,C,sides,TAU,lerp} from './geometry.js'
import {sculpt} from './ceramic.js'
import {royalSeat,crownScroll} from './fret.js'
import {inkFace,bandGold} from './brush.js'

const {sin,cos,min,abs,PI}=Math
const G=M.foil,B=M.wood,R=M.vermilion,K=M.fret
const plum=0x571b13,lacquer=0x91231d,oxblood=0x8e211a,dark=0x301712
const gold=0xd8a85a,light=0xf3d48b,edge=0x956233,amber=0xb0793d
const face=(g,x,y,z,w,h,col,mat=G,uv=[0,0,1,1],ao=1)=>{
 const a=x-w/2,b=x+w/2
 g.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],col,mat,uv,ao,[0,0,1])
}
function rim(g,x,y,z,w,h,b,col=gold,mat=G,d=b*.746){
 for(const v of sides){
  g.box(x+(w-b)*v/2,y,z,b,h,d,col,mat)
  g.box(x,y+(h-b)*(1+v)/2,z,w-2*b,b,d,col,mat)
 }
}
export const qianField=[
 // centreline, bottom edge, front surface, width and height in the room frame.
 [3.949,1.692,.301,.693,4.093],
 [3.949,1.678,-2.876,.656,4.155]
]
function heading(g,l,index,x,y,z,w,h){
 const front=index<302
 const border=w*(front?.112:.123),t=w*.071
 g.box(x,y,z-.096,w,h,.142,0x8d622e,B)
 rim(g,x,y,z-.018,w,h,t,0xbc904c,G,.076)
 rim(g,x,y+t*.81,z+.004,w-1.62*t,h-1.62*t,t*.58,0xe9c47b,G,.038)
 if(l){
   rim(g,x,y+.003,z-.006,w-.006,h-.006,t*.24,0xedd490,G,.034)
   rim(g,x,y+t*.455,z+.011,w-.91*t,h-.91*t,t*.17,0x815029,G,.014)
   rim(g,x,y+border*.879,z+.009,w-1.758*border,h-1.758*border,t*.33,0x967344,G,.022)
 }
 const X=w-2*border+.013,H=h-2*border+.014
 inkFace(g,index,M.scrolls+index-300,x,y+border-.007,z,X,H)
 // Pair of retaining feet below the frame and a brass eyelet above.
 g.rod([x,y+h-.023,z-.049],[x,y+h+.13,z-.175],.024,amber,G,7)
 g.oval(x,y+h+.147,z-.164,.048,.046,.032,edge,G,8)
 if(l){
   g.oval(x,y+h+.148,z-.141,.026,.025,.029,light,G,7)
   for(const v of sides){
     g.box(x+v*w*.237,y-.024,z-.017,.029,.062,.064,edge,G)
     g.oval(x+v*w*.237,y+.017,z+.021,.014,.016,.012,light,G,6)
   }
 }
}
function facing(g,l,x){
 const r=.507,z=-.341,N=l>1?32:l?18:9
 const p=(k,y,R=r)=>[x+R*sin(k*PI/N-PI/2),y,z+R*cos(k*PI/N-PI/2)]
 const n=k=>[sin(k*PI/N-PI/2),0,cos(k*PI/N-PI/2)]
 for(let j=0;j<N;j++){
  const a=p(j,.778),b=p(j+1,.778)
  g.quad(p(j,7.493),p(j+1,7.493),b,a,0xad2721,B,[j/N,0,(j+1)/N,1],1.06,[n(j),n(j+1),n(j+1),n(j)])
 }
 // Flat returns terminate at the dais. Do not add another structural
 // column with a stone base in the open front bay.
 g.box(x,.777,z-.055,2*r,6.721,.112,0x91231c,B)
 g.box(x,7.452,z,1.03,.147,.995,0x632417,B)
}
function screenBay(g,l){
 const z=-3.536
 g.box(0,.048,z,7.861,7.556,.225,0x812017,R)
 // Dark ground of the rear inscribed hanging, glimpsed around the five screens.
 face(g,0,.626,z+.123,6.223,4.026,0x292c29,M.board)
 rim(g,0,.608,z+.148,6.251,4.061,.029,0xb89358)
 if(l)for(const a of sides){
   face(g,a*2.568,3.539,z+.127,.997,1.052,0x292623,carved,inset([8,238,220,175]))
 }
 if(l)for(let v of sides){
   g.box(3.453*v,.633,z+.102,.034,6.932,.08,0x7b1b13,B)
   g.box(v*3.131,.67,z+.153,.017,3.926,.019,edge,G)
 }
 // The narrow upper dragon band shows only to either side of the plaque.
 for(const v of sides)face(g,v*1.555,6.362,z+.128,3.11,.901,0xad7049,M.lacquerPanel,[v>0?1:0,0,v>0?0:1,1])
 rim(g,0,6.333,z+.152,6.276,.951,.028,gold)
 const y=4.989,w=6.17,h=1.188
 face(g,0,y,z+.134,w,h,0x97251d,g.openingInk?M.powder:R)
 bandGold(g,304,0,y,z+.14,w,h,gold,l)
 rim(g,0,y-.032,z+.146,w+.068,h+.063,.032,light)
 if(l)rim(g,0,y-.058,z+.143,w+.119,h+.112,.019,edge)
}
function glass(g,l,v){
 // Free-standing gilt-edged mirrors, dark pedestals, and blue jars.
 const x=6.291*v,z=-3.71
 g.box(x,.218,z,1.728,3.021,.167,0x301619,B)
 face(g,x,.423,z+.091,1.498,2.653,0x6c8392,M.mirrorOrb)
 rim(g,x,.39,z+.104,1.573,2.722,.033,edge)
 for(let j of [-1,1]){
   g.box(x+j*.746,.111,z,.112,3.151,.255,dark,B)
   g.box(x+j*.746,.037,z,.28,.148,.954,dark,B)
 }
 if(l)for(let j=0;j<3;j++){
   const t=1.245+j*.632
   g.box(x,.005+t,z+.107,.025,.057,.029,0x7e7a68,G)
 }
 g.lathe(v*7.192,.024,-2.546,[[0,.381],[.069,.462],[.097,.438],[.139,.357],[.398,.389],[.566,.411],[.601,.431]],dark,B,l?12:7)
 g.lathe(v*7.192,.635,-2.546,[[0,.311],[.172,.452],[.452,.489],[.658,.364],[.702,.318],[.76,.375],[.785,0]],0x7496a0,M.enamelware,l?18:9)
}
// The visible centres of both inner hangings follow the *rear* gold posts.
export function qianHall(g,l,columns){
 screenBay(g,l)
 for(const v of sides){
   const post=columns.find(p=>p.central&&!p.front&&p.x*v>0)
   const x=post?.x??v*qianField[1][0],z=post?.z??-3.3976
   const a=qianField[0],b=qianField[1]
   facing(g,l,v*a[0])
   heading(g,l,v<0?300:301,v*a[0],a[1],a[2],a[3],a[4])
   heading(g,l,v<0?302:303,x,b[1],z+.522,b[3],b[4])
   glass(g,l,v)
   // Two solid red partitions stop the reticulated windows at the
   // central bay. Frames are kept independent of the outer wall.
   const X=9.106*v
   g.box(X,.001,-3.542,.238,7.627,8.619,0x65241a,B)
   g.box(X,.011,.684,.456,7.539,.458,0x81251e,B)
   g.box(v*6.604,4.009,-4.33,4.773,3.645,.192,0x451911,B)
   for(let j=0;j<2;j++){
     const y=4.132+j*1.681
     face(g,v*6.604,y,-4.221,4.488,1.497,0x825d47,M.hexiPanel)
     rim(g,v*6.604,y,-4.196,4.57,1.526,.054,0x64371a,B)
   }
 }
}

// A low three-flight dais. Four stands occupy the spaces between the
// flights. The outer returns fan out sideways below the red shafts.
function baluster(g,x,y,z,l){
 g.post(x,y,z,.034,.846,plum,B,l?8:5)
 g.lathe(x,y+.737,z,[[0,.049],[.055,.06],[.115,.041],[.151,.068],[.204,.079],[.246,.045],[.271,.018]],amber,G,l?8:5)
 if(l>1)for(let j=0;j<6;j++)g.oval(x+.065*cos(j*PI/3),y+.941,z+.065*sin(j*PI/3),.018,.029,.018,light,G,5)
}
const H=.871,Z=.514,run=1.297
function railing(g,l,A,D){
 const dir=Math.hypot(A[0]-D[0],A[2]-D[2])
 const v=dir>2.3?11:7
 for(let a of [A,D])baluster(g,...a,l)
 const rise=(p,dy)=>[p[0],p[1]+dy,p[2]]
 g.rod(rise(A,.767),rise(D,.767),.037,0x73281c,B,l?9:5)
 g.rod(rise(A,.114),rise(D,.114),.041,edge,G,l?7:5)
 if(!l)return
 for(const h of [.352,.56])g.rod(rise(A,h),rise(D,h),.024,gold,G,7)
 for(let i=0;i<=v;i++){
    const p=lerp(A,D,i/v)
    for(const [a,b] of [[.136,.361],[.561,.757]])
       g.rod(rise(p,a),rise(p,b),.013,light,G,5,.017)
    if(i===0)continue
    const q=lerp(A,D,(i-1)/v)
    g.rod(rise(q,.352),rise(p,.565),.011,amber,G,5)
    g.rod(rise(q,.565),rise(p,.352),.011,gold,G,5)
    if(l>1){
       const t=lerp(p,q,.5)
       g.oval(t[0],t[1]+.46,t[2],.027,.045,.027,light,G,5)
    }
 }
}

// The two flanking flights carry cloud heads and the centre flight has
// two sinuous figures facing a pearl. The inlays are thin ribbons just
// in front of the gilt risers. They keep the step silhouette in section.
function inlaidStep(g,l,x,y,z,w,h,t,i){
 const blue=0x274c72,deep=0x1e324c,grey=0x709392,bright=0xead3a5
 face(g,x,y,z,w,h,0xc6a461,M.board)
 if(!l)return
 rim(g,x,y,z+.0009,w,h,.012,0xa78355,G,.004)
 const N=[0,0,1]
 // Each element has an independent outline. Keeping a continuous
 // coordinate field on the gilding avoids jitter during a slow approach.
 function pen(P,r,col,d=.005,bend=0){
   const V=P.map(([u,v,a=1])=>[x+u,y+h*.5+v,z+d,a*r])
   const edge=(j,q)=>{
     const A=V[Math.max(j-1,0)],B=V[min(j+1,V.length-1)],p=V[j],dx=B[0]-A[0],dy=B[1]-A[1]
     const t=q*p[3]/(Math.hypot(dx,dy)||1)
     return [p[0]-dy*t,p[1]+dx*t,p[2]+bend*q]
   }
   let a=edge(0,1),b=edge(0,-1)
   for(let j=1;j<V.length;j++){
     const c=edge(j,1),f=edge(j,-1)
     g.quad(a,c,f,b,col,M.board,[0,0,1,1],1,N)
     a=c;b=f
   }
 }
 const flare=(a,b,A,B,col,d=.006)=>{
   const n=l>1?11:7
   const p=j=>[x+a+A*cos(TAU*j/n),y+h*.5+b+B*sin(TAU*j/n),z+d]
   for(let j=0;j<n;j++)g.tri([x+a,y+h*.5+b,z+d],p(j+1),p(j),col,M.board,undefined,1,N)
 }
 const smoke=(u,v,a,q)=>{
   const p=[[.179,-.065,.044],[.138,-.036,.783],[.055,-.047],[.019,-.066],[-.051,-.059],[-.114,-.022],[-.156,-.007],[-.122,.022],[-.088,.029],[-.062,.054],[-.021,.058],[.009,.04],[.066,.057],[.085,.031],[.122,.019],[.102,-.005],[.055,-.004],[.026,.013],[.002,.003,.209]]
   const P=p.map(([b,c,r])=>[u+q*b*a,v+c*a,r])
   pen(P,.024*a,deep,.004)
   pen(P,.016*a,blue,.006)
   if(l>1){
     pen(P.slice(11),.005*a,grey,.008)
     pen(P.slice(2,10),.005*a,0x9ca7a1,.008)
     pen([[u-q*.011,v,.071],[u-q*.022*a,v+.027*a],[u-q*.052*a,v+.022*a],[u-q*.069*a,v],[u-q*.048*a,v-.017*a],[u-q*.024*a,v-.013*a,.35]],.008,blue,.009)
   }
 }
 if(t){
    const s=(i%2?-t:t)
    smoke(.187*s,.002,1.066,-s)
    smoke(-.236*s,.015,.823,s)
    if(l>1)smoke(-.018*s,-.039,.472,-s)
    return
 }
 flare(0,-.014,.023,.023,0xb76234)
 flare(-.004,-.009,.009,.009,bright,.008)
 for(const a of sides){
   const A=(P,q)=>P.map(([u,v,k])=>[u*a,v*q,k])
   const body=A([[.073,-.013,.246],[.12,-.027,.774],[.164,-.023],[.216,.013],[.277,.045],[.337,.07],[.39,.067],[.422,.043],[.413,.006],[.381,-.016],[.325,-.025],[.29,-.007],[.335,.025],[.421,.036],[.476,-.014],[.529,-.054],[.578,-.058],[.628,-.029],[.652,.009],[.699,.022],[.752,.006],[.789,.021,.36],[.829,.049,.006]],.958)
   const tone=a<0?0x617877:deep
   pen(body,.018,tone,.004)
   pen(body,.008,a<0?0xbfad74:0x4b7592,.006)
   if(l>1){
     pen(body.slice(1,11),.0033,bright,.008)
     for(const [u,v,j] of [[.227,.024,1],[.45,.037,1],[.532,-.052,-1],[.638,.028,1]]){
       pen(A([[u,v],[u-.044,v+j*.032],[u-.073,v+j*.029],[u-.08,v+j*.051,.02]],1),.006,tone,.007)
       pen(A([[u-.056,v+j*.032],[u-.073,v+j*.053,.02]],1),.004,tone,.008)
     }
     for(const k of [0,1,2])pen(A([[.125,.007],[.157,.036],[.171+k*.021,.031+k*.011],[.19+k*.024,.045+k*.018,.028]],1),.006,tone,.007)
     pen(A([[.088,-.006],[.087,.016],[.066,.023],[.045,.018],[.036,.033],[.058,.055,.019]],1),.004,tone,.006)
     flare(a*.126,.004,.029,.017,tone)
     flare(a*.116,.008,.009,.008,light,.009)
     flare(a*.113,.007,.004,.004,deep,.011)
     for(let j=0;j<8;j++)flare(a*(.17+j*.081),-.058+.008*sin(j*8),.009,.003,bright,.008)
   }
 }
}

function podium(g,l){
 const rise=H/3,depth=run/3
 g.box(0,.016,-1.482,7.493,H-.027,3.997,0x5b2c1b,B)
 g.box(0,H-.102,-1.482,7.521,.109,4.02,0x625042,B)
 g.box(0,H-.043,-1.482,7.55,.034,4.051,0xc6ac80,G)
 g.box(0,H+.008,-1.407,7.314,.009,3.834,0xa9947a,M.board)
 for(const t of [-1,0,1]){
   const x=t*2.11,w=t?1.027:1.768
   for(let i=0;i<3;i++){
      const h=rise*(i+1),z=Z+run-depth*i
      g.box(x,.008,z-depth*.5,w+.065,h-.017,depth+.011,0x8e795e,B)
      g.box(x,h-.042,z-depth*.5,w+.057,.044,depth+.019,0x968676,M.stone)
      inlaidStep(g,l,x,h-rise+.017,z+.016,w,rise-.045,t,i)
   }
   for(const v of sides){
     const X=x+v*(w*.5+.046)
     railing(g,l,[X,.044,Z+run+.071],[X,H,Z-.071])
   }
 }
 for(const v of sides){
   for(let j=0;j<3;j++){
      const x=v*(3.78+.158*(2-j)),h=rise*(1+j)
      g.box(x,.032,1.106,.357,h-.049,1.258,0xb2813b,M.silkGold)
      g.box(x,h-.043,1.106,.376,.043,1.271,0x967649,K)
   }
   const x=3.636*v
   for(const z of [.561,1.793])railing(g,l,[4.328*v,.037,z],[x,H,z])
   railing(g,l,[x,H,Z],[x,H,-2.692])
   for(const a of [1.272,3.138]){
     const X=a*v
     g.box(X,.018,1.12,.582,.078,1.357,dark,B)
     g.box(X,.096,1.12,.546,.039,1.337,edge,G)
     g.box(X,.131,.582,.593,H-.113,.554,0x55291a,K)
   }
 }
}

// Chased gold on red sandalwood. The five surfaces carry distinct
// panels. The central signature is covered by the back of the chair in
// the reference, so its visible text ends where it passes behind it.
const carved=M.chased
const boardInlay=[[8,8,220,217],[242,8,180,405],[435,8,180,405],[627,8,181,405],[820,8,191,405]]
const inset=([x,y,w,h],reverse=false)=>[(x+(reverse?w-.6:.6))/1024,(y+.6)/1024,(x+(reverse?.6:w-.6))/1024,(y+h-.6)/1024]
const banner=[[8,540,614,184],[635,540,376,184],[8,737,424,154]]
// Outer silhouettes from measured positions in the front plate. Curved
// front and back faces meet along a rolled top. UVs project through the
// silhouette instead of stretching to the same height at every abscissa.
function carvedCrest(g,l,key,x,y,z,w,h,v=1){
 const heights=[
   [.393,.641,.712,.787,.842,.936,.837,.803,.911,.951,.99,1,.986,.93,.926,.837,.902,.871,.804,.751,.661,.612,.373],
   [.285,.641,.807,.832,.882,.927,.948,.966,.839,.825,.708,.624,.551,.538,.489,.447,.426,.393,.353,.285,.229,.191,.129],
   [.146,.371,.389,.444,.578,.653,.673,.607,.68,.791,.873,1,.861,.828,.714,.676,.674,.618,.495,.421,.34,.32,.128]
 ][key]
 const [L,T,R,B0]=inset(banner[key],v<0)
 const n=heights.length-1,levels=l>1?6:3
 const alt=(j,b,back=false)=>{
    const k=j/n,u=v<0?1-k:k,f=heights[v<0?n-j:j]*b
    const s=.016+.011*cos(27*u+9*f)+.019*sin(21*f+9*u)
    const lift=.062+.063*sin(PI*b)+.036*sin(PI*k)+s
    return [x+(k-.5)*w,y+h*f,z+(back?-.097:lift)]
 }
 const q=(j,b)=>[L+(R-L)*j/n,B0+(T-B0)*heights[v<0?n-j:j]*b]
 for(let j=0;j<n;j++){
   for(let i=0;i<levels;i++){
     const a=i/levels,b=(i+1)/levels
     g.quad(alt(j,b),alt(j+1,b),alt(j+1,a),alt(j,a),0xb08a51,carved,[...q(j,b),...q(j+1,b),...q(j+1,a),...q(j,a)])
   }
   g.quad(alt(j,1,true),alt(j+1,1,true),alt(j+1,1),alt(j,1),0x8b5933,G)
   g.quad(alt(j+1,1,true),alt(j,1,true),alt(j,0,true),alt(j+1,0,true),plum,B)
 }
 for(const j of [0,n])g.quad(alt(j,1),alt(j,1,true),alt(j,0,true),alt(j,0),0x955933,G)
 if(l>1){
   const xs=key===1?[.216]:[.166,.84]
   for(const c of xs){
      const U=x+w*((v<0?1-c:c)-.5),Y=y+h*(key===1?.624:.58)
      const a=w*(key===1?.032:.023)
      g.oval(U,Y,z+.146,a,a*.818,a*.815,0x8c6136,G,9)
      g.oval(U,Y+.006,z+.146+a*.696,a*.494,a*.462,a*.294,0x37201b,B,8)
      g.oval(U+a*.133,Y+.005+a*.186,z+.154+a*.91,a*.121,a*.116,a*.123,0xf1cf8d,G,6)
   }
 }
}
function carvedRail(g,id,k,v,w,h){
 const a=w*.493,y=h-.278,x0=-a,x1=a
 const [L,T,R,F]=inset([[8,427,421,99],[442,427,264,99],[719,427,292,99]][!k?0:v<0?1:2])
 const lift=t=>{
    let f=k?(v<0?t:1-t):1-Math.abs(t*2-1)
    f=Math.max(0,min(1,(f-.18)*4.07))
    return f*f*(3-2*f)*(k?.103:.118)
 }
 function V(j,offset,z){
   const u=j/18
   return [x0+u*(x1-x0),y+offset+lift(u),z]
 }
 for(let i=0;i<18;i++){
   const a=V(i,.233,.131),b=V(i+1,.233,.131),c=V(i+1,0,.131),d=V(i,0,.131)
   g.quad(a,b,c,d,0xb59868,carved,[L+(R-L)*i/18,T,L+(R-L)*(i+1)/18,F])
   for(let o of [0,.234]){
     g.rod(V(i,o,.154),V(i+1,o,.154),.028,0x602d1c,B,6)
     if(id>1)g.rod(V(i,o+.018,.173),V(i+1,o+.018,.173),.009,0xac7640,G,5)
   }
 }
}
function qianScreen(g,l){
 // Adjacent leaves pivot around one stile. Their wrappers follow the
 // leaves rather than a single plane in the room.
 const W=[1.229,.972,.871],T=[3.221,2.871,2.478]
 function panel(j,x,z,tilt){
   const k=abs(j),w=W[k],h=T[k],v=Math.sign(j)
   g.at(x,H+.016,z,tilt,()=>{
     g.box(0,.018,0,w,.056+h,.142,0x64331e,B)
     face(g,0,.129,.088,w-.062,h-.143,0xb48d61,M.gilt,[0,0,1,1])
     rim(g,0,.097,.112,w-.031,h-.093,.044,0x8f5937)
     rim(g,0,.169,.124,w-.133,h-.214,.016,edge)
     if(!l){
       face(g,0,h*.357,.135,k?.424:.681,k?.723:.931,0xd4a18b,M.board)
       crownScroll(g,0,h+.013,.071,w*1.095,0)
       return
     }
     // Independent narrow frames, including the shallow relief directly
     // below the upper roll. All letters stay in plate coordinates.
     const top=h-.192,base=k?.339:top-1.173
     face(g,0,base,.127,w-.159,top-base,0xd6a766,carved,inset(boardInlay[!k?0:k===1?(v<0?1:2):(v<0?3:4)]))
     if(!k)face(g,0,.346,.129,.603,base-.346,0xcb9267,M.board)
     for(const a of sides){
       g.box(a*(w-.022)*.5,.013,.068,.044,h+.121,.186,0x653119,B)
       g.box(a*(w-.067)*.5,.062,.163,.016,h+.008,.023,0xb98451,G)
       g.box(a*(w-.106)*.5,.063,.139,.013,h-.107,.023,0xe1aa61,G)
       if(l>1)for(const offset of [.54,1.231,1.831]){
          g.post(a*w*.493,offset,-.053,.022,.126,0xa66d2f,G,6)
       }
     }
     face(g,0,.103,.153,w-.126,.205,0x997245,carved,inset([436,906,575,101]))
     rim(g,0,.095,.172,w-.098,.243,.025,0x693515,B)
     carvedRail(g,l,k,v,w,h)
     const width=k?w+.527:w*1.763
     carvedCrest(g,l,k?1:0,v*(k?.186:0),h-.024,.034,width,k?.484:.587,k?-v:1)
     for(const a of k?[v]:sides){
       const X=a*(w*.5+.313)
       g.rod([a*w*.41,h-.015,.141],[X,h-.024,.14],.034,0x753d21,B,8)
       g.oval(X,h+.029,.148,.079,.085,.089,0x8d5531,G,11)
       g.oval(X,h+.032,.229,.048,.051,.028,0xb68252,G,10)
     }
   })
 }
 panel(0,0,-2.942,0)
 for(const v of sides){
   let x=W[0]/2,z=-2.942
   for(let i=1;i<=2;i++){
     const tilt=(i===1?.166:.401),dx=W[i]*.5*cos(tilt),dz=W[i]*.5*sin(tilt)
     panel(i*v,(x+dx)*v,z+dz,tilt*v)
     x+=2*dx;z+=2*dz
   }
 }
}
// Faceted blue enamel heating stoves on low openwork lacquer stands.
// Their octagonal drums, pierced lids and stepped feet have distinct
// profiles. The little gilt doors follow the facets around the vessel.
function tower(g,l,v){
 const x=5.881*v,z=.926
 g.at(x,.016,z,0,()=>{
   const facet=PI/8
   const drum=(profile,c,m,flat=true)=>{
     const point=([y,r],j)=>[r*sin(j*PI/4-facet),y,r*cos(j*PI/4-facet)]
     for(let j=0;j<8;j++)for(let k=1;k<profile.length;k++){
       const a=profile[k-1],b=profile[k],r=j*PI/4
       const n=flat&&a[1]===b[1]?[sin(r),0,cos(r)]:null
       const u=(j%2)*.5
       if(!b[1])g.tri(point(b,j),point(a,j+1),point(a,j),c,m,undefined,.98,[0,1,0])
       else g.quad(point(b,j),point(b,j+1),point(a,j+1),point(a,j),a[2]||c,m,[u,.28,u+.5,.838],1,n)
     }
   }
   const band=(y,r,h,col=gold,mat=G)=>drum([[y,r],[y+.012,r+.014],[y+h-.008,r+.014],[y+h,r]],col,mat)
   const lightBlue=0x9dd3e7,deepBlue=0x33709b
   drum([[.019,.624],[.065,.742],[.113,.75],[.147,.691],[.181,.636],[.259,.663],[.282,.748],[.317,.735],[.325,0]],0x53302a,B)
   band(.066,.747,.034,0x391e1f,B)
   band(.289,.741,.029,0x693620,B)
   for(let a of sides)for(let k of sides){
      const x=a*.352,z=k*.346
      g.rod([x,.316,z],[x*1.113,.543,z*1.12],.057,0x8bafb9,M.enamelware,7,.098)
      g.oval(x,.346,z,.093,.052,.092,edge,G,7)
      g.oval(x*1.112,.507,z*1.126,.102,.105,.119,lightBlue,M.enamelware,l?9:6)
      if(l>1)g.oval(x*1.163,.538,z*1.299,.035,.042,.04,light,G,7)
   }
   drum([[.47,.473],[.541,.635],[.678,.627],[.726,.543],[.778,.542],[.812,.571],[1.48,.571],[1.526,.527]],lightBlue,M.enamelware)
   for(const [y,r] of [[.526,.63],[.686,.626],[.779,.571],[1.119,.571],[1.453,.585]])band(y,r,.031)
   for(let j=0;j<8;j++){
      if(!l&&j>1&&j<7)continue
      g.at(0,0,0,-j*PI/4,()=>{
         for(let h of [.85,1.183]){
            const z=.534
            face(g,0,h,z,.273,.215,deepBlue,M.board)
            rim(g,0,h,z+.006,.273,.216,.015,amber)
            face(g,0,h+.029,z+.008,.219,.163,0xaed2d3,M.enamelware)
            rim(g,0,h+.031,z+.011,.211,.155,.009,0xe4b874)
            g.oval(0,h+.111,z+.016,.048,.049,.012,amber,G,l?8:5)
            if(l>1)g.oval(0,h+.113,z+.025,.027,.023,.013,light,G,7)
         }
         if(l)for(const a of sides)g.post(.206*a,.777,.533,.009,.719,edge,G,5)
      })
   }
   drum([[1.467,.567],[1.532,.665],[1.572,.627],[1.674,.593],[1.786,.492],[1.865,.35],[1.943,.181],[1.956,0]],0xaaccdb,M.enamelware,false)
   band(1.516,.658,.034)
   if(l)for(let i=0;i<8;i++){
     const a=TAU*i/8-facet
     const point=(y,r)=>[r*sin(a),y,r*cos(a)]
     const p=[point(1.55,.644),point(1.684,.599),point(1.797,.494),point(1.878,.341),point(1.954,.177)]
     for(let k=1;k<p.length;k++)g.rod(p[k-1],p[k],.013,k%2?edge:gold,G,5)
     if(l>1)for(let k=0;k<3;k++)for(let j=-2;j<=2;j++){
       const b=a+facet+.103*j,r=[.619,.565,.467][k]
       g.oval(r*sin(b),1.63+.09*k,r*cos(b),.017,.019,.017,0x223047,M.board,4)
     }
   }
   g.lathe(0,1.931,0,[[0,.157],[.022,.186],[.058,.115],[.072,.073],[.122,.051],[.163,.077],[.196,.082],[.236,.043],[.262,0]],0xadbaaa,M.enamelware,l?11:7)
   g.oval(0,2.117,0,.041,.051,.045,gold,G,8)
 })
}
// Blue enamel incense vessels with high loop handles, an openwork
// foot and a lidded bell-shaped body. The slender dark stands have a
// narrow waist framed by two broad chased gilt collars.
function insignia(g,l,x,z,y){
 const n=l>1?16:l?11:8
 g.at(x,y,z,0,()=>{
   const profile=(h,P,col,m=G)=>g.lathe(0,h,0,P,col,m,n)
   const fillet=(h,r,b,color=gold,m=G)=>profile(h,[[0,r],[b*.18,r+.008],[b*.75,r+.008],[b,r]],color,m)
   profile(0,[[0,.305],[.037,.344],[.071,.342],[.127,.301],[.139,.299],[.189,.282],[.199,0]],0x35232a,B)
   fillet(.093,.324,.067,amber)
   profile(.173,[[0,.137],[.039,.092],[.157,.047],[.512,.072],[.701,.087],[.747,.138]],gold,G)
   profile(.782,[[0,.283],[.04,.314],[.074,.323],[.206,.305],[.265,.34],[.302,.344],[.325,0]],0x30232a,B)
   fillet(.796,.321,.039,edge);fillet(.867,.321,.124,0xe1ba64)
   fillet(1.031,.339,.031);fillet(1.086,.328,.022,light)
   for(let i=0;i<6;i++){
     g.at(0,0,0,TAU*i/6,()=>{
        const P=[[0,.157,.273],[0,.259,.218],[0,.478,.177],[0,.725,.243],[0,.812,.27]]
        for(let j=1;j<P.length;j++){
          g.rod(P[j-1],P[j],.031,0x23212c,B,l?7:5,.039)
          if(l>1)g.rod([.019,P[j-1][1],P[j-1][2]+.027],[.019,P[j][1],P[j][2]+.027],.005,0xd6ab5f,G,4)
        }
        g.box(0,.852,.319,.017,.172,.021,0x443039,B)
        if(l)g.oval(0,.856,.329,.027,.034,.015,edge,G,6)
     })
   }
   g.at(0,1.106,0,0,()=>{
     const glaze=0x9dd2e2
     profile(.014,[[0,.127],[.034,.146],[.075,.146],[.133,.085],[.161,.096],[.187,.151],[.269,.177],[.366,.202],[.406,.19],[.417,.183],[.443,.189],[.452,0]],glaze,M.enamelware)
     profile(.446,[[0,.192],[.025,.202],[.065,.172],[.121,.107],[.149,.074],[.154,0]],0xa2cde4,M.enamelware)
     fillet(.041,.144,.019);fillet(.159,.107,.019)
     fillet(.394,.203,.026,0xb99b64);fillet(.446,.202,.014)
     g.oval(0,.629,0,.053,.061,.053,0x638aa0,M.enamelware,l>1?9:6)
     if(l)for(let i=0;i<8;i++){
        const t=i*TAU/8,s=sin(t),c=cos(t)
        g.oval(s*.178,.307,c*.178,.029,.033,.029,0xb58f55,G,5)
        if(l>1)g.oval(s*.196,.307,c*.196,.017,.019,.017,0x9c3c25,M.board,5)
     }
     for(const v of sides){
        const P=[[v*.159,.279,0],[v*.247,.319,0],[v*.263,.447,0],[v*.243,.532,0],[v*.225,.495,0]]
        for(let i=1;i<P.length;i++)g.rod(P[i-1],P[i],.012,0x799bb9,M.enamelware,5)
        if(l)g.oval(v*.244,.526,0,.025,.016,.018,gold,G,6)
     }
   })
 })
}

export function qianSeat(g,l){
 podium(g,l)
 qianScreen(g,l)
 g.at(0,H+.019,-1.771,0,()=>{
    g.box(0,0,-.177,2.216,.412,1.267,0x854718,B)
    g.box(0,.421,.013,2.107,.436,1.222,amber,G)
    g.box(0,.869,0,1.901,.074,1.056,light,G)
    g.box(0,.913,-.422,1.182,1.003,.111,edge,B)
    face(g,0,.961,-.359,1.14,.934,light,K)
    royalSeat(g,min(2,l))
    if(l){
       carvedCrest(g,l,2,0,1.782,.003,1.947,.432)
       face(g,0,1.321,.202,.516,.481,0xd2a55e,carved,inset([445,737,160,154]))
       rim(g,0,1.306,.217,.538,.522,.025,gold)
    }
    // Dark table cover folded over yellow silk. The two narrow ties
    // hang over the front rather than continuing through the seat.
    g.box(0,.057,1.058,2.319,.941,.891,0xf6d67d,M.board)
    g.box(0,.961,1.057,2.356,.341,.955,0x282733,M.board)
    g.box(0,1.284,1.068,2.368,.038,.971,0x2c2933,M.board)
    for(const v of sides)g.box(v*.382,.089,1.518,.065,.891,.021,0x493942,M.board)
 })
 for(const v of sides){
    for(let x of [1.272,3.138])insignia(g,l,v*x,1.217,.142)
    tower(g,l,v)
    // Small cylindrical stands sit just inside the rail of the dais.
    if(l){
       const x=2.932*v,z=-.826
       g.lathe(x,H,z,[[0,.163],[.089,.209],[.212,.147],[.383,.124],[.569,.159],[.606,.182],[.66,.107],[1.019,.068],[1.061,.168],[1.109,.172],[1.152,.077]],light,M.enamelware,10)
       g.oval(x,H+1.242,z,.067,.104,.069,0xb97845,G,7)
    }
 }
}
