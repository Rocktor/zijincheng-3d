import {clamp,pair,angleDelta} from './glide.js'
/** The same press can resolve to a pick, a grab or an orbit. Do not let
 * a finger left after a pinch turn into a click or re-use the pinch pivot. */
export function installPointers(canvas,api,on=(node,t,f,opt)=>node.addEventListener(t,f,opt),pos=new Map()){
  const between=()=>{const [a,b]=pos.values();return pair(a,b)}
  let start,last,label,moved,secondary,lastHit,clickTimer,wheel,px,py,rotating=false,torsion=0
  const stop=()=>{clearTimeout(clickTimer);lastHit=null}
  const reset=()=>{wheel=undefined;rotating=false;torsion=0;api.pause()}
  on(canvas,'pointerdown',e=>{
    if(e.button>2||!api.live()||e.target?.closest?.('button:not(.tag),dialog'))return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    pos.set(e.pointerId,[e.clientX,e.clientY])
    if(pos.size===1){
      label=e.target?.closest?.('.tag')
      start=between();secondary=e.button!==0||!api.pov()&&e.shiftKey;moved=secondary
      if(secondary||label)stop()
    }else{moved=true;stop()}
    last=between()
    reset()
  })
  on(canvas,'pointermove',e=>{
    if(!pos.has(e.pointerId))return
    pos.set(e.pointerId,[e.clientX,e.clientY])
    const current=between()
    if(!moved&&Math.hypot(current[0]-start[0],current[1]-start[1])<4)return
    if(!moved){moved=true;stop()}
    const dx=current[0]-last[0],dy=current[1]-last[1]
    if(pos.size>=2){
      const pinch=last[2]>12&&current[2]>12
      const k=pinch?clamp(last[2]/current[2],.6,1.66):1
      let turn=0
      if(pinch&&last[2]>26&&current[2]>26){
        const angle=angleDelta(last[3],current[3])
        torsion+=angle
        if(rotating)turn=angle
        else if(Math.abs(torsion)>.051){rotating=true;turn=torsion-Math.sign(torsion)*.051}
      }
      if(api.pov()){
         if(pinch)api.zoom(k,current[0],current[1],true)
         if(dx||dy)api.rotate(dx,dy)
      }else api.grab(last,current,k,turn)
    }else if(api.pov()){
      if(secondary)api.pan(dx,dy)
      else api.rotate(dx,dy)
    }else if(secondary||e.shiftKey||!api.panFirst()){
      secondary=true
      api.rotate(dx,dy)
    }else api.grab(last,current,1,0)
    last=current
  })
  function end(e,cancelled){
    if(!pos.delete(e.pointerId))return
    reset()
    if(pos.size){last=between();moved=true;return}
    if(moved||cancelled)return
    if(label){label.click();return}
    const x=e.clientX,y=e.clientY,t=performance.now()
    if(lastHit&&t-lastHit.t<320&&Math.hypot(x-lastHit.x,y-lastHit.y)<29){
      stop()
      if(api.pov()&&api.pick)api.pick(x,y,true)
      else api.zoom(.539,x,y,false)
      return
    }
    stop();lastHit={t,x,y}
    if(api.pick)clickTimer=setTimeout(()=>{if(api.live())api.pick(x,y,false);lastHit=null},300)
  }
  on(canvas,'pointerup',e=>end(e,false))
  on(canvas,'pointercancel',e=>end(e,true))
  on(canvas,'lostpointercapture',e=>end(e,true))
  on(canvas,'contextmenu',e=>e.preventDefault())
  on(canvas,'wheel',e=>{
    if(!api.live()||e.target?.closest?.('button:not(.tag),dialog'))return
    e.preventDefault()
    stop()
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?340:1)
    const t=performance.now()
    const reuse=wheel&&t-wheel<238&&Math.hypot(px-e.clientX,py-e.clientY)<1
    api.zoom(Math.exp(clamp(dy*(e.ctrlKey?.004:.0011),-.22,.22)),e.clientX,e.clientY,reuse)
    wheel=t;px=e.clientX;py=e.clientY
  },{passive:false})
  return ()=>{pos.clear();stop();reset()}
}

