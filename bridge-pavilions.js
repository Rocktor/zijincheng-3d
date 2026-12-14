import {C,M,TAU,sides,norm,cross,sub} from './geometry.js'
import {sculpt} from './ceramic.js'
import {roof} from './roof.js'
import {plaque} from './tablet.js'
import {pavilionCeiling} from './garden-well.js'
import {fishBridge,seat} from './garden-pool.js'
const pi=Math.PI,T=3.944,F=8.211,S=1.963,axes=[-T,-S,S,T]
// Juanpeng: carries the green glazed field over the rounded crown of
// the projecting bay. A double border of yellow tile follows each gable.
function canopy(g){
 const S=.434,H=5.312,D=2.984,W=5.137,N=g.level===2?24:8,rows=g.level?46:12
 const edge=t=>H+.804*t*t+.528*(.996-Math.sqrt((1-t*t)+.013))+.139*t
 const crown=(t,x)=>[x,edge(t)-Math.pow(t,9)*.05+Math.pow(Math.abs(x/W),5)*.234*(1-t)**2,D*(1-t)]
 for(const a of sides){
   const p=(t,u)=>{let q=crown(t,u);q[2]*=a;return q}
   for(let j=0;j<N;j++){
     const t=j/N,T=(j+1)/N
     const at=(v,u,e=0)=>[u,p(v,u)[1]+e,a*D*(1-v)]
     for(let k=0;k<rows;k++){
       const x=-W+2*W*k/rows,X=x+2*W/rows
       const f=(t,u)=>[u/(W*2)*5.75,t*2.121]
       const colour=t<.18||Math.abs((x+X)*.5)>W-.58?C.tile:0x418d66
       const A=p(t,x),B=p(t,X),G=p(T,X),L=p(T,x)
       const up=norm(cross(sub(B,A),sub(L,A))).map(x=>x*a)
       g.quad(A,B,G,L,colour,M.tiles,[...f(t,x),...f(t,X),...f(T,X),...f(T,x)],1,up)
       if(g.level===2&&k>0){
         const v=at(t,x,.042),V=at(T,x,.042),l=.064
         for(let u of sides)g.quad(at(t,x+l*u,-.008),v,V,at(T,x+l*u,-.008),colour,M.roll,[0,1-t,.564,1-T],1,norm([u*.55,up[1],up[2]]))
       }
       if(!j){
         g.quad(A,B,at(t,X,-.12),at(t,x,-.12),C.tile,M.ridge,[0,0,1,1],1,[0,0,a])
         g.quad(at(t,x,-.12),at(t,X,-.12),at(t,X,-.239),at(t,x,-.239),0x963529,M.wood,undefined,.94,[0,0,a])
         if(g.level===2){
           const pos=u=>[u,at(0,u)[1]-.05,a*D]
           g.rod(pos(x),[x,pos(x)[1],a*(D+.065)],.076,C.tile,M.enamel,10)
           g.oval(x,pos(x)[1],a*(D+.07),.045,.045,.015,0xfbd27b,M.enamel,6)
           g.rod(at(t,x,-.265),at(.406,x,-.516),.053,0x23624e,M.wood,6)
         }
       }
     }
     for(const u of sides){
       const x=W*u,col=j<4?0xd28f41:0xe9a94b
       g.rod(at(t,x,.068),at(T,x,.068),.106,col,M.enamel,g.level?8:5)
       g.quad(at(t,x),at(T,x),at(T,x,-.395),at(t,x,-.395),0xc5372a,M.wood,undefined,.946,[u,0,0])
       g.quad(at(t,x,-.395),at(T,x,-.395),at(T,x*.763,-.31),at(t,x*.763,-.31),0x573022,M.wood,undefined,.722,[0,-1,0])
       const base=U=>[x*.811,4.996,a*(1-U)*D]
       g.quad(at(t,x*.811,-.282),at(T,x*.811,-.282),base(T),base(t),0x594c41,M.plank,[.5+t*.5,0,.5+T*.5,1],.764,[u,0,0])
     }
   }
 }
}


