// Shared offline silhouette tracer for architectural inscriptions.
// Input values are signed distances from a local ink threshold.
import earcut from 'earcut'
const {floor,min,max,round,abs}=Math
const clamp=(x,m=0,M=1)=>max(m,min(x,M))
export {area,cast,iso,soften,encode}
function soften(field,w,h,sigma){
 if(!sigma)return field
 const scratch=new Float32Array(w*h),k=Math.ceil(sigma*2.7),weights=[]
 let total=0
 for(let i=-k;i<=k;i++)total+=(weights[i+k]=Math.exp(-.5*i*i/sigma**2))
 const blur=(a,b,W,H)=>{
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     let sum=0
     for(let t=-k;t<=k;t++)sum+=a[y*W+clamp(x+t,0,W-1)]*weights[k+t]
     b[x*H+y]=sum/total
   }
 }
 blur(field,scratch,w,h)
 blur(scratch,field,h,w)
 return field
}
function iso(arr,w,h){
 const graph=new Map()
 const edge=(a,b)=>{
   if(graph.has(a))graph.get(a).push(b)
   else graph.set(a,[b])
 }
 const link=(a,b)=>{edge(a,b);edge(b,a)}
 for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){
   const j=y*w+x,a=arr[j],b=arr[j+1],c=arr[j+w+1],d=arr[j+w]
   const p=a>0,q=b>0,r=c>0,s=d>0
   if(p===q&&q===r&&r===s)continue
   const links=[]
   if(p!==q)links.push(j*2)
   if(q!==r)links.push(j*2+3)
   if(r!==s)links.push((j+w)*2)
   if(s!==p)links.push(j*2+1)
   if(links.length===4){
     if(p===(a+b+c+d>0))link(links[0],links[1]),link(links[2],links[3])
     else link(links[0],links[3]),link(links[1],links[2])
   }else link(links[0],links[1])
 }
 function point(k){
   const o=k>>1,z=k%2,f=arr[o]/(arr[o]-arr[o+(z?w:1)])
   return [o%w+(z?0:f),floor(o/w)+(z?f:0)]
 }
 const loops=[]
 for(const start of graph.keys()){
   const track=[]
   let k=start,last=-1
   do{
     if(!graph.has(k))throw Error('Open contour at edge')
     const [a,b]=graph.get(k)
     graph.delete(k);track.push(point(k))
     last===a?(last=k,k=b):(last=k,k=a)
   }while(k!==start)
   loops.push(track)
 }
 return loops
}
const area=r=>r.reduce((sum,[x,y],i)=>{
 const [u,v]=r[(i+1)%r.length];return sum+x*v-u*y
},0)/2
function simplify(points,eps=.784){
 // Smooth just the sub-pixel sampling marks before fitting the outline.
 const n=points.length
 const ring=points.map(([x,y],i)=>{
   const a=points[(i+n-1)%n],b=points[(i+1)%n]
   return [(a[0]+3*x+b[0])/5,(a[1]+3*y+b[1])/5]
 })
 ring.push(ring[0])
 const keep=[]
 function visit(i,j){
   const [x,y]=ring[i],[X,Y]=ring[j],a=X-x,b=Y-y,d=a*a+b*b
   let k=-1,m=eps**2
   for(let p=i+1;p<j;p++){
     const u=ring[p][0]-x,v=ring[p][1]-y,s=d===0?0:clamp((a*u+b*v)/d)
     const off=(u-a*s)**2+(v-b*s)**2
     if(off>m){k=p;m=off}
   }
   if(k<0){keep.push(ring[i]);return}
   visit(i,k);visit(k,j)
 }
 visit(0,n);return keep
}
function contains(path,[x,y]){
 let inside=false
 for(let i=0,j=path.length-1;i<path.length;j=i++){
   const [u,v]=path[i],[U,V]=path[j]
   if((v>y)!==(V>y)&&x<(U-u)*(y-v)/(V-v)+u)inside=!inside
 }
 return inside
}
function cast(loops,w,h,threshold=18,id){
  const nodes=loops.filter(a=>abs(area(a))>threshold).map(a=>simplify(a,id>=300?.269:.784))
    .map(path=>({path,a:abs(area(path)),filled:true,holes:[]}))
    .filter(a=>a.path.length>=3&&a.a>threshold*.743)
    .sort((a,b)=>b.a-a.a)
  const result=[]
  for(let j=0;j<nodes.length;j++){
    const obj=nodes[j]
    for(let k=j-1;k>=0;k--)if(contains(nodes[k].path,obj.path[0])){
      obj.filled=!nodes[k].filled
      if(!obj.filled)nodes[k].holes.push(obj.path)
      break
    }
  }
  for(const {path,holes,filled} of nodes){
    if(!filled)continue
    const xy=[],count=[],offsets=[]
    for(let [index,r] of [path,...holes].entries()){
      if((area(r)>0)!==(index===0))r.reverse()
      if(index)offsets.push(xy.length/2)
      count.push(r.length)
      for(const [x,y] of r)xy.push(round(65535*clamp(x/(w-1))),round(65535*clamp(y/(h-1))))
    }
    const caps=earcut(xy,offsets,2)
    if(!caps.length)continue
    result.push({count,xy,caps})
  }
  return result
}
function encode(list){
 const data=[0x4A5A,1,list.length]
 for(const [i,paths] of list){
   data.push(i,paths.length)
   for(const {count,xy,caps} of paths)data.push(count.length,caps.length,...count,...xy,...caps)
 }
 if(data.some(x=>!Number.isInteger(x)||x<0||x>65535))throw Error('Out-of-range glyph vertex')
 const bytes=Buffer.alloc(data.length*2)
 data.forEach((v,i)=>bytes.writeUInt16LE(v,i*2))
 return bytes
}