// Match keyboard layouts with a physical WASD cluster. Older webviews
// and virtual keyboards may send a character without a physical code.
export function keyCode(e){
  return e.code&&e.code!=='Unidentified'?e.code:/^[wasd]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key
}
export function typing(e){
  return e.defaultPrevented||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||
    e.target?.isContentEditable||e.target?.matches?.('input,textarea,select,[contenteditable]')
}
// A/D always traverse the view. Shift converts arrow rotation to panning.
// Both renderers use the same speeds, in spans, radians and log scale per second.
export function viewRates(horizontal,vertical,shift,right,inward){
  return [clamp(right+(shift?horizontal:0),-1,1)*.413,shift?vertical*.413:0,
    shift?0:horizontal*1.073,shift?0:-vertical*.729,inward*1.04]
}

export function installControls(canvas,api,shortcuts=true){
  // A caption can be both the start of a drag and a shortcut. Capture its
  // pointer on the canvas as well, even if that label disappears while moving.
  const pins=document.getElementById?.('pins')
  // Some touch browsers emit a native click on the original caption even
  // after capture moved to the canvas. It has already been activated once.
  let pressed
  pins?.addEventListener('click',e=>{
    if((e.pointerType||e.detail)&&e.target===pressed&&canvas.isConnected){
      pressed=null
      e.preventDefault()
      e.stopPropagation()
    }
  },true)
  const reset=installPointers(canvas,api,(node,type,listener,options)=>{
    node.addEventListener(type,listener,options)
    if(['pointerdown','contextmenu','wheel'].includes(type)){
      pins?.addEventListener(type,e=>{
        if(!node.isConnected||!e.target.closest('.tag'))return
        if(type==='pointerdown')pressed=e.target
        listener(e)
      },options)
    }
  })
  if(typeof window!=='undefined')window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  if(!shortcuts)return
  document.addEventListener('keydown',e=>{
    if(typing(e)||!api.live()||document.querySelector('dialog[open]'))return
    if(e.key==='Escape'&&api.pov()){api.go(api.ui.id);return}
    if(e.key==='+'||e.key==='=')api.zoom(.804)
    else if(e.key==='-'||e.key==='_')api.zoom(1.24)
    else if(e.key.toLowerCase()==='r'){
      if(!e.repeat)api.go(api.ui.id,api.pov()?'walk':api.ui.idx)
    }
    else if(e.key==='Home')api.go(-1,0)
    else if(e.key==='Escape')api.ui.immerse(false)
    else if(e.key.toLowerCase()==='h')api.ui.immerse(!api.ui.immersed)
    else if(e.key==='PageDown')api.ui.step(1)
    else if(e.key==='PageUp')api.ui.step(-1)
    else return
    e.preventDefault()
  })
}

// Integrate a velocity in seconds. The browser's repeat delay never sets
// the speed. A tap that ends between two frames is integrated up to keyup.
export class Steering{
  constructor(){
    this.v=new Float64Array(5)
    this.goal=new Float64Array(5)
    this.delivered=new Float64Array(5)
    this.clear()
  }
  clear(){
    this.v.fill(0);this.goal.fill(0);this.delivered.fill(0)
    this.last=null;this.since=0
  }
  set(time,x,z,yaw,pitch,inward=0){
    this.integrate(time)
    this.goal.set([x,z,yaw,pitch,inward])
  }
  integrate(time){
    if(this.last===null){this.last=time;return}
    if(time<=this.last)return
    // Cap a catch-up after a blocked compositor. Never teleport across
    // the courtyard or rotate through an unseen angle after a slow frame.
    const elapsed=(time-this.last)*.001
    const dt=Math.max(0,Math.min(elapsed,.0667-this.since))
    this.last=time;this.since+=dt
    for(let i=0;i<this.v.length;i++){
      const previous=this.v[i],target=this.goal[i]
      if(previous===target){this.delivered[i]+=previous*dt;continue}
      const tau=target===0?.026:Math.sign(target)!==Math.sign(previous)&&previous!==0?.04:.055
      const amount=-Math.expm1(-dt/tau)
      this.delivered[i]+=target*dt+(previous-target)*tau*amount
      // Distance stays capped, but a released key or thumbstick has been
      // slowing for the entire wall-clock interval. Do not replay stale
      // momentum over several more frames after a long GPU stall.
      const speed=target===0&&elapsed>dt?previous*Math.exp(-elapsed/tau):previous+(target-previous)*amount
      this.v[i]=target===0&&Math.abs(speed)<.004?0:speed
    }
  }
  read(now){
    this.integrate(now)
    const [x,z,yaw,pitch,inward]=this.delivered
    const active=this.goal.some(Boolean)||this.v.some(Boolean)
    const dt=this.since
    this.since=0;this.delivered.fill(0)
    if(!active)this.last=null
    return {x,z,yaw,pitch,inward,active,dt}
  }
}

