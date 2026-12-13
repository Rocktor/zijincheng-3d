// Low relief of running dragons emerging from flower sprays.
// Based on museum descriptions and the silhouette of the actual parapet.
// This is a reconstruction of the motif, not a tracing of an individual bay.
import {field} from './relief.js'
import {M,clamp,norm,sides,TAU,mix} from './geometry.js'
const {cos,sin,PI,max,min,abs,round,hypot,atan2}=Math
const panels=[]
export function stoneMotif(water=false){
 const key=water?1:0
 if(panels[key])return panels[key]
 const F=field(1041,212,203),{spot,stroke,spiral}=F
 for(let side of sides){
   const x=u=>500+side*u
   const pen=(points,w=3,h=5,s=0)=>stroke(points.map(([a,b,c=w,d=h])=>[x(a),b,c,d]),w,h,s)
   const bead=(u,y,r,h,v=1,f=0)=>spot(x(u),y,r,h,v,f)
   const curl=(u,y,r,a=0,radius=3,h=6)=>spiral(x(u),y,r,radius,side,side>0?a:PI-a,h)
   function flower(x0,y0,s,m=9){
     for(let j=0;j<m;j++){
       const a=j*TAU/m+1.071,d=cos(a),e=sin(a)
       const p=(i,k,r,h)=>[x0+(i*d+k*e)*s,y0+(i*e-k*d)*s,r*s,h]
       pen([p(6,0,3,7),p(13,1,5,8),p(22,2,8,9),p(28,-1,4,6),p(30,-4,.4,5)])
       pen([p(8,1,.71,10),p(16,3,1.23,11),p(22,0,1.2,11),p(25,-3,.22,8)])
       bead(x0+d*8*s,y0+e*8*s,2.3*s,11)
     }
     bead(x0,y0,s*6.91,14)
   }
   const sprig=(a,b,t,k)=>{
     function p(x,y,r,h){return [a+k*(x*cos(t)-y*sin(t)),b+k*(x*sin(t)+y*cos(t)),r*k,h]}
     pen([p(0,0,.4,3),p(11,3,5.1,4),p(25,-2,8.4,6),p(37,-10,4.13,5),p(52,-9,.37,4)])
     for(let v of sides)pen([p(0,0,.4,6),p(13,2+3*v,1.49,7),p(25,-2+4*v,1.89,8),p(47,-10,.3,6)])
     pen([p(14,3,.8,6),p(24,13,4.86,6),p(37,10,4.9,7),p(30,6,2,8),p(30,8,.42,8)])
   }
   if(water){
     // Only the centre bay on the north side is water. Break the crests
     // around the claws, leaving the lower outlines of the dragons clear.
     for(let i=0;i<5;i++){
       const x=i*96+37,y=156+(i%2)*9
       for(let k=0;k<5;k++){
         const d=k*4.82
         pen([[x-34,182+d*.39,1.4],[x-15,y+21+d*.52,2.17],
              [x+3,y+7+d*.71,2.07],[x+21,y-13+d*.99,2.36],
              [x+36,y-16+d,1.78],[x+58,y-4+d*.88,.67]],1.41,4.72+k*.524)
       }
       curl(x+33,y-8,11,-1.066,2.13,7.49)
       for(let j=0;j<4;j++)bead(x+19+9*j,y-23-cos(j*.91)*6.65,2.51+j%2,7.1)
       for(let j=0;j<3;j++)pen([[x-31,187+j*2.65],[x-11,185+j*2.35],[x+19,176+j*3.14],[x+47,182+j*2.63],[x+64,184+j*2.35]],1.63,5.76)
     }
     for(const [u,v,k] of [[38,26,1.02],[155,32,.928],[322,34,1.223],[432,104,.742],[199,156,.684],[427,41,.962]]){
       for(let j=0;j<3;j++){
          const m=i=>[u+Math.cos(i*.419)*k*21,v+Math.sin(i*.419)*k*13+j*5.4]
          pen([[u-22*k,v+4+j*5.4],[u-25*k,v-6+j*5.4],[u-14*k,v-9+j*5.4],[u-6*k,v-13+j*5.4],m(11),m(13),m(15),m(16),
               [u+34*k,v-1+j*5.4],[u+54*k,v-12+j*4.7,.7]],2.28-j*.23,6.72)
       }
       curl(u-3,v,9,.39,2.09,7)
     }
   }else{
     // Leaves from three meandering stems, then the lower-relief tendrils.
     pen([[1,34,2],[34,57],[68,39],[126,45],[177,24],[222,31],[270,52],[322,63],[351,36],[408,25],[453,52],[489,24]],4.2,4.81)
     pen([[0,142],[41,174],[102,159],[145,164],[180,142],[264,178],[329,157],[361,118],[395,129],[445,156],[485,177]],4,5.22)
     pen([[440,165],[399,137],[394,106],[450,96],[484,69]],3.69,5.7)
     for(const [a,b,q] of [[143,44,3.81],[190,27,.08],[264,23,.214],[336,59,-.361],[395,24,.35],[479,38,2.19],[443,139,1.2],
      [416,144,.04],[379,171,-.46],[346,143,2.84],[248,169,3.612],[253,146,.265],[118,163,3.691],[89,44,-.33],[54,135,.95],[92,153,-.445],[24,66,3.78]])sprig(a,b,q,.831)
     for(const [a,b,r,t] of [[41,36,16,-1],[94,41,13,.19],[140,175,13,.766],[198,47,17,.38],[222,160,17,.5],[337,157,13,.317],[402,38,17,.24],[424,171,11,1.16],[59,157,19,.94],[448,113,16,-.956]])curl(a,b,r,t,3.37,6.23)
     for(const [a,b,r] of [[131,38,.87],[277,165,.962],[462,56,.936],[456,154,.846],[24,158,.647],[331,38,.721]])flower(a,b,r)
   }
   // Claws leave the body at the actual elbows. Hooks are independent.
   const leg=(pts,rot)=>{
     pen(pts,8,10.2)
     const [a,b]=pts.at(-1)
     bead(a,b,7,10)
     for(let k=-2;k<3;k++){
       const t=rot+k*.877,d=cos(t),e=sin(t),p=(u,v,w,h)=>[a+u*d-v*e,b+u*e+v*d,w,h]
       pen([p(3,0,4,10),p(9,.5,3.6,10.6),p(14,3,3,11),p(21,2,2,9),p(23,-4,.33,8)])
     }
     const [s,t]=pts[1]
     for(let i=-1;i<=1;i++)pen([[s,t,3],[s+21,t+4*i,3.27],[s+34,t-6+4*i,.23]],3,8.74)
   }
   leg([[136,111],[122,125],[91,115],[84,142]],2.62)
   leg([[164,112],[138,86],[113,74],[87,58]],3.73)
   leg([[293,84],[312,62],[274,61],[262,39]],4.31)
   leg([[265,81],[290,122],[325,108],[334,134]],.411)
   // Unequal returning curves and a forked, flame-shaped tail.
   const spine=[[101,86,14,14],[138,92,16,14],[170,121,16,14],[220,116,16,14],[245,79,15,14],[277,72,15,14],[322,82,13.35,12],[362,117,13,13],[388,103,12,12],[380,73,9,11],[405,64,6,9],[421,75,2,8]]
   pen(spine)
   for(let j=-2;j<3;j++)pen([[397,68,5],[415,64+6*j,5],[430,76+6*j,3.86],[456+j*3,72+j*7,.41]],3,10.5)
   let step=0,prior,index=0
   for(let j=0;j<spine.length-1;j++){
     const A=spine[j-1]||spine[j],B=spine[j],C=spine[j+1],D=spine[j+2]||C
     const s=(t,k)=>B[k]+t*.5*(C[k]-A[k]+t*(2*A[k]-5*B[k]+4*C[k]-D[k]+t*(3*(B[k]-C[k])+D[k]-A[k])))
     for(let u=0;u<40;u++){
       const t=u/40,a=s(t,0),b=s(t,1),r=s(t,2),h=s(t,3)
       if(prior)step+=hypot(prior[0]-a,prior[1]-b)
       prior=[a,b]
       if(step<5.3)continue
       step=0
       const ang=atan2(s(t+.015,1)-b,s(t+.015,0)-a),d=cos(ang),e=sin(ang)
       const p=(f,g,w,v)=>[a+d*r*f-e*r*g,b+e*r*f+d*r*g,w,v]
       for(let m=-2;m<=2;m++){
          const V=.324*m,U=m%2?-.165:0,H=h*Math.sqrt(max(.19,1-V*V))
          pen([p(U-.152,V-.21,1.05,H+.88),p(U+.08,V-.149,1.51,H+2.85),p(U+.14,V,1.51,H+3.72),p(U+.08,V+.149,1.51,H+2.69),p(U-.152,V+.21,.81,H+1.16)])
       }
       if(!(index++%2))pen([p(.051,-.71,3.25,11.49),p(.385,-1.22,2.74,10.21),p(1.,-1.367,.11,7.118)])
     }
   }
   // Head in profile. Antlers above the eyebrow and a forked beard
   // beneath the jaw preserve the silhouette through the shallow relief.
   pen([[85,77,8],[105,59,6],[142,54,4],[153,42,1]])
   pen([[103,60,6],[126,37,4],[140,37,.4]],4,10)
   for(let j=0;j<6;j++)pen([[91,74+6*j,8],[107,71+6*j,7.1],[124,61+7*j,4.99],[148,61+8*j,.44]],4,16)
   bead(89,93,23,18,1.02)
   pen([[81,94,15],[66,93,10],[49,89,9],[41,84,6],[46,78,2]],10,17)
   pen([[95,102,14],[82,115,10],[71,120,6],[53,117,7],[46,113,2]],9,16)
   pen([[92,105,4],[73,104,6],[54,100,4],[37,103,3]],4,14)
   for(let j=0;j<4;j++)pen([[54+j*5,98,3],[55+j*5,106,.27]],2,17)
   for(let j=0;j<3;j++)pen([[75+j*8,115,4],[65+j*9,125,3],[64+j*9,138,2],[51+j*8,147,.31]],4,13)
   pen([[47,87,2],[26,64,2.91],[49,57,2.29],[77,71,2],[101,69,.79]],2,18)
   pen([[70,80,3],[80,73,6],[96,75,5],[111,67,.43]],3,21)
   bead(84,87,9.5,22,.81);bead(84,87,7.5,13,.73,20);bead(82,87,4.38,23)
   bead(49,88,4.63,21,.87);bead(49,88,2.781,12,.841,20)
   for(let j=0;j<2;j++)pen([[13,94,4],[27,81+31*j,3.1],[27,66+51*j,.1]],2.98,11)
   for(let k of [5.61,11.07]){
      pen([[0,k],[472,k],[497-k,14],[497-k,189],[472,203-k],[0,203-k]],k>8?1.4:3.061,k>8?3.372:6.311)
   }
 }
 spot(500,99,16,18)
 return panels[key]=F
}

