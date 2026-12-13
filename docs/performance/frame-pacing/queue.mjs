// No GPU needed. Drive production code with deterministic GL completion times.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const folder=process.argv[2]||'.'
const root=pathToFileURL(resolve(folder,existsSync(resolve(folder,'dist/app.js'))?'dist':'.')+'/')
const {FrameQueue,mayOverlap}=await import(new URL('present.js',root))
const {Steering}=await import(new URL('controls.js',root))
const originalClock=Object.getOwnPropertyDescriptor(globalThis,'performance')
const originalNavigator=Object.getOwnPropertyDescriptor(globalThis,'navigator')
let now=0
Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}})
function mock(){
  const live=new Set()
  let seq=0
  return {
    SYNC_GPU_COMMANDS_COMPLETE:1,TIMEOUT_EXPIRED:2,ALREADY_SIGNALED:3,WAIT_FAILED:4,
    latency:21,unavailable:false,lost:false,failed:false,live,
    isContextLost(){return this.lost},
    flush(){},
    fenceSync(mode,flags){
      assert.equal(mode,1);assert.equal(flags,0)
      if(this.unavailable)return null
      const ref={id:++seq,at:now+this.latency}
      live.add(ref)
      return ref
    },
    clientWaitSync(ref,flags,timeout){
      assert.ok(live.has(ref));assert.equal(flags,0);assert.equal(timeout,0)
      if(this.lost||this.failed)return this.WAIT_FAILED
      return ref.at>now?this.TIMEOUT_EXPIRED:this.ALREADY_SIGNALED
    },
    deleteSync(ref){assert.ok(!this.lost);assert.ok(live.delete(ref))}
  }
}
function guard(){
  const w={indexed:true},g={},cam={place:10,framing:0,w:1280,h:720,walking:true},s={...cam}
  const run=(camera=cam,state=s,held=false)=>mayOverlap(w,g,camera,state,1280,720,held)
  for(const ram of [8,4,2,1,undefined]){
    Object.defineProperty(globalThis,'navigator',{configurable:true,value:{deviceMemory:ram}})
    assert.equal(run(),!(ram<=2))
  }
  for(const key of ['occlude','wet','snow','fountain']){
    g[key]=true;assert.equal(run(),false);g[key]=false
  }
  for(const offset of [{place:3},{walking:false},{framing:7},{w:880},{h:880}])assert.equal(run({...cam,...offset}),false)
  assert.equal(run(null),false)
  assert.equal(run(cam,s,true),false)
  w.indexed=false;assert.equal(run(),false)
}
function checks(){
  const gl=mock(),q=new FrameQueue()
  now=0
  assert.equal(q.available(gl,true,now),true)
  q.submit(gl)
  const a=q.latest
  now=16
  assert.ok(q.busy(gl,now))
  assert.equal(q.available(gl,false,now),false)
  assert.equal(q.available(gl,true,now),true)
  q.submit(gl)
  const b=q.latest
  assert.notEqual(a,b)
  assert.equal(q.available(gl,true,now),false)
  now=24
  assert.equal(q.available(gl,false,now),false)
  assert.equal(gl.live.size,1);assert.equal(q.latest,b)
  now=40
  assert.equal(q.busy(gl,now),false)
  assert.ok(q.available(gl,false,now))
  assert.equal(gl.live.size,0)
  gl.latency=170
  q.submit(gl);now+=17;assert.ok(q.available(gl,true,now));q.submit(gl)
  now+=70
  assert.equal(q.available(gl,true,now),false)
  now=217
  assert.equal(q.available(gl,true,now),false) // cool-down
  now=300
  assert.ok(q.available(gl,true,now));q.submit(gl)
  now+=16
  assert.equal(q.available(gl,true,now),false)
  // At 217 ms the second slow submission was still pending. Its
  // observation renewed the 450 ms hold through t=667.
  now=710
  assert.ok(q.available(gl,true,now));q.submit(gl)
  now+=16
  assert.ok(q.available(gl,true,now))
  q.submit(gl);assert.equal(gl.live.size,2)
  gl.lost=true
  assert.equal(q.available(gl,true,now),false)
  q.lost();gl.live.clear();gl.lost=false
  assert.equal(q.latest,undefined)
  assert.equal(q.available(gl,false,now),true)
  gl.unavailable=true
  q.submit(gl);assert.equal(q.busy(gl,now),false)
  gl.unavailable=false;gl.latency=8000
  q.submit(gl);now+=5501
  assert.equal(q.busy(gl,now),false)
  assert.ok(q.available(gl,false,now))
  q.submit(gl);gl.failed=true
  assert.ok(q.available(gl,false,now));assert.equal(gl.live.size,0)
}
function motion(hz,latency,pair){
  const gl=mock(),q=new FrameQueue(),motion=new Steering()
  gl.latency=latency
  let peak=0,draws=0,dist=0,yaw=0
  now=0;motion.set(now,0,3.1,1.18,0)
  for(let i=0;i<=hz*2;i++){
    now=i*1000/hz
    if(i===hz)motion.set(now,0,0,0,0)
    if(!q.available(gl,pair,now))continue
    const d=motion.read(now)
    if(i>hz*1.4)assert.ok(!d.active)
    dist+=d.z;yaw+=d.yaw
    q.submit(gl);draws++
    peak=Math.max(peak,gl.live.size)
    assert.ok(peak<=(pair?2:1))
  }
  now+=1000
  assert.ok(q.available(gl,false,now));assert.equal(gl.live.size,0)
  return {dist,yaw,peak,draws}
}
try{
  guard();checks()
  for(const hz of [20,30,45,60,90,120,144]){
    const slow=motion(hz,21,false),fast=motion(hz,21,true)
    assert.ok(Math.abs(fast.dist-slow.dist)<.00022)
    assert.ok(Math.abs(fast.yaw-slow.yaw)<.00022)
    assert.ok(fast.draws>=slow.draws)
    if(hz===60)assert.ok(fast.draws>slow.draws*1.9)
  }
  motion(60,180,true)
  // A release followed by a blocked frame still has a bounded final
  // displacement. No movement should remain for the next frame.
  for(const velocity of [3.1,-3.1,6.5,-6.5]){
    const stop=new Steering()
    stop.set(0,0,velocity,1.18,0)
    for(let i=1;i<=30;i++)stop.read(1000*i/30)
    stop.set(1000,0,0,0,0)
    const d=stop.read(1230)
    assert.equal(d.active,false)
    assert.ok(Math.abs(d.z)<.026*Math.abs(velocity)&&Math.abs(d.yaw)<.031)
    const tail=stop.read(1260)
    assert.equal(tail.z,0);assert.equal(tail.yaw,0)
  }
  const src=readFileSync(new URL('app.js',root),'utf8')
  assert.ok(src.includes('submissions.lost()')&&src.includes('submissions.busy(gl,performance.now())'))
  assert.ok(src.includes('labelQueued||window.palaceArrival||document.hidden'))
  assert.ok(src.indexOf('submissions.available(')<src.indexOf('meter?.begin(gpu)'))
  console.log('Frame queue, entry, overload, reset, context loss, single and paired motion at 7 refresh rates passed.')
}finally{
  Object.defineProperty(globalThis,'performance',originalClock)
  if(originalNavigator)Object.defineProperty(globalThis,'navigator',originalNavigator)
  else delete globalThis.navigator
}
