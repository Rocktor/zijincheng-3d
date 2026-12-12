// 养心殿 · 明间。
// The centre-line study is built inside the 36 × 12 m outer hall.
// Local coordinates use the interior scale of rooms.js. All ornaments
// below are separate objects or local details on those objects. They
// can be looked at from behind, above and either side.
import {C,M,TAU,sides} from './geometry.js'
import {sculpt} from './ceramic.js'
const {cos,sin,PI,abs,pow,min,max}=Math
const wood=M.wood,gold=M.gold,coal=0x311c1c,ebony=0x321e18,rose=0x874134,
  red=0x902c21,oak=0x673426,brass=0xb7783a,light=0xf1c37f,pale=0xc4bbb2,
  silk=0xe9bd53,copper=0xbf6635,silver=0xadab94
const paint={"poem":[8,8,395,413],
 "crest":[422,8,588,146],
 "xleaf":[422,173,100,204],
 "leftpoem":[536,173,465,143],
 "rightpoem":[536,336,465,139],
 "feather":[418,393,105,198],
 "leftbox":[8,438,222,60],
 "rightbox":[8,515,222,60],
 "fabric":[250,438,147,170],
 "panel":[536,490,450,191],
 "table":[8,629,503,161],
 "mat":[8,808,599,147],
 "border":[8,972,594,46],
 "ceiling":[626,811,308,201],
 "scroll":[536,700,450,92],
 "front":[8,590,216,24]}