// Erosion only softens the tiny cuts. The borders and principal ribs rise
// in the mesh itself. Right and left faces share the same field and rake.
export function arabesque(g,level,width,rake,water=false){
 if(!level)return
 const {size,rows,height}=stoneMotif(water)
 const n=[0,45,105,245][level],m=[0,9,21,50][level]
 const dx=width-.021,H=.341
 const W=dx/(size-1),D=H/(rows-1)
 const step=level===3?1:level===2?3:8
 const relief=.001598
 const point=(i,j)=>{
    const x=i/n,v=j/m
    const a=round(x*(size-1)),b=round(v*(rows-1)),ind=a+b*size
    const h=height[ind]
    const r=min(step,a,size-a-1,b,rows-b-1),q=r*size
    const A=height[ind-r],B=height[ind+r],C=height[ind-q],E=height[ind+q]
    const mean=.125*(A+B+C+E+4*h)
    const U=(x-.5)*dx,V=(.5-v)*H+U*rake
    let occ=0
    for(let p of [2,6,15]){
       const t=min(p,a,size-1-a,b,rows-b-1),k=t*size
       const avg=(height[ind-t]+height[ind+t]+height[ind-k]+height[ind+k])*.25
       occ+=clamp((avg-h)*.127,-.18,.72)
    }
    const y=(E-C)*relief/max(.001,r*2*D)
    const normal=norm([(A-B)*relief/max(.001,r*2*W)-rake*y,y,1])
    return {p:[U,V,.004+mean*relief],normal,c:clamp(.811+.0139*mean-.148*occ,.47,1.116)}
 }
 let prior
 for(let j=0;j<=m;j++){
    const row=Array.from({length:n+1},(_,i)=>point(i,j))
    if(j)for(let i=1;i<=n;i++){
       const a=prior[i-1],b=prior[i],c=row[i],d=row[i-1]
       const l=Math.floor((i-1)*5/n),u=(i-1)*5/n-l
       g.quad(a.p,b.p,c.p,d.p,0xe5d9c6,(water?M.twin:M.apron)+l,[(24.5+u*208)/256,(22.5+(j-1)/m*211)/256,(24.5+(u+5/n)*208)/256,(22.5+j/m*211)/256],[a.c,b.c,c.c,d.c],[a.normal,b.normal,c.normal,d.normal])
    }
    prior=row
 }
}

