// The real scene, camera, walker and hardware GPU submission path with
// WebGL commands counted rather than executed. Timings are JS ONLY.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {existsSync} from 'node:fs'
import {pathToFileURL,fileURLToPath} from 'node:url'
const [profile='desktop',source=fileURLToPath(new URL('../../../',import.meta.url)),output]=process.argv.slice(2)
if(!['desktop','mobile','gate'].includes(profile))throw Error('Usage: node replay.mjs desktop|mobile|gate [project folder] [new.json]')
const root=existsSync(join(source,'dist','model.js'))?join(source,'dist'):source
if(!existsSync(join(root,'model.js')))throw Error('Cannot find model.js in the specified project.')
const dir=pathToFileURL(resolve(root)+'/')
const low=profile!=='desktop',w=low?390:1364,h=low?844:736,steps=low?28:44,mode='verify'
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
const gl=new Proxy({
 createBuffer:()=>({}),createVertexArray:()=>({}),drawElements:(m,n)=>record(n),drawArrays:(m,f,n)=>record(n),
 bufferData:(t,data)=>{rec.upload+=data.byteLength},bindFramebuffer:(f,to)=>{layer=to||'other'}
},{get:(o,k)=>o[k]||noop})
const shader={u:{}},gpu=Object.assign(Object.create(GPU.prototype),{
 canvas:{},gl,low,memory:low?53e6:88e6,res:low?1536:2048,depth:shader,leafDepth:shader,main:shader,reflected:shader,sky:shader,finish:shader,
 dusk:0,ramps:[1,1,1,1,1],region:[0,0,1],skies:[{},{}],fb:'shadow',
 overhead:{fb:'roof',size:1024},target:(name,w,h)=>({w,h,fb:name})
})
const make=world.mesh
world.mesh=function(g,l){
 const missed=!g.cache[l],t=missed&&performance.now(),m=make.call(this,g,l)
 if(missed){const ms=performance.now()-t;if(profile==='gate'&&ms>.4)(rec.cold??=[]).push([g.name,l,round(ms),MB(m.data.buffer.byteLength)]);rec.created++;rec.newBytes+=m.data.buffer.byteLength}
 return m
}
const evict=world.evict
world.evict=function(fn,limit){
 evict.call(this,m=>{rec.freed+=m.data.buffer.byteLength;fn(m)},limit)
}
const quant=(rs,k,q)=>rs.map(r=>r[k]).sort((a,b)=>a-b)[Math.ceil(rs.length*q)-1]
const trace=[],log=[]
const route=[[3,0],[10,0],[10,1],[10,4],[44,0]]
if(profile==='gate')route.push([44,0],[44,0])
else {
 route.push([10,-1],[52,0],[54,0],[10,0],[3,0])
 if(!low)route.push([10,0],[3,0])
}
const MB=n=>Math.round(n/1e4)/100
const round=n=>Math.round(n*100)/100
for(const [id,j] of route){
 const walk=j===-1?new Pedestrian(world):null
 const rows=[]
 let base
 for(let i=0;i<=steps;i++){
   rec={i,created:0,newBytes:0,freed:0,upload:0,draws:0,triangles:0,shadow:0,reflection:0,output:0,roof:0,other:0}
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
   rec.ms=round(performance.now()-start);rec.prep=round(mark-start)
   rec.resident=MB(world.bytes);rec.meshes=visible.length
   rec.active=MB(visible.reduce((n,m)=>n+m.data.buffer.byteLength,0))
   rec.source=visible.reduce((n,m)=>n+(m.index?m.index.length/3:m.data.length/21),0)
   rec.vertices=visible.reduce((n,m)=>n+m.data.length/7,0)
   rec.buffer=MB([...world.loaded].reduce((n,m)=>n+(m.buffer?m.data.buffer.byteLength:0),0))
   if(world.bytes!==[...world.loaded].reduce((n,m)=>n+m.data.buffer.byteLength,0))throw Error('memory accounting')
   if(!i){
     rec.eye=cam.eye.map(round);rec.span=round(cam.span)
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
if(output)writeFileSync(output,JSON.stringify({site,w,h,steps,mode,log,trace})+'\n',{flag:'wx'})
