import {C,M,sides,TAU} from './geometry.js'
import {sculpt} from './ceramic.js'
import {plaque} from './tablet.js'
import {roof} from './roof.js'
import {stair} from './stone.js'
const PI=Math.PI,W=M.wood,G=M.foil,red=0x973423,light=0xb5422d,ochre=0xd4a25c,dark=0x712619,gold=0xe9b868
export function trim(g,x,y,z,w,h,b=.064,c=red,d=.076,m=W){
 for(const v of sides){
   g.box(x+v*(w-b)*.5,y,z,b,h,d,c,m,.96,true)
   g.box(x,y+(h-b)*(1+v)*.5,z,w-2*b,b,d,c,m,.96,true)
 }
}
export function pane(g,x,y,z,w,h,sealed=false){
 const a=x-w/2,b=x+w/2
 g.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],sealed?0xccbfa9:0x344553,sealed?M.plaster:W,[0,0,1,1],[.922,.963,.784,.834],[0,0,1])
}
// Offset returns. Each half of the upper sash has an outer frame,
// two pairs of narrow stiles and a small rectangle at the centre.
export function lattice(g,w,h,l,variant=0,col=red){
 const k=l>=2?.022:.026
 const rod=(x,y,u,v,z=.04,c=col,s=k)=>g.box(x,y-v/2,z,u,v,.038,c,W,.772,true)
 const bar=(x,y,v)=>rod(x,y,k,v)
 const line=(x,y,u)=>rod(x,y,u,k)
 if(!l){g.box(0,-h/2,0,w,h,.044,0xdba794,variant===2?M.linghuaGlass:M.slats);return}
 if(variant===2){
   g.quad([-w/2,h/2,.03],[w/2,h/2,.03],[w/2,-h/2,.03],[-w/2,-h/2,.03],0xf1c1a8,M.linghuaGlass,[0,0,w/.86,h/.85],.986,[0,0,1]);return
 }
 if(variant===3){
   const n=Math.max(2,Math.round(w/.194)),m=Math.max(2,Math.round(h/.19))
   for(let i=1;i<n;i++)bar(w*(i/n-.5),0,h)
   for(let i=1;i<m;i++)line(0,h*(i/m-.5),w)
   return
 }
 for(let v of sides){
   const a=variant===1?.338:.311,b=variant===1?.292:.273
   bar(v*w*a,0,h)
   line(0,v*b*h,w)
   if(variant===1){
     bar(v*w*.169,0,.58*h)
     line(0,v*h*.137,w*.338)
   }else{
     bar(v*w*.175,-v*.086*h,h*.722)
     line(v*w*.065,v*h*.133,w*.482)
     bar(v*w*.039,v*.072*h,.176*h)
     line(.107*w*v,.017*h*v,.138*w)
   }
   for(let t of sides){
     bar(.397*w*v,.387*h*t,.221*h)
     line(.403*w*v,.382*h*t,.192*w)
     if(l>=2&&variant!==1)line(.237*w*v,.398*h*t,.139*w)
   }
 }
}
function apron(g,l,w,h,kind=0,col=red){
 g.box(0,0,-.023,w,h,.058,col,W,.834,true)
 trim(g,0,.009,.014,w-.037,h-.029,.043,dark,.063)
 if(!l)return
 trim(g,0,.066,.051,w-.157,h-.131,.014,kind===0?gold:light,.022,kind===0?G:W)
 const {thread,sweep}=sculpt(g,1,l,kind===0?G:W)
 for(let v of sides){
   const line=(a,c,b=.01,z=.046)=>thread(a.map(([x,y])=>[x*v*w,y*h,z]),b,c,.91,5,2)
   const swirl=[[.014,.181],[.151,.194],[.213,.216],[.24,.286],[.279,.335],[.359,.386],[.368,.472],[.324,.544],[.223,.595],[.181,.716],[.093,.774],[0,.802]]
   const b=kind===0?.011:.024
   if(kind<2){
     line(swirl,kind===0?gold:light,b,.055)
     line([[.27,.397],[.185,.383],[.141,.306],[.202,.312],[.209,.382],[.155,.451],[.084,.431],[.027,.311],[0,.189]],kind===0?gold:red,b,.054)
     line([[.176,.528],[.122,.591],[0,.387]],kind===0?gold:light,b,.054)
     line([[0,.172],[.236,.173],[.329,.252],[.393,.258],[.394,.695],[.312,.719],[.259,.811],[0,.814]],kind===0?ochre:red,.007,.057)
     if(kind===0)for(let i=0;i<3;i++)line([[.027,.352],[.05+i*.044,.498-i*.061],[.006+i*.021,.627-i*.05]],gold,.007,.061)
   }else{
     line([[0,.826],[.189,.686],[.16,.583],[.287,.519],[.286,.399],[.153,.391],[.064,.616],[0,.556]],light,b,.061)
     line([[.055,.232],[.227,.232],[.227,.323],[.34,.323],[.341,.653],[.236,.653],[.222,.766]],red,.017,.049)
   }
 }
}
export function gardenWindow(g,w,h,variant=0,col=red,clear=true){
 const n=variant===1?3:2,k=w/n,H=h*.51
 trim(g,0,0,0,w,h,.078,col,.169)
 for(let i=0;i<n;i++){
   const x=-w/2+k*(i+.5)
   pane(g,x,.055,-.018,k-.042,H-.093,!clear)
   pane(g,x,H,-.034,k-.072,h-H-.069)
   trim(g,x,H,.026,k-.054,h-H-.044,.049,col,.119)
   trim(g,x,.071,.037,k-.056,H-.072,.035,col,.088)
   if(g.level)g.piece('支摘窗上扇',x,(H+h-.036)*.5,.056,Math.max(k,h-H)*.837,0,(m,l)=>lattice(m,k-.127,h-H-.122,l,variant,col),.682)
   else g.box(x,H,.057,k-.105,h-H-.084,.073,0xe9966c,M.slats)
 }
 g.box(0,H-.033,.03,w,.09,.147,col,W,1,true)
 g.box(0,-.071,.056,w+.086,.111,.213,col,W,1,true)
 g.box(0,-.097,.081,w+.074,.037,.2,0x48736a,W,1,true)
}
export function gardenDoor(g,w,h,n=4,variant=0,col=red){
 const k=w/n,H=h*.324
 for(let j=0;j<n;j++){
   const x=-w/2+k*(j+.5)
   trim(g,x,.011,0,k-.009,h-.022,.083,col,.142)
   g.at(x,.076,0,0,()=>apron(g,g.level,k-.142,H-.103,variant===1?0:2,col))
   for(const [y,t] of [[H,h*.772-H],[h*.772,h*.228]]){
     pane(g,x,y,.021,k-.144,t-.061)
     trim(g,x,y,.044,k-.109,t-.021,.049,col,.087)
     if(g.level)g.piece('隔扇棂花',x,y+(t-.022)/2,.047,Math.max(k,t),0,(m,l)=>lattice(m,k-.179,t-.119,l,variant,col),.793)
   }
   g.box(x,H-.056,.058,k-.092,.102,.059,0xad4730,W,.686,true)
   if(j===n/2||j+1===n/2){
     const X=x+Math.sign(-x)*(k/2-.069)
     g.oval(X,H+.085,.084,.044,.046,.008,ochre,M.bronze,8)
     g.rod([X,H+.034,.108],[X,H+.117,.11],.012,gold,M.bronze,8)
   }
 }
}
function weiyuDoor(g,w,h){
 // Raised gilded side aprons and a single narrower glazed inner leaf.
 const centre=w*.494,s=(w-centre)/2
 trim(g,0,0,0,w,h,.086,red,.154)
 trim(g,0,.102,.074,w-.161,h-.167,.016,gold,.024,G)
 for(const v of sides){
   const u=(w-s)*.5*v,z=h*.351
   pane(g,u,z,.015,s-.139,h-z-.135)
   trim(g,u,z,.03,s-.138,h-z-.113,.054,red,.113)
   trim(g,u,z+.065,.093,s-.253,h-z-.226,.012,gold,.019,G)
   g.at(u,.094,.003,0,()=>apron(g,g.level,s-.102,z-.167,0))
   g.box(u,z-.069,.094,s-.126,.112,.048,dark,W)
   trim(g,u,z-.054,.116,s-.186,.077,.011,gold,.018,G)
 }
 const a=h*.415,b=h*.826
 g.box(0,0,.012,centre,h,.133,0x99381f,W,.859)
 trim(g,0,.051,.112,centre-.102,h-.128,.09,light,.128)
 trim(g,0,.152,.13,centre-.314,a-.243,.039,red,.071)
 pane(g,0,a,.093,centre-.312,b-a,true)
 trim(g,0,a,.116,centre-.325,b-a,.059,red,.087)
 pane(g,0,b,.093,centre-.243,h-b-.116)
 trim(g,0,b,.103,centre-.271,h-b-.12,.048,red,.087)
 for(let t of [.51,1.056,1.984])g.box(-centre/2+.089,t,.195,.033,.199,.043,gold,M.bronze)
 g.box(-centre/2+.142,1.093,.202,.038,.227,.065,ochre,M.bronze)
}
export function gableWall(g,x,D,H,P,y,f=.315){
 // The cheeks continue up to the tile bedding. Follow the roof lift in
 // every course to keep the red plaster out of the broad yellow surface.
 const n=g.level?12:4
 for(const v of sides){
   g.box(v*x,.022,0,f,H-.024,D,0xa13929,M.wall,2.154)
   g.box(v*x,.027,0,f+.024,y,D+.01,0x8e867a,M.bond,2.113)
   for(const u of sides)for(let j=0;j<n;j++){
     const at=t=>[v*(x+f/2+.003),H+(P-H)*(.54*t+.32*t*t+.14*t*t*t)-.025,u*D*(.5-t*.5)]
     const a=at(j/n),b=at((j+1)/n)
     g.quad(a,b,[b[0],H-.033,b[2]],[a[0],H-.033,a[2]],0xb44732,M.wall,[a[2]/2.14,a[1]/2.14,b[2]/2.14,b[1]/2.14,b[2]/2.14,H/2.14,a[2]/2.14,H/2.14],.961,[v,0,0])
     g.rod([v*x,a[1]-.097,a[2]],[v*x,b[1]-.097,b[2]],.119,0xd68e38,M.ridge,8)
   }
 }
}
export function crownBeam(g,w,y,z,E=false){
 g.box(0,y,z,w,.13,.29,0x8c3d2c,M.wood,.981,true)
 g.box(0,y+.119,z,w,.33,.315,0xd4b99b,M.parkBand+Number(E),0,true)
 g.box(0,y+.436,z,w,.135,.391,0xb2a282,M.hexiBand,0,true)
 g.box(0,y+.552,z,w,.101,.461,0x693d2c,M.wood,1,true)
}
function north(g,E){
 const D=E?6.659:8.739,L=E?3.017:3.126,F=E?1.743:3.126,y=.442,
   h=E?4.628:4.586,H=E?7.391:7.849,bays=[-8.675,-5.419,-2.051,2.051,5.419,8.675]
 const B=E?3.506:3.528
 g.box(0,.013,0,18.131,y-.088,2*B,0xd3ccbf,M.stone,1.427)
 g.box(0,y-.092,0,18.218,.092,B*2+.014,0xeee7d8,M.marble,1.68)
 if(E)for(let i=0;i<2;i++)g.box(0,.057,B+.161+i*.308,4.306,(y-.062)*(2-i)*.5,.312,0xf2eadc,M.marble,1.223)
 else for(let j=0;j<2;j++)g.box(0,.061,B+.138+j*.264,3.882,(y-.065)*(2-j)*.5,.272,0xe5dfd4,M.marble,1.315)
 g.box(0,y-.021,(F-D*.5+.45)/2,17.301,h-y-.064,F+D*.5-.366,0xa53e2a,M.wall,2.094)
 gableWall(g,8.858,D,h,H,.862)
 const header=h-1.023,front=F+.194
 for(let i=0;i<6;i++){
   const x=bays[i]
   g.post(x,y,front-.101,.166,header-y+.117,red,W,g.level?16:7)
   if(E){
     g.lathe(x,y,L,[[0,.226],[.036,.237],[.059,.193],[.116,.182],[.177,.171]],0xe8dfd2,M.marble,12)
     g.post(x,y+.156,L,.169,header-y-.019,0xa33324,W,g.level?16:7)
     g.box(x,header-.276,L,.333,.847,.349,0xbea687,M.hexiPost,0,true)
     g.box(x,header+.438,(front+L)/2,.193,.257,L-front+.223,0xa49178,M.parkBand,0,true)
   }
   if(i===5)continue
   const w=bays[i+1]-x
   g.at(x+w/2,0,front,0,()=>{
     if(i===2){
       g.box(0,y,0,w-.287,.08,.337,0x8a7966,M.stone,1.12)
       g.at(0,y+.08,.071,0,()=>E?gardenDoor(g,w-.387,header-y-.066):weiyuDoor(g,w-.363,header-y-.063))
     }else{
       g.box(0,y,0,w-.032,.913,.301,0xb1a798,M.bond,1.985)
       g.box(0,y+.849,.053,w-.271,.095,.318,0xe9d9bc,M.marble,1.084)
       g.at(0,y+1.041,.131,0,()=>gardenWindow(g,w-.533,header-y-1.004,0,red))
     }
     crownBeam(g,w,header,0,E)
     if(E)crownBeam(g,w,header,L-front,true)
   })
 }
 g.box(0,h-.269,(F+D/2)*.5,17.669,.23,D/2-F+.237,0x604433,M.wood,1.764,true)
 if(g.level)for(let i=0;i<89;i++){
   const x=(i-44)*.197
   g.rod([x,h-.327,L-.127],[x,h-.285,D/2-.051],.061,0x325f52,W,7)
   g.rod([x,h-.285,D/2-.047],[x,h-.283,D/2-.025],.053,0xe0cc9d,W,8)
 }
 roof(g,{kind:'straight',y:h,h:H-h,w:18.071,d:D,scale:.478,beasts:0,lift:.069,ornament:1.029})
 if(E)plaque(g,56,0,3.927,3.559,.556,.793,.159)
 else plaque(g,35,0,3.927,3.866,1.215,.464,.137)
}
export function libraryPair(world){
 for(const [id,name,x,z] of [[43,'位育斋',-53.72,-422.28],[51,'摛藻堂',52.39,-420.86]]){
  world.add(name,x,z,12.887,id,g=>g.at(x,0,z,0,()=>north(g,id===51)),{range:.747,y:4.431})
 }
}
