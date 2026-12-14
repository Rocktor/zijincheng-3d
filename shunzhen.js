// The north gate of the garden opens towards Beiheng Street. Projecting
// glazed door surrounds share one wall. Local +Z is north, local +X west.
// Photograph fits in metres. Only the counts are documentary measurements.
import {M,C,sides,TAU} from './geometry.js'
import {elephantCourt} from './garden-elephants.js'
import {pin,gateLeaf,pull,hardware} from './nature-gate.js'
import {littleLight} from './heart-gate.js'
import {plaque} from './tablet.js'
import {roof} from './roof.js'
import {partition} from './district.js'
const {PI,cos,sin,round}=Math
const W=M.wood,E=M.enamel,st=M.stone,B=M.bronze
const red=0xb43825,deep=0x89271c,ochre=0xc98936,cream=0xcebaa3
const gold=0xe7b555,green=0x24674e,pine=0x184b3d,brick=0xb94a37
const wallTop=7.319,half=1.843,w2=29.96
export const northGarden={x:-.505,z:-427.98,lamps:[-10.09,-3.274,3.274,10.09],
  // Centres, lengths, thicknesses and bearings in world coordinates.
  gates:[[-15.42,-422.99,5.89,2.71,-PI/2],[14.25,-422.84,5.90,2.67,PI/2],[-.24,-417.35,9.94,3.70,0]],
  portals:[[-6.981,5.91,2.715,3.239],[0,6.632,3.234,3.776],[6.981,5.91,2.715,3.239]]}
