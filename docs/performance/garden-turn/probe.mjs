// The real scene, camera, walker and hardware GPU submission path with
// WebGL commands counted rather than executed. Timings are JS ONLY.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {existsSync} from 'node:fs'
import {pathToFileURL,fileURLToPath} from 'node:url'
const [profile='desktop',source=fileURLToPath(new URL('../../../',import.meta.url)),output]=process.argv.slice(2)
if(!['desktop','mobile','gate','walk','repeat','landscape','rotate','wide-motion','limited','turn-phone','turn-small','turn-desk','turn-known','turn-unknown','turn-min'].includes(profile))throw Error('Usage: node probe.mjs PROFILE [project folder] [new.json]. See README.md for profiles.')
const root=existsSync(join(source,'dist','model.js'))?join(source,'dist'):source
if(!existsSync(join(root,'model.js')))throw Error('Cannot find model.js in the specified project.')
const dir=pathToFileURL(resolve(root)+'/')
const turn=profile==='wide-motion'||profile.startsWith('turn-')
const ram=profile==='limited'||profile==='turn-min'?2:profile==='turn-small'||profile==='turn-known'?4:profile==='turn-unknown'?undefined:8
const landscape=['landscape','rotate','wide-motion','limited','turn-known','turn-unknown','turn-min'].includes(profile)
const low=profile!=='desktop'&&profile!=='turn-desk',steps=turn?138:low?28:44,mode=process.env.PROBE_FAST==='1'?'timing':'verify'
let w=landscape?844:low?390:1364,h=landscape?390:low?844:736
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{deviceMemory:ram}})
const site=existsSync(new URL('indexed.js',dir))?'indexed':'baseline'
globalThis.devicePixelRatio=low?2:1
const load=name=>import(new URL(name+'.js',dir))
const {build}=await load('model'),{GPU}=await load('webgl'),{aim,views}=await load('shots')
const {camera,raycast}=await load('scene'),{Pedestrian}=await load('walk')
const {decodeCast}=await load('garden-cast')
const {unpack}=site==='indexed'?await load('indexed'):{}
const world=build(JSON.parse(readFileSync(new URL('plan.json',dir))))
world.indexed=site!=='baseline'&&mode!=='raw'
for(const key of ['xiezhi','chengguang']){
 const a=gunzipSync(readFileSync(new URL('assets/'+key+'.bin',dir)))
 decodeCast(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),key)
}
let rec,layer='other'
const record=n=>{rec.draws++;rec[layer]+=n/3;rec.triangles+=n/3}
const noop=()=>{}
const buffers=new Set(),arrays=new Set()
let boundBytes=0, targetVertex, targetIndex
const makeHandle=set=>{const b={};set.add(b);return b}
const gl=new Proxy({
 ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,
 createBuffer:()=>makeHandle(buffers),createVertexArray:()=>makeHandle(arrays),
 deleteBuffer:b=>{if(!buffers.delete(b))throw Error('repeated gl.deleteBuffer');boundBytes-=b.bytes||0},
 deleteVertexArray:v=>{if(!arrays.delete(v))throw Error('repeated gl.deleteVertexArray')},
 bindBuffer:(t,b)=>{if(t===1)targetVertex=b;else if(t===2)targetIndex=b},
 drawElements:(m,n)=>record(n),drawArrays:(m,f,n)=>record(n),
 bufferData:(t,data)=>{const b=t===1?targetVertex:targetIndex
   if(!buffers.has(b))throw Error('missing buffer')
   boundBytes+=data.byteLength-(b.bytes||0);b.bytes=data.byteLength;rec.upload+=data.byteLength
 },bindFramebuffer:(f,to)=>{layer=to||'other'}
},{get:(o,k)=>o[k]||noop})
const shader={u:{}},gpu=Object.assign(Object.create(GPU.prototype),{
 canvas:{},gl,low,memory:low?53e6:88e6,res:low?1536:2048,depth:shader,leafDepth:shader,main:shader,reflected:shader,sky:shader,finish:shader,
 dusk:0,ramps:[1,1,1,1,1],region:[0,0,1],skies:[{},{}],fb:'shadow',
 overhead:{fb:'roof',size:1024},target:(name,w,h)=>({w,h,fb:name})
})
// Child keys are allocated again when a parent is evicted, so identify
// each by its stable root object and the parent level/child slot chain.
function identity(g){
 const h=g.host
 return h?identity(h.geo)+'/'+h.level+'#'+h.pieces.indexOf(g):String(g.key)
}
const make=world.mesh
let seen
world.mesh=function(g,l){
 const missed=!g.cache[l],t=missed&&performance.now(),m=make.call(this,g,l)
 if(missed){
   const k=identity(g)+'@'+l
   if(seen.has(k)){
     rec.rebuilt++;rec.rebuildBytes+=m.data.buffer.byteLength
     if(m.data.byteLength>1e5)(rec.largeRebuilds??=[]).push([g.name,l,m.data.buffer.byteLength])
   }
   seen.add(k)
   const ms=performance.now()-t;if(profile==='gate'&&ms>.4)(rec.cold??=[]).push([g.name,l,round(ms),MB(m.data.buffer.byteLength)]);rec.created++;rec.newBytes+=m.data.buffer.byteLength}
 return m
}
const evict=world.evict
world.evict=function(fn,limit){
 evict.call(this,m=>{rec.freed+=m.data.buffer.byteLength;fn(m)},limit)
}
const quant=(rs,k,q)=>rs.map(r=>r[k]).sort((a,b)=>a-b)[Math.ceil(rs.length*q)-1]
// The renderer's data and index share one exact-size allocation. Name
// and parent identity also cover the owner used by the picking code.
const cache=new WeakMap()
function signature(m){
 let hash=cache.get(m)
 if(!hash){
   const h=createHash('sha256')
   h.update(JSON.stringify([identity(m.geo),m.geo.name,m.geo.id,m.level,m.data.length,m.index?.length,m.index?.pages]))
   h.update(new Uint8Array(m.data.buffer))
   if(m.index?.bases)h.update(m.index.bases)
   hash=h.digest('hex')
   cache.set(m,hash)
 }
 return hash
}
const trace=[],log=[]
const route=[[3,0],[10,0],[10,1],[10,4],[44,0]]
if(profile==='walk')route.splice(0,route.length,[10,-1],[10,-1],[10,-1],[10,0],[44,0],[10,-1],[3,0])
else if(turn)route.splice(0,route.length,[10,-1],[10,-1])
else if(profile==='rotate')route.splice(0,route.length,[10,-1],[10,-1],[10,-1],[10,-1],[10,-1],[3,0])
else if(profile==='repeat'||landscape)route.splice(0,route.length,[10,-1],[10,-1],[10,-1],[10,-1],[10,-1])
else if(profile==='gate')route.push([44,0],[44,0])
else {
 route.push([10,-1],[52,0],[54,0],[10,0],[3,0])
 if(!low)route.push([10,0],[3,0])
}
const MB=n=>Math.round(n/1e4)/100
const round=n=>Math.round(n*100)/100
for(const [id,j] of route){
 if(profile==='rotate'){
  const wide=[1,2,3].includes(trace.length)
  w=wide?844:390;h=wide?390:844
 }
 seen=new Set()
 const walk=j===-1?new Pedestrian(world):null
 const rows=[]
 let base
 for(let i=0;i<=steps;i++){
   rec={i,w,h,created:0,rebuilt:0,rebuildBytes:0,newBytes:0,freed:0,upload:0,draws:0,triangles:0,shadow:0,reflection:0,output:0,roof:0,other:0}
   const start=performance.now()
   if(!i){
     if(walk){if(!walk.start(id))throw Error('Invalid walk')}
     else base=aim(id,j,w,h,world)
   }
   const t=2*Math.PI*i/steps
   if(walk&&i){walk.turn((turn?.071:.008)*Math.cos(t),.003*Math.sin(t));walk.step(.013,-.055,true);walk.settle(.016)}
   const state=walk?walk.state(w,h):{...base,yaw:base.yaw+.23*Math.sin(t),pitch:base.pitch+.048*(1-Math.cos(t)),
     span:base.span*(1-.15*(1-Math.cos(t))),x:base.x+.024*base.span*Math.sin(t*2)}
   const cam=camera(state,w,h),visible=world.visible(cam)
   const mark=performance.now()
   gpu.render(world,cam,visible)
   rec.ms=round(performance.now()-start);rec.prep=round(mark-start)
   rec.resident=MB(world.bytes);rec.meshes=visible.length
   rec.active=MB(visible.reduce((n,m)=>n+m.data.buffer.byteLength,0))
   rec.source=visible.reduce((n,m)=>n+(m.index?m.index.length/3:m.data.length/21),0)
   rec.vertices=visible.reduce((n,m)=>n+m.data.length/7,0)
   rec.buffer=MB(boundBytes)
   rec.position=[...cam.eye,cam.yaw,cam.pitch,cam.lens,cam.vp,cam.span]
   if(mode==='verify'){
     const values=visible.map(signature)
     rec.order=createHash('sha256').update(values.join('')).digest('hex')
     rec.content=createHash('sha256').update(values.sort().join('')).digest('hex')
   }
   rec.gpuBuffers=buffers.size;rec.vaos=arrays.size
   const shared=new Set()
   let bytes=0,metadata=0,vaos=0
   for(const m of world.loaded){
     if(m.index?.bases)metadata+=m.index.bases.byteLength
     if(!m.buffer)continue
     vaos+=1+(m.extraVaos?.length||0)
     bytes+=m.data.byteLength
     if(m.elements&&!shared.has(m.elements)){
       shared.add(m.elements);bytes+=m.index.byteLength
       if(m.shared)metadata+=m.shared.pattern.byteLength
     }
   }
   rec.metaBytes=metadata
   if(vaos!==arrays.size||bytes!==boundBytes)throw Error('unaccounted GL object '+[vaos,arrays.size,bytes,boundBytes])
   if(world.bytes!==[...world.loaded].reduce((n,m)=>n+m.data.buffer.byteLength,0))throw Error('memory accounting')
   if(!i){
     rec.eye=cam.eye.map(round);rec.span=round(cam.span)
     rec.bufferBytes=boundBytes
     rec.activeBytes=visible.reduce((n,m)=>n+m.data.buffer.byteLength,0)
     rec.smallBuffers=new Set(visible.filter(m=>m.elements&&m.index?.length<600).map(m=>m.elements)).size
     rec.tinyVisible=visible.filter(m=>(m.index?.length??m.data.length/7)<600&&m.buffer).length
     rec.pageVaos=visible.reduce((n,m)=>n+(m.extraVaos?.length||0),0)
     rec.tally=Object.entries(visible.reduce((all,m)=>{
       const p=all[m.geo.name]??=[0,0,0,0]
       p[0]++;p[1]+=m.data.byteLength;p[2]+=m.index?.byteLength||0;p[3]+=(m.index?.length??m.data.length/7)/3
       return all
     },Object.create(null))).sort((a,b)=>(b[1][1]+b[1][2])-(a[1][1]+a[1][2])).slice(0,18)
     rec.heavy=visible.slice().sort((a,b)=>b.data.buffer.byteLength-a.data.buffer.byteLength).slice(0,10).map(m=>[m.geo.name,m.level,(m.index?m.index.length/3:m.data.length/21),MB(m.data.buffer.byteLength)])
     if(mode==='verify'){
       const hash=createHash('sha256')
       for(const m of visible){
         const d=m.index?unpack(m.data,m.index):m.data
         hash.update(new Uint8Array(d.buffer,d.byteOffset,d.byteLength))
       }
       rec.hash=hash.digest('hex')
       rec.hits=[]
       for(const dx of [-.28,0,.28])for(const dy of [-.23,0,.23]){
         const hit=raycast(cam,visible,cam.cx+w*dx,cam.cy+h*dy)
         rec.hits.push([hit.part,hit.id,hit.distance])
       }
     }
   }
   rows.push(rec)
 }
 const a=rows[0],b=rows.slice(1)
 const line={stop:id+'/'+j,init:a.ms,m50:quant(b,'ms',.5),m95:quant(b,'ms',.95),mMax:quant(b,'ms',1),
   prep95:quant(b,'prep',.95),draw:quant(b,'draws',.5),tri:quant(b,'triangles',.5),ref:quant(b,'reflection',.5),
   verts:a.vertices,active:a.active,buf:a.buffer,peak:quant(rows,'resident',1),rebuild:MB(a.newBytes),moveMB:MB(b.reduce((n,r)=>n+r.newBytes,0)),
   churn:MB(rows.reduce((n,r)=>n+r.freed,0))}
 log.push(line);trace.push({id,j,rows})
 console.log(line.stop, 'p50 / p95 (ms)',line.m50,line.m95,'draws',line.draw,'triangles',line.tri,'active (MB)',line.active)
}
// Node has no animation loop. Exercise the same trim as page hiding
// after the last frame and check every buffer and vertex array.
const before=world.bytes
rec={freed:0}
if(existsSync(new URL('turn-cache.js',dir))){
 const {closeTurn}=await load('turn-cache')
 closeTurn(gpu,true)
}else world.evict(m=>world.releaseBuffers(m,gl),gpu.memory)
const settled={before:MB(before),after:MB(world.bytes),freed:MB(rec.freed),buffer:MB(boundBytes)}
if(before-world.bytes!==rec.freed)throw Error('idle accounting')
for(const m of world.loaded)world.releaseBuffers(m,gl)
if(boundBytes||buffers.size||arrays.size||gpu.elementPool?.some(s=>s?.size))throw Error('resource leak')
if(output)writeFileSync(output,JSON.stringify({site,w,h,steps,mode,log,trace,settled})+'\n',{flag:'wx'})

