// The earlier hall in the west and its eastern counterpart have different
// porches. The 36 m width and 12 m depth belong only to the former.
// Horizontal and vertical offsets within that surveyed envelope are fitted
// to frontal views and fig. 7 of 王子林《养心殿新证》, not lidar.
import {M,C,TAU,sides} from './geometry.js'
import {hall,plaque} from './halls.js'
import {deck,stair} from './stone.js'
import {eaveRun,guardian} from './eaves.js'
import {figure} from './figures.js'
import {squareGuard} from './furnishings.js'
import {bronzeClouds,dial} from './censer.js'
const {cos,sin,max,min,PI,abs,round}=Math
const W=M.wood,E=M.enamel,L=M.marble
const gray=0x9b7468,rust=0x98372c,red=0xa32519,umbr=0x56251c,nut=0x593e33,black=0x34221d,patina=0x685c44,
  ivory=0xe8dbcd,lily=0xc19e67,metal=0x9c6438,night=0x252421,ochre=0xe09b3c,tile=0xefab46
export const mindX=-109.18,mindZ=-188.57,mindH=1.15
export const mindAxes=[-18,-15,-9,-6,-3,3,6,9,15,18]
const beam=(g,x,y,z,w,h,d,c=rust,m=W)=>g.box(x,y,z,w,h,d,c,m,0,true)
function frame(g,w,h,t,y,z,c){
  for(let v of sides){
    beam(g,v*(w-t)*.5,y,z,t,h,t,c)
    beam(g,0,y+(h-t)*(1+v)*.5,z,w-2*t,t,t,c)
  }
}
// Each central span contains two frames, joined at the meeting stile.
// The muntins stay in the upper light. The lower glazing has no grid.
function sash(g,w,h,k,open,paper=false){
  const n=round(w/1.49),bottom=open?.064:.887,trans=h*.69
  if(!open){
    beam(g,0,0,0,w+.041,bottom,.392,0xc0bfc1,M.bond)
    beam(g,0,bottom-.089,.055,w+.069,.126,.536,0xc8bfae,M.stone)
    beam(g,0,bottom+.038,.062,w+.08,.131,.383,rust)
  }
  beam(g,0,trans-.083,0,w+.021,.133,.213,nut)
  beam(g,0,h-.131,.033,w+.19,.167,.279,rust)
  const row=(x,w,j)=>{
    const f=open&&(j===1||j===2)&&k===1&&groups>1
    const d=w*.5
    beam(g,x,bottom,-.14,w,h-bottom-.113,.096,open?0x241915:0x383732,W)
    if(f){
      const dir=j===1?1:-1
      g.at(x-dir*d,bottom,-.066,dir*PI*.444,()=>{
        const X=d*dir
        beam(g,X,0,0,w,trans-bottom,.086,0x792b21)
        for(let a of sides)beam(g,X+a*(d-.093),.03,.051,.04,trans-bottom-.06,.029,lily)
        beam(g,X,1.035,.063,w-.198,trans-bottom-1.127,.052,C.white,M.lattice)
        beam(g,X,.039,.063,w-.168,.885,.069,0xb26548,M.redSkirt)
      })
    }else{
      const y=open?bottom+.936:bottom+.153
      beam(g,x,y,-.077,w-.027,trans-y-.032,.064,paper?0xcebba0:open?0x453325:0x645f52,paper?M.paperGrid:W)
      if(open)beam(g,x,bottom,.002,w-.021,.948,.172,0xb86548,M.redSkirt)
      g.at(x,0,0,0,()=>frame(g,w-.012,trans-bottom,.082,bottom,.036,open?0x944329:nut))
      if(g.level){
        const r=w/2-.089,H=trans-y-.183
        if(!paper)g.quad([x-r,y+H+.075,-.038],[x+r,y+H+.075,-.038],[x+r,y+.072,-.038],[x-r,y+.072,-.038],
          0x344553,W,[0,0,1,1],[.838,.841,.939,.945],[0,0,1])
        for(let v of sides)beam(g,x+v*r,y+.069,.026,.014,H,.021,lily)
        for(let v of [y,trans-.095])beam(g,x,v,.089,w-.098,.021,.019,lily)
        if(open&&g.level>1)g.oval(x+d*.811,1.084,.148,.038,.039,.027,metal,M.gilded,7)
      }
    }
  }
  const groups=n>=3?2:1
  for(let j=0;j<groups;j++){
    const x=(j+.5)*w/groups-w*.5,V=w/groups
    if(open){
      for(let a=0;a<2;a++)row(x+(a-.5)*V/2,V/2,j*2+a)
    }else row(x,V,j)
    const ht=h-trans-.153
    beam(g,x,trans+.013,-.018,V-.064,ht,.131,open?0xb08661:0x382e25,open?M.lattice:W)
    if(!g.level)continue
    g.at(x,0,0,0,()=>frame(g,V-.06,ht,.083,trans+.04,.065,nut))
    if(!open){
      const U=V*.5-.097
      g.quad([x-U,trans+ht-.044,.061],[x+U,trans+ht-.044,.061],[x+U,trans+.088,.061],[x-U,trans+.088,.061],
        0x344553,W,[0,0,1,1],.921,[0,0,1])
      for(let a=1;a<8;a++){
        const X=x+V*(a/8-.5)
        beam(g,X,trans+.073,.119,.027,ht-.093,.048,0x926646)
        if(a%2===0){
          beam(g,X-.043,trans+.076,.077,.083,ht-.109,.027,0xb3a58f)
          if(g.level>1)beam(g,X+.009,trans+.074,.142,.013,ht-.096,.015,lily)
        }
      }
      for(let a=1;a<4;a++)beam(g,x,trans+.037+ht*a*.25,.118,V-.175,.031,.043,0x906440)
    }
    // Narrow rain covers over the two eastern banks of sash windows.
    if(!open&&k===2){
      const q=V*.5+.029,Y=h-.168
      g.quad([x-q,Y,.12],[x+q,Y,.12],[x+q,Y-.204,.862],[x-q,Y-.204,.862],0xa63a29,M.plank,undefined,1,[0,.954,.265])
      g.quad([x-q,Y-.014,.12],[x+q,Y-.014,.12],[x+q,Y-.218,.862],[x-q,Y-.218,.862],0xcac1b5,W,undefined,1,[0,-.944,-.286])
      for(let a of sides)g.rod([x+q*a,Y,.119],[x+q*a,Y-.215,.868],.021,red,W,5)
      beam(g,x,Y-.223,.869,V+.046,.045,.035,rust)
    }
  }
}
function studyFrame(g,{X,Z,D,W:w,H,h,plinth:y,r},post){
 const z=D/2
 g.box(0,0,0,w+1.317,y,D+1.231,0xd4caba,M.stone,1.65)
 // One continuous opaque backing sits just inside the closed mullions.
 // Only its inset rectangle may stop the visibility test. The porch stays open.
 const cover=h+1.836
 beam(g,0,y+.012,z-.273,w-.478,cover,.038,0x331e19)
 if(g.level===1)(g.blocks??=[]).push([mindX,mindH+y+.012+cover*.5,mindZ+z-.273,(w-.5)*.5,cover*.5-.013,.012])
 const dx=mindAxes
 for(let v of sides){
   for(let i=0;i<X.length;i++)post(g,X[i],z*v,y,h+.128,r,g.level,red)
   for(let j=1;j<Z.length-1;j++)post(g,v*w*.5,Z[j],y,h+.128,r,g.level,red)
   beam(g,v*(w*.5-.183),y,0,.419,h+.117,D-.022,C.wall,M.plaster)
   beam(g,v*(w*.5-.183),y,0,.53,.418,D-.018,0xc4b296,M.bond)
   if(v<0){
     for(let i=0;i<3;i++){
       const x=X[i]+6
       beam(g,x,y,-z+.142,11.936,h+.069,.291,0x943127,M.plaster)
       if(g.level)for(let j=-1;j<=1;j++){
         beam(g,x+3.134*j,y+.917,-z-.044,3.047,h-1.167,.137,0x8a775e,M.fangyan)
         beam(g,x+3.134*j,y+.798,-z-.038,3.213,.143,.232,red)
       }
     }
   }
 }
 for(let i=0;i<10;i++){
   const x=dx[i]
   if(i%3){
     // Two and only two additional square pilasters per actual bay.
     const w=.319
     g.box(x,y,z,w,h+.132,w,rust,W)
     g.box(x,y+.012,z,w+.122,.184,w+.116,ivory,L)
     if(g.level)g.box(x,y+h-.299,z,w+.084,.41,w+.091,0x9b4a36,W)
   }
   if(i===9)break
   const a=dx[i],b=dx[i+1],k=Math.floor(i/3)
   g.at((a+b)*.5,y,z-.032,0,()=>sash(g,b-a-.227,h+.067,k,k===1||i===1))
 }
 for(let v of sides)beam(g,1.855*v,y+h-.668,z+.081,1.926,.498,.111,0xd3af78,M.lattice)
 // The plaque hangs on the inner beam. It is visible looking through
 // the portico, never on the outside of its rolled roof.
 plaque(g,19,0,H+.057,z+.497,.978,1.162,.075)
}
function posts(g,x,z,bottom,h,c,plinth){
  if(plinth)g.box(x,bottom,z,.449,.249,.439,ivory,L)
  g.box(x,bottom+.187,z,.304,h-.176,.304,c,W)
  if(!g.level)return
  g.box(x,bottom+.233,z,.338,.027,.334,umbr,W)
  g.box(x,bottom+h-.293,z,.344,.315,.337,0x86483c,W)
  for(let v of sides){
    const top=bottom+h
    g.box(x+v*.192,top-.209,z,.114,.241,.222,0x7f5948,W)
    g.box(x+v*.29,top-.122,z,.214,.124,.166,0x957968,W)
    if(g.level>1){
       g.box(x+v*.135,bottom+.279,z+.148,.008,h-.591,.016,gray,W)
       for(let n=0;n<3;n++)g.oval(x+v*(.232+n*.102),top-.202+n*.073,z+.104,.073,.068,.023,n===1?gray:0xa7826c,W,7)
    }
  }
}
// A short, softly rounded crest joins two swept slopes. Exposed gable
// boards follow that curve both above and below. The end is open down
// to the cross-beam, never closed with a solid triangular insert.
export function rolledRoof(g,axis,depth,bottom,y,tint=0x976557,run=5){
 const A=axis[0],B=axis.at(-1),a=A-.632,b=B+.633,d=depth/2
 const curve=u=>.21*(1-u*u)+.872*(1-max(0,Math.sqrt(u*u+.033)-.181))**2-.018
 const point=(x,u,delta=0)=>[x,y+curve(u)*1.342+delta,d*u]
 const n=g.level?22:8,span=b-a
 for(let i=0;i<n;i++){
   const k=2*i/n-1,t=k+2/n
   g.quad(point(a,k),point(b,k),point(b,t),point(a,t),tile,M.tiles,[0,2.316*k,span/1.821,2.316*t],.973)
   g.quad(point(a,k,-.177),point(b,k,-.177),point(b,t,-.177),point(a,t,-.177),0x776657,M.plank,[0,3*k,span/2.92,3*t],.81,[0,-1,0])
   for(let v of sides){
     const x=v<0?a:b
     g.quad(point(x,k),point(x,t),point(x,t,-.73),point(x,k,-.73),tint,W,[0,0,.244,1],1,[v,0,0])
     if(g.level){
       g.rod(point(x,k,-.73),point(x,t,-.73),.031,umbr,W,6)
       g.rod(point(x,k,.025),point(x,t,.025),.099,tile,E,8)
       g.rod(point(x-v*.316,k,.159),point(x-v*.316,t,.159),.154,ochre,E,9)
       g.rod(point(x-v*.324,k,.367),point(x-v*.324,t,.367),.087,0xeab058,E,8)
     }
   }
 }
 if(g.level){
   const N=round(span/.224)
   for(let v of sides){
     const tips=[]
     for(let j=0;j<=N;j++){
       const x=a+span*j/N
       const at=point(x,v)
       const Z=at[2],Y=at[1]
       g.rod([x,Y-.19,Z-v*.631],[x,Y-.242,Z-v*.018],.074,patina,W,7)
       g.rod([x,Y-.242,Z-v*.022],[x,Y-.242,Z+v*.021],.058,0xbfa885,W,7)
       if(v>0)tips.push(at)
       if(g.level===2&&j>0&&v>0){
         let P=point(x,-1,.024)
         for(let i=1;i<=12;i++){
           const Q=point(x,i/6-1,.024)
           if(v>0)g.rod(P,Q,.062,tile,M.roll,5)
           P=Q
         }
       }
     }
     if(v>0&&g.level===2)for(let i=0;i<tips.length;i+=8)eaveRun(g,tips.slice(i,i+8),0,.631,span/N)
     const x=v<0?a+.315:b-.315
     // Five small ceramic figures on each exposed side above the bargeboard.
     if(g.level===2){
       for(let j=0;j<=run;j++){
         const u=1-(.146+.223*j)/d
         figure(g,point(x,u,.435),-PI/2,.39,j,.226)
       }
       const P=point(x,1-(.582+.224*run)/d,.282)
       g.piece('抱厦垂兽',...P,.72,-PI/2,(m,l)=>guardian(m,.493,l),.564,4.11)
       for(let i=1;i<29;i++){
         const q=point(x+v*.329,i/14-1,-.029)
         g.rod(q,[q[0]+v*.067,q[1],q[2]],.081,tile,E,8)
       }
     }
   }
 }
 // The headers, cap blocks and tie beams begin and end on their posts.
 const front=d-1.042
 for(let j=0;j<axis.length;j++){
   const x=axis[j]
   posts(g,x,front,bottom,y-bottom-.87,tint,true)
   beam(g,x,y-.869,0,.303,.294,front*2,tint)
   if(!g.level)continue
   beam(g,x,y-.572,0,.191,.214,front*2,patina)
   for(let v of sides){
     beam(g,x,y-.381,v*(front-.236),.248,.166,.499,patina)
     if(g.level>1)beam(g,x,y-.269,v*(front-.104),.322,.193,.353,0x988265)
   }
 }
 beam(g,(A+B)*.5,y-.876,front,B-A+.336,.317,.317,nut)
 beam(g,(A+B)*.5,y-.562,front,B-A+.445,.154,.429,patina)
 beam(g,(A+B)*.5,y-.416,d-.351,B-A+1.126,.179,.234,0x6e543f)
 beam(g,(A+B)*.5,y-.296,d-.152,B-A+1.14,.109,.233,nut)
 if(g.level)for(let j=1;j<axis.length;j++){
   const w=axis[j]-axis[j-1],x=(axis[j]+axis[j-1])/2
   beam(g,x,y-.855,front+.163,w-.361,.221,.018,0xa78e66,M.hexiPanel)
   if(g.level===2){
     for(let k=1,N=round(w/.218);k<N;k++){
       const X=axis[j-1]+w*k/N
       beam(g,X,y-.305,0,.083,.121,2*d-.474,0x77655a)
     }
   }
 }
}
function terrace(g){
 const H=mindH+.28
 // One platform with a broad eastern landing and a lateral staircase
 // where the uncovered east bay meets the end of the portico.
 deck(g,38.127,14.613,mindH)
 beam(g,0,mindH+.001,.069,37.796,.274,14.381,0xc7bbac,M.stone)
 g.box(-6,.005,10.408,25.098,H-.016,6.83,0xcbc2b7,M.bond,2.14,true)
 beam(g,-6,H-.204,10.56,25.267,.199,6.787,0xd2c6b3,M.stone)
 beam(g,-6,.046,10.451,25.218,.208,6.885,0xbdb3a7,M.stone)
 stair(g,12.396,H,7.352,10.684,H-.063,2.463,{step:.183})
 stair(g,6.56,H-.007,11.196,3.381,H-.071,2.603,{rot:-PI/2,step:.182})
 stair(g,0,H-.006,13.94,5.312,H-.065,2.716,{center:1.39,step:.182})
 stair(g,-12.022,H-.006,13.94,4.853,H-.065,2.714,{step:.182})
 g.at(0,mindH,9.942,0,()=>{
   rolledRoof(g,mindAxes.slice(0,7),8.794,.282,5.783,0x966760)
   for(let x of [-18,-6,6]){
     posts(g,x,-.195,.278,4.646,rust,true)
     beam(g,x,4.888,-.149,.392,.325,6.991,nut)
   }
   // Phoenix-red wind screen on the west return.
   beam(g,-18,.295,-.105,.13,4.485,6.61,0xaa3829,M.plaster)
   beam(g,-13.51,.303,.237,8.752,3.203,.134,0x962722,M.plaster)
   for(let x of [-18,-15,-9])beam(g,x,.236,.236,.226,4.605,.234,rust)
 })
 for(const v of sides){
   g.piece('云纹铜香炉',3.979*v,1.812,15.062,2.037,0,(m,l)=>m.at(0,-1.752,0,0,()=>bronzeClouds(m,l)),1.72,1.866,19)
   squareGuard(g,v*3.979,.044,15.062,2.249,2.313,true,19)
 }
 g.piece('立式日晷',-16.482,1.086,14.578,1.321,0,(m,l)=>m.at(0,-1.036,0,0,()=>dial(m,l)),.95,2.24,19)
}
export function studyHouse(world){
 const x=mindX,z=mindZ
 world.add('养心殿',x,z,24.547,19,g=>g.at(x,mindH,z,0,()=>hall(g,{
   w:36,d:12,n:[12,12,12],m:[4,4,4],plinth:.28,eave:6.32,height:12.73,edge:2.017,
   radius:.271,kind:'gable',scale:.662,ornament:1.28,sign:19,beasts:7,front:false,
   portico:false,screen:studyFrame
 })),{range:.802,y:8})
 world.add('养心殿抱厦',x-3.2,z+9.071,23.631,19,g=>g.at(x,0,z,0,()=>terrace(g)),{range:.834,y:4.373})
}