const block=(g,x,y,z,w,h,d,c,m=E,u=0)=>g.box(x,y,z,w,h,d,c,m,u,true)
// Four openwork corner ornaments. A ruled border encloses a diagonal
// branch with lobed tips, two small scrolls and a returning tendril.
function spandrel(g,l,w,h){
 const X=w/2-.037,Y=h/2-.043
 for(const sx of sides)for(const sy of sides){
   const pt=(x,y,z=.019)=>[sx*(X-x),sy*(Y-y),z]
   g.line([pt(.515,0),pt(0,0),pt(0,.515)],.0145,ochre,B,5)
   g.line([pt(.49,.024),pt(.397,.13),pt(.244,.168),pt(.167,.244),pt(.13,.397),pt(.024,.49)],.017,gold,B,6)
   if(!l)continue
   for(let k=0;k<2;k++){
     const p=(x,y,z)=>k?pt(x,y,z):pt(y,x,z)
     const a=[]
     for(let i=0;i<=17;i++){
       const t=i/17,r=.079*(1-.75*t),o=t*TAU*1.15-1.44
       a.push(p(.275+cos(o)*r,.091+sin(o)*r,.03))
     }
     g.line(a,.011,gold,B,5)
     g.line([p(.041,.071),p(.045,.209),p(.091,.261),p(.109,.219),p(.086,.181)],.012,gold,B,5)
   }
   const p=[.067,.109,.174,.212]
   for(const a of p)g.oval(...pt(a,a,.034),a===p[1]?.042:.022,a===p[1]?.042:.022,.018,gold,B,7)
   g.rod(pt(.215,.215),pt(.285,.285),.017,gold,B,5,.003)
 }
}
function step(g,w){
 const y=.173,t=half+.879,f=t+1.632
 block(g,0,.016,t-.479,w+.43,.151,1.021,cream,st,1.39)
 for(const u of [-1,0,1]){
   const a=u===1?w/2:-w/2-(u<0?.204:0),b=u===0?w/2:a+.204
   const H=y+(u?.022:0)
   g.quad([a,H,t],[b,H,t],[b,.052,f],[a,.052,f],u?0xd7cebe:0x9e988f,u?st:M.pave,[0,0,(b-a)/1.188,1.373],.977,[0,.996,.084])
   if(u){
     const x=u<0?a:b
     g.quad([x,H,t],[x,.052,f],[x,.022,f],[x,.019,t],cream,st,[0,0,1,1],1,[u,0,0])
   }
 }
}
function pier(g,x,w,h){
 block(g,x,.012,half+.224,w,h-.012,.481,red,M.plaster,2.61)
 for(const [y,t,r,c] of [[.018,.147,.119,0xa79988],[.165,.093,.154,cream],[.255,.601,.061,0xc3b6a6],[.849,.097,.133,cream],[.935,.059,.087,0xaf9b88]]){
   block(g,x,y,half+.24,w+.031,t,.498+r,c,st,1.495)
 }
 for(const v of sides){
   block(g,x+v*(w*.5-.035),.989,half+.471,.061,h-.986,.029,ochre)
   block(g,x+v*(w*.5-.088),1.028,half+.471,.016,h-1.094,.018,gold,B)
 }
 if(g.level)g.piece('顺贞门鎏金角花',x,(h+.956)*.5,half+.469,h*.514,0,
    (m,l)=>spandrel(m,l,w-.02,h-1.006),1.028,4,45)
}
// The glazed bracket arms step out above three narrow friezes.
function coronet(g,w,h,l){
 const z=half+.365
 for(const [y,a,b,c,m] of [[0,.077,.591,green,E],[.073,.056,.616,ochre,E],[.125,.223,.586,0xd7b477,M.brocade],
   [.346,.036,.622,gold,E],[.38,.174,.583,0xe6c576,M.flowerBand],[.547,.067,.652,pine,E],
   [.607,.079,.71,ochre,E],[.682,.341,.379,pine,E],[1.019,.152,.902,0xdbbb7c,M.brocade],[1.17,.079,.979,ochre,E]]){
   block(g,0,h+y,z,w+.056,a,b,c,m,m===E?0:1.181)
 }
 if(l){
   const n=round(w/.426)
   for(let i=0;i<n;i++){
     const x=((i+.5)/n-.5)*(w-.162)
     block(g,x,h+.663,z+.241,.186,.11,.269,green)
     block(g,x,h+.753,z+.298,.108,.196,.324,pine)
     block(g,x,h+.838,z+.364,.288,.085,.153,green)
     block(g,x,h+.912,z+.414,.123,.123,.211,green)
     block(g,x,h+.967,z+.431,.305,.072,.164,ochre)
     if(l>1)block(g,x,h+.836,z+.476,.103,.057,.087,ochre)
   }
 }
 g.at(0,0,z,0,()=>roof(g,{w:w+.567,d:1.859,y:h+1.274,h:.672,kind:'hip',scale:.303,lift:.147,beasts:3,ornament:.395}))
}
function face(g,w,d,h,main,inner){
 const u=(w-d)/2,z=half+.228,t=h+.702
 step(g,d)
 for(const s of sides){
   pier(g,s*(u+d)*.5,u,t)
   block(g,s*(d/2+.071),.152,z-.106,.162,h-.146,.562,deep,W)
   block(g,s*(d/2+.112),.152,z+.142,.041,h-.124,.179,0xd5993e,B)
 }
 block(g,0,h,z,d,t-h,.465,red,W)
 block(g,0,h+.012,z+.246,d+.14,.073,.066,deep,W)
 block(g,0,h+.597,z+.237,d+.157,.031,.067,gold,B)
 if(g.level&&!inner)for(let j=0;j<4;j++){
   const x=(j-1.5)*d*.228
   pin(g,x,h+.344,z+.203,main?.143:.126,.317)
   g.rod([x,h+.344,z+.527],[x,h+.344,z+.541],.034,ochre,B,10)
   g.oval(x,h+.344,z+.542,.031,.031,.011,gold,B,9)
 }
 if(main&&!inner)g.markers.length=0
 coronet(g,w,t,g.level)
 if(main&&!inner){
   // Keep the crown and its four projecting tips below the drip line.
   block(g,0,t+.347,half+.946,.309,.437,.484,pine,W)
   plaque(g,31,0,t+.504,half+1.222,.624,.829,.061)
 }
}
function triple(g){
 let edge=-w2
 const wall=(a,b)=>{
   const w=b-a,x=(a+b)/2
   g.box(x,0,0,w,wallTop,half*2,brick,M.plaster,2.891)
   for(const [y,t,k,c] of [[0,.147,.113,0x9b8c7d],[.147,.671,.067,0xb3a292],[.815,.123,.123,cream]])
     g.box(x,y,0,w,t,2*(half+k),c,st,2.73)
 }
 for(const [x,w,d,h] of northGarden.portals){
   const main=x===0
   wall(edge,x-d/2)
   edge=x+d/2
   g.at(x,0,0,0,()=>{
     g.box(0,h,0,d,wallTop-h,2*half,brick,M.plaster,2.891,true)
     block(g,0,.061,0,d,.116,2*half+.98,0xb6a798,st,1.672)
     block(g,0,.167,half+.065,d+.121,.119,.539,0x715345,W)
     reveal(g,d,h)
     g.at(0,.224,half+.091,0,()=>gateLeaf(g,d-.037,h-.215,false,45))
     for(const s of sides)g.at(0,0,0,s<0?PI:0,()=>face(g,w,d,h,main,s<0))
   })
 }
 wall(edge,w2)
 for(const v of sides)for(const x of [3.692,10.27])g.at(0,0,0,v>0?0:PI,()=>{
   for(const s of sides)lintel45(g,s,x,3.622,x>5?.681:.769)
 })
 block(g,0,wallTop-.115,0,2*w2,.151,2*half+.136,green)
 block(g,0,wallTop+.019,0,2*w2,.101,2*half+.324,ochre)
 // The straight crest runs over all three doors, behind their small hips.
 roof(g,{w:w2*2,d:2*half+.534,y:wallTop+.152,h:.752,kind:'straight',scale:.406,lift:.032})
 for(const x of northGarden.lamps){
   g.piece('北横街方灯',x,1.317,half+1.31,1.452,0,
     (m,l)=>m.at(0,-1.294,0,0,()=>littleLight(m,l)),1.043,1.427,45)
   block(g,x,.008,half+1.31,.626,.136,.633,cream,st)
 }
}
export const turns45=[
 [[-15.4,-420.06],[-15.29,-419.19],[-8.8,-419.14],[-7.07,-417.5],[-5.21,-417.46]],
 [[4.72,-417.31],[6.44,-417.28],[7.91,-418.98],[14.57,-418.95],[14.28,-419.9]]
]
// Three openings looking out of the court. The central board is taller
// and bluer than the weathered ones on the two lateral doors. Unlike
// the street elevation, these have a low, two-winged surround.
function miniGate(g,w,d,board){
 const main=board===51,ap=main?3.042:2.336,bay=main?6.294:3.099
 const wing=(w-bay)/2,pier=(bay-ap)/2
 const h=main?3.653:3.053,t=h+.411,D=main?d*.377:d*.344
 const q=(x,y,z,L,H,T,c,m=W,u=0)=>block(g,x,y,z,L,H,T,c,m,u)
 q(0,.012,0,w+.077,.101,D*2+.683,cream,st,1.162)
 q(0,.089,0,bay+.119,.087,D*2+.565,cream,st,1.187)
 q(0,.164,0,bay+.026,.076,D*2+.346,0xe1d1b7,st,1.178)
 q(0,.224,0,ap+.234,.108,.266,deep)
 q(0,h,0,bay+.013,t-h,2*D,red)
 const wingH=main?3.637:2.911
 const band=main?.546:.417
 q(0,t,0,bay+.112,band,2*D+.331,0xb3a089,M.brocade,1.347)
 q(0,t+band-.062,0,bay+.221,.098,2*D+.474,pine)
 for(const s of sides){
   const x=s*(pier+ap)/2,X=s*(bay+wing)/2
   q(x,.217,0,pier,h-.205,2*D,red)
   q(X,.092,0,wing,wingH,1.393,0xa63727,M.plaster,2.563)
   for(const [a,y,r,c,m] of [[.11,.229,.721,ochre,E],[.33,.232,.741,0xe8c582,M.brocade],
       [.547,.081,.798,ochre,E],[wingH-.345,.291,.786,0xd6af61,M.brocade],[wingH-.072,.168,.819,green,E]])
      q(X,a,0,wing+.063,y,2*r,c,m,m===E?0:.861)
   g.at(X,0,0,0,()=>roof(g,{w:wing+.279,d:2.153,y:wingH+.191,h:.527,kind:'straight',lift:.086,scale:.288}))
   // A pair of real recessed leaves stands open along the passage.
   const xp=s*(ap*.5-.089)
   if(main){
     // From the garden both studded leaves lie flat on the flanks.
     // Their outer corners, ring pulls and foot blocks sit outside the opening.
     const L=ap*.5-.031,A=s*(ap*.5+L*.5+.031)
     g.at(A,.251,-D-.101,PI,()=>{
       q(0,.008,0,L,h-.272,.146,0xb63b2b)
       q(-s*(L*.5-.082),.004,.017,.138,h-.26,.161,red)
       q(s*(L*.5-.196),-.089,.018,.331,.087,.318,cream,st)
       q(-s*(L*.5-.348),-.106,.083,.138,.114,.254,deep)
       if(g.level){
         const ht=h-.33
         g.piece('承光门门钉',0,.019+ht*.5,.072,2.059,0,(m,l)=>m.at(0,-ht*.5,0,0,()=>hardware(m,l,L-.093,ht,false)),1.746,1.96,45)
         g.piece('承光门门钹',s*(L*.5-.224),1.428,.079,.34,0,(m,l)=>pull(m,l),.446,5,45)
         for(let j=1;j<5;j++)q(L*(j/5-.5),.039,.074,.004,h-.322,.003,deep)
         q(s*(L*.5-.15),.014,.077,.28,.142,.016,0x91633e,B)
       }
     })
   }else q(xp,.269,.033,.141,h-.271,ap*.482,deep)
   q(s*ap/2,.226,D-.041,.135,h-.219,.178,red)
   for(const k of sides)g.at(0,0,0,k===1?0:PI,()=>{
     const frame=(x,y,z,w,h,t=.025)=>{
       for(const v of sides){
         q(x+v*(w-t)*.5,y,z,t,h,.024,gold,B)
         q(x,y+(v+1)*(h-t)/2,z,w-t*2,t,.024,gold,B)
       }
     }
     if(main&&k===1){
       const W0=pier-.298
       if(g.level){
         frame(x,.465,D+.021,W0,1.043)
         frame(x,1.615,D+.021,W0,.226)
         frame(x,1.957,D+.021,W0,t-2.124)
       }
     }
     if(g.level){
       const W0=wing-.188,H=wingH-1.035
       frame(X,.654,.708,W0,H,.066)
       for(let i of sides)for(let j of sides){
         const a=X+i*(W0/2-.069),b=.657+H/2+j*(H/2-.062),r=.534
         g.tri([a,b,.714],[a-i*r,b,.714],[a,b-j*r,.714],green,E,[0,0,1,0,0,1],1,[0,0,1])
       }
       g.piece('琉璃墙角花',X,.655+H/2,.723,1.824,0,(m,l)=>spandrel(m,l,W0-.113,H-.112),.716,3.31,45)
       q(s*(ap/2-.013),.23,D+.037,.039,h-.199,.039,gold,B)
     }
   })
 }
 for(let k of sides)g.at(0,0,0,k===1?0:PI,()=>{
   q(0,h-.029,D+.025,ap+.053,.039,.041,gold,B)
   for(let j=0;j<4;j++){
     const x=(j-1.5)*ap*.251,y=h+.232,r=main?.112:.093
     g.rod([x,y,D-.022],[x,y,D+.377],r,red,W,14)
     const p=(i,R,z)=>[x+R*cos(i*TAU/16),y+R*sin(i*TAU/16),z]
     for(let i=0;i<16;i++){
       g.tri([x,y,D+.377],p(i,r,D+.377),p(i+1,r,D+.377),red,W,undefined,1,[0,0,1])
       if(g.level)g.rod(p(i,r,D+.38),p(i+1,r,D+.38),.0115,gold,B,5)
     }
   }
   if(g.level){
     const s=main?1:.77,n=main?15:9
     for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*(bay-.132)/n,Y=t+band-.041
       q(x,Y,D+.323*s,.127*s,.17*s,.629*s,0x533523)
       q(x,Y+.068*s,D+.51*s,.231*s,.122*s,.216*s,pine)
       q(x,Y+.173*s,D+.627*s,.372*s,.098*s,.518*s,0x835530)
       q(x,Y+.208*s,D+.856*s,.121*s,.11*s,.247*s,0x946637)
     }
   }
 })
 q(0,t+band+.018,0,bay+.24,.217,D*2+.567,0x573921)
 const o=main?.887:.751
 roof(g,{w:bay+2*o,d:2*(D+o),y:t+band+.375,h:main?1.135:.996,kind:'hip',beasts:3,scale:main?.416:.354,lift:.286})
 // Only the inscriptions facing into the yard are attested in this view.
 // The eaves shelter a deep bracket course. Tie the timber back to
 // the beam, above the inner two studs, clear of the rafter ends.
 const py=h+(main?.861:board===53?.714:.732)
 q(0,py-.11,D+o*.479,.217,.295,o+.081,deep)
 plaque(g,board,0,py,D+o+.11)
}
// Inside the wall: a deep reveal, pale panels edged in green, exposed
// stone plinth and a horizontal fastening, no outer nail heads here.
function reveal(g,d,h){
 const depth=half*2+.202,Z=.177
 for(const s of sides)g.at(s*(d/2-.009),0,Z,s*PI/2,()=>{
   const span=depth-.226
   block(g,0,.117,0,depth,.684,.12,cream,st,1.541)
   block(g,0,.791,0,depth,.114,.156,0xd7c9b8,st)
   block(g,0,.89,0,depth,h-.875,.042,green,W)
   block(g,0,.982,.024,span,h-1.102,.038,0xd29b86,M.plaster,2.05)
   if(g.level)for(const v of sides){
     block(g,v*(span/2-.042),1.023,.053,.017,h-1.202,.024,cream)
     block(g,0,1.02+(v+1)*(h-1.198)/2,.046,span-.081,.022,.035,cream)
   }
 })
 block(g,0,h-.033,0,d,.079,half*2+.134,deep,W)
 const y=h*.283,z=half-.049
 block(g,0,y,z,.677,.023,.037,0x442a20,B)
 for(const v of sides)block(g,v*.229,y-.048,z,.034,.095,.061,0x442b1d,B)
 block(g,.037,y-.149,z-.053,.089,.073,.047,ochre,B)
}
function lintel45(g,s,x,y,w){
 g.at(s*x,0,0,0,()=>{
   block(g,0,0,half+.116,w,.292,.329,0x81513d,st,1.181)
   block(g,0,y,half+.139,w,.186,.398,0xe3bc6f,M.brocade,1.177)
   block(g,0,y+.175,half+.222,w,.191,.426,green,E)
   if(g.level)for(let j=0;j<5;j++)block(g,w*(j-2)/5,y+.14,half+.456,.087,.189,.193,green)
   g.at(0,y+.392,half+.32,0,()=>roof(g,{w:w+.139,d:.94,h:.223,y:0,kind:'straight',lift:.012,scale:.193,small:true}))
 })
}

