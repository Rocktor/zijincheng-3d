// The lake-rock screen at the rear of Wenyuan Ge. Each seam, sheltered
// opening and overhang is a surface of the same solid seen from either side.
// Surface nets keep this local mesh compact. No volume or image downloads.
import {M,norm,rng,clamp} from './geometry.js'
const {sin,cos,floor,ceil,min,max,round,abs,sqrt}=Math
const edges=[]
for(let n=0;n<8;n++)for(let step of [1,2,4])if(!(n&step))edges.push([n,n|step])
const axes=[[1,2],[2,0],[0,1]]
const dice=(x,y,z)=>{
 let n=Math.imul(11731,x)+Math.imul(1877,y)+Math.imul(307711,z)
 n=Math.imul(n^(n>>>16),0x45d9f3b)
 return ((n^(n>>>16))&65535)/32768-1
}
const smooth=t=>t*t*(3-2*t)
function noise(x,y,z){
 const i=floor(x),j=floor(y),k=floor(z)
 const a=smooth(x-i),b=smooth(y-j),d=smooth(z-k)
 const pair=(j,k)=>(1-a)*dice(i,j,k)+a*dice(i+1,j,k)
 return ((1-b)*pair(j,k)+b*pair(j+1,k))*(1-d)+((1-b)*pair(j,k+1)+b*pair(j+1,k+1))*d
}
function crags(stamp){
 const R=rng(96574)
 // A low bank with several distinct raised rocks, set back in clusters.
 for(let j=0;j<13;j++){
   const x=-21.165+j*3.53,z=1.02+sin(j*1.349)*1.219
   const H=[2.514,3.442,4.079,6.457,4.125,5.415,4.573,6.681,4.859,4.371,5.849,3.248,2.919][j]
   stamp(x,.38,z,3.198+.761*R(),1.189+.414*R(),3.01+.761*R(),.192*R())
   for(let t of [-1,1]){
      const U=x+t*(1.144+.124*R()),w=1.024+.416*R(),Y=H*(.726+.417*R())
      const dx=R()*.544-.229
      stamp(U,Y*.391,z,w,Y*.498,1.408+R(),dx)
      stamp(U+.466*dx*Y,Y*.757,z-.343,w*.894,Y*.218,1.813+R()*.893,-dx*.51)
      for(let k=0;k<7;k++){
         const X=U+R()*1.557-.774,V=Y*(.168+.668*R()),W=.464+.829*R()
         const D=(.496+.517*R())*(V>2.248?1.617:2.468)
         stamp(X,V,z+D*(k%2?1:-1),W,.393+R()*.479,D*.934,dx)
      }
   }
   stamp(x-.464+R(),H*.763,z+.644*R(),1.947,.729+R()*.514,1.824,R()*.33-.195)
   // A few projecting mineral pinnacles pierce the upper silhouettes.
   for(let v of [-1,1]){
      const u=x+v*(.376+.657*R())
      const o=.923+R()*.131
      stamp(u,H*o-.695,z+.714*R(),.546+.627*R(),.525+R(),.681+R()*.943,.441-R()*.792)
   }
 }
 // Rounded cavities alternate with much narrower, oblique through openings.
 for(let j=1;j<12;j++){
    const x=-21.165+j*3.53,z=1.02+sin(j*1.349)*1.219
    const wide=j===3||j===7||j===9
    stamp(x+.166,wide?2.721:2.38,z,wide?.786:.516,wide?.927:.593,6.831,.182-R()*.552,true)
    for(let k=0;k<10;k++){
       stamp(x+3.661*R()-1.83,.991+3.848*R(),z+(k%2?1:-1)*(1.47+R()*.941),.214+R()*.55,.122+R()*.571,.533+.981*R(),.521-1.12*R(),true)
    }
 }
}
export function rockery(g,{field=crags,box=[-26.19,-.72,-5.962,52.3,10.21,14.233],steps=[1.262,.528,.279],tint=0xb7aa94,rough=1,shape=null}={}){
 const L=g.level,step=steps[Math.min(2,L)]
 const [X,Y,Z,W,H,D]=box
 const nx=ceil(W/step)+1,ny=ceil(H/step)+1,nz=ceil(D/step)+1
 const dy=nx,dz=ny*nx,n=nx*ny*nz
 const V=new Float32Array(n).fill(2)
 const make=(a,b,c,w,h,d,tilt,cut=false)=>{
   const q=abs(h*tilt)+w+.636
   const start=max(1,floor((a-q-X)/step)),end=min(nx-2,ceil((a+q-X)/step))
   const low=max(1,floor((b-h-.65-Y)/step)),high=min(ny-2,ceil((b+h+.65-Y)/step))
   const near=max(1,floor((c-d-.65-Z)/step)),far=min(nz-2,ceil((c+d+.65-Z)/step))
   const I=min(w,h,d)
   for(let k=near;k<=far;k++){
     const z=(Z+k*step-c)/d
     for(let j=low;j<=high;j++){
       const y=Y+j*step-b
       const J=y/h,offset=j*dy+k*dz
       let A=a+tilt*y+X*-1
       const sum=z*z+J*J
       for(let i=start;i<=end;i++){
         const index=offset+i,x=(i*step-A)/w
         const distance=(sqrt(sum+x*x)-1)*I
         if(cut)V[index]=max(-distance,V[index])
         else V[index]=min(V[index],distance)
       }
     }
   }
 }
 field(make)
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
   const index=k*dz+j*dy+i
   if(abs(V[index])>.801)continue
   const x=X+i*step,y=Y+j*step,z=Z+k*step
   const a=noise(.961*x,1.239*y,.976*z)
   const b=noise(2.39*x+9,y*1.912+.72*a,z*2.17)
   const c=noise(4.102*x,5.266*y,4.19*z)
   const band=sin(7.06*y+x*.883+z*.491+2.467*a)
   V[index]+=rough*(.244*a+.163*b+.085*c+.094*band+.043)
 }
 if(shape)for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
   const a=k*dz+j*dy+i
   V[a]=shape(X+i*step,Y+j*step,Z+k*step,V[a],step,i,j,k)
 }
 // Retain only components that have a path down into the bank. The
 // smallest isolated chips otherwise survive as unsupported triangles.
 const reached=new Uint8Array(n),fifo=new Uint32Array(n)
 let count=0
 for(let k=1;k<nz-1;k++)for(let i=1;i<nx-1;i++){
   const at=k*dz+i+max(1,round(-Y/step))*dy
   if(V[at]<0){reached[at]=1;fifo[count++]=at}
 }
 const jump=[1,-1,dy,-dy,dz,-dz]
 for(let p=0;p<count;p++){
   const a=fifo[p]
   for(let j=0;j<6;j++){
     const b=a+jump[j]
     if(!reached[b]&&V[b]<0){reached[b]=1;fifo[count++]=b}
   }
 }
 for(let i=0;i<n;i++)if(V[i]<0&&!reached[i])V[i]=.062
 // Average all edge crossings in a cell. Centre differences provide
 // normals at either end so a sloping cavity has true interior light.
 const corners=[0,1,dy,dy+1,dz,dz+1,dz+dy,dz+dy+1]
 // A quad references at most one previous z layer. A two-slice ring
 // bounds the number of live point arrays on a close-up of Duixiu Shan.
 const stride=[1,dy,dz],size=2*dz,points=new Array(size)
 const patch=[0,0,1,1],tones=[0,0,0,0],normals=[null,null,null,null]
 const value=(i,v)=>V[clamp(i+v,0,n-1)]??V[i]
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const a=k*dz+j*dy+i
    let mask=0
    for(let m=0;m<8;m++)if(V[a+corners[m]]<0)mask|=1<<m
    if(mask===255||mask===0){points[a%size]=null;continue}
    let count=0,x=0,y=0,z=0,u=0,v=0,w=0
    for(const [left,right] of edges){
       const l=a+corners[left],r=a+corners[right]
       if((V[l]<0)===(V[r]<0))continue
       const t=V[l]/(V[l]-V[r])
       const B=1.-t
       x+=(left&1)*B+(right&1)*t
       y+=((left>>1)&1)*B+((right>>1)&1)*t
       z+=(left>>2)*B+(right>>2)*t
       u+=B*(value(l,1)-value(l,-1))+t*(value(r,1)-value(r,-1))
       v+=B*(value(l,dy)-value(l,-dy))+t*(value(r,dy)-value(r,-dy))
       w+=B*(value(l,dz)-value(l,-dz))+t*(value(r,dz)-value(r,-dz))
       count++
    }
    const Q=[X+(i+x/count)*step,Y+(j+y/count)*step,Z+(k+z/count)*step]
    const N=norm([u,v,w])
    const h=noise(Q[0]*.698,Q[1]*.728,Q[2]*.732)
    const tone=clamp(.843+.139*h+N[1]*.146+Q[1]*.017,.483,1.123)
    const A={p:Q,n:N,c:tone}
    points[a%size]=A
    for(let t=0;t<3;t++){
       if((mask&1)===((mask>>(1<<t))&1))continue
       const [x,y]=axes[t],B=points[(a-stride[x])%size],C=points[(a-stride[x]-stride[y])%size],D=points[(a-stride[y])%size]
       if(!(B&&C&&D))continue
       tones[0]=tone;tones[1]=B.c;tones[2]=C.c;tones[3]=D.c
       normals[0]=N;normals[1]=B.n;normals[2]=C.n;normals[3]=D.n
       g.quad(A.p,B.p,C.p,D.p,tint,L?M.karst:M.plain,patch,tones,normals)
    }
 }
}
