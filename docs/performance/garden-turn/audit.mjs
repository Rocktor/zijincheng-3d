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
   const keys=['i','w','h','order','content','active','vertices','draws','triangles','shadow','reflection','output','roof','other','meshes','source','position']
   if(!j)keys.push('hash','hits','eye','span')
   for(const key of keys)assert.deepEqual(x[key],y[key],profile+' view '+i+' frame '+j+' key '+key)
   assert.equal(y.order.length,64)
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
function check(name,pre,post){
 const summary=verify(name,pre,post)
 const a=load(pre),b=load(post)
 const vals=j=>j.trace.map(k=>k.rows.reduce((s,r)=>s+r.upload,0))
 const peak=j=>Math.max(...j.trace.flatMap(k=>k.rows.map(r=>r.resident)))
 const prior=vals(a),next=vals(b)
 if(['turn-min','limited'].includes(name))assert.deepEqual(prior,next)
 if(name==='landscape')assert.ok(next.slice(1).every(n=>n===0))
 if(name==='rotate')assert.ok(b.trace.at(-2).rows.every(x=>x.resident<=53))
 if(['turn-phone','turn-desk','wide-motion'].includes(name)){
   assert.ok(next[1]<prior[1]*.12)
   assert.ok(b.settled.after<=Math.max(name==='turn-desk'?88:53,b.trace.at(-1).rows.at(-1).active)+.1)
 }
 console.log(name,'peak MB',peak(a),peak(b),'2nd pass uploads',prior[1],next[1],'after trim',b.settled.after)
}
if(process.argv.length===5){
 check(process.argv[2],process.argv[3],process.argv[4])
}else{
 const book=load(join(base,'manifest.json'))
 for(const [p,value] of Object.entries(book.files))assert.equal(sha(join(base,p)),value,p)
 for(const v of book.profiles)check(v,...['base','trial'].map(k=>join(base,'data/'+v+'-'+k+'.json.gz')))
}
console.log(JSON.stringify({views,motion,total:views+motion,picks:views*9}))

