// 养心殿明间。朝向宝座的观者，左为西，右为东。坐标为室内局部比例。
// 屏风、拾取面和阅读镜头共用铰接点与折角，尺寸依据正面照片估计。
import {M,sides} from './geometry.js'
import {brushPaths} from './brush.js'
import {couplets} from './words.js'
const angle=.265,c=Math.cos(angle),s=Math.sin(angle)
const hinge=1.402,Z=-3.106,T=.604,front=.143,base=1.014,H=2.917,W=.679
const mid=base+H*.5+.331
const wood=M.wood,ink=M.ink,N=[0,0,1]
const oak=0x793724,lip=0x8d4b34,lacquer=0x20272a
export function fieldPoint(a,v,u=.5,h=.5){
 const X=T+W*(u-.5),z=front+.009
 return [a.x+a.S*v*(hinge+c*X-s*z),a.y+(mid-3.793+H*(.5-h))*a.S,a.z+(Z+s*X+c*z)*a.S]
}
export function wingPick(a,[x,y,z]){
 const v=x>a.x?1:-1
 const [X,Y,Q]=fieldPoint(a,v)
 const dx=(x-X)*v/a.S,dz=(z-Q)/a.S
 if(Math.abs(dx*c+dz*s)>.51||Math.abs(y-Y)>(H*.5+.114)*a.S||Math.abs(dz*c-dx*s)>.102)return
 return v>0?'rightleaf':'leftleaf'
}
export function studyWings(list,a){
 const add=(slug,title,point,pitch,yaw,span,distance,wide,story,hand)=>{
   list.push([title,...point,yaw,pitch,span*a.S,distance/span,0,wide*a.S,
     {kind:'study',slug,title,a:{story,ref:'养心殿内',inside:true,lettering:true,screen:true,pair:'single',hand}}])
 }
 const [,Y,Q]=fieldPoint(a,1)
 add('couplets','御笔屏联',[a.x,Y+.054*a.S,Q],.072,0,4.873,7.71,5.641,
   '乾隆御笔刻在三扇座屏的两翼。面对御座，先读右幅「保泰常欽若」，再读左幅「調元益懋哉」。中扇刻《新正养心殿》，上方「中正仁和」是雍正御笔。点任一侧屏扇可单独近看。')
 for(const v of [1,-1]){
   const right=v>0
   const story='「'+couplets[5][+right]+'」。乾隆御笔。'+(right?'“保”字右上有一枚随形印。':'“益”和“懋”左侧各有一枚方印。')+'木字的轮廓按实物照片描绘。印文未核，印形与浮起高度为示意。'
   add(right?'rightleaf':'leftleaf',right?'右幅·上联':'左幅·下联',fieldPoint(a,v),.017,-angle*v,4.55,2.39,1.615,story,right?'right':'left')
 }
}
// The image records two square seals and one irregular rounded mark. Only
// their visible contours are rendered. No inferred seal-script characters.
function seals(g,t,v){
 const x=t+W*(v>0?.361:-.353)
 const y=f=>base+(1-f)*H
 const e=front+.005
 if(v>0){
   const Y=y(.055)
   g.oval(x,Y,e,.041,.066,.006,0xaa7452,ink,12)
   g.oval(x,Y,e+.004,.034,.058,.004,0x82523a,ink,12)
   return
 }
 for(const [f,b] of [[.505,.092],[.665,.102]]){
   const Y=y(f)
   g.box(x,Y-b*.5,e,b,b,.009,0xa66950,ink)
   g.box(x,Y-b*.5+.008,e+.005,b-.016,b-.016,.005,f>.6?0x59352d:0x93543e,ink)
 }
}
function inlay(g,l,t,v){
 const key=v<0?419:420,paths=g.screenInk?.get(key)||brushPaths(key)
 if(!paths)return
 g.inkReady=true
 const left=t-W*.5,top=base+H,d=front+.009
 for(const {xy,rings,triangles} of paths){
   const p=xy.map(([u,v])=>[left+u*W,top-v*H,d])
   for(let j=0;j<triangles.length;j+=3){
     const A=triangles[j],B=triangles[j+1],C=triangles[j+2]
     g.tri(p[A],p[B],p[C],0xce825c,ink,undefined,1.088,N)
   }
   if(!l)continue
   let start=0
   for(const n of rings){
     for(let i=0;i<n;i++){
       const a=p[start+i],b=p[start+(i+1)%n]
       const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
       if(length<.00001)continue
       const hued=dy+.56*dx>0
       const u=dy/length,w=-dx/length
       // Slightly flared, shaded return. The displayed depth is illustrative.
       g.quad(a,b,[b[0]-.0013*u,b[1]-.0013*w,front],[a[0]-.0013*u,a[1]-.0013*w,front],
          hued?0x73311f:0xe5a87b,ink,undefined,.998,[-u*.82,-w*.82,.572])
     }
     start+=n
   }
 }
}
export function screen(g,l,v,edge,tile){
 g.at(v*hinge,0,Z,v*angle,()=>{
   const x=v*T,B=base+H
   g.box(x,.071,0,1.191,4.082,.202,oak,wood)
   g.box(x,.88,.089,.979,3.181,.095,0x37211c,wood)
   g.box(x,.897,.119,.921,3.135,.048,lacquer,ink)
   edge(g,x,base-.023,front,W+.046,H+.046,.023,0x844431,wood)
   if(l)edge(g,x,base-.005,front+.007,W+.01,H+.01,.004,0xb67554,wood)
   inlay(g,l,x,v)
   seals(g,x,v)
   for(const k of sides){
     const X=x+k*.541
     g.box(X,.072,.01,.122,4.069,.311,lip,wood)
     if(l)g.post(X,.176,.155,.016,3.987,0xb06840,wood,8)
   }
   // The upper wood carving follows the stepped top of this leaf, well
   // above the inlaid script. Its base has a distinct moulded waist.
   const steps=[[0,.596],[.125,.58],[.216,.426],[.416,.395],[.707,.417],[.918,.492],[1.028,.616],[1.146,.596],[1.254,.478]]
   for(let i=1;i<steps.length;i++){
     const [a,t]=steps[i-1],[b,r]=steps[i],y=B+.119
     const X=v*a,L=v*b
     g.quad([X,y+t,.188],[L,y+r,.188],[L,y,.188],[X,y,.188],lip,wood,undefined,1,N)
     g.quad([X,y+t,-.118],[L,y+r,-.118],[L,y+r,.188],[X,y+t,.188],lip,wood,undefined,1,[0,1,0])
     g.quad([X,y+t,-.119],[L,y+r,-.119],[L,y,-.119],[X,y,-.119],oak,wood,undefined,1,[0,0,-1])
     if(l)g.rod([X,y+t,.189],[L,y+r,.189],.014,0xbd7651,wood,6)
   }
   tile(g,'crest',x,B+.124,.192,1.222,.377,v<0)
   for(const [y,h,w] of [[.03,.113,1.335],[.143,.148,1.256],[.291,.261,1.192],[.552,.157,1.246],[.709,.127,1.322]]){
     g.box(x,y,0,w,h,.394,y===.291?0x49261e:oak,wood)
     if(l)g.box(x,y+h-.027,.201,w+.015,.021,.02,lip,wood)
   }
   if(l)for(const j of [0,1]){
     const high=j?B+.44:.186
     const P=[[1.195,.018],[1.357,.031],[1.493,.12],[1.484,.249],[1.394,.356],[1.291,.581],[1.201,.865]]
     for(let n=1;n<P.length;n++){
       const [u,f]=P[n-1],[U,F]=P[n],y=high+f*(j?-1:1),Y=high+F*(j?-1:1)
       g.box((U+1.17)*.5*v,Math.min(y,Y),.012,U-1.17,Math.abs(y-Y)+.022,.196,oak,wood)
       g.rod([u*v,y,.11],[U*v,Y,.11],.025,0xb36139,wood,7)
     }
   }
 })
}
