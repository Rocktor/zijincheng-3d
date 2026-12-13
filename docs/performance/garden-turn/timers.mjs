// Deterministic time and renderer doubles. No GPU or wait required.
import assert from 'node:assert/strict'
import {turnLimit,closeTurn} from '../../../turn-cache.js'
let tasks=new Map(),clock=1000,id=0,free=0,events=[]
globalThis.performance={now:()=>clock}
globalThis.window={}
globalThis.document={hidden:false}
globalThis.setTimeout=(cb,ms)=>{tasks.set(++id,[cb,clock+ms]);return id}
globalThis.clearTimeout=id=>tasks.delete(id)
function advance(ms){
 const stop=clock+ms
 for(;;){
   const pair=[...tasks].filter(([k,[fn,d]])=>d<=stop).sort((a,b)=>a[1][1]-b[1][1])[0]
   if(!pair)break
   const [k,[fn,d]]=pair
   tasks.delete(k);clock=d;fn()
 }
 clock=stop
}
const M=1e6
const test=(ram,low=true,w=844,h=390)=>{
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{deviceMemory:ram}})
 const gpu={gl:{isContextLost:()=>false},memory:low?53*M:88*M,low,cacheSettled(before,n){assert.equal(before,76*M);events.push(n)}}
 const world={indexed:true,frame:4,bytes:76*M,loaded:[{stamp:4,data:{byteLength:60*M},index:{byteLength:1*M}},{stamp:3,data:{byteLength:15*M}}],
 evict(fn,n){assert.equal(n,gpu.memory);this.bytes=61*M;fn('old')},
 releaseBuffers(m,gl){assert.equal(m,'old');assert.equal(gl,gpu.gl);free++}}
 const cam={walking:true,place:10,eye:[0,1.6,-359],w,h}
 const ask=(yaw=0,partial={},away=false)=>turnLimit(gpu,world,{...cam,yaw,...partial},gpu.memory,away)/M
 return {gpu,cam,world,ask}
}
{
 const {gpu,world,ask}=test(8)
 assert.equal(ask(Math.PI-.01),65)
 assert.equal(ask(-Math.PI+.052),65)
 assert.equal(tasks.size,0)
 assert.equal(ask(-Math.PI+.24),67)
 assert.equal(ask(-Math.PI+.71),148)
 assert.equal(tasks.size,1)
 for(let i=0;i<23;i++){advance(80);ask(1.1+.01*i)}
 assert.equal(tasks.size,1);assert.equal(free,0)
 advance(800);ask(1.32);advance(799)
 assert.equal(free,0)
 advance(2)
 assert.equal(tasks.size,0);assert.equal(free,1);assert.equal(gpu.turnCache,null);assert.deepEqual(events,[61*M])
 assert.equal(ask(0),148);assert.equal(ask(.9),148);assert.equal(ask(.9,{walking:false}),53)
 assert.equal(tasks.size,0)
 ask();ask(.8);assert.equal(ask(1,{place:3,eye:[0,1,40]}),53)
 assert.equal(tasks.size,0)
 ask();ask(.8);assert.equal(ask(.85,{w:390,h:844}),53);assert.equal(tasks.size,0)
 world.bytes=76*M;ask();ask(.8);closeTurn(gpu,true);closeTurn(gpu,true)
 assert.equal(free,2);assert.equal(tasks.size,0)
 ask();ask(.8);gpu.gl.isContextLost=()=>true
 advance(1700);assert.equal(free,2);assert.equal(tasks.size,0)
 gpu.gl.isContextLost=()=>false;ask();ask(.8)
 closeTurn(gpu);world.indexed=false;advance(1700)
 assert.equal(free,2);assert.equal(tasks.size,0);assert.equal(ask(1.3),53)
}
for(const [ram,low,w,h,expected] of [[2,true,844,390,53],[undefined,true,844,390,65],[4,true,390,844,80],[8,true,390,844,108],[4,true,844,390,88],[8,true,844,390,148],[undefined,false,1364,736,112],[8,false,1364,736,148]]){
 const {ask,world,gpu}=test(ram,low,w,h)
 ask();assert.equal(ask(1),expected)
 assert.equal(ask(1.1,{},true),gpu.memory/M)
 assert.equal(tasks.size,0)
}
console.log("Turn allowance, heading wrap, capacity, idle disposal, context loss, orientation, navigation and very small devices checked.")

