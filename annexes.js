import {cx,ciCourt,pathTop,pathWidth,front,qilinX,plinthRails,gateWing} from './west.js'
import {deepGate,stairCourt,ningCourt} from './deepgate.js'
import {C,M,TAU,sides,lerp,norm,sub,cross} from './geometry.js'
import {hall,plaque,belt} from './halls.js'
import {deck,stair,rail} from './stone.js'
import {lion,auspice} from './guardians.js'
import {roof} from './roof.js'
import {ding,crane,turtle} from './bronze.js'
import {partition,tree} from './district.js'
import {sculpt} from './ceramic.js'
import {ring} from './east.js'
const {cos,sin,PI,hypot,min,max}=Math
const honey=0xd48b38,green=0x295e52,amber=0xe4ac49,brick=0xaca08d
// The footprints replaced here are the same records skipped in district.js.
// Several of them share a typology but have different stairways and flanks.
function lotus(g,l,n,s,glaze,colour){
  const {bead:B,sweep:F,thread:T}=sculpt(g,s,l,glaze)
  B(0,0,.023,.217,.221,.087,honey,l?14:8)
  if(!l)return
  for(let i=0;i<n;i++){
    const a=i*TAU/n
    const q=(u,v,z)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a),z]
    F([[...q(0,.114,.046),.039],[...q(.027,.257,.082),.131,.056],[...q(.025,.362,.084),.084,.04],[...q(0,.456,.031),.003]],colour,8,3,[0,0,1])
    if(l>1)T([q(.053,.131,.079),q(-.011,.292,.127),q(.015,.384,.111)],.012,honey)
  }
  for(let i=0;i<10;i++){
    const a=i*TAU/10
    B(.148*sin(a),.148*cos(a),.102,.037,.039,.03,colour,7)
  }
}
function panel(g,w,h,c=0xad4935,glaze=true){
 const Z=.281
 g.box(0,0,0,w,h,.5,c,M.plaster,2.821)
 for(let a of sides){
   const x=a*(w/2-.11)
   g.box(x,0,0,.231,h,Z*2,amber,M.roll,.231)
   g.box(0,(a+1)*(h-.243)/2,0,w,.24,Z*2,honey,M.enamel)
 }
 g.box(0,.164,0,w-.261,h-.328,.586,green,M.enamel)
 g.box(0,.272,0,w-.53,h-.544,.621,c,M.plaster,2.66)
 for(const s of sides)g.at(0,h*.5,0,s<0?PI:0,()=>{
   function q(X,Y,r,f){
     const n=8
     for(let j=0;j<n;j++){
       const a=TAU*j/n+PI/8,b=a+TAU/n
       const v=(u,z,R=r)=>[X+sin(u)*R,Y+cos(u)*R,z]
       g.tri([X,Y,.354],v(a,.354),v(b,.354),green,M.enamel,undefined,.904,[0,0,1])
       if(g.level)g.rod(v(a,.367),v(b,.367),r*.063,amber,M.enamel,6)
     }
     g.piece('琉璃团花',X,Y,.356,r*1.27,0,(m,l)=>lotus(m,l,f,r*1.851,M.enamel,f===8?0xe6ae58:0xb5b051),r,6)
   }
   const r=min(w,h)*.208
   q(0,0,r,8)
   for(let i of sides)for(let j of sides){
     const x=i*(w*.5-.263),y=j*(h*.5-.27)
     const R=min(w,h)*.338
     const A=[x,y,.325],B=[x-i*R,y,.325],D=[x,y-j*R,.325]
     g.tri(A,B,D,green,M.enamel,undefined,1,[0,0,1])
     if(g.level)g.rod(B,D,.028,honey,M.enamel,6)
     q(x-i*R*.261,y-j*R*.261,r*.46,6)
   }
 })
}
function wing(g,width,height,depth,base=1.11){
 g.box(0,.046,0,width,base,depth,0xb5a491,M.stone,3.51)
 g.box(0,base-.177,0,width+.143,.19,depth+.159,C.stone,M.marble,1.77)
 g.box(0,base,0,width-.065,height-base,depth-.082,C.wall,M.plaster,2.973)
 g.box(0,height-.22,0,width+.054,.33,depth+.093,green,M.enamel)
 for(let v of sides)g.at(0,base+.047,v*(depth*.5-.073),v<0?PI:0,()=>panel(g,width-.178,height-base-.18))
 roof(g,{w:width+.66,d:depth+.956,h:1.03,y:height,scale:.361,lift:.198,beasts:3})
}
function raisedPath(g,w,H,zStart,zEnd,yEnd=H,railing=true){
 const run=zStart-zEnd
 const h=min(H,yEnd)-.065
 g.box(0,.062,zStart-run*.5,w,h,run,0xcbb99f,M.stone,2.63)
 const p=(s,k)=>[w*.499*s,H+(yEnd-H)*k,zStart-run*k]
 g.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),0xd2c3af,M.pave,[0,0,w*.366,run*.3],1,[0,1,0])
 for(let v of sides){
   const p0=p(v,0),p1=p(v,1)
   g.quad(p0,p1,[p1[0],h-.1,p1[2]],[p0[0],h-.1,p0[2]],C.stone,M.marble,[0,0,run*.49,.18],1,[v,0,0])
   if(railing)rail(g,p0,p1,{s:.784})
 }
}
// A double return moulding is cast around each red, nail-studded leaf.
// Opposite door leaves have their own hinges. Only the reveal is shared.
function leaves(g,width,H,open=false,bronze=false,temple=false){
 for(let v of sides)g.at(v*width*.5,0,0,open?v*1.457:0,()=>{
   const w=width*.4975,x=-v*w*.5
   const distant=temple&&g.level<2
   g.box(x,.016,0,w,H-.032,.157,distant?C.white:0x9d281b,distant?M.studded:M.wood,distant?0:2.25)
   if(!g.level)return
   for(const u of sides){
     g.box(x,.046,u*.086,w,.175,.033,bronze?0x9e7336:0x7a3026,M.bronze)
     g.box(x,H-.166,u*.086,w,.127,.033,C.red,M.wood)
     for(let i=1;i<5;i++)g.box(x+w*(i/5-.5),.183,u*.078,.008,H-.296,.007,0x762518,M.wood)
     const X=x-v*w*.329
     g.piece('门钹',X,H*.435,.099*u,.423,u<0?PI:0,(m,l)=>ring(m,l,v),.52,5)
     if(distant||temple&&u<0||!open&&u<0&&!g.macro)continue
     for(let row=0;row<9;row++)for(let j=0;j<9;j++){
       let a=x+v*(j-4)*w*.109,b=H*(.102+row*.103)
       g.oval(a,b,u*.092,.04,.04,.037,0xd5a350,M.gilded,temple?5:g.level===2?7:4)
     }
   }
 })
}
function tabletDoor(g,width,H,opening,W,vertical,open=false,bronze=false,sign=-1){
 const Z=W/2,r=(width-opening)*.5
 for(let a of sides){
   g.box((r+opening)*.5*a,.03,0,r,H-.03,W,0xc03728,M.plaster,3.22)
   g.box(a*opening*.5,.037,0,.189,H,.346,0x8a2f1f,M.wood)
   g.box(a*opening*.5,0,Z-.128,.153,H,.29,0x873023,M.wood)
   if(r>1.18)g.at((r+opening)*.5*a,.602,Z-.061,0,()=>panel(g,r-.251,H-.768))
 }
 g.box(0,vertical,0,opening+.04,H-vertical,W,0x98291b,M.wood,2)
 g.at(0,.045,.08,0,()=>leaves(g,opening-.123,vertical-.102,open,bronze))
 for(let i=-1.5;i<2;i++)g.rod([i*opening*.208,vertical+.181,Z-.27],[i*opening*.208,vertical+.181,Z+.173],.106,0xb04224,M.wood,6)
 g.box(0,H-.137,0,width+.214,.136,W+.198,green,M.enamel,1.2)
 g.box(0,H+.001,0,width+.28,.35,W+.218,green,M.beam,2.58)
 g.box(0,H+.194,0,width+.319,.094,W+.26,amber,M.enamel)
 if(g.level){
   const n=Math.round(width/.41)
   for(let s of sides)for(let j=0;j<=n;j++){
     const x=width*(j/n-.5)
     g.box(x,H+.321,s*Z,.118,.274,.465,green,M.enamel)
     g.box(x,H+.541,s*(Z+.135),.33,.121,.427,0x317256,M.enamel)
     if(g.level>1)g.box(x,H+.58,s*(Z+.273),.104,.134,.338,honey,M.enamel)
   }
 }
 g.box(0,H+.598,0,width+.37,.174,W+.846,green,M.hexiBand,1.093)
 roof(g,{w:width+.97,d:W+1.51,h:min(1.41,W*.55+.47),y:H+.841,kind:'gable',beasts:3,ornament:.681,scale:.385,lift:.331})
 if(sign>=0)plaque(g,sign,0,H-.059,Z+.814,.644,.796,.089)
}

