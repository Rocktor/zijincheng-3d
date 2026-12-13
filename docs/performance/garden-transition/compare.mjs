// The real scene, camera, walker and hardware GPU submission path with
// WebGL commands counted rather than executed. Timings are JS ONLY.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {existsSync} from 'node:fs'
import {pathToFileURL,fileURLToPath} from 'node:url'
const [profile='mobile',source=fileURLToPath(new URL('../../../',import.meta.url)),output]=process.argv.slice(2)
if(!['desktop','mobile'].includes(profile))throw Error('Usage: node compare.mjs desktop|mobile [project folder] [new.json]')
const root=existsSync(join(source,'dist','model.js'))?join(source,'dist'):source
if(!existsSync(join(root,'model.js')))throw Error('Cannot find model.js in the specified project.')
const dir=pathToFileURL(resolve(root)+'/')
const low=profile!=='desktop',w=low?390:1364,h=low?844:736,steps=Number(process.env.STEPS)||(low?28:44),mode=process.env.MODE||'verify'
const site=existsSync(new URL('indexed.js',dir))?'indexed':'baseline'
globalThis.devicePixelRatio=low?2:1
const load=name=>import(new URL(name+'.js',dir))
const {build}=await load('model'),{GPU}=await load('webgl'),{aim}=await load('shots')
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
if(mode==='trace'||mode==='verify'){
 const {Mesh}=await load('geometry')
 const grow=Mesh.prototype.ensure,observed=new WeakSet()
 Mesh.prototype.ensure=function(){
   if(!this.n&&!observed.has(this.data)){observed.add(this.data);rec.blocks++;rec.allocated+=this.data.byteLength;rec.largest=Math.max(rec.largest,this.data.byteLength)}
   if(this.n+42<=this.data.length)return
   rec.grows++;rec.copied+=this.data.byteLength
   grow.call(this)
   observed.add(this.data)
   rec.blocks++;rec.allocated+=this.data.byteLength;rec.largest=Math.max(rec.largest,this.data.byteLength)
 }
}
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
const records=[],traceAll=new Map(),digest=new WeakMap(),same=new Set()
function hash(m){
 let h=digest.get(m)
 if(h)return h
 const d=m.index?unpack(m.data,m.index):m.data
 h=createHash("sha256").update(new Uint8Array(d.buffer,d.byteOffset,d.byteLength)).digest('hex')
 digest.set(m,h)
 return h
}
world.mesh=function(g,l){
 const missed=!g.cache[l],t=missed&&performance.now(),m=make.call(this,g,l)
 if(missed){
   const k=identity(g)+'@'+l
   if(seen.has(k)){
     rec.rebuilt++;rec.rebuildBytes+=m.data.buffer.byteLength
     if(m.data.byteLength>1e5)(rec.largeRebuilds??=[]).push([g.name,l,m.data.buffer.byteLength])
   }
   seen.add(k)
   const ms=performance.now()-t
   if(mode==='trace')records.push([m,k,g.name,l,Math.round(ms*1000),m.data.buffer.byteLength])
   rec.created++;rec.newBytes+=m.data.buffer.byteLength}
 return m
}
const evict=world.evict
world.evict=function(fn,limit){
 evict.call(this,m=>{rec.freed+=m.data.buffer.byteLength;fn(m)},limit)
}
const quant=(rs,k,q)=>rs.map(r=>r[k]).sort((a,b)=>a-b)[Math.ceil(rs.length*q)-1]
const trace=[],log=[]
const route=(process.env.STOPS||'3/0,10/0,10/1,44/0,10/0,10/1,44/0,3/0,10/0,44/0,10/1').split(',').map(x=>x.split('/').map(Number))
const MB=n=>Math.round(n/1e4)/100
const round=n=>Math.round(n*100)/100
for(const [id,j] of route){
 seen=new Set()
 const walk=j===-1?new Pedestrian(world):null
 const rows=[]
 let base
 for(let i=0;i<=steps;i++){
   rec={i,allocated:0,blocks:0,grows:0,copied:0,largest:0,created:0,rebuilt:0,rebuildBytes:0,newBytes:0,freed:0,upload:0,draws:0,triangles:0,shadow:0,reflection:0,output:0,roof:0,other:0}
   const start=performance.now()
   if(!i){
     if(walk){if(!walk.start(id))throw Error('Invalid walk')}
     else base=aim(id,j,w,h,world)
   }
   const t=2*Math.PI*i/steps
   if(walk&&i){walk.turn(.008*Math.cos(t),.003*Math.sin(t));walk.step(.013,-.055,true);walk.settle(.016)}
   const state=walk?walk.state(w,h):{...base,yaw:base.yaw+.23*Math.sin(t),pitch:base.pitch+.048*(1-Math.cos(t)),
     span:base.span*(1-.15*(1-Math.cos(t))),x:base.x+.024*base.span*Math.sin(t*2)}
   const cam=camera(state,w,h),visible=world.visible(cam)
   const mark=performance.now()
   gpu.render(world,cam,visible)
   if(world.frameScratch||world.buildingFrame||(world.staging?.byteLength||0)>2097152)throw Error("Retained staging after frame")
   rec.ms=round(performance.now()-start);rec.prep=round(mark-start)
   if(mode==='trace'){
     rec.cold=[]
     for(const [m,key,label,l,us,bytes] of records){
       const h=hash(m),prior=traceAll.get(h),old=same.has(key)
       rec.cold.push([key,label,l,us,bytes,old?1:0,prior??'',h.slice(0,16)])
       traceAll.set(h,key);same.add(key)
     }
     records.length=0
   }
   if(mode==='verify'||mode==='trace'){
     const H=createHash('sha256')
     for(const m of visible)H.update(hash(m))
     rec.hash=H.digest('hex')
     rec.hits=[]
     if(mode==='verify'){
       for(const dx of (i?[0]:[-.28,0,.28]))for(const dy of (i?[0]:[-.23,0,.23])){
         const hit=raycast(cam,visible,cam.cx+w*dx,cam.cy+h*dy)
         rec.hits.push([hit.part,hit.id,hit.distance])
       }
     }
   }
   rec.resident=MB(world.bytes);rec.meshes=visible.length
   rec.active=MB(visible.reduce((n,m)=>n+m.data.buffer.byteLength,0))
   rec.source=visible.reduce((n,m)=>n+(m.index?m.index.length/3:m.data.length/21),0)
   rec.vertices=visible.reduce((n,m)=>n+m.data.length/7,0)
   rec.buffer=MB(boundBytes)
   rec.position=[...cam.eye,...cam.a,...cam.b,...cam.c,cam.lens,cam.span]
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
for(const m of world.loaded)world.releaseBuffers(m,gl)
if(boundBytes||buffers.size||arrays.size||gpu.elementPool?.some(s=>s?.size))throw Error('resource leak')
if(output)writeFileSync(output,JSON.stringify({site,w,h,steps,mode,log,trace})+'\n',{flag:'wx'})
