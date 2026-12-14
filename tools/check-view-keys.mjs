// Node regression for the real key handlers. Drive the same frame clock at
// several rates, including a press and release entirely between two frames.
import {strict as assert} from 'node:assert'
import {installWalking,installControls} from '../controls.js'

const original=Object.getOwnPropertyDescriptors(globalThis)
const listeners=new Map()
const events={
  addEventListener(name,f){
    if(!listeners.has(name))listeners.set(name,[])
    listeners.get(name).push(f)
  }
}
let now=0,open=false,walk=false,frames=0,destination
const fire=(name,props={})=>{
  const e={preventDefault(){this.defaultPrevented=true},...props}
  for(const f of listeners.get(name)||[])f(e)
  return !!e.defaultPrevented
}
const key=(name,down=true,options={})=>fire(down?'keydown':'keyup',{
  key:name,code:name.length===1?'Key'+name.toUpperCase():name,...options
})
const pad={...events,querySelector:()=>({style:{}})}
const api={pov:()=>walk,live:()=>true,queue(){frames++},pause(){},
  ui:{id:4,idx:11},go(...where){destination=where}}
try{
  globalThis.window=events
  globalThis.document={...events,hidden:false,querySelector:()=>open}
  globalThis.performance={now:()=>now}
  installControls(events,api)
  const reset=installWalking(pad,api)
  const advance=ms=>{now+=ms;return reset.read()}
  const still=()=>assert.equal(advance(50),undefined)
  const run=(keys,hz)=>{
    reset()
    for(const k of keys)key(k)
    const sum={x:0,z:0,yaw:0,pitch:0,inward:0}
    for(let i=0;i<hz*2;i++){
      if(i===hz)for(const k of keys)key(k,false)
      const f=advance(1000/hz)
      if(!f)break
      for(const k in sum)sum[k]+=f[k]
      if(i<hz&&keys.includes('w')&&!keys.includes('s')&&!walk){
        assert.ok(f.inward>0&&f.inward<=1.041/hz)
      }
    }
    still()
    return sum
  }
  const at60=run(['w','d','ArrowRight','ArrowUp'],60)
  for(const hz of [20,30,45,60,90,120,144]){
    const f=run(['w','d','ArrowRight','ArrowUp'],hz)
    assert.ok(f.inward>1&&f.x>.39&&f.yaw>1&&f.pitch<-.68&&f.z===0)
    for(const k in f)assert.ok(Math.abs(f[k]-at60[k])<.00025,k+' at '+hz+' Hz')
    const reverse=run(['s','a','ArrowLeft','ArrowDown'],hz)
    for(const k in f)assert.ok(Math.abs(f[k]+reverse[k])<1e-7)
  }
  assert.deepEqual(run(['w','s','a','d'],60),{x:0,z:0,yaw:0,pitch:0,inward:0})
  const v=run(['ShiftLeft','d','ArrowRight','ArrowUp','w'],60)
  assert.ok(v.x>.39&&v.x<.42&&v.z===v.x&&!v.pitch&&!v.yaw&&v.inward>1)
  assert.ok(key('w',true,{code:''}))
  now+=9
  key('w',false,{code:''})
  const tap=advance(6)
  assert.ok(tap.inward>0&&tap.inward<.01)
  reset()
  for(const props of [{altKey:true},{metaKey:true},{ctrlKey:true},{isComposing:true},
    {target:{isContentEditable:true}},{target:{matches:()=>true}}]){
    assert.equal(key('w',true,props),false)
    still()
  }
  assert.ok(key('a',true,{code:'Unidentified'}))
  const n=frames
  key('a',true,{repeat:true})
  assert.equal(frames,n)
  assert.ok(advance(25).x<0)
  fire('blur');still()
  key('w');fire('visibilitychange');still()
  key('w');fire('focusin',{target:{closest:()=>true}});still()
  open=true
  assert.equal(key('s'),false)
  still()
  open=false
  reset.adopt(['KeyW','KeyD'])
  const first=advance(16)
  assert.ok(first.x>.006&&first.inward>.016)
  reset.rest();still()
  key('w',false)
  assert.ok(advance(32).x>0)
  reset()
  key('r')
  assert.deepEqual(destination,[4,11])
  walk=true
  const ground=run(['w','d','ArrowLeft'],60)
  assert.ok(ground.x>2&&ground.x===ground.z&&ground.yaw<0&&!ground.inward)
  key('r')
  assert.deepEqual(destination,[4,'walk'])
  console.log('WASD view, zoom, rotate, walk, reset, handoff, search and focus checks passed.')
}finally{
  for(const k of ['performance','document','window']){
    if(original[k])Object.defineProperty(globalThis,k,original[k])
    else delete globalThis[k]
  }
}