function tex(tag,u,v){
 const [x,y,w,h]=paint[tag]
 return [(x+2+(w-4)*u)/1024,(y+2+(h-4)*v)/1024]
}
function tile(g,t,x,y,z,w,h,flip=false){
 const r=w*.5
 g.quad([x-r,y+h,z],[x+r,y+h,z],[x+r,y,z],[x-r,y,z],C.white,M.chased,[...tex(t,+flip,0),...tex(t,+!flip,1)],1,[0,0,1])
}
function edge(g,x,y,z,w,h,t,col=oak,m=wood){
 for(const k of sides){
   g.box(x+k*(w-t)*.5,y,z,t,h,t,col,m,0,true)
   g.box(x,y+(h-t)*(.5+k*.5),z,w-t*2,t,t,col,m,0,true)
 }
}
// The six levels are independent. A brown lip projects past the front of
// each shelf. The wrapped contents sit farther back in the dark openings.
function library(g,l,v){
 const z=-3.231,start=3.274,s=1.437,w=3*s,X=(start+w*.5)*v
 g.box(X,.033,z-.211,w+.15,4.288,.197,ebony,wood)
 g.box(X,.036,z+.248,w+.22,.264,.957,ebony,wood)
 g.box(X,.255,z+.252,w+.245,.063,.99,oak,wood)
 for(let j=0;j<=3;j++)g.box((start+j*s)*v,.239,z+.184,.131,4.204,1.027,0x442421,wood)
 for(let j=0;j<=6;j++){
   const y=.293+j*.681
   g.box(X,y,z+.222,w+.116,.088,.966,j===6?oak:ebony,wood)
   if(l)g.box(X,y+.056,z+.717,w+.139,.023,.035,0x784436,wood)
   if(j===6)break
   for(let k=0;k<3;k++){
     const x=(start+(k+.5)*s)*v,a=k*44.5+j*11.5+v
     const W=s-.184-.029*sin(a),H=.406+.032*cos(a*11),Z=z+.623+sin(a*3)*.031
     g.box(x,y+.115,Z-.344,W,H,.683,j%2?0x2c4d91:0x405996,M.silk)
     const key=(k+j)%2?'rightbox':'leftbox'
     tile(g,key,x,y+.12,Z+.004,W-.009,H-.01,k!==0)
     if(!l)continue
     for(const r of sides){
       g.box(x+r*(W*.5-.107),y+.113,Z,.012,H,.028,0x504464,wood)
       g.box(x+r*(W*.5-.025),y+.109,Z,.016,H,.027,0x253968,wood)
     }
     g.box(x,y+.14,Z+.01,W-.014,.012,.014,0x3f4b7a,wood)
     if(l>1){
       const u=x+W*.313*v
       g.box(u,y+.287,Z+.015,.106,.038,.007,0x917248,wood)
       g.rod([u,y+.308,Z+.022],[u,y+.267,Z+.026],.008,brass,gold,5)
     }
   }
 }
 for(let k=0;k<4;k++){
   const x=v*(start+(k+.5)*w/4),y=4.448,H=.564+(k===1?.351:.042)
   g.box(x,y,z+.18,w/4-.059,H,.683,0x65271d,wood)
   g.box(x,y+H-.013,z+.175,w/4-.025,.041,.72,oak,wood)
   if(l)for(const r of sides)g.box(x+r*(w/8-.106),y,z+.533,.016,H,.021,0x955846,wood)
 }
}
function sideTablet(g,l,v){
 const x=4.931*v,Y=5.694,Z=-2.869,w=3.239
 g.box(x,Y,Z-.136,w+.093,.971,.25,red,wood)
 tile(g,v>0?'rightpoem':'leftpoem',x,Y+.066,Z,w-.094,.843)
 edge(g,x,Y+.004,Z,w,.962,.06,0xba6534,wood)
 if(l){
   edge(g,x,Y+.054,Z+.018,w-.105,.858,.016,light,gold)
   for(let s of sides)g.post(x+s*1.103,Y+.821,Z-.126,.014,1.029,brass,gold,6)
 }
}
// Inward-facing partitions are at the outer edges of the central bay.
// The adjacent rooms are left closed, with no invented rooms beyond.
export function studyWalls(g,l,S){
 for(const v of sides){
   const X=6/S,Z=2/S
   for(const k of sides){
     const a=v*X,b=k*Z
     g.lathe(a,.001,b,[[0,.46],[.14,.456],[.192,.395],[.232,.337]],0xab9d8d,M.stone,12)
     g.post(a,.224,b,.326,6.841,0x92291f,wood,l?18:8)
     g.box(a,6.69,b,.773,.491,.775,0xb8a76a,M.hexiPost)
     g.box(a,7.157,b,.985,.357,1.073,0xbfbd8c,M.hexiBand)
   }
   g.box(v*X,.007,0,.21,7.196,X*2-.62,0x6e291f,wood)
   g.at(v*X,0,0,v*PI*.5,()=>{
     for(let i=-2;i<=2;i++){
       const x=i*3.058
       g.box(x,.031,.112,2.971,5.612,.136,i===1?ebony:rose,wood)
       if(i!==1)for(let k of sides){
         g.box(x+k*.729,1.369,.189,1.294,3.456,.106,0xb9a07f,M.brightLattice)
         edge(g,x+k*.729,1.31,.224,1.421,3.58,.086,red)
       }
       else{
         g.box(x,.091,.225,2.503,3.979,.188,0x481b17,wood)
         g.box(x,3.986,.257,2.657,.293,.36,0xf4c789,M.hexiBand)
         g.box(x,4.295,.188,2.519,.864,.212,0xac9468,M.fangyan)
         for(const s of sides)g.box(x+s*.566,.254,.369,1.046,3.49,.105,0x772d21,M.redSkirt)
       }
       g.box(x,5.248,.247,3.048,.639,.218,0xaa8052,M.hexiPanel)
       g.box(x,5.914,.166,3.081,.903,.413,0x73623a,M.hexiBand)
     }
   })
   g.box(v*5.05,.046,-3.944,6.263,6.873,.153,red,wood)
   sideTablet(g,l,v)
   // Two red light fittings at the corners of the dais.
   const x=5.181*v,z=.412
   g.rod([x,6.251,z],[x,7.543,z],.018,brass,gold,6)
   g.lathe(x,5.114,z,[[0,.074],[.077,.173],[.145,.236],[.232,.295],[.293,.264],[.782,.258],[.821,.303],[.895,.282],[1.029,.122],[1.113,.096],[1.153,0]],0xb93421,M.silk,8)
   for(let y of [5.179,5.327,5.903,6.018])g.post(x,y,z,.299,.034,light,gold,8)
   if(l)for(let j=0;j<8;j++){
     const a=j*TAU/8,t=x+.283*sin(a),b=z+.283*cos(a)
     g.post(t,5.309,b,.012,.648,light,gold,5)
     g.post(t,4.466,b,.006,.823,brass,gold,5)
     g.post(t,4.069,b,.018,.418,0xc8995f,M.silk,6)
   }
   for(let i=-3;i<=3;i++)g.box(i*X*2/7,6.69,v*Z,2*X/7,.59,.519,0x8b7154,M.hexiPanel)
   g.box(0,7.225,v*Z,2*X,.294,.621,0x9b906b,M.hexiBand,1.03)
 }
 g.box(0,.037,-4.061,7.721,5.896,.293,0x641d16,wood)
 g.box(0,4.966,-3.397,16.397,.622,.548,0x493025,wood)
 for(let i=-4;i<=4;i++)tile(g,'panel',1.789*i,4.959,-3.112,1.793,.637,i<0)
 for(const v of sides)for(let j=0;j<2;j++){
   const x=v*(2.762+.382*j)
   g.box(x,.022,-3.707,.38,4.376,.134,coal,wood)
   for(const y of [.561,1.951])tile(g,'fabric',x,y,-3.624,.381,.919)
 }
}
// The crowning crest is built from its stepped contour, with local relief
// on the face. Dark side panels fold forward and hold the two inscriptions.
function screen(g,l,v){
 const x=v*1.337,z=-3.073
 g.at(x,.026,z,-v*.18,()=>{
   const t=v*.724
   g.box(t,.083,0,1.43,3.954,.185,oak,wood)
   g.box(t,.369,.072,1.223,3.185,.082,0x281915,wood)
   edge(g,t,.355,.139,1.274,3.205,.043,rose)
   edge(g,t,.451,.147,1.137,3.01,.016,brass,gold)
   for(let j=0;j<2;j++){
     const y=j===0?.096:3.491
     g.box(t,y,.031,1.591,.748,.193,oak,wood)
     tile(g,'crest',t,y+.014,.142,1.512,.696,v<0)
     if(l)edge(g,t,y-.006,.145,1.517,.748,.057,0x813722)
     g.box(t,y+.734,.12,1.578,.066,.131,copper,wood)
   }
   for(const k of sides){
     const X=t+k*.697
     g.box(X,.063,.007,.14,4.043,.346,0x803624,wood)
     if(l)g.post(X,.125,.19,.026,3.78,0xac4526,wood,8)
   }
   for(let j=0;j<5;j++){
     const u=j%4*.25,h=j>3?.25:0,y=2.837-.442*j
     g.quad([t-.18,y+.374,.162],[t+.18,y+.374,.162],[t+.18,y,.162],[t-.18,y,.162],C.white,
       M.scrolls+6+(v>0?1:0),[u+.007,h+.007,u+.243,h+.243],.828,[0,0,1])
   }
   const S=sculpt(g,1,l,wood)
   for(let j of [0,1]){
     const q=(u,y,r)=>[v*u,j?4.096-y:y,.096,r,r*.7]
     S.sweep([q(1.43,.143,.055),q(1.534,.205,.118),q(1.65,.453,.116),q(1.48,.749,.098),q(1.454,1.146,.067),q(1.429,1.185,.014)],0x963820,l?9:5,l?3:1)
     if(l)for(let n=0;n<3;n++){
       const arr=[]
       for(let a=0;a<=14;a++){
         const b=a*.515+1.224,d=.129-.0077*a
         arr.push([v*(1.457+d*cos(b)),(j?3.84:.247)+(j?-1:1)*(.216*n+d*sin(b)),.193])
       }
       g.line(arr,.021,0xbd6031,wood,5)
     }
   }
 })
}
function poem(g,l){
 g.box(0,.044,-3.147,2.805,4.627,.257,0x7d3c27,wood)
 g.box(0,.304,-2.998,2.424,3.937,.049,0x281b18,wood)
 edge(g,0,.184,-3.004,2.681,4.128,.097,0x9b4529)
 edge(g,0,.281,-2.969,2.51,3.991,.039,ebony)
 edge(g,0,.333,-2.951,2.421,3.879,.02,brass,gold)
 // The bottom of the inscription is hidden by the chair in the source.
 // Keep the unverified part dark; no invented characters.
 tile(g,'poem',0,1.505,-2.964,2.328,2.588)
 const crest=[0,.226,.349,.458,.589,.802,.965,1.099,1.215,1.346,1.471,1.642,1.832]
 const peaks=[5.194,5.184,5.132,5.054,5.046,5.099,5.062,5.021,4.946,4.969,4.891,4.806,4.721]
 for(let v of sides){
   screen(g,l,v)
   for(let j=1;j<crest.length;j++){
     const a=v*crest[j-1],b=v*crest[j],c=peaks[j-1],d=peaks[j],y=4.247
     const uv=(x,h)=>tex('crest',.5+x/3.664,(5.194-h)/.947)
     g.quad([a,c,-2.897],[b,d,-2.897],[b,y,-2.897],[a,y,-2.897],C.white,M.chased,
       [...uv(a,c),...uv(b,d),...uv(b,y),...uv(a,y)],1,[0,0,1])
     g.quad([a,c,-3.322],[b,d,-3.322],[b,d,-2.9],[a,c,-2.9],rose,wood,undefined,1,[0,1,0])
     g.quad([a,c,-3.32],[b,d,-3.32],[b,y,-3.32],[a,y,-3.32],oak,wood,undefined,.718,[0,0,-1])
     if(l)g.rod([a,c,-2.898],[b,d,-2.898],.023,0xc57042,wood,7)
   }
   g.box(1.82*v,4.25,-3.108,.058,.465,.426,oak,wood)

 }
 g.box(0,4.188,-3.114,3.645,.071,.449,0xb64e2a,wood)
}

