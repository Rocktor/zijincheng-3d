import {strict as assert} from 'node:assert'
import {diagnostics} from '../../../meter.js'
const panel={style:{},setAttribute(){}}
globalThis.document={createElement:()=>panel,body:{appendChild(){}}}
globalThis.window={}
const m=diagnostics(),u=window.gugongPerf
let clock=1
globalThis.performance={now:()=>clock}
const size={w:390,h:844,framing:0},world={loaded:[],bytes:18e6}
const run=(cfg={},name='御花园',delay=17)=>{
 clock+=delay-1
 m.queue();m.begin({})
 clock++;m.ready();m.end(world,{...size,...cfg},[],name)
}
run();run();run({walking:true})
assert.equal(u.snapshot().intervalMs.n,2);assert.equal(u.currentView().intervalMs.n,0)
assert.equal(panel.textContent.split('\n').length,2)
run({walking:true},'御花园',37);assert.equal(u.currentView().intervalMs.p50,37)
for(let k=0;k<158;k++)run({walking:true})
assert.equal(u.currentView().intervalMs.n,159)
assert.equal(u.frames().length,160)
run({walking:true});assert.equal(u.currentView().intervalMs.n,160)
run({w:844,h:390});assert.equal(u.currentView().intervalMs.n,0)
run({},'太和殿');assert.equal(u.currentView().intervalMs.n,0)
run({w:1440},'太和殿');assert.equal(panel.textContent.split('\n').length,5)
run({w:1440,wet:true},'太和殿');assert.equal(u.currentView().intervalMs.n,0)
u.reset()
assert.deepEqual(u.frames(),[]);assert.equal(u.snapshot().latest,null);assert.equal(u.currentView().latest,null)
const g={gl:{}}
m.begin(g);m.ready();m.end(world,size,[],'御花园')
g.cacheSettled(18e6,12e6)
assert.equal(u.cache().residentMB,12)
assert.equal(u.snapshot().latest.residentMB,18)
assert.equal(u.cache().trims,1)
assert(panel.textContent.includes('缓存 12 MB'))
u.reset();assert.equal(u.cache().trims,0)
console.log('meter scope, rotation, reset and ring history OK')

