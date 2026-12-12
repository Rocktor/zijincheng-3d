import {rainView} from './dragon.js'
import {streams} from './rain.js'
import {camera,raycast} from './scene.js'
import {clamp,TAU} from './geometry.js'
import {textures} from './materials.js'
import {GPU,surfaces} from './webgl.js'
import {build} from './model.js'
import {entry,places} from './atlas.js'
import {aim,views,stabilize} from './shots.js'
import {Interface,$,notice} from './interface.js'
import {installControls,installWalking} from './controls.js'
import {Pedestrian} from './walk.js'
import {nearestExhibit} from './exhibits.js'
let canvas=$('view'),gpu,world,plan,cam,visible,ui,fence
let state,pending=0,free=false,zoomAnchor,offline=false,sun=0
const quiet=matchMedia('(prefers-reduced-motion:reduce)')
let playing=!quiet.matches,strong=true,waterTime=0,lastWater=0,waterID=0
function toggleWater(){
  playing=!playing
  if(!playing)cancelAnimationFrame(waterID)
  else animateWater()
  return playing
}
function animateWater(){
  cancelAnimationFrame(waterID)
  if(!ready()||!playing||!gpu.wet||!gpu.rain||document.hidden)return
  lastWater=performance.now()
  function drift(now){
    if(!ready()||!playing||!gpu.wet||document.hidden)return
    if(now-lastWater>=39&&!pending&&!$('panel').open){
      waterTime+=Math.min(.082,(now-lastWater)/1000)
      lastWater=now
      gpu.rain.paint(waterTime)
    }
    waterID=requestAnimationFrame(drift)
  }
  waterID=requestAnimationFrame(drift)
}
document.addEventListener('visibilitychange',animateWater)
quiet.addEventListener?.('change',()=>{if(quiet.matches&&playing){toggleWater();if(ui?.waterPlay)ui.waterPlay.textContent='播放'}})
let late=false,walker,resetWalk
const size=()=>[$('stage').clientWidth||innerWidth,$('stage').clientHeight||innerHeight]
const ready=()=>!!state&&!offline
function reference(){
  const [slug,num]=location.hash.slice(1).split('/')
  const id=slug==='city'?-1:places.find(p=>p.slug===slug)?.id??3
  return [id,num==='walk'&&id>=0&&id<12?'walk':views(id)[Number(num)]?Number(num):0]
}
function updateURL(id,j){
  const url='#'+entry(id).slug+(j?'/'+j:'')
  if(location.hash!==url)try{history.replaceState(null,'',url)}catch{}
}
function pause(){zoomAnchor=undefined}
function frame(){
  pending=0
  if(!ready())return
  const gl=gpu.gl
  // Keep the most recent pointer state. Do not build up a backlog on software WebGL.
  if(fence&&gl){
    const r=gl.clientWaitSync(fence,0,0)
    if(r===gl.TIMEOUT_EXPIRED){
      if(performance.now()-late>5500){gl.deleteSync(fence);fence=null}
      else{queue();return}
    }
    if(fence)gl.deleteSync(fence)
    fence=null
  }
  cam=camera(state,...size())
  visible=world.visible(cam,false,!!gpu.software)
  gpu.wet=rainView(cam)
  if(gpu.software&&gpu.wet){
    const m=streams(cam,visible,strong)
    gpu.render(world,cam,[...visible,m])
  }else gpu.render(world,cam,visible)
  if(gpu.wet&&gl)gpu.setRain(cam,visible,strong,waterTime)
  animateWater()
  ui.frame(cam)
  if(gl){
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush();late=performance.now()
  }
  canvas.setAttribute('aria-busy','false')
  const label=entry(ui.id).name+' · '+(walker.active?'地面漫游。拖动环顾四周，推摇杆或按 WASD 行走。':views(ui.id)[ui.idx][0]+'。拖动旋转，双指或滚轮缩放，点建筑看介绍。')
  if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label)
}
function queue(){
  if(!pending)pending=requestAnimationFrame(()=>{
    try{frame()}catch(e){failure(e)}
  })
}
// A navigation action commits one camera. There is no second pass after release.
function transient(){free=true;queue()}
function move(to){pause();state=to;queue()}
function go(id,idx=0){
  if(!gpu||offline)return
  if(idx==='walk')return enterWalk(id)
  const leaving=walker.active
  if(leaving){resetWalk();walker.active=false}
  const to=aim(id,idx,...size())
  free=false
  ui.close()
  if(ui.immersed)ui.immerse(false)
  ui.label(id,idx)
  updateURL(id,idx)
  move(to)
}
function enterWalk(id,initial=false){
  if(!walker||!walker.start(id))return go(id)
  resetWalk?.();pause()
  ui.close()
  if(ui.immersed)ui.immerse(false)
  free=false;state=walker.state(...size())
  ui.label(id,0);updateURL(id,'walk')
  if(!initial)queue()
}
function walkingFrame(){
  state=walker.state(...size());transient()
}
function walkStep(x,z){
  if(walker.active&&walker.step(x,z))walkingFrame()
}
function lighting(n){
  if(!ready())return
  const changed=n!==sun
  gpu.dusk=sun=n
  $('day').setAttribute('aria-pressed',String(!n))
  $('evening').setAttribute('aria-pressed',String(!!n))
  if(changed){queue()}
}
function pan(dx,dy,pinching=false){
  if(walker.active)return walkStep(-dx*.025,dy*.025)
  const h=Math.max(size()[1],300)
  const s=state.span/h
  const V=Math.sin(state.yaw),U=Math.cos(state.yaw)
  state.x+=(-U*dx-V*dy)*s
  state.z+=(V*dx-U*dy)*s
  if(zoomAnchor&&!pinching)zoomAnchor=null
  stabilize(state);transient()
}
function rotate(dx,dy){
  const k=Math.PI*.66/Math.max(510,Math.min(...size()))
  if(walker.active){walker.turn(dx*k*.57,dy*k*.483);return walkingFrame()}
  state.yaw=(state.yaw-dx*k)%TAU
  state.pitch+=dy*k*.623
  zoomAnchor=null
  stabilize(state);transient()
}
function north(){
  if(!ready())return
  if(walker.active){walker.yaw=0;return walkingFrame()}
  free=true;move({...state,yaw:0})
}
function zoom(f,x,y,reuse=false){
  if(!ready())return
  if(walker.active){walker.zoom(f);return walkingFrame()}
  let current=camera(state,...size())
  x??=current.cx;y??=current.cy
  const step=clamp(state.span*f,rainView(state)?.56:1.76,Math.min(5350,27900/state.lens))/state.span
  if(!reuse||!zoomAnchor){
    const p=visible?raycast(current,visible,x,y):null
    const valid=p&&p.distance<current.dist*1.65&&p.distance>current.dist*.22
    zoomAnchor=valid?p.point:[state.x,state.y,state.z].map((v,i)=>v+current.a[i]*(x-current.cx)/current.focal*current.dist+current.b[i]*(current.cy-y)/current.focal*current.dist)
  }
  // Scale the whole eye/target pair about a point on the actual surface.
  const anchor=zoomAnchor
  if(step<1||state.span<545){
    state.x=anchor[0]+(state.x-anchor[0])*step
    state.y=anchor[1]+(state.y-anchor[1])*step
    state.z=anchor[2]+(state.z-anchor[2])*step
  }
  state.span*=step
  if(state.span>164)state.pitch=Math.max(state.pitch,.004+clamp((state.span-168)/880,0,.81))
  state.dof=0
  stabilize(state);transient()
}
function focus(point,hall){
  if(walker.active){resetWalk();walker.active=false;ui.label(ui.id,0);updateURL(ui.id,0)}
  const [x,y,z]=point
  const goal=Math.min(Math.max(2,state.span*.49),hall?Math.max(19,hall[2]*1.66):117)
  free=true
  move(stabilize({...state,x,y,z,span:goal,lens:clamp(state.lens,1.21,2.55),
    pitch:Math.max(state.pitch,goal>88?.453:-.19),dof:0}))
}
function footprint(x,z){
  return plan.halls.find(([X,Z,w,d,a])=>{
    const c=Math.cos(a),s=Math.sin(a)
    return Math.abs((x-X)*c+(z-Z)*s)<w*.5+.33&&Math.abs((z-Z)*c-(x-X)*s)<d*.5+.33
  })
}
function pick(x,y,detail){
  if(!cam||!visible)return
  const hit=raycast(cam,visible,x,y)
  if(!Number.isFinite(hit.distance)||hit.part==='远景树带')return
  if(!detail&&ui.pointToFigure(cam,x,y))return
  if(detail){
    if(walker.active){zoom(walker.scale>1.35?walker.scale:.55);return}
    focus(hit.point);return
  }
  if(hit.part==='排水螭首'&&!rainView(cam))return go(3,11)
  if(!walker.active&&hit.part==='丹陛陈设'){
    const idx=nearestExhibit(hit.point)
    if(idx&&(ui.id!==3||ui.idx!==idx)){go(3,idx);return}
  }
  if(walker.active&&hit.id>=0){ui.details(hit.id);return}
  if(hit.id>=0){
    if(ui.id!==hit.id||state.span>280)go(hit.id)
    ui.details()
  }else if(!['宫城基址','中轴御道'].includes(hit.part))ui.local(hit)
}
function sculpture(p){
  if(!ready())return
  const [w,h]=size(),[x,y,z]=p
  free=true
  const span=Math.max(1.82,1.67*h/w)
  move(stabilize({...state,x,y,z,span,lens:3.97/span,dof:1.52,
    yaw:-2.103,pitch:-.029,vp:h<425?.55:.48}))
}
function capture(){
  if(!ready()||!cam)return
  // Export the already displayed frame. Do not repaint or resize the live view.
  const c=document.createElement('canvas')
  c.width=canvas.width;c.height=canvas.height
  const ctx=c.getContext('2d')
  ctx.drawImage(canvas,0,0)
  const f=Math.max(11,Math.round(Math.min(c.width,c.height)*.013))
  ctx.font=f+'px sans-serif';ctx.fillStyle='rgba(255,253,240,.96)'
  ctx.textAlign='right';ctx.shadowColor='#000';ctx.shadowBlur=4
  ctx.fillText('紫禁城 · 示意沙盘    © OpenStreetMap contributors',c.width-f,c.height-f,c.width-2*f)
  c.toBlob(blob=>{
    if(!blob){notice('暂时无法保存画面');return}
    const a=document.createElement('a')
    a.download='紫禁城-'+entry(ui.id).name+'-'+(walker.active?'漫游':views(ui.id)[ui.idx][0])+'.png'
    a.href=URL.createObjectURL(blob);a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
}
function resized(){
  if(!ready())return
  pause()
  const [w,h]=size()
  if(walker.active)state=walker.state(w,h)
  else if(!free)state=aim(ui.id,ui.idx,w,h)
  else state.vp=w/h<.81?.432:.482
  queue()
}
function failure(e){
  console.error(e);offline=true
  $('loading').hidden=false;$('loading').classList.remove('gone')
  $('progress').textContent='宫城加载中断，请重新载入。'
  $('retry').hidden=false;$('retry').onclick=()=>location.reload()
}
async function start(){
  const planReq=fetch('./plan.json').then(r=>{if(!r.ok)throw Error('轮廓数据加载失败');return r.json()})
  const gl=location.search.includes('compat=1')?null:canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  const mapReq=gl?surfaces().catch(()=>null):null
  await document.fonts.load('48px Brush','太和殿').catch(()=>{})
  $('progress').textContent='正在绘制建筑纹样'
  const assets=textures()
  plan=await planReq
  world=build(plan)
  const imgs=await mapReq
  if(gl&&imgs){
    try{gpu=new GPU(canvas,gl,assets,imgs)}catch(e){console.warn(e)}
  }
  if(!gpu){
    if(gl){const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh}
    const {Raster}=await import('./raster.js')
    gpu=new Raster(canvas,assets)
  }
  walker=new Pedestrian(world)
  const api={go,pan,rotate,zoom,pov:()=>walker.active,walkStep,live:ready,pick,north,focus,pause,footprint,capture,lighting,
    sculpture,markers:()=>visible?.find(m=>m.markers.length)?.markers,
    toggleWater,flow:()=>{strong=!strong;queue();return strong},strong:()=>strong,playing:()=>playing,software:()=>gpu.software,
    backend:()=>gpu.backend,overlay:()=>ui?.frame(cam)}
  ui=api.ui=new Interface(api)
  const [id,idx]=reference()
  if(idx==='walk')enterWalk(id,true)
  else{ui.label(id,idx);state=aim(id,idx,...size())}
  $('progress').textContent='正在生成'+entry(id).name+'视角'
  // Ignore resize notifications from browser chrome if the layout has not changed.
  window.addEventListener('resize',()=>{
    const [w,h]=size()
    if(!cam||cam.w!==w||cam.h!==h)resized()
  })
  window.addEventListener('hashchange',()=>go(...reference()))
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();offline=true
    // Never loop through reloads on a device with an unstable graphics context.
    resetWalk?.()
    $('loading').hidden=false;$('loading').classList.remove('gone')
    $('progress').textContent='图形显示已暂停，可手动切换至兼容模式。'
    $('retry').hidden=false;$('retry').textContent='进入兼容模式'
    $('retry').onclick=()=>{
      const url=new URL(location.href)
      url.searchParams.set('compat','1');location.replace(url.href)
    }
  })
  installControls(canvas,api)
  resetWalk=installWalking($('walkPad'),api)
  await new Promise(r=>requestAnimationFrame(r))
  frame()
  $('loading').classList.add('gone')
  document.body.classList.remove('loading')
  setTimeout(()=>$('loading').hidden=true,460)
  if(gpu.software)notice('当前使用兼容模式，已简化材质与光照',4500)
}
start().catch(failure)