// Hand fans with separate segmented feathers are slightly cupped around
// the staff. The feathers, chair and attendant tables cast their own shade.
function featherFan(g,l,v){
 const x=v*1.628,Z=-1.833
 g.at(x,0,Z,v*.169,()=>{
   g.post(0,.939,0,.031,2.571,0x9b6237,wood,l?9:5)
   for(const y of [1.42,1.504,2.871,3.11,3.312])g.post(0,y,0,.052,.081,light,gold,9)
   const rows=l>1?3:l?2:1
   for(let row=0;row<rows;row++){
     const n=l?12-row*2:6
     const z=.035*row,R=1.207-row*.158
     for(let j=-n;j<=n;j++){
       const a=j*.541/n,r=R*(.993+.036*cos(14*j+row)+.012*cos(2*j))
       const h=1-.114*abs(j/n)
       const q=(u,t)=>[(r*t+.065)*sin(a)+u*cos(a),
         3.208+(r*t+.065)*h*cos(a)-u*sin(a),z-.196*a*a+.06*t+.025*cos(t*PI)]
         const count=l>1?11:l?7:3
       for(let i=0;i<count;i++){
         const w=t=>(1.11/n)*(.008+(.283+.695*t)*pow(max(.00001,sin(PI*t)),.36))
         const t=i/count,b=t+1/count
         const P=[q(-w(t),t),q(w(t),t),q(w(b),b),q(-w(b),b)]
         const coord=p=>tex('feather',min(.993,max(.009,.5+p[0]*.594)),min(.992,max(.032,1-(p[1]-3.147)*.781)))
         g.quad(...P,C.white,M.chased,P.flatMap(coord),.891+.137*t,[sin(a)*.38,.056,cos(a)])
       }
       if(l){
         const at=(u,t)=>{const [X,Y,Z]=q(u,t);return [X,Y,Z+.007]}
         const hue=j%2?0x744b34:0xa3947a
         for(let i=0;i<4;i++)g.rod(at(0,i*.237),at(0,(i+1)*.237),.0041-i*.0007,hue,wood,4,.0037-i*.0007)
         if(l>1)for(let k=0;k<9;k++)for(let s of sides){
           const t=.388+.056*k
           g.rod(at(0,t),at(.029*s,t+.051),.0019,k%2?0x87745f:0x533b2a,wood,3,.0008)
         }
       }
     }
   }
   g.oval(0,3.236,.084,.174,.117,.066,0xa3723a,gold,l?12:7)
   for(let i=-4;i<=4;i++)g.rod([0,3.127,.079],[.055*i,3.332-.003*i*i,.119],.013,light,gold,5)
   // Small reddish side stand.
   for(let s of sides)for(let k of sides){
     g.box(.23*s,.01,.234*k,.057,1.31,.06,oak,wood)
     if(l){
       g.box(.225*s,.068,.228*k,.074,.051,.073,rose,wood)
       g.box(.222*s,1.112,.219*k,.079,.144,.077,rose,wood)
     }
   }
   for(let y of [.033,.184,1.219,1.269])g.box(0,y,0,.576,.053,.59,y===.184?ebony:oak,wood)
   g.box(0,1.311,0,.646,.062,.644,rose,wood)
   g.lathe(0,1.371,0,[[0,.099],[.029,.123],[.064,.068],[.109,.064],[.125,.089],[.154,.062]],brass,gold,9)
 })
}
function incenseStand(g,l,v){
 const x=v*3.362,z=1.489
 const h=1.364
 g.lathe(x,.002,z,[[0,.212],[.051,.226],[.088,.204],[.103,.167],[.144,.179],[.166,.125],[h,.125],[h+.036,.18],[h+.1,.15]],0x8aada2,M.enamelware,l?16:8)
 for(const y of [.06,.142,h-.072,h+.049,h+.137,h+.273])g.post(x,y,z,.173,.027,brass,gold,10)
 g.post(x,h+.102,z,.222,.183,0xfce1b0,M.plain,8)
 if(l)for(let j=0;j<8;j++){
   const a=j*TAU/8
   g.post(x+.217*sin(a),h+.105,z+.217*cos(a),.017,.169,silver,gold,6)
   const A=(u,H)=>[x+.213*sin(a+u),h+H,z+.213*cos(a+u)]
   g.line([A(0,.211),A(.194,.218),A(.369,.264),A(.611,.218),A(.785,.211)],.009,brass,gold,4)
 }
 if(l)for(let j=0;j<4;j++){
   let path=[]
   for(let i=0;i<=32;i++){
     const t=i/32,a=TAU*(j*.25+t*.977)
     path.push([x+.124*sin(a),.204+1.094*t,z+.124*cos(a)])
   }
   g.line(path,.009,0xccccab,gold,4)
 }
 for(const [i,y,r] of [[0,h+.124,.321],[1,h+.284,.331]]){
   const H=i?.243:.079
   g.lathe(x,y,z,[[0,.154],[.024,r],[H*.33,r*.634],[H*.7,r*.439],[H,r*.184]],pale,gold,8)
   if(l)for(let j=0;j<8;j++){
     const a=j*TAU/8,pts=[[0,.011],[.099,H*.708],[.201,H*.302],[r,.046],[r+.041,.069]]
       .map(([d,t],k)=>[x+d*sin(a),y+(k?t:H),z+d*cos(a)])
     g.line(pts,.01,light,gold,6)
     g.oval(...pts.at(-1),.018,.018,.024,silver,gold,7)
     if(l>1){
       const q=(t,y,u)=>[x+t*sin(a+u),y,z+t*cos(a+u)]
       for(let k=1;k<5;k++){
         const u=k*TAU/40
         g.line([q(.039,y+H,u),q(.109,y+H*.659,u),q(.179,y+.037,u),q(r*.921,y+.018,u)],.006,silver,gold,4)
       }
       g.rod(pts.at(-1),q(r+.041,y-.067,0),.005,brass,gold,5)
       g.lathe(x+(r+.041)*sin(a),y-.094,z+(r+.041)*cos(a),[[0,.014],[.023,.01],[.032,.005]],brass,gold,6)
     }
   }
 }
 g.post(x,h+.447,z,.026,.104,brass,gold,6)
 g.oval(x,h+.569,z,.045,.067,.045,silver,gold,l?13:6)
}
function brocadeTable(g,l){
 // Low chair, independent seat cushion and dark wood back.
 g.box(0,.038,-2.116,1.843,.118,1.096,ebony,wood)
 g.box(0,.631,-2.135,1.91,.166,1.094,0x68312b,wood)
 g.box(0,.768,-2.164,1.86,.141,1.081,0xf5d175,M.silkGold)
 for(let v of sides){
   for(let d of sides)g.box(v*.807,.111,-2.127+.43*d,.118,.59,.117,rose,wood)
   g.box(v*.827,.891,-2.101,.123,.487,1.182,rose,wood)
   g.box(v*.827,1.363,-2.121,.175,.063,1.211,oak,wood)
 }
 for(let [x,w,h] of [[0,1.769,1.58],[0,.863,1.667],[0,.623,1.743]]){
   g.box(x,.883,-2.671,w,h-.873,.178,oak,wood)
   g.box(x,.927,-2.568,w-.085,h-.946,.159,silk,M.silkGold)
 }
 const w=2.586,z=-.401
 g.box(0,.001,z-.506,w,1.386,1.071,0xb48643,M.plain)
 g.box(0,1.361,z-.501,w+.019,.078,1.108,0x553533,wood)
 for(let k=-1;k<=1;k++){
   const x=k*w/3
   tile(g,'fabric',x,.014,z+.041,w/3-.038,1.047)
   if(l)for(const v of sides)g.box(x+v*.408,.009,z+.052,.013,.968,.011,0xfdda77,M.silk)
 }
 for(let v of sides){
   g.at(v*w*.5,0,z-.506,-v*PI*.5,()=>{
     tile(g,'fabric',0,.009,.005,1.071,1.165)
     g.box(0,.924,.006,1.085,.457,.037,0x8d5354,M.plain)
     tile(g,'table',0,.937,.032,1.047,.437)
     for(const s of sides)g.box(.496*s,.054,.029,.024,.88,.009,0xe7bf78,M.plain)
   })
   g.box(v*.421,.099,z+.057,.061,.94,.044,0x813937,M.silk)
   g.tri([v*.421-.03,.105,z+.08],[v*.421+.03,.105,z+.08],[v*.421,.018,z+.08],0x8e4445,M.silk)
 }
 // Bilaterally draped fabric. The hem follows a shallow ripple with
 // higher frequencies at the two hanging cords.
 const count=l?67:13
 const pt=(u,t)=>{
   const a=abs(abs(u-.5)-.167)
   return [w*(u-.5)*(1+.043*t*t),1.38-.462*t+.012*cos(37*u)*t*t,
     z+.072+.026*t+.025*t*cos(36*u)+.063*t*sin(118*u)*max(0,1-a*17)]
 }
 for(let i=0;i<count;i++){
   const a=i/count,b=(i+1)/count
   g.quad(pt(a,0),pt(b,0),pt(b,1),pt(a,1),C.white,M.chased,[...tex('table',a,0),...tex('table',b,1)],.971)
   if(l)g.rod(pt(a,1),pt(b,1),.009,0x73343b,M.silk,4)
 }
}
export function studySeat(g,l,incense){
 for(const k of sides)library(g,l,k)
 const w=9.115,d=5.464,z=-.615
 for(let [y,W,H,D,c] of [[0,w-.361,.092,d-.327,ebony],[.082,w-.102,.071,d-.093,rose],[.149,w-.223,.072,d-.185,oak],[.214,w,.063,d,0x8d4f36],[.273,w-.15,.039,d-.13,ebony]]){
   g.box(0,y,z,W,H,D,c,wood)
 }
 const A=w/2-.138,B=d/2-.115
 g.quad([-A,.319,z-B],[A,.319,z-B],[A,.319,z+B],[-A,.319,z+B],C.white,M.chased,[...tex('mat',0,0),...tex('mat',1,1)],1,[0,1,0])
 if(l)for(let i=-5;i<=5;i++)for(let j=-2;j<=3;j++){
   const x=i*.702,z=j*.759-1.047
   if(z< -2.719||z>1.731)continue
   const p=(a,r)=>[x+r*sin(a),.32,z+r*cos(a)]
   for(let k=0;k<4;k++){
     const a=k*PI/2
     g.quad(p(a,.012),p(a+.384,.04),p(a,.079),p(a-.384,.04),k%2?0x897252:0x68818a,M.plain,undefined,.89,[0,1,0])
   }
 }
 for(let v of sides){
   let x=A*v
   g.quad([x,.322,z-B],[x,.322,z+B],[x-v*.131,.322,z+B],[x-v*.131,.322,z-B],C.white,M.chased,[...tex('border',0,0),...tex('border',1,1)],1,[0,1,0])
   g.quad([-A,.324,z+B*v],[A,.324,z+B*v],[A,.324,z+B*v-v*.125],[-A,.324,z+B*v-v*.125],C.white,M.chased,[...tex('border',0,0),...tex('border',1,1)],1,[0,1,0])
 }
 g.at(0,.331,0,0,()=>{
   poem(g,l)
   brocadeTable(g,l)
   for(let v of sides){
     featherFan(g,l,v)
     incenseStand(g,l,v)
     incense(g,l,2.533*v,-.294,0,1.117,false,true)
   }
 })
 for(let v of sides)incense(g,l,5.045*v,1.716,0,1.015)
}