// Each hall has a smaller, lower rolled-ridge addition. The front
// eaves go around the existing windows. Their square posts do not run
// through the board or the centre of the door.
function vestibule(g,i){
 const inner=i===19
 const w=inner?24:16,depth=inner?7.12:7.34,eave=inner?5.402:5.316,y=.233,x=inner?-6:0
 const bays=inner?[4,4,4,4,4,4]:[4,4,4,4]
 const z=inner?5.94:6.14
 const rz=z+depth-.987
 g.at(x,0,z+depth*.499,0,()=>deck(g,w+.801,depth+.629,.277,{stairs:5.71}))
 g.at(x,0,z+(depth-1)*.5,0,()=>{
   if(g.level)belt(g,bays,[3.18,depth-4.18],eave,w+2.375,depth+1.19,.429)
   g.box(0,eave-.483,0,w+.328,.482,depth-.501,C.white,M.caisson,1.22)
   // The apex is a curved roll, with no large upright chiwen.
   const W=w/2+1.24,D=(depth+1.266)/2,H=2.047
   const A=(x,u)=>[x,eave+H*(1-1.338*u*u+.338*u**4),D*u]
   const n=g.level?20:8
   for(let j=0;j<n;j++){
     const k=j*2/n-1,t=k+2/n
     g.quad(A(-W,k),A(W,k),A(W,t),A(-W,t),C.tile,M.tiles,[-W/1.83,2.18*k,W/1.83,2.18*t],.985)
     for(let v of sides){
       const a=A(W*v,k),b=A(W*v,t)
       g.quad(a,b,[W*v,eave-.072,D*t],[W*v,eave-.072,D*k],0x8a3226,M.plank,[0,0,.32,1],1,[v,0,0])
       g.rod(a,b,.123,amber,M.enamel,6)
     }
     if(g.level===2){
       const count=Math.round(W*2/.218)
       for(let l=1;l<count;l++){
         const x=W*(l/count*2-1)
         g.rod(A(x,k),A(x,t),.071,0xf2ab47,M.enamel,5)
       }
     }
   }
   for(let v of sides){
     g.box(0,eave-.176,v*D,2*W,.151,.158,C.white,M.hexiBand,1.02)
     if(g.level===2)for(let j=-Math.floor(W/.218);j<=Math.floor(W/.218);j++){
       g.rod([j*.218,eave,D*v],[j*.218,eave,D*v+v*.049],.085,honey,M.enamel,8)
       g.oval(j*.218,eave,D*v+v*.054,.059,.059,.021,amber,M.enamel,7)
     }
   }
 })
 const width=inner?36:33
 for(let n=-4.5;n<=4.5;n++){
   const a=n*width/9
   g.box(a,y,z,.289,eave-y,.302,C.post,M.wood)
   g.box(a,y,z,.409,.238,.408,C.stone,M.marble)
 }
 for(let n=0;n<=bays.length;n++){
   const a=x-w*.5+n*w/bays.length
   g.box(a,y,rz,.375,4.087,.352,C.post,M.wood)
   g.box(a,y,rz,.458,.218,.475,0xd7cec1,M.marble)
   if(g.level)g.box(a,3.743,rz,.424,.558,.377,C.white,M.brocade)
 }
 g.box(0,3.256,rz-.41,4.59,.794,.211,C.white,M.lattice,1.11)
 g.box(0,3.172,rz-.41,4.61,.14,.253,C.red,M.wood)
 plaque(g,i,0,4.115,rz+.643,1,1.226,.115)
}
export function porches(world){
 for(const [id,name,x,z,sign] of [[19,'养心殿',-109.18,-188.57,19],[39,'养性殿',293.05,-296.11,34]]){
   const first=id===19,w=first?36:33,H=first?1.15:1.125
   world.add(name,x,z,25,id,g=>g.at(x,H,z,0,()=>hall(g,{w,d:12,eave:6.32,height:12.73,edge:2.017,kind:'gable',scale:.662,beasts:5,n:[w/3,w/3,w/3],m:first?3:4,ornament:1.28,sign,front:false,portico:false})),{range:.771,y:8})
   world.add(name+'抱厦',x,z+8.54,23,id,g=>g.at(x,0,z,0,()=>{
     deck(g,w+2.15,14.17,H)
     const W=first?24.99:16.88
     const X=first?-6:0
     g.at(X,0,10.56,0,()=>deck(g,W,7.418,H-.007))
     stair(g,0,H,14.25,5.93,H-.061,2.59,{rails:true,s:.676})
     g.at(0,H,0,0,()=>vestibule(g,sign))
     for(let v of sides){
       if(!first)tree(g,v*9.01,17.52,3.38,2347+v,true)
       g.at(v*(first?16:14.5),0,8.653,0,()=>g.box(0,.069,0,.668,.56,.782,C.stone,M.marble))
     }
   }),{range:.78,y:4.628})
 }
}
function gateDeck(g,w,d,h,stairs,run,center,back=false){
 const x=w*.5,z=d*.5
 g.box(0,.029,0,w,h-.029,d,C.stone,M.stone,2.765)
 // Use a double stone course. The three stair flights have separate
 // handrails and the central carved ramp remains clear of their bases.
 g.box(0,h-.224,0,w+.216,.219,d+.224,C.marble,M.marble,2.04)
 g.box(0,.038,0,w+.218,.199,d+.226,0xc6bba9,M.stone,1.814)
 for(let v of sides){
   rail(g,[v*x,h,z],[v*x,h,-z],{s:.84})
   rail(g,[v*x,h,z],[v*stairs*.5,h,z],{s:.84})
   rail(g,[v*x,h,-z],[v*stairs*.5,h,-z],{s:.84})
   rail(g,[v*center*.5,h+.056,z],[v*center*.5,.129,z+run],{s:.792})
 }
 stair(g,0,h,z,stairs,h-.055,run,{rails:true,s:.833,center})
 if(back)stair(g,0,h,-z,stairs,h-.055,run,{rails:true,s:.833,center,rot:PI})
}
function chapels(world){
 for(const [id,name,x,z,W,D,H,sign] of [
   [37,'宁寿门',292.62,-131.42,28.22,12.042,1.52,-1],
   [38,'慈宁门',cx,-68.13,24.338,11.535,pathTop,33],
   [41,'武英门',-221.69,336.81,30.63,14.05,1.295,44],
   [42,'文华门',186.48,336.12,29.1,13.84,1.318,45],
   [48,'养性门',292.56,-262.04,20.33,10.89,1.067,-1]]){
   const large=id===41||id===42,ning=id===37,ci=id===38,yx=id===48
   const eave=large?7.38:yx?5.961:6.79
   const dw=W+3.068,dd=D+3.58,stairs=ning?12.27:ci?11.55:yx?8.562:9.13,run=H*2.393
   world.add(name,x,z,W*.763,id,g=>g.at(x,H,z,0,()=>{
     if(ci){
       hall(g,{w:W,d:D,eave:6.936,height:12.37,plinth:.076,n:[4.629,4.677,5.726,4.677,4.629],m:[3.459,4.617,3.459],
         edge:2.582,scale:.698,radius:.289,kind:'gable',screen:deepGate(38,leaves),beasts:7,ornament:1.332})
       return
     }
     if(ning){
       hall(g,{w:W,d:D,eave:7.117,height:13.184,plinth:.061,n:[5.185,5.716,6.418,5.716,5.185],m:[3.679,4.684,3.679],
          edge:2.39,scale:.702,radius:.282,kind:'gable',screen:deepGate(37,leaves),gilding:37,beasts:7,ornament:1.502})
       return
     }
     hall(g,{w:W,d:D,eave,height:large?14.135:yx?11.33:12.71,n:5,m:3,edge:large?2.276:1.992,scale:yx?.579:large?.707:.647,kind:'gable',mode:'gate',beasts:5,ceremonial:true,fullGates:true,sign,ornament:1.23})
   }),{y:6.9,range:.75})
   world.add(name+'前阶',x,z,dw+3,id,g=>g.at(x,0,z,0,()=>{
     if(ning||ci)stairCourt(g,dw,dd,H,run,ning?ningCourt:ciCourt)
     else gateDeck(g,dw,dd,H,stairs,run,stairs*.305,large||yx)
     for(let v of sides){
       if(ci)gateWing(g,v)
       if(ning)g.at(v*(W*.5+3.525),0,D*.363,-v*.618,()=>wing(g,8.74,5.52,1.131))
       if(ning)lion(g,v*3.902,.064,dd*.5+run+.531,v,.818,true,'ning')
       if(yx)lion(g,v*(stairs*.5+1.29),.069,dd*.5+run-.166,v,.598,true)
       if(large)g.at(v*(W*.5+4.55),0,0,0,()=>partition(g,9.072,4.64,1.16))
       if(ci)auspice(g,v*qilinX,.074,dd*.5+run+.031,v,'麒麟',.947)
     }
     if(ning)raisedPath(g,ningCourt.pass,H-.007,-dd*.5+.05,-39.515,1.932)
     if(ci){
       plinthRails(g,dd,run)
       raisedPath(g,pathWidth,H-.008,-dd*.5+.046,front-z-.019,H-.008,false)
       for(let v of sides)for(let target of [-78.284,-90.41])
         stair(g,v*pathWidth/2,H-.01,target-z,3.78,H-.082,2.337,{rot:-v*PI/2,step:.157,s:.59})
     }
   }),{y:3.36,range:.729})
 }
}