// The five normal tiles project back onto the exact same relief, with
// gutters for the slope derivatives at an oblique view. At distance only
// the low-frequency profile remains. No additional download is needed.
export function bridgeMaps(out){
 for(const water of [false,true]){
 const {size,rows,height}=stoneMotif(water)
 for(let k=0;k<5;k++){
   const data=new Uint8ClampedArray(4*256*256)
   for(let j=0;j<256;j++){
     const y=clamp(j-22,1,rows-2)
     for(let i=0;i<256;i++){
       const x=clamp(k*208+i-24,1,size-2)
       const a=x+y*size,u=(i+j*256)*4
       const h=height[a],dx=(height[a-1]-height[a+1])*.5,dy=(height[a-size]-height[a+size])*.5
       let occ=0
       for(let p=2;p<17;p*=2){
          const r=min(p,x,y,size-x-1,rows-y-1),q=r*size
          occ+=clamp(((height[a-r]+height[a+r]+height[a-q]+height[a+q])*.25-h)/(2+.46*p),-.38,1.1)
       }
       data[u]=128+dx*32;data[u+1]=128+dy*32
       data[u+2]=176+h*3.357-occ*36;data[u+3]=255
     }
   }
   out[(water?M.twin:M.apron)+k]=new Uint8Array(data.buffer)
 }
 }
 out[M.karst]=new Uint8Array(4*256*256).fill(255)
}
