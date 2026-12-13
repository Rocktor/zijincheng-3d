// Only one adjacent mountain level is staged, and only if it fits in
// the same geometry budget as the current view. During a gesture we use
// the ordinary level decision even if the worker has not finished.
import {hillX,hillZ,surfaceBudget} from './hill-source.js'
function cancel(world){
 const work=world.hillJob
 if(!work)return
 clearTimeout(work.timer)
 work.worker?.terminate()
 world.hillJob=null
}
function release(world){
 if(world.hillSpare)world.bytes-=world.hillSpare.data.byteLength
 world.hillSpare=null
}
export function cachedSurface(world,m){
 const level=m.macro?3:m.level
 if(world.hillJob?.level===level)cancel(world)
 const saved=world.hillSpare
 if(!saved||saved.level!==level||!world.indexed||m.n)return false
 release(world)
 m.data=saved.data
 m.words=new Uint32Array(m.data.buffer)
 m.bytes=new Uint8Array(m.data.buffer)
 m.n=saved.n
 return true
}
export function hillPreloader(world,obj){
 let attempted=0,disabled=false
 world.cancelHill=()=>{cancel(world);release(world);attempted=0}
 return (cam,gpu)=>{
   if(disabled||typeof Worker==='undefined'||gpu.low||!world.indexed||
      (navigator.hardwareConcurrency||4)<4)return
   const distance=Math.hypot(cam.x-hillX,cam.z-hillZ)
   if(distance>106||cam.span>220||cam.walking||cam.courtInterior||cam.lining){
     cancel(world);release(world);attempted=0;return
   }
   if(world.bytes>gpu.memory&&world.hillSpare)release(world)
   const active=i=>obj.cache[i]?.stamp===world.frame
   const level=active(1)&&distance<36?2:active(2)&&distance<28?3:0
   if(!level||attempted===level||obj.cache[level]||world.hillSpare?.level===level)return
   if(world.hillJob)cancel(world)
   if(world.hillSpare)release(world)
   function fits(){
     let bytes=surfaceBudget(level)
     for(const m of world.loaded)if(m.stamp===world.frame)bytes+=m.data.byteLength+(m.index?.byteLength||0)
     return bytes<=gpu.memory*.95
   }
   if(!fits())return
   attempted=level
   const job=world.hillJob={level}
   const fail=()=>{
     if(world.hillJob!==job)return
     cancel(world);disabled=true
   }
   job.timer=setTimeout(()=>{
     if(world.hillJob!==job)return
     if(document.hidden||obj.cache[level]||!world.indexed||gpu.gl.isContextLost()){cancel(world);return}
     try{
       const url=new URL('./assets/hill.js?v=d976744903bccbe7',import.meta.url)
       const worker=job.worker=new Worker(url,{type:'module',name:'palace-rockery'})
       worker.onerror=fail
       worker.onmessage=({data:s})=>{
         if(world.hillJob!==job)return
         cancel(world)
         if(document.hidden||obj.cache[level]||!world.indexed||gpu.gl.isContextLost()||!fits())return
         if(s?.tag!==url.searchParams.get('v')||s.level!==level||!(s.data instanceof Float32Array)||s.n%21||s.n<=0||s.n>s.data.length||s.data.byteLength!==surfaceBudget(level))return
         world.hillSpare=s;world.bytes+=s.data.byteLength
         world.evict(m=>world.releaseBuffers(m,gpu.gl),gpu.memory)
       }
       worker.postMessage(level)
     }catch{fail()}
   },350)
 }
}
