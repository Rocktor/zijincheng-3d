// Verify geometry, camera, interactions, submissions and working-set counters.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
const local=k=>new URL(k,import.meta.url)
const read=k=>JSON.parse(String(k).endsWith('.gz')?gunzipSync(readFileSync(k)):readFileSync(k))
const sha=k=>createHash('sha256').update(readFileSync(k)).digest('hex')
const keys=['position','hash','hits','source','draws','output','reflection','shadow','other','triangles','roof','buffer','resident','active','vertices','meshes','upload','created','rebuilt','rebuildBytes','newBytes','freed','gpuBuffers','vaos']
const result=[]
function check(a,b){
 assert.equal(a.mode,'verify');assert.equal(b.mode,'verify')
 for(const k of ['w','h','steps'])assert.equal(a[k],b[k])
 assert.equal(a.trace.length,b.trace.length)
 let frames=0,hits=0
 const records=[]
 for(let t=0;t<a.trace.length;t++){
  const A=a.trace[t],B=b.trace[t]
  assert.equal(A.id,B.id);assert.equal(A.j,B.j)
  assert.equal(A.rows.length,a.steps+1);assert.equal(B.rows.length,a.steps+1)
  for(let i=0;i<A.rows.length;i++){
   const x=A.rows[i],y=B.rows[i]
   assert.equal(x.i,i);assert.equal(y.i,i)
   assert.equal(x.hits.length,i?1:9);assert.equal(x.hash.length,64)
   for(const k of keys)assert.deepEqual(x[k],y[k],a.w+'×'+a.h+' stop '+t+' frame '+i+' '+k)
   if(A.id===10||A.id===44)records.push([x,y])
   hits+=x.hits.length;frames++
  }
 }
 const total=k=>[0,1].map(j=>records.reduce((n,r)=>n+r[j][k],0))
 const peak=k=>[0,1].map(j=>Math.max(...records.map(r=>r[j][k])))
 const out={width:a.w,height:a.h,frames,hits,copies:total('grows'),copyBytes:total('copied'),allocationBytes:total('allocated'),blocks:total('blocks'),largest:peak('largest'),residentMB:peak('resident')}
 result.push(out)
 console.log(JSON.stringify(out))
}
if(process.argv.length===4){
 check(read(process.argv[2]),read(process.argv[3]))
}else{
 const m=read(local('manifest.json'))
 for(const [k,v] of Object.entries(m.files))assert.equal(sha(local(k)),v,k)
 for(const p of ['mobile','desktop']){
  check(...['base','safe'].map(n=>read(local('data/'+p+'-'+n+'.json.gz'))))
 }
 for(const r of result){
  assert(r.copyBytes[1]<r.copyBytes[0])
  assert(r.allocationBytes[1]<r.allocationBytes[0])
  assert(r.largest[1]<=r.largest[0])
 }
}
console.log('matched frames',result.reduce((n,r)=>n+r.frames,0),'picks',result.reduce((n,r)=>n+r.hits,0))