export function glazedPearl(g,y,s){
 const n=g.level?24:10
 const rings=[[-.138,.147],[-.067,.314],[.002,.369],[.079,.351],[.118,.291],[.134,.319],[.172,.318],[.194,.224],[.231,.237],[.305,.306],[.406,.349],[.508,.355],[.634,.318],[.745,.248],[.8,.124],[.81,0]]
 g.lathe(0,y,0,rings,0xe4a04e,M.enamel,n)
 g.lathe(0,y-.067,0,[[0,.313],[.02,.382],[.061,.379],[.086,.338]],0xeeb25e,M.enamel,n)
}
// Slotted wood panels under the lintel. The interlaced tendrils sit in
// open air, rather than on the dark board visible behind them from below.
function flowerPanel(g,l,w,E){
 const front=E?0x9a895f:0x836a50,ochre=E?0xa79e76:0x998066
 const pt=(x,y)=>[x*w*.494,y,0]
 for(let v of sides){
   g.box(v*w*.483,-.178,0,.034,.36,.093,0x833e2e,M.wood,.385,true)
   for(let a of sides){
     const z=a*.046
     g.rod([v*w*.439,.143,z],[v*w*.439,-.151,z],.009,ochre,M.wood,5)
     g.rod([v*w*.445,a*.145,-.047],[v*w*.336,a*.145,-.047],.009,ochre,M.wood,4)
   }
 }
 if(!l){g.box(0,-.127,0,w*.904,.273,.074,front,M.fret);return}
 const {sweep}=sculpt(g,1,l,M.wood)
 const leaf=(points,width,c)=>{
   sweep(points.map(([x,y],i)=>[...pt(x,y),i+1===points.length?width*.317:i===0?width*.634:width*1.158,width*1.733]),c,l>=2?9:5,l>=2?4:2,[0,0,1])
 }
 for(let v of sides){
   const spiral=[[0,-.03],[.16,.038],[.34,.089],[.56,.11],[.743,.092],[.789,.017],[.68,-.043],[.549,-.035],[.504,.011],[.584,.032]]
   leaf(spiral.map(([x,y])=>[x*v,y]),.024,front)
   leaf([[.161*v,.026],[.137*v,-.063],[.29*v,-.119],[.523*v,-.077],[.35*v,-.063]],.021,ochre)
   leaf([[.159*v,.017],[.227*v,.126],[.326*v,.154]],.026,front)
   leaf([[.673*v,.091],[.817*v,.134],[.891*v,.092],[.89*v,-.077],[.71*v,-.129],[.61*v,-.108]],.019,ochre)
 }
 g.oval(0,-.01,0,.04,.087,.042,ochre,M.wood,11)
 for(let i=0;i<6;i++)g.oval(.059*Math.cos(i*TAU/6),.075*Math.sin(i*TAU/6),.031,.029,.041,.019,ochre,M.wood,6)
 g.rod([0,-.164,0],[0,.156,0],.019,front,M.wood,6)
}
// One compact dou above the beam. Each turns up into two square blocks.
// The portico and main roof share the column at the join, including
// its foot. Do not double the columns or cross the sight line with a wall.
function lintel(g,w,z,E,main=false){
 const y=main?.137:0,red=0x843426,teal=E?0x587965:0x2a604f,brown=0x8c5c3f
 const mat=M.parkBand+Number(E),el=3.646+y
 const panel=(y,h,d=0.234,c=0xdac4af,kind=mat,k=1)=>{
   g.box(0,y,z,w,h,d,c,M.wood,1.702,true,.778)
   for(let v of sides){
     const a=z+v*(d/2+.001)
     g.quad([-w/2,y+h,a],[w/2,y+h,a],[w/2,y,a],[-w/2,y,a],c,kind,[0,0,k,1],.986,[0,0,v])
   }
 }
 panel(el,.162,.203,0xf5efdf,mat,Math.ceil(w/1.53))
 g.box(0,el+.141,z,w,.051,.152,brown,M.wood,.914,true)
 if(g.level){
   const n=w>3?5:2,u=(w-.284)/n
   for(let j=0;j<n;j++)g.piece('檐下华板',(j+.5-n*.5)*u,el+.354,z,u*.624,0,(m,l)=>flowerPanel(m,l,u,E),.44,3)
 }else panel(el+.172,.35,.116,0x9f8666,M.fret,Math.floor(w/.65))
 g.box(0,el+.512,z,w,.041,.149,red,M.wood,0,true)
 panel(el+.546,.241,.247,0xf6eee0,mat,Math.floor(w/1.8)+1)
 panel(el+.788,.164,.273,0xdfc4a7,M.parkBand,Math.round(w/.949))
 panel(el+.954,.079,.349,0xc0ab8b,M.wood)
 const n=Math.round(w/.596)
 for(let i=0;i<n;i++){
   const x=i*w/n-w/2,h=el+1.031
   g.box(x,h,z,.159,.096,.174,teal,M.wood,0,true)
   g.box(x,h+.078,z,.356,.078,.149,0x3a6553,M.wood,0,true)
   for(let v of sides){
     g.box(x+v*.156,h+.149,z,.103,.059,.147,teal,M.wood,0,true)
     if(g.level===2){
       g.rod([x+v*.071,h+.09,z],[x+v*.193,h+.128,z],.039,teal,M.wood,6)
       g.rod([x+v*.158,h+.096,z+.065],[x+v*.164,h+.154,z+.069],.009,0xc6a768,M.wood,5)
     }
   }
   if(g.level)g.box(x,h+.103,z+.058,.091,.073,.231,0x456c65,M.parkBand)
 }
 panel(el+1.242,.163,.359,0xd8bb92,M.parkBand,Math.ceil(w/.949))
 g.box(0,el+.961,z-.089,w,.291,.082,teal,M.wood,.712,true)
 g.box(0,el+1.404,z+.356,w,.086,1.236,0x6b4b39,M.wood,1.398,true)
 if(g.level)for(let i=0,n=Math.round(w/.183);i<n;i++){
    const x=-w/2+(i+.5)*w/n
    g.rod([x,el+1.311,z+.109],[x,el+1.298,z+1.072],.055,0x355d56,M.wood,7)
    g.rod([x,el+1.298,z+1.071],[x,el+1.298,z+1.086],.051,0xe0d3b4,M.wood,8)
 }
}
function column(g,x,y,z,h){
 const X=.315
 g.box(x,y,z,.428,.044,.428,0xc4bfb4,M.marble)
 g.box(x,y+.043,z,.364,.133,.364,0xe3dbcd,M.marble)
 g.box(x,y+.173,z,.345,.035,.345,0xb6afa0,M.marble)
 g.box(x,y+.199,z,X,h-y-.199,X,0xb4352b,M.wood,.523)
 g.box(x,h-.777,z,X+.005,.783,X+.005,0xdbc6a5,M.parkBand)
 g.box(x,h-.793,z,X+.026,.043,X+.026,0x386653,M.wood,0,true)
}
function pavilion(g,E){
 fishBridge(g,E)
 for(let j=0;j<4;j++){
   g.at(0,0,0,j*pi/2,()=>{
     for(let i=0;i<3;i++){
       const a=axes[i],b=axes[i+1]
       column(g,a,.842+.212*(1-((j%2===0?T:a)/4.236)**2),T,4.97)
       g.at((a+b)/2,0,0,0,()=>lintel(g,b-a,T,E,true))
     }
   })
 }
 for(let j=0;j<4;j++){
   column(g,axes[j],.529,F,4.772)
   if(j<3)g.at((axes[j]+axes[j+1])/2,0,0,0,()=>lintel(g,axes[j+1]-axes[j],F,E))
 }
 for(let v of sides){
   g.at(v*T,0,(T+F)/2,-v*pi/2,()=>lintel(g,F-T,0,E))
   g.at(v*(T+S)/2,.529,F,0,()=>seat(g,T-S-.282,false))
   g.at(v*T,.529,(F+T+.777)/2,-v*pi/2,()=>seat(g,F-T-1.073))
 }
 pavilionCeiling(g,E)
 roof(g,{w:10.534,d:10.534,y:5.508,h:2.841,kind:'point',colour:0x418d66,scale:.546,beasts:3,lift:.548,tipTop:glazedPearl})
 g.at(0,0,6.331,0,()=>canopy(g))
 plaque(g,E?47:46,0,E?4.286:4.308,E?8.987:8.976)
}
export function pair(world){
 for(const [id,x,z] of [[49,-53.82,-410.58],[50,53.27,-410.194]]){
   world.add(id===49?'澄瑞亭':'浮碧亭',x,z,15.94,id,g=>g.at(x,0,z,0,()=>{
     g.box(0,.077,2,26.23,0,23.63,0xd2c7b6,M.pave,1.824)
     pavilion(g,id===50)
   }),{y:4.66,range:.672})
 }
}
