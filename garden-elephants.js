// Chengguang Gate. The southern side opens onto a narrow paved cross-
// path and the rear stone rail of Qin'an Hall. Local +Z looks south.
// DPM panorama points 3701, 3323, 3324. Siting is a visual fit.
import {M,C,sides,TAU,norm,cross,sub} from './geometry.js'
import {sculpt} from './ceramic.js'
import {tree} from './arbor.js'
import {bronzeMesh} from './garden-cast.js'
const {sin,cos,PI,abs}=Math
export const gardenside={x:-.24,z:-415.61,y:.659,offset:7.411}
const S=M.marble,T=M.gilded,B=M.bronze
const bone=0xe4d7c4,warm=0xdfbd8d,white=0xe6dfd3,dark=0xbbaf9a,wheat=0xc8ad88

// Silhouette in the first packet and out beyond the pedestal. The
// smoothly fused figure replaces this shape without touching the stand.
function silhouette(g,d){
 const {sweep:f,thread:t,bead:b}=sculpt(g,1,d,T)
 const gold=0xd3a454,m=0xbd9253,k=d?10:6
 f([[0,.222,-.68,.118,.171],[0,.267,-.506,.234,.316],
    [0,.367,-.243,.302,.367],[0,.488,-.015,.326,.326],
    [0,.567,.189,.234,.317],[0,.64,.312,.103,.159]],gold,k,2)
 b(0,.823,.38,.229,.266,.238,gold,k)
 f([[0,.755,.453,.164,.143],[0,.565,.524,.097,.102],[0,.302,.527,.054,.057],
    [0,.183,.491,.041,.041],[0,.197,.428,.031,.031],[0,.226,.384,.024,.025]],m,k,2)
 for(const v of sides){
   b(.212*v,.944,.29,.081,.125,.122,gold,k)
   b(.222*v,.359,.117,.16,.304,.139,gold,k)
   f([[.231*v,.12,.072,.097,.111],[.229*v,.082,.19,.088,.11],[.215*v,.076,.487,.084,.109]],gold,k)
   f([[.225*v,.121,-.386,.136,.113],[.213*v,.071,-.64,.081,.109],[.213*v,.072,-.777,.08,.121]],gold,k)
   f([[.119*v,.625,.508,.055,.054],[.143*v,.389,.568,.027,.026],[.183*v,.235,.71,.015,.015],[.194*v,.209,.78,.003,.003]],m,k)
   if(d){
     b(.175*v,.823,.535,.014,.013,.013,0x50361d,7)
     for(let j=0;j<=1;j++)t([[.34*v,.153,-.434+.374*j],[.354*v,.411,-.426+.371*j],[.195*v,.588+.183*j,-.421+.37*j],[0,.636+.17*j,-.407+.369*j]],.013,m,.83,5,2)
     for(let i=0;i<9;i++)t([[.345*v,.127+i*.008,-.449+i*.046],[.347*v,.066+i*.008,-.474+i*.046]],.018,gold,.71,5,1)
   }
 }
}
function stoneSeat(g){
 const l=g.level
 // A narrow, warm stone lotus base. The elephant and top slab meet at
 // the same y, including in the preview and low detail standing views.
 const row=(y,w,h,d,c,m=S,u=1.52)=>g.box(0,y,0,w,h,d,c,m,u,true)
 row(.094,1.995,.088,1.273,warm)
 row(.181,1.916,.348,1.183,wheat)
 row(.51,2.028,.126,1.275,warm)
 row(.632,1.99,.027,1.236,0xe4cda7)
 if(!l)return
 for(const [y,w,h,t,k] of [[.156,2.028,.037,1.286,bone],[.242,1.965,.053,1.234,warm],[.291,1.976,.026,1.223,bone],[.32,1.945,.076,1.194,wheat],[.393,1.978,.033,1.235,bone],[.422,1.937,.044,1.209,warm],[.511,2.019,.041,1.248,bone]])
  row(y,w,h,t,k)
 for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
   const side=i%2,w=side?1.276:2.028,f=side?1.015:.639,n=side?10:16
   g.quad([-w/2,.635,f],[w/2,.635,f],[w/2,.555,f],[-w/2,.555,f],0xe0c8a2,M.cloud,[0,0,w/.476,1],.9,[0,0,1])
   if(l>1)for(let j=0;j<n;j++){
     const x=w*((j+.5)/n-.5)
     for(const k of sides){
       const y=.353+k*.101
       g.oval(x,y,f-.049,.058,.056,.036,0xe5cc9e,S,7)
       g.rod([x,y-k*.041,f-.026],[x,y+k*.038,f-.013],.007,warm,S,5,.003)
     }
   }
 })
}
function newel(g,l){
 g.box(0,0,0,.123,.658,.125,white,S,.683)
 g.box(0,.647,0,.141,.051,.143,white,S)
 g.box(0,.692,0,.145,.063,.147,bone,S)
 g.box(0,.746,0,.158,.14,.16,white,S)
 g.box(0,.882,0,.148,.02,.148,white,S)
 if(!l)return
 for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
   for(const s of sides){
     g.box(s*.043,.119,.063,.007,.458,.009,white,S)
     g.rod([s*.043,.577,.063],[s*.026,.593,.065],.004,white,S,5)
   }
   if(l<2)return
   for(let j=-2;j<=2;j++){
     const x=j*.028
     for(let v of sides)g.line([[x,.758,.081],[x+.009*v,.817,.083],[x+.011*v,.849,.083],[x,.869,.082]],.0038,bone,S,4)
     g.oval(x,.731,.076,.015,.017,.012,white,S,6)
   }
   g.box(0,.589,.064,.055,.008,.009,white,S)
 })
}
function leaf(g,l){
 const {sweep:f,scroll:s,thread:t}=sculpt(g,1,l,S)
 g.lathe(0,0,0,[[0,.045],[.014,.052],[.036,.029],[.056,.023],[.103,.053],[.135,.054],[.154,.032],[.181,.046],[.212,.062]],white,S,10)
 for(let v of sides){
    f([[v*.003,.156,0,.041,.037],[v*.046,.166,0,.045,.037],
       [v*.116,.185,0,.031,.037],[v*.126,.213,0,.041,.037],[v*.059,.198,0,.049,.039],[0,.196,0,.049,.038]],white,l>1?8:5,2)
    if(l>1)for(let w of sides){
      s(.107*v,.187,.035,.031,w,.008,white,-1.066,v)
      t([[v*.004,.158,.039*w],[v*.052,.173,.04*w],[v*.029,.208,.04*w],[v*.056,.221,.039*w],[v*.091,.212,.039*w]],.006,bone,.819,4)
    }
 }
}
function railing(g,front){
 const n=front?3:2,d=front?4.95:2.926
 const w=d/n
 for(let i=0;i<n;i++){
   const x=(i+.5-n*.5)*w
   if(!g.level){
     g.box(x,0,0,w,.602,.103,white,M.rail,.947)
     g.box(x-w*.5,.591,0,.131,.258,.131,bone,S)
     continue
   }
   g.box(x,.004,0,w,.091,.157,bone,S,1.087)
   g.box(x,.095,0,w,.223,.079,white,S,1.565)
   g.box(x,.311,0,w,.029,.097,white,S)
   g.box(x,.563,0,w,.064,.087,white,S)
   for(let j=-1;j<=1;j++){
     const u=x+j*(w-.147)/3
     if(g.level>1)g.piece('如意瓶栏',u,.338,0,.318,0,leaf,.395,5,45)
     else g.post(u,.338,0,.031,.227,white,S,7)
     if(g.level>1)for(let s of sides){
       const W=(w-.171)/3-.029
       for(const v of sides){
          g.box(u+v*(W-.012)/2,.151,.042*s,.014,.128,.015,white,S)
          g.box(u,.208+v*.069,.042*s,W-.026,.012,.015,bone,S)
       }
     }
   }
   newelAt(g,x-w*.5)
 }
 if(!front)newelAt(g,w*n*.5)
}
function newelAt(g,x){
 if(g.level)g.piece('花瓣望柱',x,.414,0,.592,0,(m,l)=>m.at(0,-.414,0,0,()=>newel(m,l)),.59,0,45)
}
export function elephantCourt(world){
 const {x:X,z:Z,offset,y:Y}=gardenside
 for(let side of sides){
   const x=X+side*offset,z=Z,rot=side*PI/2
   const E=side>0,place=E?'东':'西'
   const name='铜镀金跪象 · '+place
   world.add('卧象树池 · '+place,x,z,3.69,45,g=>g.at(x,0,z,0,()=>{
     g.box(0,.046,-.191,4.95,.053,2.931,0x836a53,M.grass,1.782)
     stoneSeat(g)
     g.at(0,.098,1.268,0,()=>railing(g,true))
     for(let u of sides)g.at(u*2.475,.098,-.195,-u*PI/2,()=>railing(g,false))
     g.piece(name,0,Y+.511,0,1.03,rot,(m,l)=>m.at(0,-.511,0,0,()=>{
       if(!bronzeMesh(m,l,'chengguang'))silhouette(m,l)
     }),1.152,1.216,45)
     const p=g.pieces.at(-1)
     p.gardenCast='chengguang'
   }),{range:.908,y:1.322})
   const tx=x-side*.323,tz=z-1.151
   world.add('承光门古柏 · '+place,x,z-.759,9.83,45,g=>{
     tree(g,tx,tz,E?3.503:3.679,E?331:353,'square')
     if(E)tree(g,x+1.579,z-.395,2.411,398,'square')
     if(g.level)g.rod([tx-.871,0,z+1.621],[tx-.682,5.13,z+.03],.087,0x665345,M.bark,9,.061)
   },{leaves:true,range:.413,y:5.41})
 }
}
