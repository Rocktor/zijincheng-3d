// Meridian Gate. Positive z is south. This is the only U-shaped gate:
// the outer pair turns a right angle inside the two projecting wings.
// See the north and south elevations, plan and notes in survey.html.
// Only the 12 m podium height, door count and stud counts are documentary.
// The shell, course widths and vault intersection are a geometric fit.
import {M,sides,norm} from './geometry.js'
import {vault,lantern} from './city-gate.js'
import {rail} from './stone.js'
const {PI,max,abs,sqrt,cos}=Math
const inner=40.26,end=93.42,outer=63,x=51.63,turn=21.742,r=2.12
const A=x-r,B=x+r,T=turn-r,F=turn+r,rear=-13.60,front=13.60
const H=5.257,k=H+.707,ht=12,brick=0xc64d35,grey=0x76706a,cream=0xbcb0a0
export const fiveMouths=[
 [-x,2*r,H,false,true],[-14.04,5.04,5.75,true],[0,5.57,6.49,true],
 [14.04,5.04,5.75,true],[x,2*r,H,false,true]
]
// A vault crossing with two blind ends. The intrados follows the same
// transverse profile as both straight runs. Place both ribs on the same
// vertical datum so there is no seam at the north and west thresholds.
function elbow(g,v){
 const top=u=>k-r*1.133*(1-sqrt(max(0,1-u*u))*(1-.135*abs(u)))
 const n=g.level>1?32:g.level?18:10
 g.box(v*x,k,turn,2*r,ht-k-.193,2*r,brick,M.plaster,5.45,true)
 g.box(v*x,.027,turn,2*r,.054,2*r,0xa49d93,M.pave,1.067)
 const ridge=(j,m,y)=>[v*(x+r*j),y,turn+r*m]
 for(const s of sides)for(let i=0;i<n;i++){
   const a=cos(i*PI/n),b=cos((i+1)*PI/n),h=top(a),H=top(b)
   for(const z of [false,true]){
     const p=(u,y,f)=>z?ridge(u,s*(f?1:abs(u)),y):ridge(s*(f?1:abs(u)),u,y)
     const m=(H-h)/((b-a)*r)
     g.quad(p(a,h,0),p(a,h,1),p(b,H,1),p(b,H,0),0xa77b56,M.plaster,
       [a,abs(a),a,1,b,1,b,abs(b)],.587,norm(z?[m*v,-1,0]:[0,-1,m]))
   }
 }
 // Side walls and the stone skirting turn together.
 g.box(v*(B-.016),.038,turn,.036,k-.037,2*r,0xa47752,M.plaster,2.76)
 g.box(v*x,.039,F-.019,2*r,k-.039,.041,0xa47752,M.plaster,2.76)
 for(const [y,h,t] of [[.064,.21,.147],[.274,.177,.11],[.451,.43,.079],[.868,.095,.134],[.962,.173,.146]]){
   g.box(v*(B-t/2-.008),y,turn,t,h,2*r,cream,M.stone,2.62)
   g.box(v*(x-t/2),y,F-t/2-.008,2*r-t,h,t,cream,M.stone,2.62)
 }
}
function parapet(g,a,b,c,d,crenels){
 const n=Math.round(Math.hypot(c-a,d-b)/1.601),len=Math.hypot(c-a,d-b),step=len/n
 g.at((a+c)/2,ht,(b+d)/2,Math.atan2(d-b,c-a),()=>{
   g.box(0,-.005,0,len,.767,.723,grey,M.wall,2.078)
   g.box(0,.757,0,len,.089,.818,0x998f81,M.stone,1.824)
   if(!crenels)return
   for(let j=0;j<n;j++){
     const px=(j+.5-n/2)*step
     g.box(px,.844,0,step*.683,.219,.714,grey,M.wall,1.54)
     if(g.level)g.box(px,1.062,0,step*.715,.072,.771,0x8a8274,M.stone,1.84)
   }
 })
}
export function meridianCoping(g){
 parapet(g,-outer,rear+.352,outer,rear+.352,false)
 parapet(g,-inner,front-.352,inner,front-.352,true)
 if(g.level)rail(g,[-29.18,ht+.037,rear+1.176],[29.18,ht+.037,rear+1.176],{s:.86})
 for(const v of sides){
   g.at(v*7.069,4.374,rear-.063,PI,()=>lantern(g))
   parapet(g,v*(outer-.352),rear+.716,v*(outer-.352),end-.713,false)
   parapet(g,v*(inner+.352),front-.73,v*(inner+.352),end-.713,true)
   parapet(g,v*inner,end-.356,v*outer,end-.356,true)
 }
}
export function meridianWing(g,v){
 const fill=(a,b,c,d)=>{
   const w=b-a,X=v*(a+b)/2,Z=(c+d)/2,L=d-c
   g.box(X,0,Z,w,ht-.193,L,brick,M.plaster,5.599)
   // Wrap the courses around the short end of the wing only.
   for(const [y,h,q,col] of [[.02,.233,.369,0x998f83],[.252,.879,.139,cream],[1.128,.328,.263,0xd3c6b5],[1.455,.107,.136,0x9a4632]]){
     const left=a===inner?q:0,right=b===outer?q:0,south=d===end?q:0
     g.box(X+v*(right-left)*.5,y,Z+south/2,w+left+right,h,L+south,col,y>1.4?M.plaster:M.stone,3.76)
   }
 }
 fill(inner,A,front,T)
 fill(B,outer,front,F)
 fill(inner,outer,F,end)
 // A threshold in the inner face of the wing. The stone overdoor
 // survives as a fitted blank here, without invented lettering.
 g.at(v*(inner+A)/2,0,turn,v*PI/2,()=>{
   vault(g,'yemen',2*r,H,A-inner,ht-.193,false)
   const z=(A-inner)/2
   g.box(0,H+.719,z+.062,2.421,.638,.184,0xb6a58c,M.stone,1.18)
   g.box(0,H+.786,z+.159,2.256,.486,.033,0xcbbba3,M.stone,1.23)
 })
 g.at(v*x,0,(T+rear)/2,0,()=>vault(g,0,2*r,H,T-rear,ht-.193,true,true))
 elbow(g,v)
 g.box(v*x,ht-.25,(front+end+.13)/2,outer-inner+.185,.25,end-front-.13,0x878078,M.stone,2.33)
}
