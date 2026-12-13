import {stateThrone,rearGold} from './harmony.js'
import {qianHall,qianSeat} from './qianqing.js'
import {studyWalls,studySeat} from './study.js'
import {huangjiSeat,huangjiBack,huangjiWell} from './east-throne.js'
import {goldPost} from './powder.js'
// The public panoramas establish sight lines and relative placement, not
// survey dimensions. These are the central bays, within each hall's own
// columns and shell. At distant LOD the closed exterior is sufficient.
import {M,C,sides,TAU,lerp,mix,rng} from './geometry.js'
import {plaque} from './tablet.js'
import {crownScroll} from './fret.js'
import {sculpt} from './ceramic.js'
import {innerGrid} from './frames.js'
import {inkFace} from './brush.js'
import {couplets} from './words.js'

const {sin,cos,abs,hypot,min,max,PI}=Math
const G=M.gold,B=M.wood,K=M.fret
const gold=0xe6ac48,light=0xffdb83,shade=0xae6922,ochre=0xc28032,red=0x9c2818,lead=0x234339
const plum=0x52201b,cedar=0x70251b,dark=0x301917,cherry=0x923825,wheat=0xffcf60,blue=0x558e8a
// [board, height, depth, clear field width, field height, pitch, focal
// point, camera distance, vertical span, min portrait width]
export const rooms={
  4:[38,5.312,-3.497,3.243,.814,.131,3.202,8.932,10.423,13.882],
  5:[39,6.165,-1.148,4.119,1.294,.115,2.829,7.888,12.09,16.756],
  7:[37,6.817,-2.623,4.018,.824,.114,3.072,8.762,12.963,18.81],
  8:[40,4.712,-1.973,3.183,1.245,.086,3.415,6.728,8.348,10.72],
  19:[42,6.018,-2.906,3.17,.874,.063,3.651,8.395,8.021,12.78],
  21:[43,6.517,-3.333,4.317,1.223,.079,3.417,8.472,11.069,11.3],
  40:[48,5.546,-2.108,3.118,.932,.056,3.336,5.592,8.451,8.85]
}
const faces=['中和殿','保和殿','乾清宫','交泰殿','养心殿','皇极殿','长春宫']
const nameOf=i=>faces[[4,5,7,8,19,21,40].indexOf(i)]
function plate(g,x,y,z,w,h,col,mat=G,uv=[0,0,1,1]){
 const l=x-w/2,r=x+w/2
 g.quad([l,y+h,z],[r,y+h,z],[r,y,z],[l,y,z],col,mat,uv,1,[0,0,1])
}
function rim(g,x,y,z,w,h,t,col=gold,mat=G){
 for(let a of sides){
   g.box(x+a*(w-t)*.5,y,z,t,h,t*.611,col,mat)
   g.box(x,y+(h-t)*(1+a)*.5,z,w-2*t,t,t*.611,col,mat)
 }
}
function carpet(g,x,y,z,w,d,m=M.hallRug,col=C.white){
 const l=x-w/2,r=x+w/2,A=z-d/2,B=z+d/2
 g.quad([l,y,A],[r,y,A],[r,y,B],[l,y,B],col,m,[0,0,1,1],1,[0,1,0])
}
function couplet(g,pair,dir,x,y,z,w,h,l){
 const k=dir===1?1:0,word=couplets[pair][k],n=word.length
 const mat=pair<2?M.legend+2*pair+k:M.scrolls+(pair-2)*2+k
 const tone=[0xfbc251,0xffbe3e,0xedbd6a,0xedbd6a,0xdca96a,0xd2b171,0xdca96a][pair]
 const height=h*.917/n
 if(pair===0){
   // The long boards sit on the front of the two rear posts. The narrow
   // reveals are red lacquer and dull bronze, not wide strips of gold.
   g.box(x,y,z-.074,w,h,.143,0x65281b,B)
   const border=w*.102
   plate(g,x,y+.013,z,w-.026,h-.026,0x955b32,B)
   rim(g,x,y+w*.029,z+.008,w*.942,h-w*.058,w*.038,0x8b6749,B)
   rim(g,x,y+w*.061,z+.014,w*.878,h-w*.122,w*.024,0xb33c24,M.vermilion)
   rim(g,x,y+w*.085,z+.017,w*.83,h-w*.17,w*.011,0xe1af62,G)
   inkFace(g,309+k,mat,x,y+border,z+.009,w*.812,h-2*border)
   if(l){
     for(const Y of [y+.181,y+h-.181]){
       g.box(x,Y,z-.158,w*.721,.076,.079,0x5e2417,B)
     }
     g.rod([x,y+h-.045,z-.107],[x,y+h+.116,z-.186],.021,0x806044,M.bronze,8)
   }
   return
 }
 g.box(x,y,z-.071,w,h,.128,pair>1?0x6e4020:0x7e361d,B)
 plate(g,x,y+w*.067,z,w*.864,h-w*.134,tone)
 rim(g,x,y+w*.045,z+.009,w*.91,h-w*.09,w*.026,0xd6a762)
 if(l>1)rim(g,x,y+w*.087,z+.013,w*.824,h-w*.174,w*.012,0xac802a)
 if(pair===1){
   inkFace(g,312+k,mat,x,y+w*.091,z+.005,w*.597,h-w*.182)
     rim(g,x,y+w*.081,z+.011,w*.629,h-w*.162,w*.014,0x965421)
     rim(g,x,y+w*.064,z+.014,w*.704,h-w*.128,w*.022,0xefbd66)
 }else for(let j=0;j<n;j++){
   const U=(j%4)*.25,V=Math.floor(j/4)*.25
   const f=.003
   plate(g,x,y+.9585*h-(j+1)*height,z+.005,min(height,w*.779),height,C.white,mat,[U+f,V+f,U+.25-f,V+.25-f])
 }
 if(l)g.oval(x,y+h+.048,z-.064,.066,.079,.021,ochre,G,7)
}
function dais(g,l,id){
 const qian=id===7,bao=id===5,huang=id===21
 const W=qian?4.742:huang?4.13:3.78,H=qian?.766:huang?1.25:1.167
 const depth=qian?1.472:1.964,n=qian?3:huang?7:7,top=.302,Z=top+depth
 const outside=qian?3.72:huang?3.42:3.064,inner=huang?1.235:1.277
 const col=qian?0xa07048:huang?0xd33923:0x8d3620,rail=qian?0x794630:huang?0xcc381d:0xa2321c
 g.box(0,.002,-2.008,2*W,H-.004,4.62,dark,B)
 g.box(0,H-.19,-2.015,2*W+.12,.192,4.696,cedar,B)
 carpet(g,0,H+.011,-1.943,2*W-.046,4.44,M.hallRug,bao?0xc69368:0xe8cead)
 for(let t of sides){
   g.box(t*(W+outside)*.5,.009,top+depth*.5,W-outside-.161,H*.827,depth-.02,plum,B)
   g.box(t*(W+outside)*.5,H*.827,top+depth*.5,W-outside-.147,H*.174,depth-.014,col,B)
 }
 for(let i=0;i<n;i++){
   const h=(i+1)*H/n,D=depth/n,y=i*H/n,z=Z-D*i
   g.box(0,.002,z-D*.5,outside*2+.08,h-.002,D+.004,col,B)
   for(let k=-1;k<=1;k++){
     const x=k*(outside+inner)*.5,w=k?outside-inner-.094:inner*2-.143
     const dye=qian?0xead3a2:huang?(k?0xffcb54:0xf2d792):0xcdb08d
     if(qian){
       plate(g,x,y,z+.012,w,H/n,dye)
       const o=H/n*.691
       plate(g,x,y+.013,z+.017,o*2.84,o*1.16,k?0x315370:0x47291c,M.dragon)
     }else plate(g,x,y,z+.012,w,H/n,dye)
     carpet(g,x,h+.006,z-D*.5,w,D,M.board,dye)
     g.rod([x-w*.5,h,z+.014],[x+w*.5,h,z+.014],.012,0xcca871,B,6)
   }
 }
 for(const a of sides)for(const x of [inner,outside]){
   const u=x*a,t=.702
   const A=[u,0,Z+.09],D=[u,H,top-.024]
   const r=huang?.056:.046
   for(const y of [.094,t])g.rod([u,y,A[2]],[u,H+y,D[2]],r,rail,B,8)
   if(l){
     const steps=qian?14:17
     for(let j=1;j<steps;j++){
       const [X,Y,z]=lerp(A,D,j/steps)
       if(qian){
         g.rod([X,Y+.094,z],[X,Y+.35,z],.017,ochre,G,5)
         g.rod([X,Y+.521,z],[X,Y+t,z],.016,light,G,5)
       }else{
         g.rod([X,Y+.094,z],[X,Y+t,z],.014,rail,B,6)
         if(j%3===1)g.oval(X,Y+.514,z,.033,.091,.032,shade,G,6)
       }
     }
     if(qian){
       for(let dy of [.341,.518])g.rod([u,dy,A[2]],[u,H+dy,D[2]],.024,shade,G,7)
       for(let j=0;j<steps;j++){
         const [X,Y,z]=lerp(A,D,(j+.5)/steps)
         g.rod([X,Y+.341,z+.051],[X,Y+.522,z-.051],.015,light,G,5)
       }
     }
   }
   for(let [X,y,z] of [A,D]){
     g.post(X,y,z,.075,t+.081,rail,B,l?10:6)
     g.lathe(X,y+t,z,[[0,.105],[.063,.121],[.106,.078],[.131,.061],[.145,.094],[.229,.123],[.31,.077],[.332,.021],[.337,0]],gold,G,l?10:6)
     if(l)for(let i=0;i<6;i++)g.oval(X+.102*cos(i*TAU/6),y+t+.218,z+.104*sin(i*TAU/6),.026,.053,.025,light,G,6)
   }
 }
 if(l&&bao){
   // End the return before the rear pair of pillars. The former
   // continuous rail passed right through the pillar and the last word.
   const end=-1.764
   for(const v of sides){
     const x=W*v
     for(let t of [.21,.705])g.rod([x,H+t,.323],[x,H+t,end],.039,rail,B,7)
     g.rod([x,H+.43,.32],[x,H+.43,end],.018,shade,G,6)
     for(let i=0;i<=8;i++){
       const z=.298+(end-.298)*i/8
       g.post(x,H+.057,z,i%4?.019:.053,.686,rail,B,7)
       if(i%4===0)g.oval(x,H+.774,z,.077,.098,.077,0xdab573,G,8)
     }
   }
 }else if(l)for(let v of sides)for(let t of [.21,.705]){
   g.rod([W*v,H+t,.323],[W*v,H+t,-3.914],.044,rail,B,7)
   if(t>.4)for(let i=0;i<15;i++){
     const z=.273-i*.292
     g.post(W*v,H+.069,z,i%5?.022:.068,.659,rail,B,6)
     if(i%5===0)g.oval(W*v,H+.769,z,.084,.118,.083,gold,G,7)
   }
 }
 return H
}

