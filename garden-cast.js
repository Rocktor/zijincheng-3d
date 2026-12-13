// The large castings are lazy, share one mesh across the facing pair,
// and can be inspected from all sides. The height, width and length in
// the catalogue refer to the metal alone. The xiezhi's quoted 35 cm
// is used at the trunk. The span across both paws is a photographic fit.
import {M} from './geometry.js'
import {readStone} from './bridge-lions.js'
import {resource} from './resource.js'

const version={chengguang:'9c9df3650dc1',xiezhi:'1cae098be4e0'}
const pending=new Map(),available=new Map(),subscribed=new Set()

// Keep one dense pair of float64 streams per casting. The camera can
// leave and revisit the garden without retaining an entire decompressed
// response or hundreds of thousands of tiny JS point arrays.
function triples(a){
  return Array.from({length:a.length/3},(_,i)=>[a[3*i],a[3*i+1],a[3*i+2]])
}
export function decodeCast(bytes,key){
 const pair=readStone(bytes)
 if(pair.length!==2)throw Error('bronze levels')
 const size=key==='chengguang'?[.8,1.1,1.6]:[.69,1.35,1.3]
 const result=pair.map(({xyz,normal:N,ao,index,N:n})=>{
   const scale=[],offset=[],pts=new Float64Array(3*n),dir=new Float64Array(3*n)
   for(let j=0;j<3;j++){
     let low=Infinity,high=-Infinity
     for(const x of xyz[j]){if(x<low)low=x;if(x>high)high=x}
     scale.push(size[j]/(high-low))
     offset.push(-(j===1?low:(low+high)/2))
   }
   for(let i=0;i<n;i++){
     const u=i*3
     for(let j=0;j<3;j++)pts[u+j]=(xyz[j][i]+offset[j])*scale[j]
     const x=N[i]/scale[0],y=N[i+n]/scale[1],z=N[i+2*n]/scale[2],d=Math.hypot(x,y,z)||1
     dir[u]=x/d;dir[u+1]=y/d;dir[u+2]=z/d
   }
   // ao is a slice into the original decompressed packet.
   return {pts,dir,ao:ao.slice(),index}
 })
 available.set(key,result)
 // Preserve the vector view for catalogue and geometry checks. The
 // runtime never requests it and only keeps the packed streams above.
 return result.map(({pts,dir,ao,index})=>({
   get points(){return triples(pts)},get normals(){return triples(dir)},ao,index
 }))
}
export function bronzeMesh(g,l,key){
 const levels=available.get(key)
 if(!l||!levels)return false
 g.casting=key
 const {pts,dir,ao,index}=levels[l>2?1:0]
 const p=[0,0,0],normal=[0,0,0]
 const local=key==='chengguang'?0xe1b459:0xd1a456
 for(let t=0;t<index.length;t+=3){
   g.ensure()
   for(let u=t;u<t+3;u++){
      const i=index[u],q=i*3
      p[0]=pts[q];p[1]=pts[q+1];p[2]=pts[q+2]
      normal[0]=dir[q];normal[1]=dir[q+1];normal[2]=dir[q+2]
      const k=Math.min(1,p[1]*9)
      g.append(p,p[2],p[1],local,M.gilded,normal,ao[i]/255*(.806+.194*k))
   }
 }
 return true
}
// A direct sculpture URL starts the download in parallel with the large
// shader and texture setup. No other URL incurs this cost at start-up.
function request(name){
 if(pending.has(name)||available.has(name))return pending.get(name)
 const load=resource('./assets/'+name+'.bin?v='+version[name],async res=>{
   let bytes=await res.arrayBuffer()
   if(new DataView(bytes).getUint16(0)===0x1f8b)
     bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
   return decodeCast(bytes,name)
 }).then(()=>{pending.delete(name);return true},()=>{
   pending.set(name,null);setTimeout(()=>pending.delete(name),30000);return false
 })
 pending.set(name,load)
 return load
}
export function warmBronze(id,slug){
 if(id===45&&['kneeling','saddle','trunk','westcast'].includes(slug))return request('chengguang')
 if(id===44&&['bronze','fire','claw','profile','beard','westbeast'].includes(slug))return request('xiezhi')
}
export function trackBronzes(cam,list,world,gl,queue){
 if(cam.span>62||cam.z> -318||Math.abs(cam.x)>85)return
 for(const m of list){
   const name=m.geo.gardenCast
   if(!name||subscribed.has(name)||m.casting||!m.level)continue
   const dist=Math.hypot(cam.eye[0]-m.geo.x,cam.eye[1]-m.geo.y,cam.eye[2]-m.geo.z)
   if(cam.focal/dist<66)continue
   const promise=available.has(name)?Promise.resolve(true):request(name)
   if(!promise)continue
   subscribed.add(name)
   promise.then(ok=>{
     subscribed.delete(name)
     if(!ok)return
     for(const old of world.loaded){
       if(old.geo.gardenCast!==name||old.casting||!old.level)continue
       world.releaseBuffers(old,gl)
       world.bytes-=old.data.byteLength+(old.index?.byteLength||0)
       old.geo.cache[old.level]=null
       old.geo.key=world.serial++ // also invalidate the sun and rain depth maps
       world.loaded.delete(old)
     }
     queue()
   })
 }
}
