// A GPU can be drawing the latest frame while JS builds the next one.
// Keep at most one extra submission in flight. Never queue input samples
// here: steering still consumes the newest input only when a slot opens.
export class FrameQueue{
  constructor(){
    this.frames=[]
    this.coolUntil=0
  }
  get latest(){return this.frames[this.frames.length-1]?.sync}
  // During entry, wait for the newest frame before releasing the preview.
  busy(gl,now){
    const last=this.frames[this.frames.length-1]
    return !!last&&now-last.time<=5500&&gl.clientWaitSync(last.sync,0,0)===gl.TIMEOUT_EXPIRED
  }
  available(gl,overlap,now){
    const list=this.frames
    while(list.length){
      const {sync,time}=list[0]
      const age=now-time
      const status=gl.clientWaitSync(sync,0,0)
      if(status===gl.TIMEOUT_EXPIRED&&age<=5500){
        // A slow driver needs less pressure, not additional queued views.
        // Observe the delay only when a redraw was actually requested.
        if(age>=56)this.coolUntil=now+450
        return !!overlap&&list.length===1&&now>=this.coolUntil
      }
      if(status===gl.WAIT_FAILED){
        if(gl.isContextLost())return false
        this.coolUntil=now+450
      }
      gl.deleteSync(sync)
      list.shift()
    }
    return true
  }
  submit(gl){
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    if(sync)this.frames.push({sync,time:performance.now()})
  }
  // Context loss invalidates its handles without further GL calls.
  lost(){this.frames.length=0;this.coolUntil=0}
}

// Keep the entry handoff, new locations, weather composites and software
// coverage single-file. They can change the lifetime of the scene targets.
export function mayOverlap(world,gpu,cam,state,w,h,replacing){
  return !!(world.indexed&&!gpu.occlude&&!replacing&&cam&&
    cam.w===w&&cam.h===h&&cam.place===state.place&&cam.framing===state.framing&&
    !!cam.walking===!!state.walking&&!gpu.wet&&!gpu.snow&&!gpu.fountain&&
    !(globalThis.navigator?.deviceMemory<=2))
}
