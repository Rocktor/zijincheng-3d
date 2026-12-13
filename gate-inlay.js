// 养心门 · Sunken fields in the glazed surround and gilt lion seat.
// Atlas rectangles are kept in pixel units. See tools/gate-art.mjs.
// The height is a profile fitted to the photo, not measured depths.
import {C,M,sides,TAU,norm} from './geometry.js'
const charts={"flower":[8,8,246,378],
 "corner":[270,8,161,167],
 "upper":[448,8,568,68],
 "lower":[448,91,568,68],
 "fold":[270,192,268,279],
 "lace":[552,177,451,106],
 "apron":[552,300,451,174],
 "floral":[8,402,245,88],
 "side":[8,512,219,202],
 "waist":[247,512,276,193],
 "wrist":[544,492,463,118],
 "lozenge":[544,625,463,96]}
const {cos,sin,abs,min,max,sqrt,exp}=Math
const gold=0xe3ae57,amber=0xce8c34,bronze=0x996328,green=0x42644c,dark=0x364e3d
export function gateUV(name,u,v){
 const [x,y,w,h]=charts[name]
 return [(x+1.5+u*(w-3))/1024,(y+1.5+v*(h-3))/736]
}
export function inset(g,key,x,y,z,w,h,reflect=false){
 const u=+reflect,t=1-u
 g.quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],C.white,M.chased,
   [...gateUV(key,u,0),...gateUV(key,t,1)],1,[0,0,1])
}
// The outline has three outward lobes on each side of the tall centre
// ornament. Widths are recovered from the clover-shaped silhouette.
const outline=[[0,0],[.022,.18],[.047,.35],[.075,.442],[.128,.516],[.157,.53],
 [.181,.671],[.218,.763],[.258,.799],[.298,.804],[.332,.781],[.358,.856],
 [.397,.914],[.443,.942],[.478,.941],[.5,.962]]
const stretch=(u,a,b,t)=>a+(b-a)*u/t
function shape(v,s){
 const q=min(v,1-v)
 if(s)return .924*(1-abs(2*v-1)**1.434)**.746*(1+.054*cos(22*v))
 for(let j=1;j<outline.length;j++){
   let [a,b]=outline[j-1],[c,d]=outline[j]
   if(q<=c)return stretch(q-a,b,d,c-a)
 }
 return 1
}
const petals=[[-.5,-.46,.228],[0,-.469,.371],[.5,-.46,.224],[-.569,-.002,.381],[0,-.012,.4],[.553,-.017,.381],
 [-.461,.454,.213],[-.012,.492,.354],[.445,.457,.222]]