export function gardenNorth(world){
 elephantCourt(world)
 const {x,z,gates}=northGarden
 world.add('顺贞门',x,z,31.274,45,g=>g.at(x,0,z,PI,()=>triple(g)),{y:3.987,range:.704})
 world.add('承光门与两翼',x,-421.474,18.573,45,g=>{
   // Flagstones occupy the pocket between the four low walls. Retain
   // the ground and vegetation on the garden side of their actual turns.
   g.box(-.57,.023,-422.618,29.77,.058,7.18,0xb5ada3,M.pave,1.207)
   g.box(-.128,.022,-418.2,13.066,.057,1.786,0xb9ada3,M.pave,1.219)
   g.box(-.24,.018,-413.071,30.553,.049,4.424,0xb8afa1,M.pave,1.263)
   g.box(-.24,.019,-415.831,10.241,.052,1.751,0xb6ad9e,M.pave,1.133)
   for(const stripe of [-413.989,-411.643])g.box(0,.067,stripe,30.631,.008,.074,0xdad2c4,M.marble,1.491)
   g.box(-.24,.073,-415.51,6.601,.079,.316,0xd1c0aa,M.marble,1.776)
   for(const [X,Z,w,d,a] of gates)g.at(X,0,Z,a||PI,()=>miniGate(g,w,d,a<0?53:a>0?52:51))
   for(const run of turns45)for(let j=1;j<run.length;j++){
     g.wallSegment(...run[j-1],...run[j],L=>partition(g,L+.032,3.434,.873))
   }
 },{y:3.614,range:.575})
}