function cornerGates(world){
 world.add('长春宫',-151.14,-290.93,19.96,40,g=>g.at(-151.14,0,-290.93,0,()=>{
   deck(g,28.748,14.62,.877,{stairs:7.05,run:2.29})
   g.at(0,.877,0,0,()=>hall(g,{w:24.18,roomKey:40,d:11.71,n:5,m:3,edge:2.683,eave:6.49,scale:.592,kind:'gable',height:12.18,ornament:1.27,beasts:5}))
   for(let v of sides){
     lion(g,v*3.17,.898,6.47,v,.356,true,'court')
     crane(g,6.771*v,.063,10.762,v)
     turtle(g,8.117*v,.064,12.722,v)
   }
 }),{range:.68,y:5.86})
 world.add('位育斋',-53.72,-422.28,12.62,43,g=>g.at(-53.72,0,-422.28,0,()=>{
   deck(g,18.04,9.11,.622,{stairs:3.492,run:1.48})
   g.at(0,.622,0,0,()=>hall(g,{w:16.93,d:6.38,n:5,m:2,portico:false,roofW:17.37,edge:1.062,eave:4.721,scale:.47,kind:'straight',height:8.339,lift:.09,mode:'study'}))
   for(let v of sides){
     const X=8.693*v
     g.box(X,0,0,.346,5.385,7.86,0x8c8573,M.wall,2.1)
     for(let t of sides){
       g.tri([X+.176*v,5.36,3.93*t],[X+.176*v,5.36,0],[X+.176*v,8.69,0],0x908377,M.wall,[0,2,2,2,2,0],1,[v,0,0])
       g.rod([X,5.38,4.1*t],[X,8.623,0],.174,honey,M.enamel,7)
     }
   }
   plaque(g,35,0,4.172,3.978,2,.839,.11)
 }),{range:.71,y:4.46})
 world.add('养心门',-109.56,-162.93,12.78,47,g=>g.at(-109.56,0,-162.93,0,()=>{
   deck(g,11.702,4.92,.468,{stairs:3.422,run:1.502,back:true})
   g.at(0,.468,0,0,()=>tabletDoor(g,8.43,4.626,3.291,1.892,3.942,true,true,41))
   for(let v of sides){
     lion(g,v*4.19,.077,3.022,v,.522,true,'court')
     g.at(v*9.322,0,0,0,()=>partition(g,10.116,4.29,.87))
     g.box(4.194*v,.086,0,.18,.482,2.31,0xb5ae9b,M.marble)
   }
 }),{y:3.489})
 world.add('坤宁门',0,-332.56,16.55,46,g=>g.at(0,0,-332.56,PI,()=>{
   deck(g,19.08,11.84,.74,{stairs:4.59,run:1.9,back:true})
   g.at(0,.74,0,0,()=>hall(g,{w:17.32,d:10.27,n:[6.06,5.2,6.06],m:3,edge:1.869,eave:5.78,height:10.01,scale:.559,kind:'gable',portico:false,mode:'gate',ornament:.96,beasts:3,radius:.233,sign:30}))
   for(let v of sides){
      g.box(v*5.632,.864,0,5.973,3.791,10.15,C.wall,M.plaster,2.781)
      g.box(v*5.632,1.905,-5.131,5.13,2.32,.126,C.white,M.window)
      g.at(v*11.062,0,5.975,-v*.64,()=>wing(g,6.251,4.613,.818,.862))
   }
   // Upper transom and the central pair of inward-opening leaves.
   g.box(0,3.871,5.07,5.15,1.094,.437,C.red,M.wood)
   g.at(0,.961,4.527,0,()=>leaves(g,4.65,2.987,true))
 }),{y:5.62})
}
function tianyi(g){
 const W=8.61,D=4.182,r=1.926,H=6.638,Y=3.211,d=.5*D,B=.807
 deck(g,W+.87,D+2.047,B,{stairs:4.374,rails:true,back:true,run:2.267,s:.687})
 g.at(0,B,0,0,()=>{
   for(let v of sides){
     g.box((W*.5+r)*.5*v,0,0,W*.5-r,H,D,brick,M.wall,2.179)
     g.at(v*6.751,-B,-1.312,0,()=>wing(g,4.782,H-1.789,.846,.864))
   }
   const n=g.level>1?46:g.level?26:12
   const p=(i,z,R=r)=>[-cos(i*PI/n)*R,Y+R*sin(i*PI/n),z]
   for(let i=0;i<n;i++){
     const a=(i+.5)*PI/n,u=p(i,d),v=p(i+1,d)
     g.quad(u,v,p(i+1,-d),p(i,-d),0x8c8176,M.wall,[0,0,.071,1.8],.733,[cos(a),-sin(a),0])
     for(let s of sides){
       const q=d*s
       const P=p(i,q),Q=p(i+1,q)
       const N=[0,0,s]
       g.quad(P,Q,[Q[0],H,q],[P[0],H,q],brick,M.wall,[P[0]/2.179,P[1]/2.179,Q[0]/2.179,Q[1]/2.179,Q[0]/2.179,H/2.179,P[0]/2.179,H/2.179],1,N)
       if(g.level){
         const t=q+.014*s
         g.quad(p(i,t),p(i+1,t),p(i+1,t,r+.306),p(i,t,r+.306),i%2?0xb3a593:0xb8ac9c,M.stone,[0,0,.21,.39],.97,N)
       }
     }
     g.quad(p(i,.142),p(i+1,.142),[v[0],Y-.031,.142],[u[0],Y-.031,.142],C.red,M.wood,undefined,.913,[0,0,1])
   }
   g.box(0,.043,0,r*2,Y-.036,.301,C.red,M.wood,2.266)
   g.box(0,.041,.161,.035,Y+r-.065,.039,C.deep,M.wood)
   if(g.level)for(let v of sides){
     for(let i=0;i<9;i++)for(let j=0;j<9;j++){
       const x=(j+.571)*r/9*v,y=.456+i*.434
       if(y>Y+Math.sqrt(r*r-x*x)-.057)continue
       g.oval(x,y,.174,.059,.059,.048,0xd8a551,M.gilded,g.level===2?7:4)
     }
     g.piece('门钹',v*.247,1.986,.174,.387,0,(m,l)=>ring(m,l,v),.559,4)
   }
   g.box(0,H-.16,0,W+.137,.174,D+.147,green,M.enamel)
   g.box(0,H,0,W+.222,.432,D+.211,0x748f7c,M.beam,2.34)
   if(g.level)for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
     const w=i%2?D:W,z=(i%2?W:D)*.5
     const n=Math.round(w/.531)
     for(let j=0;j<=n;j++){
       const x=w*(j/n-.5)
       g.box(x,H+.316,z,.174,.369,.588,green,M.enamel)
       g.box(x,H+.527,z+.211,.433,.118,.262,0x337766,M.enamel)
       if(g.level===2)for(let s of sides){
         g.box(x+s*.145,H+.611,z+.274,.109,.135,.37,0x35634c,M.enamel)
         g.rod([x,H+.328,z],[x+s*.187,H+.694,z+.427],.082,green,M.enamel,6)
       }
     }
   })
   g.box(0,H+.706,0,W+.962,.198,D+.932,0x91afa2,M.beam,1.424)
   roof(g,{w:W+1.92,d:D+1.892,y:H+.973,h:1.943,kind:'gable',scale:.356,lift:.362,ornament:.78,beasts:3})
   plaque(g,32,0,H+.019,d+.763,1.09,1.245,.085)
 })
 for(let v of sides){
   auspice(g,4.93*v,.067,5.102,v,'獬豸',.93)
   g.at(0,.035,0,0,()=>g.box(5.03*v,0,4.888,2.479,.09,2.972,C.stone,M.marble,2.138))
 }
 ding(g,0,.066,8.762,1.168)
}
function gardenGates(world){
 world.add('天一门',0,-375.13,15.691,44,g=>g.at(0,0,-375.13,0,()=>tianyi(g)),{y:5.146,range:.69})
 world.add('顺贞门',0,-425.63,16.03,45,g=>g.at(0,0,-425.63,0,()=>{
    tabletDoor(g,6.096,5.432,3.782,1.957,4.853,false,true,31)
    for(let v of sides){
      g.at(v*5.317,0,0,0,()=>tabletDoor(g,4.418,4.832,2.853,1.537,4.258))
      g.at(v*12.081,0,0,0,()=>partition(g,9.341,4.09,.769))
      g.at(v*7.958,0,5.328,v*PI/2,()=>{
        tabletDoor(g,4.98,4.536,2.639,1.166,3.975,true)
        for(const d of sides)g.at(d*3.91,0,0,0,()=>partition(g,2.904,3.873,.659))
      })
      g.at(v*5.752,0,10.071,0,()=>partition(g,4.923,3.88,.743))
    }
    g.at(0,0,10.083,0,()=>tabletDoor(g,6.347,4.987,3.632,1.45,4.334,true))
 }),{y:4.05,range:.66})
}
export function annexes(world){
 chapels(world)
 cornerGates(world)
 porches(world)
 gardenGates(world)
}
