// The eye stays between the same gates while the user turns. A large
// change of heading can replace most of the visible list for only a few
// frames. Keep recent, *already built* meshes warm during that movement.
// Nothing is prefetched, no level changes and no extra pixels are drawn.
const quiet=1600
function activeBytes(world){
  let n=0
  for(const m of world.loaded)if(m.stamp===world.frame)
    n+=m.data.byteLength+(m.index?.byteLength||0)
  return n
}
function end(gpu,s,trim){
  if(!s||gpu.turnCache!==s)return
  gpu.turnCache=null
  if(s.timer!=null)clearTimeout(s.timer)
  const world=s.world
  if(!trim||!world.indexed||gpu.gl.isContextLost())return
  const before=world.bytes
  world.evict(m=>world.releaseBuffers(m,gpu.gl),gpu.memory)
  gpu.cacheSettled?.(before,world.bytes)
}
export function closeTurn(gpu,trim=false){
  end(gpu,gpu.turnCache,trim)
  gpu.lastBearing=null
}
function schedule(gpu,s){
  // One timer for a burst of input. Never ask for another frame or delay
  // a driver fence. Going to another scene cancels the timer immediately.
  const done=()=>{
    if(gpu.turnCache!==s)return
    const left=s.last+quiet-performance.now()
    if(left>1){s.timer=setTimeout(done,left);return}
    // The next swipe may arrive in a single pointer event, well after
    // the timer expires. Remember only the camera bearing.
    gpu.lastBearing={w:s.w,h:s.h,place:s.place,yaw:s.heading}
    end(gpu,s,true)
  }
  s.timer=setTimeout(done,quiet)
}
export function turnLimit(gpu,world,cam,limit,away){
  let s=gpu.turnCache
  const {w,h,yaw,eye}=cam
  if(away||!cam.walking||!world.indexed||Math.abs(eye[0])>125||
     eye[2]>-332||eye[2]<-457||globalThis.document?.hidden){
    if(s||gpu.lastBearing)closeTurn(gpu)
    return limit
  }
  const ram=globalThis.navigator?.deviceMemory
  if(ram&&ram<=2)return limit
  // A wide viewport can already require more than the normal cache for
  // the live frame alone. Allow at most 4 MB beyond those required meshes
  // and stop retaining any more once the working set itself reaches 65 MB.
  if(gpu.low&&w>h&&world.bytes>limit){
    const active=activeBytes(world)
    if(active>limit)limit=Math.max(limit,Math.min(65e6,active+4e6))
  }
  // On an unclassified phone stick with the small allowance above.
  if(gpu.low&&!ram)return limit
  const now=performance.now()
  const matches=v=>v&&v.w===w&&v.h===h&&v.place===cam.place
  if(s&&(!matches(s)||s.world!==world||now-s.last>=quiet)){
    const prev=matches(s)&&s.world===world?s.heading:yaw
    end(gpu,s,false)
    s=null
    gpu.lastBearing={w,h,place:cam.place,yaw:prev}
  }
  if(!s){
    const start=matches(gpu.lastBearing)?gpu.lastBearing.yaw:yaw
    gpu.lastBearing=null
    s=gpu.turnCache={world,w,h,place:cam.place,yaw:start,heading:yaw,last:now,open:false,large:false,timer:null}
  }
  // Distance from the initial direction, even across the +/- pi seam.
  // A straight walk or small oscillations leave the normal budget intact.
  const swept=Math.abs(Math.sin((yaw-s.yaw)*.5))
  if(!s.open&&swept>.088){
    s.last=now
    s.open=true
    if(typeof window!=='undefined')schedule(gpu,s)
  }
  if(!s.open||Math.abs(yaw-s.heading)>.001){
    s.last=now
    s.heading=yaw
  }
  if(!s.open)return limit
  if(swept>.28)s.large=true
  if(!s.large)return Math.max(limit,gpu.memory+14e6)
  // Hard ceilings for *retained* vertex and index data. The renderer
  // always keeps the current frame. These are not amounts to allocate.
  const portrait=w<h
  return Math.max(limit,ram>=8?(portrait?108e6:148e6):gpu.low?(portrait?80e6:88e6):112e6)
}