// Share one frame clock between keyboard, virtual joystick and camera.
// The thumb pad is independent of the canvas so another finger can look.
export function installWalking(pad,api){
  const keys=new Set(),knob=pad.querySelector('i'),motion=new Steering()
  let touch=null,x=0,z=0
  const codes=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'])
  const control=(...codes)=>Number(codes.some(k=>keys.has(k)))
  const suspended=()=>!api.live()||document.hidden||document.querySelector('dialog[open]')
  function reset(){
    keys.clear();touch=null;x=0;z=0
    motion.clear()
    knob.style.transform='translate(0px,0px)'
  }
  function refresh(){
    const horizontal=control('ArrowRight')-control('ArrowLeft')
    const vertical=control('ArrowUp')-control('ArrowDown')
    const shift=control('ShiftLeft','ShiftRight')
    const t=performance.now()
    if(api.pov()){
      const a=x+control('KeyD')-control('KeyA')
      const b=z+control('KeyW','ArrowUp')-control('KeyS','ArrowDown')
      const speed=(shift?6.5:3.1)/Math.max(1,Math.hypot(a,b))
      motion.set(t,a*speed,b*speed,horizontal*1.18,0)
    }else{
      const right=control('KeyD')-control('KeyA'),inward=control('KeyW')-control('KeyS')
      motion.set(t,...viewRates(horizontal,vertical,shift,right,inward))
    }
    api.queue()
  }
  // The first-frame canvas can still hold a physical key across the
  // transition. Adopt that state without synthesising keyboard events.
  reset.adopt=(held,stick)=>{
    if(suspended())return
    if(stick&&api.pov()){
      // Transfer the actual live pointer, so an unbroken push can
      // continue through the fade. Expired pointers stay at rest.
      try{
        pad.setPointerCapture(stick[0])
        touch=stick[0];x=stick[1];z=stick[2]
        const k=pad.getBoundingClientRect().width*.31
        knob.style.transform='translate('+x*k+'px,'+(-z*k)+'px)'
      }catch{reset()}
    }
    for(const key of held||[])if(codes.has(key))keys.add(key)
    if(touch!==null||[...keys].some(k=>!k.startsWith('Shift'))){
      refresh()
      // A held view key was already moving the preview at its normal speed.
      if(!api.pov())motion.v.set(motion.goal)
    }
  }
  // At the end of a pan or zoom, stop requesting identical frames.
  // Keep the physical key set so the next press/release can resume.
  reset.rest=()=>motion.clear()
  reset.read=()=>{
    if(motion.last===null)return
    if(suspended()){reset();return}
    return motion.read(performance.now())
  }
  const key=(e,down)=>{
    const code=keyCode(e)
    if(!codes.has(code))return
    if(!down){
      if(keys.delete(code))refresh()
      return
    }
    if(typing(e)||suspended())return
    if(!code.startsWith('Shift'))e.preventDefault()
    if(keys.has(code)||e.repeat)return
    keys.add(code)
    if(code.startsWith('Shift')&&keys.size===1&&touch===null)return
    refresh()
  }
  const update=e=>{
    if(e.pointerId!==touch)return
    const r=pad.getBoundingClientRect(),k=r.width*.31
    const dx=(e.clientX-r.x-r.width*.5)/k,dz=(r.y+r.height*.5-e.clientY)/k
    const len=Math.max(1,Math.hypot(dx,dz))
    x=dx/len;z=dz/len
    knob.style.transform='translate('+x*k+'px,'+(-z*k)+'px)'
    refresh()
  }
  pad.addEventListener('pointerdown',e=>{
    if(touch!==null||!api.pov()||suspended())return
    e.preventDefault();touch=e.pointerId;pad.setPointerCapture(touch)
    update(e)
  })
  pad.addEventListener('pointermove',update)
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(evt,e=>{
    if(e.pointerId===touch){
      x=z=0;touch=null;knob.style.transform='translate(0px,0px)'
      refresh()
    }
  })
  // Stop cleanly on entering search or a modal, even if it opens and
  // closes while the renderer is still waiting on a frame.
  document.addEventListener('focusin',e=>{
    if(e.target?.closest?.('dialog,input,textarea,select,[contenteditable]'))reset()
  })
  document.addEventListener('keydown',e=>key(e,true))
  document.addEventListener('keyup',e=>key(e,false))
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  return reset
}
