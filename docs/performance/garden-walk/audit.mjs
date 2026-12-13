// Compare two independent runs without loading any network resource.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
const base=fileURLToPath(new URL('./',import.meta.url))
const load=s=>{
 const path=existsSync(s)?s:s+'.gz'
 const b=readFileSync(path)
 return JSON.parse(path.endsWith('.gz')?gunzipSync(b):b)
}
const sha=s=>createHash('sha256').update(readFileSync(s)).digest('hex')
let views=0,motion=0
function verify(profile,pre,post){
 const [a,b]=[pre,post].map(load)
 assert.equal(a.mode,'verify');assert.equal(b.mode,'verify')
 for(const k of ['w','h','steps'])assert.equal(a[k],b[k])
 assert.equal(a.trace.length,b.trace.length)
 const summary=[]
 for(let i=0;i<a.trace.length;i++){
  const u=a.trace[i],v=b.trace[i]
  assert.equal(u.id,v.id);assert.equal(u.j,v.j)
  assert.equal(u.rows.length,v.rows.length)
  for(let j=0;j<u.rows.length;j++){
   const x=u.rows[j],y=v.rows[j]
   const keys=['i','triangles','shadow','reflection','output','roof','other','meshes','source','position']
   if(!j)keys.push('hash','hits','eye','span')
   for(const key of keys)assert.deepEqual(x[key],y[key],profile+' view '+i+' frame '+j+' key '+key)
   if(!j){
    assert.equal(y.hash.length,64);assert.equal(y.hits.length,9)
    views++
   }else motion++
  }
  const q=[a.log[i],b.log[i]]
  summary.push({id:q[0].stop,active:q.map(x=>x.active),p95:q.map(x=>x.m95),peak:q.map(x=>x.peak),draws:q.map(x=>x.draw)})
  if(profile.startsWith('repeat')){
   assert.equal(u.id,10);assert.equal(u.j,-1)
   assert(v.rows.every(x=>x.active<=53&&x.resident<=53))
   if(i>0)assert(v.rows.every(x=>x.created===0&&x.freed===0&&x.upload===0))
  }
 }
 return summary
}
if(process.argv.length>=4){
 console.table(verify(process.argv[4]||'compare',process.argv[2],process.argv[3]))
}else{
 const manifest=load(join(base,'manifest.json'))
 for(const [k,digest] of Object.entries(manifest.files))assert.equal(sha(join(base,k)),digest,k)
 for(const p of manifest.profiles){
  const s=verify(p,...['base','trial'].map(t=>join(base,'data/'+p+'-'+t+'.json')))
  console.log(p,s.length,'views')
 }
 for(const p of ['touch','browser']){
  const a=load(join(base,'data/'+p+'.json'))
  for(const t of ['base','trial']){
   assert.deepEqual(a[t].errors,[])
   for(const s of a[t].stops)for(const k of ['before','idle','after']){
    const d=s[k]
    assert(d.gl&&d.indexed&&!d.lost&&!d.occlude);assert.equal(d.glError,0)
    if(p==='touch')assert(d.low&&d.coarse&&d.dpr===2&&d.limit===53000000)
   }
  }
  for(const [k,arr] of Object.entries(a.png)){
   assert.equal(arr[0],arr[1],p+' screenshot '+k)
   assert.equal(arr[0].length,64)
  }
  if(p==='touch'){
   const {before,after,moved}=a.trial.loss
   assert(before.indexed&&before.refs>0&&before.paged>0)
   assert(after.compat&&after.walking&&!after.indexed)
   assert.deepEqual(before.eye,after.eye)
   assert.equal(before.title,after.title)
   assert.notDeepEqual(after.eye,moved.eye)
   assert(moved.frame>after.frame)
   for(const k of ['shared','stale','slots','refs','paged'])assert.equal(after[k],0)
  }
  console.log(p,Object.keys(a.png).length,'identical screenshot digests')
 }
}
console.log(JSON.stringify({views,motion,total:views+motion,picks:views*9}))