// Slender curved legs, two shoulder mouldings and paired raised handles.
// In the Hall of Central Harmony the vessels are gold-toned. In the other
// two bays blue cloisonné is interrupted by gilt lips, flowers and feet.
export function incense(g,l,x,z,y=0,s=1,allGold=false,compact=false){
 g.at(x,y,z,0,()=>{
   const H=(compact?.482:1.124)*s,mat=allGold?G:M.enamelware
   const shadeWood=allGold?cherry:dark
   const profile=(Y,pts,col,m)=>g.lathe(0,Y,0,pts.map(([y,r])=>[y*s,r*s]),col,m,l>1?16:10)
   const {sweep:F,thread:T}=sculpt(g,s,l,G)
   const r=H/s
   profile(0,[[0,.272],[.034,.287],[.055,.262],[.092,.225],[.105,.232],[.128,.201],[.129,0]],shadeWood,B)
   profile(H-.125*s,[[0,.211],[.019,.256],[.073,.265],[.095,.294],[.115,.293],[.138,.23],[.14,0]],shadeWood,B)
   profile(H-.042*s,[[0,.292],[.025,.302],[.038,.29]],gold,G)
   for(let j=0;j<5;j++){
     const phi=j*TAU/5,t=phi+.076
     const q=(a,y,R)=>[sin(t)*a,y,cos(t)*a,R]
     if(!l){g.rod(q(.196,.132).slice(0,3).map(v=>v*s),q(.217,r-.095).slice(0,3).map(v=>v*s),.035*s,shadeWood,B,5);continue}
     const P=[q(.203,.104,.026),q(.172,.160,.039),q(.134,r*.365,.029),q(.242,r*.763,.043),q(.224,r-.072,.043)]
     F(P,shadeWood,7,l>1?4:2)
     if(l>1){
       const edge=P.map(([x,y,z],k)=>[x*(k>2?1.159:1.18),y,z*(k>2?1.159:1.18)])
       T(edge,.0068,light,.512,5,3)
       g.oval(.232*s*sin(t),H-.161*s,.232*s*cos(t),s*.049,s*.057,s*.045,ochre,G,6)
     }
   }
   g.at(0,H,0,0,()=>{
     const c=allGold?gold:C.white,n=l>1?14:9
     profile(.061*s,[[0,.092],[.056,.168],[.138,.186],[.225,.196],[.256,.231],[.306,.211],[.319,.011]],c,mat)
     profile(.385*s,[[0,.204],[.044,.174],[.067,.106],[.082,.086]],c,mat)
     for(let [i,Y,R] of [[0,.102,.147],[1,.272,.211],[2,.318,.231],[3,.362,.209],[4,.389,.203],[5,.468,.091]]){
       if(l===0&&i%2===0)continue
       profile(s*Y,[[0,R],[.008,R+.009],[.021,R+.01],[.027,R]],light,G)
     }
     if(l)for(let j=0;j<3;j++){
       const a=j*TAU/3
       g.at(0,0,0,a,()=>{
         const p=([x,y,z])=>[x*s,y*s,z*s]
         g.rod(p([0,-.003,.165]),p([0,.166,.131]),s*.027,gold,G,7)
         g.oval(0,.119*s,.145*s,.054*s,.071*s,.046*s,gold,G,8)
       })
     }
     T([[0,.424,-.031],[0,.498,0],[0,.553,0]],.033,shade)
     g.oval(0,.544*s,0,.066*s,.058*s,.062*s,light,G,n)
     for(let u of sides){
       const P=[[.169*u,.178,0],[.257*u,.234,0],[.264*u,.369,0],[.316*u,.405,0],[.352*u,.381,0]]
       T(P,.0146,light,.277,6,3)
       if(l>1)T(P.map(([x,y,z])=>[x,y+.025,z]),.0083,shade)
     }
     for(let k=0;k<(l>1?10:4);k++){
       const j=k*TAU/(l>1?10:4)
       g.oval(s*.179*sin(j),s*.227,s*.179*cos(j),s*.017,s*.036,s*.016,light,G,6)
     }
   })
 })
}
function darkChair(g,l,id){
 const home=id===19,cushion=id===40,seal=id===8,plain=cushion||home||seal
 const edge=plain?dark:plum,shade=plain?0x702916:0xba7c26
 const {thread:T,sweep:F,bead:B0}=sculpt(g,1,l,G)
 for(let v of sides)for(let t of sides){
   const a=.797*v,b=.364*t
   g.box(a,.071,b,.106,.472,.106,edge,B)
   g.box(a,.059,b,.161,.102,.163,shade,B)
   g.box(a,.412,b,.137,.126,.157,shade,B)
 }
 g.box(0,.439,0,1.862,.164,1.021,edge,B)
 g.box(0,.562,0,1.901,.073,1.064,shade,B)
 g.box(0,.124,.882,1.478,.103,.505,edge,B)
 for(let v of sides)g.box(v*.602,.006,.883,.127,.128,.436,shade,B)
 g.box(0,.209,.89,1.464,.056,.46,gold,G)
 g.box(0,.591,-.486,1.062,.977,.1,edge,B)
 plate(g,0,.748,-.429,1.011,.758,C.white,M.lacquerPanel)
 const vcol=cushion?0xfff8cf:0xffdb5b
 for(let v of sides){
   g.box(v*.91,.608,-.029,.091,.468,.827,shade,B)
   g.box(v*.844,.619,-.469,.636,.616,.076,edge,B)
   T([[0,1.61,-.46],[.386*v,1.631,-.47],[.576*v,1.477,-.465],[.755*v,1.304,-.465],[1.017*v,1.312,-.442],[1.055*v,1.101,-.127],[.976*v,1.129,.351],[.965*v,.847,.473],[.889*v,.54,.462]],.05,edge,.755,8,3)
   if(l>1){
     for(let k=0;k<3;k++)T([[.923*v,.722+.102*k,.343],[.98*v,.78+.121*k,.23],[.932*v,.749+.102*k,-.115],[.954*v,.71+.131*k,-.368]],.014,shade)
     T([[0,1.646,-.432],[.358*v,1.658,-.432],[.583*v,1.511,-.424],[.802*v,1.318,-.419],[1.037*v,1.336,-.402]],.011,light)
   }
   g.oval(v*.994,1.124,.373,.059,.069,.072,shade,B,7)
 }
 if(!home)g.box(0,.624,.029,1.644,.112,.824,vcol,cushion?M.board:M.silkGold)
 if(seal||cushion||home){
   g.oval(0,.799,-.291,.726,.616,.229,vcol,cushion?M.board:M.silkGold,13)
   for(let v of sides)g.oval(v*.676,.779,-.046,.188,.169,.423,vcol,cushion?M.board:M.silkGold,9)
   if(home){
     g.box(0,.101,.579,2.241,.891,.83,0xfff8d5,M.silkGold)
     g.box(0,.98,.573,2.254,.146,.851,red,M.lacquerPanel)
   }
 }else{
   crownScroll(g,0,1.492,-.456,1.131,l)
   g.oval(0,.723,.008,.839,.094,.432,0xffe073,M.silkGold,10)
   g.oval(0,.945,-.354,.701,.339,.104,0xffdf78,M.silkGold,11)
 }
 if(l>1)plate(g,0,.454,.515,1.782,.077,0xdfbf75,K,[0,0,7,1])
}
// Screen leaves, sloping side wings and reliefs on both rails.
function screens(g,l,id){
 const qian=id===7,huang=id===21,zhong=id===4,ch=id===40
 const split=huang||qian||ch
 const r=zhong?.838:1,top=zhong?2.893:huang?3.543:qian?3.697:ch?3.67:3.217
 const m=split?3:1
 for(let j=-m;j<=m;j++){
   const k=abs(j),x=j*(split?.851:1.554)*r
   const w=(split?.856:1.574)*r,h=top-(split?k*.259:(k?.469:0))
   const col=ch?dark:qian?0xae7044:huang?0xe7ad59:0xdc3c18
   const z=split?.074*k*k:.212*k
   g.at(x,0,z,-j*(split?.161:.428),()=>{
     g.box(0,.07,0,w,.139+h,.17,col,B)
     plate(g,0,.249,.092,w*.948,h-.124,ch?0xa9b8ae:qian?0xf5c982:huang?0xffd686:0xffdea0,ch?M.board:split?M.lacquerPanel:M.silk)
     rim(g,0,.234,.098,w-.057,h-.037,.05,ch?cedar:light)
     rim(g,0,.279,.115,w-.148,h-.132,.022,ch?plum:shade)
     if(l){
       for(let a of sides){
         g.box(a*(w*.5-.019),.028,.001,.071,h+.273,.242,col,B)
         g.box(a*(w*.5-.013),.139,.13,.032,h+.155,.049,ch?shade:gold,G)
       }
       for(let q of [0,.107])g.box(0,h+.149+q,.046,w+.044,.051,.194,q?light:col,q?G:B)
       if(split&&!ch){
         const f=qian?0xdeb578:gold
         g.box(0,.195,.134,w-.177,.484,.026,f,K)
         plate(g,0,.742,.115,w*.73,h-1.019,C.white,M.gilt,[2,0,3,1])
         rim(g,0,.716,.129,w*.77,h-.961,.031,light)
       }
       if(ch)inkPainting(g,w,h,j)
       crownScroll(g,0,h+.229,.069,w*(split?1.11:1.21),min(2,l))
     }
   })
 }
}
function inkPainting(g,w,h,i){
 const ran=rng(4221+i*175),p=(x,y)=>[x*w,y*h,.108]
 for(let j=0;j<34;j++){
   const x=ran()*.66-.33,H=ran()*.413+.238
   const colour=j<8?0x55907e:j<20?0x6c8863:0x59674c
   const A=p(x,.129),B=p(x+.088,H)
   g.rod(A,B,.01,0x625441,G,5)
   for(let k=0;k<6;k++){
     const Q=lerp(A,B,.48+k*.098)
     g.oval(Q[0]+.026*ran(),Q[1],.112,.027,.058,.002,colour,G,5)
   }
 }
}

