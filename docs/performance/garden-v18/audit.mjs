// Node built-ins only. Read the archived records and recompute each statistic.
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const file=n=>new URL(n,import.meta.url)
const data=n=>JSON.parse(read(file('data/'+n+'.json'),'utf8'))
const manifest=JSON.parse(read(file('manifest.json'),'utf8'))
for(const [path,hash] of Object.entries(manifest.files)){
 assert.ok(!path.includes('..') && !path.includes(':') && !path.startsWith('/'))
 assert.equal(createHash('sha256').update(read(file(path))).digest('hex'),hash,path)
}
console.log('Verified archive',manifest.edition)
const p=(rows,k,q)=>rows.map(r=>r[k]).sort((a,b)=>a-b)[Math.ceil(rows.length*q)-1]
function check(test){
 const d=data(test)
 assert.equal(d.log.length,d.trace.length)
 for(const [i,{rows,id,j}] of d.trace.entries()){
   const log=d.log[i], step=rows.slice(1)
   assert.equal(log.stop,id+'/'+j)
   assert.equal(step.length,d.steps)
   assert.equal(log.active,rows[0].active)
   for(const [name,key,q] of [['m50','ms',.5],['m95','ms',.95],['mMax','ms',1],['draw','draws',.5],['tri','triangles',.5],['ref','reflection',.5]])
     assert.equal(log[name],p(step,key,q),test+' '+i+' '+name)
   assert.equal(log.peak,p(rows,'resident',1))
   assert.equal(log.moveMB,Math.round(step.reduce((sum,r)=>sum+r.newBytes,0)/1e4)/100)
 }
 return d
}
function compare(before,after){
 const a=check(before),b=check(after)
 assert.deepEqual([a.w,a.h,a.steps],[b.w,b.h,b.steps])
 let same=0,total=0
 console.log('\n'+after+' '+b.w+' x '+b.h+' | P95 ms | triangles | active MB')
 for(const [i,p] of b.trace.entries()){
  const v=a.trace[i].rows[0],w=p.rows[0],x=a.log[i],y=b.log[i]
  assert.equal(x.stop,y.stop)
  assert.deepEqual(v.hits,w.hits,after+' '+x.stop+' ray mismatch')
  total+=v.hits.length
  if(v.hash===w.hash)same++
  else assert.ok(['10/0','10/-1','44/0'].includes(x.stop),'Unexpected geometry change '+x.stop)
  console.log(x.stop,x.m95,'→',y.m95,'|',x.tri,'→',y.tri,'|',x.active,'→',y.active)
 }
 console.log('Matching geometry digests',same+'/'+b.trace.length,'matching pick probes',total)
}
compare('desktop-before','desktop-after')
compare('mobile-before','mobile-after')
compare('mobile-after','mobile-gate')
compare('gate-before','gate-runtime')
compare('gate-runtime','gate-after')
const b=data('browser')
assert.deepEqual(b.errors,[])
for(const r of b.stops){
 assert.equal(r.before.glError,0)
 assert.equal(r.after.glError,0)
 assert.equal(r.after.lost,false)
 assert.equal(r.before.frame,r.idle.frame)
}
const images=data('images')
assert.equal(images.length,b.stops.length)
for(const s of images)assert.equal(createHash('sha256').update(read(file(s.file))).digest('hex'),s.sha256)
assert.equal(images[0].sha256,images[images.length-1].sha256)
const worker=data('worker'),hill=data('hill')
assert.ok(worker.wasFetching&&worker.cancelled)
assert.equal(worker.workerURLs.length,2)
assert.ok(worker.workerURLs.every(n=>/^assets\/hill\.js\?v=[0-9a-f]{16}$/.test(n)))
assert.deepEqual(hill[0].map(m=>m.hash),hill[1].map(m=>m.hash))
for(const r of worker.results)assert.equal(r.hash,hill[0].find(a=>a.i===r.level).hash)
assert.deepEqual(data('bronze-before').digest,data('bronze-after').digest)
console.log('\nVerified the archived counters, samples, WebGL checks, worker and mesh hashes.')
