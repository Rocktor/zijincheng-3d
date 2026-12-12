// Surviving carved surrounds of 養性殿 and 養心殿. Registered independently.
// Relief is an estimate. The masks, head locations and open scrollwork
// follow two Commons views. See tools/frame-art.mjs and CREDITS.html.
// No additional sampler: release the room chart when moving outdoors.
import {M,norm} from './geometry.js'
const {min,max,exp,abs,sqrt}=Math
import {borders} from './framechips.js'
const plates=new Map(),sketches=new Map()
function outline(id){
 if(!sketches.has(id)){
   const data=atob(borders[id])
   const pixels=new Uint8Array(64*78*4)
   for(let k=0;k<64*78;k++)pixels[k*4+1]=[0,92,133,173][(data.charCodeAt(k>>2)>>(2*(k&3)))&3]
   decodeBorder(id,pixels,64)
 }
 return sketches.get(id)
}
export const plateRegion=id=>id===34?5:id===19?6:0
export function loadBorder(gpu,world,img,region){
 const id=region===5?34:19
 if(plates.has(id))return
 const canvas=document.createElement('canvas')
 canvas.width=192;canvas.height=234
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,0,0,192,234)
 decodeBorder(id,ctx.getImageData(0,0,192,234).data)
 // Evict only the proxy on this building. Door, tablet field and the
 // entire group of adjacent structures keep their GPU allocations.
 for(const m of world.loaded)if(m.geo.tablet?.i===id&&m.level>1){
   world.loaded.delete(m)
   world.bytes-=m.data.byteLength
   m.geo.cache[m.level]=null
   if(m.buffer){gpu.gl.deleteBuffer(m.buffer);gpu.gl.deleteVertexArray(m.vao)}
 }
}
const crowns=[
 [483,214,70,76,.073],[339,237,54,40,.069],[628,248,56,41,.071],
 [263,481,72,44,.084],[740,481,59,45,.082],[258,707,56,54,.061],
 [733,709,57,45,.082],[417,831,61,33,.072],[564,831,61,36,.073],
 [477,877,42,34,.028],[167,507,58,272,.012],[773,519,48,267,.019]
]
const relief=[
 [521,170,58,48,.063],[208,485,51,133,.014],[841,497,52,126,.016],
 [226,326,54,55,.024],[820,311,46,43,.027],[212,954,86,58,.038],
 [827,931,89,58,.032],[516,1002,96,46,.048],[144,139,81,59,.021],
 [939,174,65,53,.023]
]
export function decodeBorder(id,pixels,N=192){
 if(pixels.length!==N*(N*39/32)*4)throw Error('Invalid carving grid')
 const gold=id===34
 const plane=new Uint8Array(pixels.length/4),depth=new Float32Array(plane.length)
 for(let j=0;j<plane.length;j++){
   const x=(j%N+.5)/N*1024,y=(Math.floor(j/N)+.5)/N*1024
   const t=pixels[j*4+1]
   if(t<30||gold&&x>383&&x<605&&y>311&&y<393)continue
   plane[j]=Math.max(0,Math.min(255,(t-29)*(gold?3.64:3.16)))
   let d=gold?.022:.012
   for(let [a,b,r,s,h] of gold?crowns:relief){
     const k=((x-a)/r)**2+((y-b)/s)**2
     if(k<5.5)d+=h*exp(-k)
   }
   if(gold){
     // Recess the two top wings and the two pendent ends. The bottom
     // cross rail continues in front of the pendants.
     if(x<183||x>794)d-=.056*min(1,max(0,(307-y)/77))
     d-=.054*min(1,max(0,(y-893)/81))
   }
   depth[j]=d+(t-92)*(gold?.000137:.000172)
 }
 const target=N===64?sketches:plates
 target.set(id,{plane,depth,N})
}
// A clipped folded surface. Its rim and the edges of every pierced
// opening turn back to the wood substrate along the same isocontour.
export function carvedBorder(g,l,id,w,h){
 if(!borders[id])return false
 const book=l>=2&&plates.get(id)||outline(id)
 const gold=id===34
 const [X,Y,A,B]=gold?[307,308,410,536]:[274,268,485,679]
 const W=book.N===64?(l?64:32):l===3?192:96,H=W*39/32,d=min(w,h),material=l?M.surround:M.plain
 const {plane,depth,N}=book,vertices=[],step=N/W
 const dx=1024*w/(W*A),dy=1248*h/(H*B),cut=112.5
 const red=gold?0xb7321b:0x98564a
 const edge=gold?0xac6127:0x624a3b
 const back=gold?-.105*d:-.084*d
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const at=i*step+j*N*step,u=(i+.5)/W,v=(j+.5)/H
   const x=(u*1024-X)/A-.5,y=.5-(v*1248-Y)/B
   const a=plane[at]
   let n=[0,0,1],z=depth[at]
   if(a>cut){
     const q=t=>plane[at+t]>cut?depth[at+t]:z-.002
     const r=step*N
     n=norm([.31*d*(q(-step)-q(step))/dx,.31*d*(q(r)-q(-r))/dy,1])
   }
   vertices.push({a,u,v,n,p:[w*x,h*y,z*d]})
 }
 const intersect=(a,b)=>{
   const t=(cut-a.a)/(b.a-a.a),k=1-t,inside=a.a>cut?a:b
   return {u:a.u*k+b.u*t,v:a.v*k+b.v*t,n:inside.n,
      p:[a.p[0]*k+b.p[0]*t,a.p[1]*k+b.p[1]*t,inside.p[2]-.004*d]}
 }
 const tone=gold?0xdba342:0x908379
 function skin(a,b,c){
   g.tri(a.p,b.p,c.p,tone,material,[a.u,a.v,b.u,b.v,c.u,c.v],1,[a.n,b.n,c.n])
 }
 function turned(a,b){
   const lower=(p,z)=>[p[0],p[1],z]
   const A=lower(a.p,back),B=lower(b.p,back)
   const X=lower(a.p,a.p[2]-.016*d),Y=lower(b.p,b.p[2]-.016*d)
   g.quad(a.p,b.p,Y,X,edge,M.foil,undefined,.899)
   g.quad(X,Y,B,A,red,M.vermilion,undefined,.854)
 }
 const trim=(a,b,c)=>{
   const x=a.a>cut,y=b.a>cut,z=c.a>cut
   if(x&&y&&z){skin(a,b,c);return}
   if(!x&&!y&&!z)return
   // Rotate into an equivalent order with the lone vertex first.
   if(y!==z)return x===y?trim(c,a,b):trim(b,c,a)
   const f=intersect(a,b),t=intersect(a,c)
   if(x){skin(a,f,t);turned(f,t)}
   else{skin(f,b,c);skin(c,t,f);turned(t,f)}
 }
 for(let j=1;j<H;j++)for(let i=1;i<W;i++){
   const k=j*W+i,a=vertices[k-1-W],b=vertices[k-W],c=vertices[k],e=vertices[k-1]
   if(a.a<=cut&&b.a<=cut&&c.a<=cut&&e.a<=cut)continue
   trim(a,b,c);trim(c,e,a)
 }
 return true
}
