import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
const here=new URL('./',import.meta.url),load=name=>readFileSync(new URL(name,here),'utf8')
const history=JSON.parse(load('manifest.json'))
const base=process.argv[2]||'.',folder=resolve(base,existsSync(resolve(base,'dist/app.js'))?'dist':'.')
const hash=s=>createHash('sha256').update(s).digest('hex')
for(const [file,h] of Object.entries(history.proof))assert.equal(hash(load(file)),h,file)
const csv=load('results.csv').trim().split('\n').slice(1).map(s=>s.split(','))
assert.equal(csv.length,15)
for(const place of ['walk','garden','taihe']){
  const a=csv.filter(r=>r[0]===place)
  assert.deepEqual(a.map(r=>r[1]),['warm','base','pair','pair','base'])
  for(const r of a){
    assert.equal(r.length,13)
    assert.equal(+r[2],71)
    assert.equal(r[10],a[0][10])
    assert.equal(r[11],'1828')
    assert.match(r[12],/^[0-9a-f]{12}$/)
    assert.equal(r[12],a[0][12])
    assert.ok(+r[3]>0&&+r[4]>=+r[3]&&+r[5]>0)
    if(r[1]!=='warm')assert.equal(+r[9],0)
  }
  const mean=(k,i)=>a.filter(r=>r[1]===k).reduce((s,r)=>s+Number(r[i]),0)/2
  console.log(place,'mean of two lap averages (ms)',mean('base',5).toFixed(2),mean('pair',5).toFixed(2),
    'median frame intervals per run',a.slice(1).map(r=>+r[3]),'SHA-256 prefix',a[0][12])
}
if(process.argv[2]){
  for(const [file,h] of Object.entries(history.release))assert.equal(hash(readFileSync(resolve(folder,file))),h,file)
  console.log('Runtime matches the tested release.')
}
for(const [name,expectedA,expectedB] of [['garden',806,952],['taihe',843,964]]){
  const rows=load('first-'+name+'.csv').trim().split(/\r?\n/).slice(1).map(r=>r.split(','))
  const values=(mode,k)=>rows.filter(r=>r[3]===mode).map(r=>+r[k]).sort((a,b)=>a-b)
  const a=values('cold',8),b=values('cold',10),c=values('warm',10)
  assert.ok(a.length===7&&b.length===7&&c.length===7)
  assert.equal(a[3],expectedA);assert.equal(b[3],expectedB)
  assert.equal(a.filter(v=>v<=1000).length,7)
  assert.equal(b.filter(v=>v<=1000).length,5)
  assert.equal(c.filter(v=>v<=1000).length,7)
  assert.ok(rows.every(r=>+r[12]>0))
  console.log(name,'cold visible / drag and warm drag p50 ms',a[3],b[3],c[3])
}
