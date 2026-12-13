// Run in Node.js 24 with two local checkouts and a fresh output directory.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
const [base,trial,out]=process.argv.slice(2)
if(!out||!trial||!base)throw Error('Use node paired.mjs previous-checkout new-checkout output-folder')
if(resolve(base)===resolve(trial))throw Error('Specify two different source folders')
mkdirSync(out,{recursive:false})
import {gunzipSync} from 'node:zlib'
import {strict as assert} from 'node:assert'
const stops=[[3,0],[10,0],[10,1],[44,0],[10,0],[10,1],[44,0],[3,0],[10,0],[44,0],[10,1]]
const clock=()=>{const {user,system}=process.threadCpuUsage();return user+system}
const round=x=>Math.round(x*1000)/1000
async function setup(site,w,h){
 const folder=existsSync(join(site,'dist','model.js'))?join(site,'dist'):site
 const root=pathToFileURL(resolve(folder)+'/')
 const {build}=await import(new URL('model.js',root))
 const {camera}=await import(new URL('scene.js',root))
 const {aim}=await import(new URL('shots.js',root))
 const {decodeCast}=await import(new URL('garden-cast.js',root))
 for(const key of ['xiezhi','chengguang']){
   const a=gunzipSync(readFileSync(new URL('assets/'+key+'.bin',root)))
   decodeCast(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),key)
 }
 const world=build(JSON.parse(readFileSync(new URL('plan.json',root))))
 world.indexed=true
 let base,visited=false
 const budget=w<700?53e6:88e6
 return (id,j,i,t)=>{
   const wall=performance.now(),start=clock()
   if(!i)base=aim(id,j,w,h,world)
   const state={...base,yaw:base.yaw+.23*Math.sin(t),pitch:base.pitch+.048*(1-Math.cos(t)),
      span:base.span*(1-.15*(1-Math.cos(t))),x:base.x+.024*base.span*Math.sin(t*2)}
   const cam=camera(state,w,h),a=world.visible(cam)
   const cpu=clock()-start,elapsed=performance.now()-wall
   const away=visited&&(cam.z> -231||Math.abs(cam.x)>226)
   if(cam.z< -333&&Math.abs(cam.x)<130)visited=true
   if(away)visited=false
   const active=a.reduce((s,m)=>s+m.data.buffer.byteLength,0)
   world.evict(()=>{},away?Math.min(budget,active+12e6):budget)
   assert(!world.frameScratch)
   return {count:a.length,active,bytes:world.bytes,cpu,wall:round(elapsed)}
 }
}
const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]
for(const profile of ['mobile','desktop']){
 const low=profile==='mobile',w=low?390:1364,h=low?844:736,steps=low?28:44
 globalThis.devicePixelRatio=low?2:1
 const A=await setup(base,w,h),B=await setup(trial,w,h)
 const all=[]
 const ref=JSON.parse(gunzipSync(readFileSync(new URL('./data/'+profile+'-base.json.gz',import.meta.url))))
 for(let run=0;run<3;run++){
   const rows=[]
   for(const [k,[id,j]] of stops.entries()){
     for(let i=0;i<=steps;i++){
       const t=2*Math.PI*i/steps,order=!!((run+k+i)%2)
       let a,b
       if(order){b=B(id,j,i,t);a=A(id,j,i,t)}
       else{a=A(id,j,i,t);b=B(id,j,i,t)}
       assert.equal(a.count,b.count);assert.equal(a.bytes,b.bytes);assert.equal(a.active,b.active)
       const expected=ref.trace[k].rows[i]
       assert.equal(a.count,expected.meshes)
       assert.equal(Math.round(a.active/1e4)/100,expected.active)
       rows.push({id,j,i,order,cpu:[a.cpu,b.cpu],wall:[a.wall,b.wall]})
     }
   }
   all.push(rows)
   const garden=rows.filter(r=>r.id!==3)
   for(const start of [true,false]){
     const slice=garden.filter(r=>!r.i===start)
     const stats=[0,1].map(k=>{
       const c=slice.map(r=>r.cpu[k]/1000),w=slice.map(r=>r.wall[k])
       return [Math.round(c.reduce((u,v)=>u+v)),round(q(c,.5)),round(q(c,.95)),Math.round(w.reduce((u,v)=>u+v))]
     })
     console.log(profile,run,start?'entry':'move',JSON.stringify(stats))
   }
   if(run===2)writeFileSync(join(out,'paired-'+profile+'.json'),JSON.stringify({profile,all})+'\n',{flag:'wx'})
 }
}
