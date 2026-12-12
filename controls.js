import {clamp} from './geometry.js'
/** Pointer Events keeps one input path for desktop, pen and touch. */
export function installControls(canvas,api){
  const pos=new Map()
  const between=()=>{
    const points=[...pos.values()],a=points[0],b=points[1]||a
    return [(a.x+b.x)*.5,(a.y+b.y)*.5,Math.hypot(a.x-b.x,a.y-b.y)]
  }
  let start,last,moved,secondary,lastHit,clickTimer,wheel,px,py
  const stop=()=>{clearTimeout(clickTimer);lastHit=null}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button>2||!api.live())return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    pos.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pos.size===1){
      start=between();secondary=e.button!==0||e.shiftKey;moved=secondary
    }else{moved=true;stop()}
    last=between()
    wheel=null;api.pause()
  })
  canvas.addEventListener('pointermove',e=>{
    if(!pos.has(e.pointerId))return
    pos.set(e.pointerId,{x:e.clientX,y:e.clientY})
    const current=between()
    if(!moved&&Math.hypot(current[0]-start[0],current[1]-start[1])<4)return
    if(!moved){moved=true;stop()}
    const dx=current[0]-last[0],dy=current[1]-last[1]
    if(pos.size>=2){
      api.pan(dx,dy,true)
      if(last[2]>6&&current[2]>6)api.zoom(clamp(last[2]/current[2],.76,1.31),current[0],current[1],true)
    }else if(secondary||e.shiftKey)api.pan(dx,dy)
    else api.rotate(dx,dy)
    last=current
  })
  function end(e,cancelled){
    if(!pos.has(e.pointerId))return
    pos.delete(e.pointerId)
    if(pos.size){last=between();return}
    if(moved||cancelled)return
    const x=e.clientX,y=e.clientY,t=performance.now()
    if(lastHit&&t-lastHit.t<320&&Math.hypot(x-lastHit.x,y-lastHit.y)<29){
      stop();api.pick(x,y,true);return
    }
    stop();lastHit={t,x,y}
    clickTimer=setTimeout(()=>{api.pick(x,y,false);lastHit=null},300)
  }
  canvas.addEventListener('pointerup',e=>end(e,false))
  canvas.addEventListener('pointercancel',e=>end(e,true))
  canvas.addEventListener('lostpointercapture',e=>end(e,true))
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    if(!api.live())return
    let dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?340:1)
    const t=performance.now()
    const reuse=wheel&&t-wheel<238&&Math.hypot(px-e.clientX,py-e.clientY)<15
    api.zoom(Math.exp(clamp(dy*(e.ctrlKey?.004:.0011),-.22,.22)),e.clientX,e.clientY,reuse)
    wheel=t;px=e.clientX;py=e.clientY
  },{passive:false})
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||!api.live()||document.querySelector('dialog[open]'))return
    const keys={ArrowLeft:[38,0],ArrowRight:[-38,0],ArrowUp:[0,-24],ArrowDown:[0,24]}
    if(api.pov()&&(e.key==='ArrowUp'||e.key==='ArrowDown'))return
    if(e.key==='Escape'&&api.pov()){api.go(api.ui.id);return}
    if(keys[e.key]){
      const [dx,dy]=keys[e.key]
      if(e.shiftKey)api.pan(dx,dy)
      else api.rotate(dx,dy)
    }else if(e.key==='+'||e.key==='=')api.zoom(.804)
    else if(e.key==='-'||e.key==='_')api.zoom(1.24)
    else if(e.key==='Home')api.go(-1,0)
    else if(e.key==='Escape')api.ui.immerse(false)
    else if(e.key.toLowerCase()==='h')api.ui.immerse(!api.ui.immersed)
    else if(e.key==='PageDown')api.ui.step(1)
    else if(e.key==='PageUp')api.ui.step(-1)
    else return
    e.preventDefault()
  })
}

// Listen on the thumb control independently so a second finger can look around.
export function installWalking(pad,api){
  const keys=new Set(),knob=pad.querySelector('i')
  let touch=null,x=0,z=0,previous=0,raf=0
  const codes=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ShiftLeft','ShiftRight']
  function reset(){
    keys.clear();touch=null;x=0;z=0;previous=0
    knob.style.transform='translate(0px,0px)'
    if(raf)cancelAnimationFrame(raf)
    raf=0
  }
  function frame(t){
    raf=0
    if(!api.pov()||!api.live()||document.querySelector('dialog[open]'))return reset()
    const dt=previous?clamp((t-previous)/1000,0,.12):1/40
    previous=t
    const key=(...codes)=>Number(codes.some(k=>keys.has(k)))
    const dx=x+key('KeyD')-key('KeyA')
    const dz=z+key('KeyW','ArrowUp')-key('KeyS','ArrowDown')
    const f=dt*(key('ShiftLeft','ShiftRight')?6.5:3.1)/Math.max(1,Math.hypot(dx,dz))
    if(dx||dz)api.walkStep(dx*f,dz*f)
    if(touch!==null||keys.size)raf=requestAnimationFrame(frame)
    else previous=0
  }
  function run(){if(!raf)raf=requestAnimationFrame(frame)}
  const arrow=(e,down)=>{
    if(!down){keys.delete(e.code);return}
    if(!api.pov()||!api.live()||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
    if(!codes.includes(e.code))return
    e.preventDefault()
    if(!keys.has(e.code)){
      keys.add(e.code);run()
      if(!e.code.startsWith('Shift')){
        const right=e.code==='KeyD'?1:e.code==='KeyA'?-1:0
        api.walkStep(right*.13,right?0:e.code==='KeyW'||e.code==='ArrowUp'?.13:-.13)
      }
    }
  }
  const update=e=>{
    if(e.pointerId!==touch)return
    const r=pad.getBoundingClientRect(),k=r.width*.31
    const dx=(e.clientX-r.x-r.width*.5)/k,dz=(r.y+r.height*.5-e.clientY)/k
    const len=Math.max(1,Math.hypot(dx,dz))
    x=dx/len;z=dz/len
    knob.style.transform='translate('+x*k+'px,'+(-z*k)+'px)'
  }
  pad.addEventListener('pointerdown',e=>{
    if(touch!==null||!api.pov())return
    e.preventDefault();touch=e.pointerId;pad.setPointerCapture(touch)
    update(e)
    if(x||z)api.walkStep(x*.14,z*.14)
    run()
  })
  pad.addEventListener('pointermove',update)
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(evt,e=>{
    if(e.pointerId===touch){x=z=0;touch=null;knob.style.transform='translate(0px,0px)'}
  })
  document.addEventListener('keydown',e=>arrow(e,true))
  document.addEventListener('keyup',e=>arrow(e,false))
  window.addEventListener('blur',reset)
  document.addEventListener('visibilitychange',reset)
  return reset
}