function throneGroup(g,l,id){
 if(id===7)return qianSeat(g,l)
 if(id===21)return huangjiSeat(g,l)
 if(id===4){
   g.box(0,.003,-.501,6.843,.188,6.293,plum,B)
   carpet(g,0,.199,-.501,6.823,6.259,M.zhongheRug,0xfff7ee)
   g.box(0,.035,2.678,6.834,.137,.1,0x6b321c,B)
   if(l)for(const y of [.054,.143])g.box(0,y,2.729,6.826,.014,.016,0xb18a52,G)
   return stateThrone(g,l,id,.196)
 }
 if(id===5)stateThrone(g,l,id,dais(g,l,id))
}
function wrappedBox(g,l,x,z,Y,w,h,d,k){
 const phase=.7*k,t=0xfff6dd
 g.box(x,Y,z,w*.984,h*.48,d,0xf3d06b,M.silkGold)
 const p=(a,b,c)=>[x+a*w,Y+b*h,z+c*d]
 const n=l>1?14:l?6:2
 const row=(u,b)=>p((u-.5)*(1-.378*b*b),.48+.526*b+.01*sin(19*u+k)*(1-b),.481+.018*sin(u*24+phase)-b*b*.236)
 for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    for(let j=0;j<3;j++){
      const a=j/3,b=(j+1)/3
      const A=row(u,b),B0=row(v,b),X=row(u,a),D=row(v,a)
      g.quad(A,B0,D,X,t,M.silkGold,[u,b,v,a],.959)
      g.quad(...[B0,A,X,D].map(([X,Y,Z])=>[X,Y,2*z-Z]),t,M.silkGold,[u,b,v,a],.914)
      if(i===0||i===n-1){
        const c=i?B0:A,e=i?D:X
        g.quad(c,[c[0],c[1],2*z-c[2]],[e[0],e[1],2*z-e[2]],e,t,M.silkGold,[0,b,1,a],.931)
      }
    }
    if(l&&i%3===0){
      g.rod([x+(u-.5)*w,Y+.03,z+d*.505],row(u,0),.004,0xfbe494,G,4)
    }
 }
 g.box(x,Y+h*.979,z,.622*w,.026*h,.524*d,t,M.silkGold)
 g.box(x,Y+h*.478,z,w*.983,.032*h,d*1.02,0xe4b44e,G)
 g.oval(x,Y+h*1.031,z,.068,.05,.068,gold,G,7)
}
function rearWall(g,id){
 let peace=id===8,qian=id===7
 const x=peace?3.717:qian?3.892:3.594
 const z=peace?-2.374:qian?-3.963:id===40?-3.142:-3.883
 const high=id===5?7.314:7.62
 const back=id===40?0x8b2920:peace?0x902b1b:0x711d14
 g.box(0,.047,z,2*x,high,.187,back,B)
 const tall=peace?2.601:qian?1.042:1.511
 const y=peace?4.312:qian?4.141:4.525
 if(id===5)rearGold(g)
 else if(id!==40){
   // Opposed dragons flank the painted pearl.
   const w=2*x-.69
   for(let v of sides){
     const U=v===1?0:1
     plate(g,v*w*.25,y,z+.11,w*.5,tall,peace?0xffdb92:qian?0xffcfa8:0xb49378,M.lacquerPanel,[U,0,1-U,1])
   }
   rim(g,0,y-.013,z+.143,w+.026,tall+.026,.044,light)
   if(qian||id===21||id===5){
     g.box(0,y-.286,z+.15,w+.072,.242,.122,0x722c14,K,1.18,true)
     g.box(0,y-.314,z+.229,w+.073,.03,.052,shade,G)
   }
 }
 if(peace){
   plate(g,0,.729,z+.105,2*x-.71,3.289,C.white,M.inscribed)
   rim(g,0,.708,z+.142,2*x-.661,3.335,.044,light)
   g.oval(0,6.48,z+.162,.208,.21,.034,0x123060,B,10)
   g.oval(0,6.48,z+.19,.099,.123,.026,wheat,G,8)
 }
 for(let v of sides){
   g.box(v*x,.017,z+.102,.244,7.634,.242,back,B)
   g.box(v*(x-.103),.027,z+.232,.041,7.61,.046,gold,G)
 }
}
function cabinets(g,l,id){
 if(id===19)return studySeat(g,l,incense)
 const peace=id===8,side=id===40
 const height=peace?.042:.081
 if(side)g.at(0,.01,-2.71,0,()=>screens(g,l,id))
 carpet(g,0,.023,.683,peace?6.97:7.727,7.239,M.imperialMat,0xe1daaf)
 g.at(0,height,peace?-.787:-1.143,0,()=>darkChair(g,l,id))
 if(peace){
   let count=0
   // Five central bundles and ten on either side, with clear aisle.
   for(let j=-2;j<=2;j++)wrappedBox(g,l,j*.98,-1.715,.042,.942,1.902,.933,count++)
   for(let v of sides)for(let j=0;j<10;j++){
     const z=-2.101+j*.731
     wrappedBox(g,l,v*4.387,z,.044,1.117,2.151,.699,count++)
   }
 }
 for(let v of sides){
   const X=v*(side?2.481:2.96)
   incense(g,l,X,peace?1.67:.874,.015,1.122,false,peace||side)
   if(!l)continue
   if(side){
     const x=v*(2.316)
     for(let a of sides)for(let c of sides)g.post(x+a*.487,.02,-1.463+c*.277,.049,1.278,plum,B,7)
     g.box(x,1.213,-1.463,1.219,.121,.772,cherry,B)
     g.box(x,1.323,-1.463,1.246,.077,.811,shade,G)
     g.lathe(x,1.394,-1.431,[[0,.146],[.03,.147],[.098,.089],[.223,.211],[.394,.188],[.509,.083],[.673,.053],[.705,.138]],C.white,M.enamelware,12)
   }
 }
}

