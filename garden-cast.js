// The large castings are lazy, share one mesh across the facing pair,
// and can be inspected from all sides. The height, width and length in
// the catalogue are applied to the metal alone, never to its support.
import {M,norm} from './geometry.js'
import {readStone} from './bridge-lions.js'
import {resource} from './resource.js'

const version={chengguang:'9c9df3650dc1'}
const pending=new Map(),available=new Map()

export function decodeCast(bytes,key){
 const pair=readStone(bytes)
 if(pair.length!==2)throw Error('bronze levels')
 const size=key==='chengguang'?[.8,1.1,1.6]:[.35,1.35,1.3]
 const result=pair.map(({xyz,normal:N,ao,index,N:n})=>{
   const scale=[],offset=[],points=[],normals=[]
   for(let j=0;j<3;j++){
     let low=Infinity,high=-Infinity
     for(const x of xyz[j]){if(x<low)low=x;if(x>high)high=x}
     scale.push(size[j]/(high-low))
     offset.push(-(j===1?low:(low+high)/2))
   }
   for(let i=0;i<n;i++){
     points.push(xyz.map((a,j)=>(a[i]+offset[j])*scale[j]))
     normals.push(norm([N[i]/scale[0],N[i+n]/scale[1],N[i+2*n]/scale[2]]))
   }
   return {points,normals,ao,index}
 })
 available.set(key,result)
 return result
}
export function bronzeMesh(g,l,key){
 const levels=available.get(key)
 if(!l||!levels)return false
 const {points:pts,normals,ao,index}=levels[l>2?1:0]
 const local=key==='chengguang'?0xe1b459:0xd1a456
 for(let t=0;t<index.length;t+=3){
   g.ensure()
   for(let u=t;u<t+3;u++){
      const i=index[u],p=pts[i],k=Math.min(1,p[1]*9)
      g.append(p,p[2],p[1],local,M.gilded,normals[i],ao[i]/255*(.806+.194*k))
   }
 }
 return true
}
export function trackBronzes(cam,list,world,gl,queue){
 if(cam.span>62||cam.z> -318||Math.abs(cam.x)>85)return
 for(const m of list){
   const name=m.geo.gardenCast
   if(!name||pending.has(name)||available.has(name)||!m.level)continue
   const dist=Math.hypot(cam.eye[0]-m.geo.x,cam.eye[1]-m.geo.y,cam.eye[2]-m.geo.z)
   if(cam.focal/dist<66)continue
   const read=resource('./assets/'+name+'.bin?v='+version[name],async res=>{
     let a=await res.arrayBuffer()
     if(new DataView(a).getUint16(0)===0x1f8b)
       a=await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
     return decodeCast(a,name)
   })
   pending.set(name,read)
   read.then(()=>{
     pending.delete(name)
     for(const old of world.loaded){
       if(old.geo.gardenCast!==name||!old.level)continue
       if(gl&&old.buffer){gl.deleteBuffer(old.buffer);gl.deleteVertexArray(old.vao)}
       world.bytes-=old.data.byteLength
       old.geo.cache[old.level]=null
       world.loaded.delete(old)
     }
     queue()
   },()=>{pending.set(name,null);setTimeout(()=>pending.delete(name),30000)})
 }
}
