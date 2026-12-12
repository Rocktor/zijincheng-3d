// 养心殿 · 立式晷与云纹双檐铜香炉。
// Profile from public front and oblique photographs. True pierced windows,
// S-section ears, three legs and the two hipped courses of the lid.
// LOD 0 preserves the profile, LOD 1 opens the windows; the cloud patterns
// and fluted finial are kept for close inspection.
import {M,C,sides,TAU,mix} from './geometry.js'
const {PI,sin,cos,round}=Math
const stone=0xccc2b5,buff=0xe7dccc,shadow=0x928a80
const gray=0x4b534e,dark=0x293331,edge=0x64736d,shine=0x788679,body=0x505a51,metal=M.bronze
const polar=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
const pairs=(p,f)=>{for(let i=1;i<p.length;i++)f(p[i-1],p[i])}
function loop(g,P,r,c,m=metal,n=5){
 pairs(P,(p,q)=>g.rod(p,q,r,c,m,n))
}
function bulb(g,l,v){
 const n=9
 // Flatten the handles to a band. Their inner and outer curves have a
 // return at the upper tips and a ridge down the broad face.
 const profile=[[.454,1.471],[.503,1.489],[.571,1.551],[.599,1.644],
  [.612,1.732],[.625,1.822],[.662,1.913],[.721,1.965],[.823,1.977],[.854,1.967],
  [.763,1.951],[.714,1.895],[.701,1.835],[.688,1.723],[.689,1.629],[.677,1.549],[.652,1.481],[.592,1.423],[.521,1.403],[.481,1.412]]
 const pt=([x,y],z)=>[v*x,y,z]
 for(let d of sides){
   const z=d*.083
   for(let j=0;j<n;j++){
     const a=profile[j],b=profile[j+1],k=profile.at(-1-j),f=profile.at(-2-j)
     g.quad(pt(a,z),pt(b,z),pt(f,z),pt(k,z),edge,metal,undefined,1,[0,0,d])
   }
   if(l>1){
     loop(g,profile.slice(0,9).map(a=>pt(a,z)),.009,shine)
     loop(g,profile.slice(9,19).map(a=>pt(a,z)),.009,shine)
     const meander=[[.511,1.448],[.561,1.452],[.58,1.477],[.562,1.486],[.569,1.464],
       [.609,1.499],[.628,1.548],[.646,1.661],[.641,1.691],[.628,1.682],[.632,1.648],
       [.656,1.672],[.662,1.849],[.684,1.91],[.722,1.943],[.775,1.964]]
     loop(g,meander.map(a=>pt(a,z+d*.004)),.0061,dark)
   }
 }
 pairs([...profile,profile[0]],(p,q)=>g.quad(pt(p,.083),pt(q,.083),pt(q,-.083),pt(p,-.083),gray,metal))
}
const bodyCurve=[[.927,0],[.943,.214],[1.013,.346],[1.092,.431],[1.19,.498],[1.294,.537],[1.439,.545],[1.509,.525],[1.593,.473],[1.635,.394],[1.665,.354]]
function radius(y){
 for(let j=1;j<bodyCurve.length;j++)if(bodyCurve[j][0]>=y){
   const [t,r]=bodyCurve[j-1],[u,h]=bodyCurve[j]
   return mix(r,h,(y-t)/(u-t))
 }
 return .35
}
function cloud(g,l,a,dy,v,large){
 const q=(x,y,h=0)=>polar(a+x*(large?.93:.68)*v,radius(y+dy)+.003+h,y+dy)
 // Carry the returning tips of a ruyi cloud over the bellied wall.
 const lines=[
   [[-.455,.046],[-.371,.017],[-.283,.026],[-.185,.079],[-.142,.095],[-.124,.129],[-.057,.146],[.026,.137],[.065,.122],[.113,.131],[.208,.124],[.246,.096],[.261,.063],[.334,.047],[.367,.019],[.457,-.009]],
   [[-.354,-.012],[-.271,-.018],[-.213,.001],[-.194,.029],[-.224,.042],[-.249,.029]],
   [[-.157,.017],[-.079,-.023],[.001,-.02],[.04,.012],[.028,.051],[-.013,.064],[-.061,.062],[-.07,.039],[-.038,.03]],
   [[.068,.071],[.128,.094],[.15,.079],[.143,.044],[.12,.029],[.171,.013],[.217,.027],[.286,.018],[.33,-.015],[.251,-.037],[.178,-.029],[.148,-.011],[.077,-.005]]]
 for(let j=0;j<(l>1?4:1);j++){
   const p=lines[j]
   loop(g,p.map(([x,y])=>q(x,y)),.0152,dark,metal,5)
   loop(g,p.map(([x,y])=>q(x,y+.003,.014)),.0095,shine,metal,5)
 }
}
function vent(g,l){
 const W=.151,z=.352,top=2.307,low=1.822
 const ring=[
 [-.05,.136],[-.092,.136],[-.102,.116],[-.093,.088],[-.111,.063],
 [-.106,.028],[-.095,.013],[-.102,-.024],[-.109,-.039],[-.107,-.073],
 [-.092,-.101],[-.097,-.124],[-.079,-.139],[-.036,-.13],[0,-.144],
 [.036,-.13],[.079,-.139],[.097,-.124],[.092,-.101],[.107,-.073],[.109,-.039],
 [.102,-.024],[.095,.013],[.106,.028],[.111,.063],[.093,.088],[.102,.116],[.092,.136],[.05,.136],[0,.145]]
 // Divide each window jamb into four fan-shaped patches. The inner ring
 // is a negative opening, not a black disk painted on top of the wall.
 const loopN=l>1?ring:[[-.094,.126],[-.101,.006],[-.094,-.127],[.094,-.127],[.101,.006],[.094,.126]]
 const center=(top+low)/2
 const inner=([x,y],d=z)=>[x,center+y,d]
 const outer=([x,y])=>[x<-.068?-W:x>.068?W:x,center+(y>=.093?top-center:y<=-.093?low-center:y),z]
 pairs([...loopN,loopN[0]],(a,b)=>{
   g.quad(outer(a),outer(b),inner(b),inner(a),body,metal,undefined,1,[0,0,1])
   g.quad(inner(a),inner(b),inner(b,z-.038),inner(a,z-.038),dark,metal)
 })
 if(l>1){
   loop(g,[...ring,ring[0]].map(a=>inner(a,z+.003)),.0094,edge)
   loop(g,[...ring,ring[0]].map(([x,y])=>inner([x*1.16,y*1.118],z+.001)),.0041,shine)
   for(let v of sides){
     g.box(v*.141,low,z,.013,top-low,.015,edge,metal)
     g.box(0,v===1?top-.055:low+.043,z,.292,.013,.016,edge,metal)
   }
 }
}
function lid(g,l,y,r,h){
 g.lathe(0,y,0,[[0,.198],[.027,r],[.051,r*.915],[.082,r*.807],[.131,r*.626],[h*.909,r*.473],[h,r*.344],[h,0]],gray,metal,l>1?64:l?28:12)
 if(!l)return
 const N=round(TAU*r/(l>1?.049:.094))
 for(let j=0;j<N;j++){
   const a=j*TAU/N
   const p=(R,H)=>polar(a,R,y+H)
   const P=[p(r+.018,.034),p(r*.807,.078),p(r*.645,.123),p(r*.461,h*.919)]
   loop(g,l>1?P:[P[0],P[2]],.0141,edge,metal,l>1?6:4)
   const s=P[0]
   g.rod(p(r,.031),s,.019,edge,metal,7)
   if(l>1){
     g.rod(s,p(r+.021,.034),.012,dark,metal,6)
     g.rod(p(r+.022,.034),p(r+.026,.034),.006,shine,metal,6)
   }
 }
}
export function bronzeClouds(g,l){
 const n=l>=3?72:l>1?42:l?24:12
 const turn=(q,c=gray,m=metal)=>g.lathe(0,0,0,q,c,m,n)
 turn([[0,.709],[.104,.709],[.166,.664],[.199,.677],[.25,.592],[.302,.538],[.39,.579],[.438,.615],[.493,.685],[.569,.684],[.59,0]],stone,M.marble)
 if(l)for(let j=0;j<22;j++){
   const a=j*TAU/22
   g.oval(...polar(a,.585,.414),.084,.069,.084,buff,M.marble,l>1?9:5)
 }
 turn([[.586,.559],[.627,.579],[.643,.553],[.644,0]],dark)
 for(let j=0;j<3;j++)g.at(0,0,0,j*TAU/3+PI/3,()=>{
   g.lathe(0,.631,.429,[[0,.086],[.085,.096],[.114,.081],[.129,.092],[.144,.066],[.18,.081],[.221,.086],[.294,.126],[.422,.058],[.491,.061]],gray,metal,l>1?24:9)
   g.rod([0,.991,.446],[0,1.132,.36],.105,body,metal,l>1?14:6,.095)
   if(l)for(let v of sides){
     const pts=[]
     for(let i=0;i<=17;i++){
       let a=i*.438,t=.092-.004*i
       pts.push([v*.075,.939+t*cos(a),.461+t*sin(a)])
     }
     loop(g,pts,.019,edge)
   }
 })
 turn(bodyCurve,body)
 for(let v of sides)bulb(g,l,v)
 if(l){
   const n=l>1?8:6
   for(let i=0;i<n;i++){
     const a=i*TAU/n
     cloud(g,l,a,1.251,1,true)
     cloud(g,l,a+PI/n,1.459,-1,true)
   }
 }
 for(let [y,r] of [[1.137,.479],[1.173,.497],[1.641,.413],[1.711,.394],[1.816,.401],[1.864,.396],[2.284,.397],[2.326,.39]]){
   turn([[y,r-.02],[y+.003,r],[y+.014,r+.005],[y+.028,r-.026]],edge)
 }
 turn([[1.628,.375],[1.663,.376],[1.697,.39],[1.711,.382],[1.843,.382],[1.868,.378],[1.871,.218],[1.871,0]],gray)
 if(l){
   for(let i=0;i<8;i++)g.at(0,0,0,i*PI/4,()=>vent(g,l))
 }else turn([[1.847,.367],[2.307,.367]],dark)
 turn([[2.281,0],[2.285,.381],[2.386,.388],[2.409,.462],[2.447,.368],[2.454,.348]],edge)
 lid(g,l,2.393,.651,.268)
 turn([[2.515,.386],[2.665,.391],[2.725,.474],[2.741,.411]],gray)
 lid(g,l,2.715,.521,.291)
 turn([[2.974,.222],[3.018,.148],[3.041,.148],[3.069,.124],[3.115,.124],[3.156,.149],[3.217,.173],[3.311,.171],[3.371,.139],[3.394,.066],[3.397,0]],edge)
 if(l>1)for(let j=0;j<26;j++){
   const p=(r,y)=>polar(j*TAU/26,r,y)
   loop(g,[p(.116,3.079),p(.166,3.171),p(.174,3.269),p(.154,3.353),p(.084,3.393)],.0065,shine)
 }
}
// Upright dial photographed by Pierre André Leclercq. No invented numerals.
export function dial(g,l){
 const box=(y,w,h,d,c=stone)=>g.box(0,y,0,w,h,d,c,M.marble,1.513)
 box(.002,.556,.103,.567)
 box(.097,.501,.103,.512,buff)
 box(.167,.458,.12,.45)
 box(.276,.374,.141,.386,buff)
 box(.412,.253,.199,.238)
 box(.603,.194,.147,.193,shadow)
 box(.748,.263,.214,.244)
 box(.962,.322,.076,.285)
 box(1.024,.229,.152,.226)
 box(1.166,.369,.097,.293)
 box(1.239,.48,.145,.461,buff)
 box(1.379,.603,.16,.579)
 if(l)for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   for(let k=-2;k<=2;k++){
     g.oval(k*.093,1.292,.215,.049,.09,.054,stone,M.marble,8)
     g.oval(k*.078,.341,.185,.039,.068,.051,stone,M.marble,8)
   }
   for(let [h,r,d] of [[.101,.193,.26],[.454,.085,.128],[.78,.091,.126],[1.412,.218,.291]]){
     const t=.071
     g.quad([-r,h+t,d],[r,h+t,d],[r,h,d],[-r,h,d],0xb3a79a,M.cloud,undefined,.878,[0,0,1])
   }
 })
 const pt=(a,r,z=.055)=>[r*sin(a),1.729+r*cos(a),z]
 g.rod([0,1.729,-.052],[0,1.729,.054],.219,buff,M.marble,l?48:16)
 g.rod([0,1.729,.047],[0,1.729,.056],.194,stone,M.marble,l?48:16)
 if(l)for(let j=0;j<96;j++){
   const a=j*TAU/96
   g.rod(pt(a,j%8===0?.113:.15,.058),pt(a,.179,.058),j%8===0?.0028:.0014,shadow,M.stone,4)
   if(j%2===0)g.rod(pt(a,.201,.058),pt(a+TAU/48,.201,.058),.004,shadow,M.stone,4)
 }
 g.rod([0,1.729,.043],[0,1.729,.069],.017,dark,metal,9)
 g.rod([0,1.737,-.077],[0,1.624,.214],.007,dark,metal,7,.004)
}