// Interior joinery follows the same jambs as the outside elevations.
// Several wall faces are shorter than the eave axes. Clip their end bays
// at the return walls without rescaling, equalising or shifting a post.
export function roomBays(plan,S,W,D,v,side){
 if(!plan||![4,5,7].includes(plan.key))return []
 const ring=plan.key===4
 const pattern=side?plan.sides:v>0?plan.front:plan.back
 const extent=side?D:W,dir=side?v:-v
 const axes=(side?plan.iz:plan.ix).map(t=>t/S)
 const stop=extent/2-.264
 if(pattern==='solid')return [{x:0,w:stop*2,kind:'B',panes:0}]
 const list=[]
 for(let j=0;j<pattern.length;j++){
   const l=max(axes[j],-stop),r=min(axes[j+1],stop)
   if(r-l<.148)continue
   const kind=pattern[j],panes='DW'.includes(kind)?ring?4:kind==='W'?4:Math.abs(r+l)<.015?6:4:0
   list.push({kind,w:r-l,x:dir*(l+r)/2,panes})
 }
 return list
}
function innerWall(g,l,plan,S,W,D,v,side){
 const row=roomBays(plan,S,W,D,v,side)
 const X=side?v*(W/2-.337):0,Z=side?0:v*(D/2-.337),wood=0x742119
 g.at(X,0,Z,side?v*PI/2:v>0?PI:0,()=>{
   for(const {x,w,kind,panes} of row){
     if(!panes){
       g.box(x,.029,.002,w,7.61,.153,kind==='B'?0x6c3024:wood,B,1.723)
       if(l)plate(g,x,.157,.093,w-.102,1.039,0xad9081,M.wainscot,[0,0,w/1.28,1])
       continue
     }
     const mid=plan.key===4,window=kind==='W',b=(w-.341)/panes,paint=plan.key===5?0x941e1a:0x872222
     g.box(x,.013,0,w+.012,5.203,.102,wood,B)
     for(let a of sides)g.box(x+a*(w-.115)*.5,.02,.023,.171,5.328,.264,paint,B)
     if(window){
       g.box(x,.021,.091,w-.336,1.172,.198,0x716862,M.bond,1.683)
       g.box(x,1.159,.139,w-.274,.114,.215,wood,B)
     }
     for(let j=0;j<panes;j++){
       const X=x+b*(j+.5-panes*.5)
       g.box(X,window?1.26:.133,.083,b-.01,window?3.87:4.997,.077,paint,B)
       const H=mid?2.731:2.826,bottom=window?1.462:1.618
       const width=b-.189
       if(!window){
         plate(g,X,.293,.126,b-.155,1.081,0xd2a992,M.redSkirt)
         g.box(X,.114,.103,b,.082,.132,wood,B)
       }
       if(width>.074){
         for(let [y,h] of mid?[[bottom,H]]:[[bottom,H],[bottom+H+.119,5.018-bottom-H]]){
           if(h<.112)continue
           // Keep the scale of the six-petal cells the same at a corner.
           if(mid&&!g.openingInk){
             plate(g,X,y,.129,width,h,0xfff5eb,M.zhonghePaper,[0,0,1.5,h/1.338])
             if(l){
               // Long rails give the diagonal pattern a solid edge at a grazing angle.
               for(let n=1;n<3;n++)g.box(X+width*(n/3-.5),y,.147,.031,h,.034,0x5d3023,B)
               g.box(X,y+h+.146,.14,width+.013,.076,.051,0x561c19,B)
             }
           }else if(mid)plate(g,X,y,.129,width,h,C.white,M.zhonghePaper)
           else plate(g,X,y,.129,width,h,0xfae9d6,M.linghuaPaper,[0,0,width/1.833,h/1.833])
           if(l)for(let q of sides)g.box(X,y+(h+.028)*(1+q)*.5-.048,.147,width+.071,.056,.065,0x60221b,B)
         }
       }
       if(l){
         g.box(X-b*.471,window?1.264:.159,.149,.044,window?3.815:4.95,.073,0x98352a,B)
         if(!window)g.box(X,1.439,.14,b-.082,.029,.04,0xb88350,G)
       }
     }
     g.box(x,mid?4.856:5.092,.036,w,.226,.335,paint,B)
     g.box(x,mid?5.043:5.293,.012,w,mid?2.561:2.311,.21,wood,B)
     if(mid){
       // Three high openings per bay seen between the red transom
       // and the ceiling in the north and side elevations.
       const b=(w-.277)/3
       for(let k=-1;k<=1;k++){
         const X=x+k*b
         plate(g,X,5.171,.139,b-.328,.532,0xc2b4b3,M.zhongheLight,g.openingInk?[0,0,1,1]:[0,0,(b-.328)/1.115,.532/1.368])
         if(l)for(const v of sides)g.box(X+(b-.247)*v*.5,5.087,.154,.084,.694,.094,paint,B)
       }
       g.box(x,5.713,.151,w,.114,.209,paint,B)
       if(l){
         g.box(x,4.89,.203,w-.114,.178,.296,0x601d1b,B)
         g.box(x,5.049,.26,w-.072,.047,.368,0x7c2921,B)
         g.box(x,5.037,.413,w-.116,.025,.069,0xa17243,B)
         g.box(x,4.823,.226,w-.128,.066,.253,0x69231b,B)
         plate(g,x,5.896,.114,w-.294,.642,0x884a38,M.hexiPanel,[0,0,1.29,1])
       }
     }else plate(g,x,5.432,.139,w-.052,1.16,0xb29d8d,M.hexiPanel)
     g.box(x,6.741,.14,w,.412,.408,0xd2b28b,M.hexiBand,1.577,true)
     if(l&&!mid)g.box(x,5.33,.172,w,.09,.277,0x66432f,B)
   }
 })
}
function chamber(g,l,i,W,D,plan,S){
 const darkened=i===4||i===40,H=7.679
 const half=W/2,depth=D/2
 // Continuous paper backing behind the independent rails and lights.
 // Keep the six inner faces solid even when the exterior is not resident.
 for(const v of sides){
   g.box(v*(half-.243),-.011,0,.069,H-.001,D-.407,0x471f15,B,1.663,true)
   g.box(0,-.011,v*(depth-.204),W-.369,H-.001,.063,0x4e2316,B,1.719,true)
 }
 g.box(0,-.045,0,W-.37,.064,D-.281,i===7?0x434751:0x70615e,M.floor,.902)
 // Deep painted soffit with an offset lattice. A real ceiling closes
 // the room so that weather and light do not pass through the rafters.
 g.box(0,H-.045,0,W-.26,.12,D-.113,C.white,M.agedCeiling,.987,true)
 const count=Math.floor(W/1.03)
 if(l){
   for(let j=1;j<count;j++){
     const x=j*W/count-half
     g.box(x,H-.144,0,.074,.121,D-.42,0x5a4b27,B,0,true)
   }
   for(let j=-Math.floor(depth-.31);j<=Math.floor(depth-.31);j++)
     g.box(0,H-.137,j,W-.377,.095,.063,0x33504a,B,0,true)
 }
 for(let v of sides){
   const x=half-.342,z=depth-.346
   // The rear rail in Zhonghe is pierced all the way through; the other
   // rooms have screens, shelves or a raised altar in front of the wall.
   g.box(v*x,.049,0,.112,7.589,D-.395,0x73291d,B)
   if(plan&&[4,5,7].includes(i)){
     innerWall(g,l,plan,S,W,D,v,false)
     innerWall(g,l,plan,S,W,D,v,true)
   }else{
   for(let n=-2;n<=2;n++){
     g.box(n*W/5,.187,v*z,W/5-.127,5.029,.037,0x85432d,B)
     for(let j=0;j<4;j++){
       const X=n*W/5+(j-1.5)*W/20
       g.box(X,1.38,z*v,W/20-.139,3.552,.083,0xece6db,M.brightLattice)
       g.box(X,.108,z*v,W/20-.104,1.17,.108,0xae5332,M.wood)
       g.box(X,1.282,z*v,W/20-.071,.078,.153,gold,G)
       g.box(X,4.972,z*v,W/20-.099,.239,.11,C.white,M.brocade)
     }
     g.box(n*W/5,5.14,v*z,W/5+.008,2.517,.153,0x923b29,B)
     if(l)g.box(n*W/5,5.689,v*(z-.032),W/5-.211,1.069,.252,0xb5986f,M.hexiPanel)
   }
   for(let t of sides){
     g.box(x*v,1.216,t*depth*.448,.224,3.816,depth*.76,0xbeb0a5,M.brightLattice)
   }
   }
   if(i!==19)for(let j=0;j<3;j++){
     const w=7.914-j*.27
     g.box(0,H-.786+j*.256,v*3.974,w,.271,.415+j*.169,0xb59f6e,j===0?M.hexiPanel:M.hexiBand,1.604,true)
   }
   // The central pair of pillars is not part of a free-standing
   // throne prop. The matching posts also carry the couplet boards.
 }
 const standard=innerGrid(plan)
 const columns=standard.filter(p=>!p.reduced).map(p=>({...p,x:p.x/S,z:p.z/S}))
 if(!standard.length&&i!==19){
   for(let v of sides)for(let d of sides)
     columns.push({x:v*4.19,z:d*3.96,front:d>0})
 }
 for(const {x,z,central} of columns){
   if(i!==21||!central)g.post(x,.107,z,.405,H-.824,darkened?0x641e19:0xae251e,B,l?16:10)
   g.lathe(x,0,z,[[0,.577],[.204,.579],[.241,.503],[.279,.429],[.359,.418]],0x9e9385,M.stone,10)
   g.box(x,6.881,z,.864,.457,.866,0xc4ab82,M.hexiPost)
   if(l>0)g.box(x,7.33,z,1.106,.227,1.084,0xd2b377,M.hexiBand)
 }
 if(i===8||i===19)well(g,l,i)
 if(i===7)qianHall(g,l,columns)
 else if(i===21)huangjiBack(g,l)
 else if(i===19)studyWalls(g,l,S)
 else if(i!==4)rearWall(g,i)
 else{
   // The transom belongs to the north wall. Leave the opening between
   // the columns unobstructed below the imperial inscription.
   const left=columns.find(p=>p.central&&!p.front&&p.x<0)
   const right=columns.find(p=>p.central&&!p.front&&p.x>0)
   if(left&&right){
     const z=(left.z+right.z)*.5,d=right.x-left.x
     g.box(0,6.801,z,d,.62,.566,0x702017,B)
     if(l){
       g.box(0,6.874,z+.281,d-.729,.407,.062,0xb39071,M.hexiPanel,2.374)
       for(const v of sides){
         g.box(v*.326*rooms[4][3],5.587,z-.087,.093,1.285,.096,0x472417,B)
         g.box(v*.326*rooms[4][3],5.517,z+.019,.102,.147,.196,0x62452e,M.bronze)
       }
     }
   }
 }
 if(i!==7&&i!==8&&i!==19&&i!==40&&i!==21){
   carpet(g,0,.027,depth*.519,9.26,depth*.893,i===4?M.zhongheRug:M.hallRug,i===4?0xffedb9:0xeac697)
 }
 function texts(index,x,y,z,w,h){
   for(let v of sides){
     const col=columns.find(p=>p.central&&!p.front&&v*p.x>0)
     if(col&&index!==3){
       couplet(g,index,v,col.x,y,col.z+.534,w,h,l)
     }else{
       // Painted architrave beside the rear screen. This is not a
       // second set of structural columns.
       g.box(v*x,.071,z-.246,w*.935,H-.083,.394,i===21?0xd28829:0x782418,i===21?G:B)
       couplet(g,index,v,v*x,y,z+.078,w,h,l)
     }
   }
 }
 if(i===4)texts(0,3.622,.851,-1.251,.642,5.894)
 else if(i===5)texts(1,3.392,1.138,-1.501,.622,4.243)
 else if(i===8)texts(4,4.443,1.216,-1.822,.695,4.082)
 else if(i===21)texts(6,4.318,1.052,-1.448,.674,4.883)
}
function well(g,l,i){
 const s=i===8?1:.876,R=2.469*s,n=8
 const p=(a,r,h)=>[r*sin(a),h,r*cos(a)]
 for(let j=0;j<(l?8:4);j++){
   const r=R-j*.169*s,y=6.872+j*.105
   const N=j<4?8:24
   for(let k=0;k<N;k++){
     const a=(k+.5)*TAU/N,b=(k+1.5)*TAU/N
     g.rod(p(a,r,y),p(b,r,y),j===0?.143:.114,j%3===1?shade:gold,G,l?7:4)
     if(j===2&&l>0){
       const u=(a+b)/2,x=sin(u)*r*.88,z=cos(u)*r*.88
       g.at(x,y-.136,z,-u,()=>g.box(0,0,0,r*.661,.217,.413,0xffcf69,M.fret,.415,true))
     }
   }
 }
 g.lathe(0,7.471,0,[[0,0],[0,.981*s],[.153,1.12*s],[.26,1.38*s]],0xe5b056,M.fret,16)
 if(i===19)return
 g.post(0,6.161,0,.036,1.43,gold,G,7)
 g.oval(0,6.202,0,.191,.194,.191,0xe2b162,G,12)
}
// Scale around a piece's centre to preserve the true location of the
// room. None of these views move the building to an isolated stage.
function local(g,name,y,z,r,S,draw,scale,drop){
 const Y=y*S,Z=z*S
 g.piece(name,0,Y,Z,r*S,0,(m,l)=>{
   const [x0,y0,z0]=m.tr
   m.at(0,-y,-z,0,()=>draw(m,l))
   const a=m.data
   for(let j=0;j<m.n;j+=7){
     a[j]=x0+(a[j]-x0)*S
     a[j+1]=y0+(a[j+1]-y0)*S
     a[j+2]=z0+(a[j+2]-z0)*S
   }
 },scale*S,drop)
 return g.pieces.at(-1)
}
export function room(g,key,W,D,head,floor,plan){
 const [number,y,z,w,h,slope,cy,distance,span,minW]=rooms[key]
 const S=(head-floor-.066)/7.68
 const r=hypot(W*.5,D*.5,head*.5)
 const names=nameOf(key)
 g.at(0,floor+.042,0,0,()=>{
   const first=g.pieces.length
   const q=local(g,names+' · 明间',3.793,0,r/S,S,(m,l)=>chamber(m,l,key,W/S,D/S,plan,S),1.91,10.821)
   if(key===4||key===5||key===7)q.inkVolume=key
   q.hall={key,S,cy,z:-1.068,distance,span,minW,sw:W,sd:D,head:head-floor}
   if([8,19,40].includes(key))local(g,names+' · 陈设',1.772,-.143,8.672,S,(m,l)=>cabinets(m,l,key),1.243,11)
   else local(g,names+' · 御座',2.103,-1.049,6.522,S,(m,l)=>throneGroup(m,l,key),1.616,11)
   if(key===21){
     // The four central gilded posts stand on the column grid. Other
     // internal supports remain red. The plinth is part of chamber().
     for(const {x,z,front,central} of innerGrid(plan))if(central){
       g.piece('皇极殿 · 沥粉贴金柱',x,3.565*S,z,3.727*S,0,(m,l)=>
         m.at(0,-3.565*S,0,0,()=>goldPost(m,l,Math.sign(x),front?0:1,[.407*S,6.968*S,.283*S])),.924*S,0)
       g.pieces.at(-1).post=true
     }
     const w=local(g,'皇极殿 · 八角藻井',6.941,0,4.143,S,huangjiWell,1.071,5)
     w.enclosed=true
   }
   plume(g,key,S)
   plaque(g,number,0,S*y,S*z,w*S,h*S,slope)
   if(key===7)g.pieces.at(-1).inkVolume=7
   for(let j=first;j<g.pieces.length;j++)g.pieces[j].inner=q.hall
 })
}
function plume(g,key,S){
 const [i,y,z,w,h,a]=rooms[key]
 if(key===4)return // Paired rear mounting cleats are built with the beam.
 const top=y+h*.681
 for(let v of sides){
   const x=v*w*.363
   g.rod([S*x,S*top-.071,S*(z-.044)],[S*x,7.596*S,S*(z-.204)],.02*S,ochre,G,6)
 }
}