function raised(x,y){
 let z=.054+.016*cos(13*x+5*y)*sin(25*y-6*x)
 for(const [u,v,R] of petals){
   const a=x-u,b=(y-v)*1.511,s=(a*a+b*b)/(R*R)
   if(s<1.75)z+=.087*exp(-4*s)+.026*exp(-8*(s-.311)**2)
 }
 return z
}
export function glazeFlower(g,l,side=false,emerald=false){
 const W=side?.617:emerald?.311:.417,H=side?.539:emerald?.448:.662,key=side?'side':'flower'
 const n=l>1?36:l?14:4,m=l>1?52:l?22:8
 const p=(t,v,u=0)=>{
   const x=shape(v,side)*t,y=v*2-1
   const z=side?.088-.069*(x*x+y*y):raised(x,y)
   return [W*x,-H*y,z+u]
 }
 const uv=(a,b)=>gateUV(key,.5+.5*shape(b,side)*a,b)
 const normal=(t,v)=>{
    const x=shape(v,side)*t,y=v*2-1
    return side?norm([x*.34,-y*.3,1]):norm([(raised(x-.018,y)-raised(x+.018,y))/.015,
      (raised(x,y+.018)-raised(x,y-.018))/.023,1])
 }
 let prev
 for(let i=0;i<=m;i++){
   const v=i/m,ring=[]
   for(let j=0;j<=n;j++){
     const t=2*j/n-1
     const r=[p(t,v),uv(t,v),normal(t,v)]
     ring.push(r)
     if(j&&i){
       const a=prev[j-1],b=prev[j],c=ring[j-1]
       g.quad(a[0],b[0],r[0],c[0],emerald?0x34724b:C.white,emerald?M.enamel:M.chased,[...a[1],...b[1],...r[1],...c[1]],1,[a[2],b[2],r[2],c[2]])
     }
   }
   prev=ring
 }
 const q=l?48:18
 for(const t of sides)for(let i=1;i<=q;i++){
   const a=p(t,(i-1)/q),b=p(t,i/q)
   g.quad(a,b,[b[0],b[1],-.012],[a[0],a[1],-.012],side?dark:amber,M.enamel,undefined,.931,[t,0,0])
   g.rod(a,b,.023,side?green:amber,M.enamel,l?7:4)
   if(l>1)g.rod(p(t*.967,(i-1)/q,.013),p(t*.967,i/q,.013),.007,side?green:gold,M.enamel,6)
 }
 if(!l||side)return
 // A real raised centre and a fine outline to each chrysanthemum.
 for(const [x,y,R] of petals){
   const n=R<.28?8:13
   if(emerald)for(let j=0;j<n;j++){
     const p=(a,b,d)=>[W*(x+R*a*cos(TAU*b/n)),-H*(y+R*a*.645*sin(TAU*b/n)),d]
     const a=p(.146,j+.5,.169),b=p(.618,j+.501,.124),c=p(.443,j,.143),d=p(.443,j+1,.143)
     const e=p(.392,j+.5,.174)
     for(let [u,v] of [[a,c],[c,b],[b,d],[d,a]])g.tri(u,v,e,j%3?0xdba649:0xbc7838,M.enamel,undefined,1,[0,0,1])
   }
   for(let j=0;j<n;j++){
     const at=t=>{
       const a=(j+t)*TAU/n,u=x+.493*R*cos(a),v=y+.316*R*sin(a)
       return [u*W,-v*H,raised(u,v)+.006]
     }
     const u=x+.292*R*cos((j+.5)*TAU/n),v=y+.189*R*sin((j+.5)*TAU/n)
     if(l>1)g.line([at(.018),[u*W,-v*H,raised(u,v)+.003],at(.979)],.0056,0xb47935,M.enamel,5)
   }
   g.oval(x*W,-y*H,emerald?.177:raised(x,y),R*.084,R*.088,emerald?.026:.009,amber,M.enamel,l>1?9:6)
 }
}
export function flowerCorners(g,h,w,Z,factor=1,emerald=false){
 const a=.462*factor
 for(const v of sides)for(const t of sides){
   const X=w*.5*v,Y=h*.5*t
   const pt=(u,j,z=0)=>[X-u*a*v,Y-j*a*t,Z+z]
   const uv=(u,j)=>gateUV('corner',u,j)
   const arc=[[.937,0],[.857,.081],[.751,.288],[.618,.47],[.5,.601],[.379,.71],[.185,.808],[0,.943]]
   for(let j=1;j<arc.length;j++){
     const b=arc[j-1],d=arc[j]
     g.tri(pt(0,0,.029),pt(...b),pt(...d),emerald?0x286349:C.white,emerald?M.enamel:M.chased,[...uv(0,0),...uv(...b),...uv(...d)],1,[0,0,1])
     g.rod(pt(...b),pt(...d),.012,amber,M.enamel,6)
   }
   if(g.level>1)g.oval(...pt(.315,.25,.054),.03,.03,.025,amber,M.enamel,8)
 }
}
// Every face of the bronze box carries a returning cloth corner.
// Only the visible front and side were available; the back repeats them.
export function seatFiligree(g,w,z,s){
 const q=(x,y,d=0)=>[x*s,y*s,(z+d)*s]
 const scale=(x,y,p,W,H,key,rev=false)=>inset(g,key,x*s,y*s,(z+p)*s,W*s,H*s,rev)
 const half=w/2-.118
 for(let v of sides){
   scale(v*(half+.011),.124,.047,.204,.445,'waist',v<0)
   scale(v*(half*.476),.204,.01,half*.893,.26,'apron',v>0)
   scale(v*(half*.494),.461,.038,half*.896,.117,'lace',v===1)
   scale(v*(half*.492),.116,.037,half*.874,.089,'floral')
   for(let d of [.099,.193,.453,.582])g.rod(q(.014*v,d,.041),q(v*(half-.084),d,.041),.011*s,bronze,M.gilded,6)
 }
 const x=.437,y=.684
 g.tri(q(-x,y,.064),q(x,y,.064),q(0,.038,.131),C.white,M.chased,
   [...gateUV('fold',0,0),...gateUV('fold',1,0),...gateUV('fold',.527,.988)],1,[0,.101,1])
 for(let v of sides){
   g.rod(q(x*v,y,.066),q(0,.038,.132),s*.011,amber,M.gilded,6)
   g.rod(q((x-.134)*v,y,.068),q(0,.217,.119),s*.008,bronze,M.gilded,6)
 }
}
