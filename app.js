import {welcome} from './welcome.js'
import {layoutText} from './layout-packet.js'
import {closeTurn} from './turn-cache.js'
import {FrameQueue,mayOverlap} from './present.js'
import {diagnostics} from './meter.js'
import {trackBronzes,warmBronze} from './garden-cast.js'
import {qianPick,leafPick} from './shots.js'
import {trackStone} from './bridge-lions.js'
import {trackSeat} from './seat.js'
import {trackPowder,prefetchPowder} from './powder.js'
import {signs,tabletKey} from './tablet.js'
import {work,initialArt,smallMaps,upgrade} from './supply.js'
import {resource} from './resource.js'
import {rainView,rainStopIndex,crest,roofIndex,ridgeView} from './shots.js'
import {dragonView} from './screen.js'
import {streams} from './rain.js'
import {camera,raycast} from './scene.js'
import {grab,track,confine,slide} from './glide.js'
import {clamp,TAU} from './geometry.js'
import {GPU,surfaces,warmPrograms} from './webgl.js'
import {build} from './model.js'
import {entry,places} from './atlas.js'
import {aim,views,stabilize,subject,jumpTo,detailIndex,boards} from './shots.js'
import {Interface,$,notice} from './interface.js'
import {installControls,installWalking} from './controls.js'
import {Pedestrian,walkable} from './walk.js'
import {nearestExhibit} from './exhibits.js'
const page=typeof document!=='undefined'
const meter=page&&new URL(location.href).searchParams.get('perf')==='1'?diagnostics():null
let trackMaps,awaitExterior,canvas=page&&$('view'),gpu,world,plan,cam,visible,ui
const submissions=new FrameQueue()
let labelQueued=false,state,pending=0,free=false,zoomAnchor,offline=false
const quiet=page&&matchMedia('(prefers-reduced-motion:reduce)')
const modes=['day','evening','rain','snow']
let weather='day'
const mode=()=>weather
const waterActive=()=>storm()||gpu?.fountain
const storm=()=>weather==='rain'||weather==='snow'
function initialWeather(id,j){
  const key=new URL(location.href).searchParams.get('weather')
  strong=key!=='flurry'&&key!=='drizzle'
  const name=key==='flurry'?'snow':key==='drizzle'?'rain':key
  setWeather(modes.includes(name)?name:rainView({place:id,framing:j})?'rain':id===6&&j===4?'snow':'day',false)
}
function setWeather(name,refresh=true){
  if(!modes.includes(name)||offline)return
  weather=name
  gpu.dusk=+(name==='evening')
  gpu.wet=name==='rain'
  gpu.snow=name==='snow'
  gpu.strong=strong
  for(const m of modes)$(m).setAttribute('aria-pressed',String(name===m))
  if(!storm())cancelAnimationFrame(waterID)
  if(refresh&&ready()){
    ui.conditions()
    updateURL(ui.id,walker.active?'walk':ui.idx)
    queue()
  }
}
function switchFlow(){
  strong=!strong
  setWeather(weather)
}
let playing=!quiet.matches,strong=true,waterTime=0,lastWater=0,waterID=0
function toggleWater(){
  playing=!playing
  if(!playing)cancelAnimationFrame(waterID)
  else animateWater()
  return playing
}
function animateWater(){
  cancelAnimationFrame(waterID)
  if(!ready()||!playing||!waterActive()||!gpu.rain||document.hidden)return
  lastWater=performance.now()
  function drift(now){
    if(!ready()||!playing||!waterActive()||document.hidden)return
    if(now-lastWater>=39&&!pending&&!$('panel').open){
      waterTime+=Math.min(.082,(now-lastWater)/1000)
      lastWater=now
      gpu.rain.paint(waterTime)
    }
    waterID=requestAnimationFrame(drift)
  }
  waterID=requestAnimationFrame(drift)
}
if(page)document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&gpu?.gl)closeTurn(gpu,true)
  animateWater()
})
quiet.addEventListener?.('change',()=>{if(quiet.matches&&playing){toggleWater();ui?.conditions()}})
let walker,resetWalk,lost=false
const size=()=>[$('stage').clientWidth||innerWidth,$('stage').clientHeight||innerHeight]
const ready=()=>!!state&&!offline
function reference(){
  const [slug,num]=location.hash.slice(1).split('/')
  const id=slug==='city'?-1:places.find(p=>p.slug===slug)?.id??3
  return [id,num==='walk'&&walkable(id)?'walk':jumpTo(id,num)]
}
// Named places and close-ups are browser destinations. Changes of weather,
// camera gestures, initial handoff and same-view resets edit the current visit.
let followingHistory=false,shownURL=''
function updateURL(id,j,visit=false){
  if(followingHistory)return
  const url=new URL(location.href)
  const mark=subject(id,j)?.slug||j
  url.hash=entry(id).slug+(mark?'/'+mark:'')
  const keep=rainView({place:id,framing:j})||id===6&&j===4
  if(weather==='day'&&!keep)url.searchParams.delete('weather')
  else url.searchParams.set('weather',strong||!storm()?weather:weather==='snow'?'flurry':'drizzle')
  if(location.href===url.href){shownURL=url.href;return}
  const record=visit&&!window.palaceArrival&&url.hash!==location.hash
  try{
    if(record)history.pushState(null,'',url.href)
    else history.replaceState(history.state,'',url.href)
    shownURL=url.href
  }catch{}
}
function pause(){zoomAnchor=undefined}
// Advance once, immediately before rendering a frame. There is no second
// requestAnimationFrame loop racing the camera or accumulating input lag.
function steer(){
  const frame=resetWalk?.read()
  if(!frame&&(!walker.active||walker.displayY===walker.y))return
  const {x=0,z=0,yaw=0,pitch=0,inward=0,active=false,dt=.016}=frame||{}
  if(walker.active){
    // A midpoint heading keeps forward + turn circular at low frame rates.
    if(yaw)walker.turn(yaw*.5,0)
    if(x||z)walker.step(x,z,true)
    if(yaw)walker.turn(yaw*.5,0)
    if(walker.settle(dt))queue()
    state=walker.state(...size())
  }else{
    const {x:X,y:Y,z:Z,span:S,yaw:A,pitch:P}=state
    // Use the optical centre of the current shot, even if the last pointer
    // gesture was a wheel zoom over a side panel. Do not reset the framing.
    if(inward){
      const [w,h]=size(),centre=[w*.5,h*state.vp]
      adjust(centre,centre,Math.exp(-inward),0,true)
    }
    if(x||z)slide(state,x,z)
    state.yaw=(state.yaw+yaw)%TAU
    state.pitch+=pitch
    constrain(state)
    // Simultaneous panning or rotation changes the ray. Rebase its depth
    // without running a costly mesh intersection on every single frame.
    if(inward&&(x||z||yaw||pitch))zoomAnchor.rebase=true
    if(active&&dt>0&&(x||z||yaw||pitch||inward)&&
      Math.abs(state.x-X)+Math.abs(state.y-Y)+Math.abs(state.z-Z)+
      Math.abs(state.yaw-A)+Math.abs(state.pitch-P)+Math.abs(state.span-S)<1e-10){
      resetWalk.rest()
      pause()
      return
    }
  }
  if(!inward||!active)pause()
  free=true
  if(active)queue()
}
function frame(){
  pending=0
  if(!ready())return
  const gl=gpu.gl
  if(gl&&submissions.latest){
    const handoff=labelQueued||window.palaceArrival||document.hidden
    const overlap=mayOverlap(world,gpu,cam,state,...size(),handoff)
    if(!submissions.available(gl,overlap,performance.now())){
      meter?.stalled();queue();return
    }
  }
  meter?.begin(gpu)
  steer()
  cam=camera(state,...size())
  cam.snow=gpu.snow&&gpu.strong;cam.wet=gpu.wet
  if(awaitExterior&&!cam.courtInterior&&!cam.lining)awaitExterior()
  visible=world.visible(cam,false,!!gpu.software)
  trackStone(cam,visible,world,gl,queue)
  trackBronzes(cam,visible,world,gl,queue)
  gpu.trackScreen?.(cam,visible,queue)
  trackMaps?.(cam,visible)
  trackPowder(gpu,world,cam,visible,queue)
  trackSeat(gpu,world,cam,visible,queue)
  gpu.trackStudy?.(cam,queue)
  meter?.ready()
  gpu.fountain=!gpu.snow&&!cam.walking&&cam.place===54&&['jet','basin','relief','mouth'].includes(subject(cam.place,cam.framing)?.slug)
  if(gpu.software&&(gpu.wet||gpu.fountain)){
    const m=streams(cam,visible,strong,!gpu.wet)
    gpu.render(world,cam,[...visible,m])
  }else gpu.render(world,cam,visible)
  if(waterActive()&&gl)gpu.setRain(cam,visible,strong,waterTime)
  animateWater()
  // The previous WebGL fence can take several frames on slower devices.
  // Never publish the new caption or guide buttons over that older camera.
  if(labelQueued){labelQueued=false;ui.label(ui.id,ui.idx)}
  else ui.frame(cam)
  if(gl)submissions.submit(gl)
  // A downloaded file may still have a decode and a GPU fence ahead
  // of it. Report the high-detail cast only once its mesh was submitted.
  if(ui.id===44||ui.id===45){
    const name=ui.id===44?'xiezhi':'chengguang'
    const cast=visible.find(m=>m.casting===name)
    const label=cast?name+'-'+cast.level:''
    if(canvas.dataset.casting!==label)canvas.dataset.casting=label
  }else if(canvas.dataset.casting)delete canvas.dataset.casting
  canvas.setAttribute('aria-busy','false')
  accessibleView()
  meter?.end(world,cam,visible,entry(ui.id).name)
}
function accessibleView(){
  const headline=$('name').textContent.trim()
  const place=entry(ui.id).name,framing=views(ui.id)[ui.idx][0]
  const prefix=headline&&headline!==place&&!framing.includes(headline)?place+' · '+headline:place
  const label=prefix+' · '+(walker.active?'地面漫游。拖动环顾四周，推摇杆或按 WASD 行走。':framing+'。'+(panDefault?'拖动平移，右键或 Shift 拖动旋转，':'拖动旋转，点侧边按钮切换平移，')+'双指或滚轮缩放，W 放大，S 缩小，A、D 左右平移，方向键旋转。点建筑看介绍。')
  if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label)
}
function queue(){
  meter?.queue()
  if(!pending)pending=requestAnimationFrame(()=>{
    try{frame()}catch(e){if(!gpu?.gl?.isContextLost())failure(e)}
  })
}
// A navigation action commits one camera. There is no second pass after release.
function transient(){free=true;queue()}
function move(to){pause();state=to;queue()}
function labelOnFrame(id,idx){
  if(!cam||window.palaceArrival){
    labelQueued=false
    ui.label(id,idx)
    return
  }
  ui.id=id;ui.idx=idx
  labelQueued=true
  canvas.setAttribute('aria-busy','true')
}
function go(id,idx=0){
  if(!gpu||offline)return
  if(idx==='walk')return enterWalk(id)
  warmBronze(id,subject(id,idx)?.slug)
  resetWalk?.();walker.active=false
  const to=aim(id,idx,...size(),world)
  free=false
  ui.close()
  if(ui.immersed)ui.immerse(false)
  labelOnFrame(id,idx)
  updateURL(id,idx,true)
  move(to)
}
function enterWalk(id,initial=false){
  if(!walker||!walker.start(id))return go(id)
  resetWalk?.();pause()
  ui.close()
  if(ui.immersed)ui.immerse(false)
  free=false;state=walker.state(...size())
  labelOnFrame(id,0);updateURL(id,'walk',!initial)
  if(!initial)queue()
}
function walkingFrame(){
  state=walker.state(...size());transient()
}
function walkStep(x,z){
  if(walker.active&&walker.step(x,z))walkingFrame()
}
let panDefault=true
function setPanFirst(value){
  panDefault=!!value
  pause()
  if(ready())accessibleView()
}
// Lock only a chosen interior. Looking over an exterior facade should not
// capture a free camera forever if it brushes through the building volume.
function roomID(s){
  if(s.roomID!==undefined)return s.roomID
  const id=s.place,i=s.framing,q=subject(id,i)
  return s.roomID=(q?.a?.inside||q?.kind==='room'||id===3&&i>=23&&i<=26)?id:0
}
function constrain(s){
  const room=roomID(s)
  if(!room)return stabilize(s)
  confine(s,room)
  return s
}
function pan(dx,dy){
  if(walker.active)return walkStep(-dx*.025,dy*.025)
  const h=size()[1]
  slide(state,-dx/h,dy/h)
  pause()
  constrain(state);transient()
}
function rotate(dx,dy){
  const k=Math.PI*.66/Math.max(510,Math.min(...size()))
  if(walker.active){walker.turn(dx*k*.57,dy*k*.483);return walkingFrame()}
  state.yaw=(state.yaw-dx*k)%TAU
  state.pitch+=dy*k*.623
  pause()
  constrain(state);transient()
}
function north(){
  if(!ready())return
  if(walker.active){walker.yaw=0;return walkingFrame()}
  free=true;move(constrain({...state,yaw:0}))
}
function drag(last,current,factor=1,twist=0){
  if(!ready()||walker.active)return
  adjust(last,current,factor,twist,false)
  transient()
}
function adjust(last,current,factor,twist,keys){
  const [w,h]=size(),room=roomID(state)
  if(!zoomAnchor||zoomAnchor.keys!==keys){
    const c=camera(state,w,h)
    // scene.raycast uses a non-normalized ray with dot(ray, forward)=1.
    // Its distance is axial depth, exactly the unit of glide.grab.
    const depth=visible&&!labelQueued?raycast(c,visible,last[0],last[1]).distance:Infinity
    zoomAnchor=grab(state,w,h,last[0],last[1],depth,!!(c.courtInterior||c.lining))
    // Use the same close-up floor as named view navigation.
    zoomAnchor.min=stabilize({...state,span:0}).span
  }else if(zoomAnchor.rebase){
    const {d,min}=zoomAnchor
    zoomAnchor=grab(state,w,h,last[0],last[1],d,!!room)
    zoomAnchor.min=min
  }
  const [u,v]=current,lo=zoomAnchor.min
  // The long-lens plan on a phone starts wider than the perspective cap.
  // Remember that starting field even after several separate wheel gestures.
  state.zoomCeiling??=Math.max(state.span,Math.min(5350,27900/state.lens))
  track(state,zoomAnchor,w,h,u,v,factor,twist,lo,state.zoomCeiling,room)
  const {x,y,z,pitch}=state
  constrain(state)
  if(state.x!==x||state.y!==y||state.z!==z||state.pitch!==pitch){
    // On a wall or map edge rebase under the current finger. Reversing
    // direction should move immediately with no extra mesh intersection.
    zoomAnchor=grab(state,w,h,u,v,zoomAnchor.d,!!room)
    zoomAnchor.min=lo
  }
  zoomAnchor.keys=keys
}
function zoom(f,x,y,reuse=false){
  if(!ready())return
  if(walker.active){walker.zoom(f);return walkingFrame()}
  const [w,h]=size(),point=[x??w/2,y??state.vp*h]
  if(!reuse)pause()
  drag(point,point,f)
}
function focus(point,hall){
  if(walker.active){resetWalk();walker.active=false;labelOnFrame(ui.id,0);updateURL(ui.id,0)}
  const [x,y,z]=point
  const goal=Math.min(Math.max(2,state.span*.49),hall?Math.max(19,hall[2]*1.66):117)
  free=true
  move(constrain({...state,x,y,z,span:goal,lens:clamp(state.lens,1.21,2.55),
    pitch:Math.max(state.pitch,goal>88?.453:-.19),dof:0}))
}
function footprint(x,z){
  return plan.halls.find(([X,Z,w,d,a])=>{
    const c=Math.cos(a),s=Math.sin(a)
    return Math.abs((x-X)*c+(z-Z)*s)<w*.5+.33&&Math.abs((z-Z)*c-(x-X)*s)<d*.5+.33
  })
}
function pick(x,y,detail){
  if(offline||!cam||!visible||labelQueued)return
  const hit=raycast(cam,visible,x,y)
  if(!Number.isFinite(hit.distance)||hit.part==='远景树带')return
  if(!detail&&ui.pointToFigure(cam,x,y))return
  if(detail){
    if(walker.active){zoom(walker.scale>1.35?walker.scale:.55);return}
    focus(hit.point);return
  }
  if(!walker.active&&hit.id>=0){
    const title=hit.part
    const slug=title.startsWith('匾额 · ')?tabletKey(boards.find(a=>a.id===hit.id&&title.endsWith(signs[a.i]))||{}):
      ((hit.id===4||hit.id===5)&&title.endsWith(' · 明间')||hit.id===3&&title==='建极绥猷')?leafPick(hit.id,hit.point):
      hit.id===19&&title==='养心殿 · 陈设'?leafPick(19,hit.point):
      hit.id===7&&title==='乾清宫 · 明间'?qianPick(hit.point):
      hit.id===7&&title==='乾清宫 · 御座'?'screens':
      hit.id>=24&&hit.id<=27&&title==='三交六椀菱花'?'linghua':
      hit.id>=24&&hit.id<=27&&(title==='平身科斗栱'||title==='柱头科斗栱')?'brackets':
      hit.id===10&&title==='双龙戏水栏板'?'twins':
      hit.id===10&&title==='穿花龙栏板'?'floral':
      hit.id===10&&(title==='钦安殿宝顶'||title==='宝顶垂链')?'crown':
      hit.id===10&&(title==='行龙砖'||title==='脊花砖')?'curb':
      hit.id===10&&title==='钦安殿前抱厦'?'porch':
      hit.id===10&&title==='六龙丹陛石'?(ui.idx===detailIndex(10,'steps')?'scroll':'steps'):
      hit.id===10&&title==='古铜方香炉'?'censer':
      hit.id===10&&title==='龙凤望柱头'?hit.detailKey||'finial':
      hit.id===10&&title.endsWith('香亭')?(title.startsWith('东')?'eastwing':'westwing'):
      hit.id===44&&Math.abs(hit.point[0])<2.11&&Math.abs(hit.point[2]+356.712)<1.43&&/门外连理柏|树池/.test(title)?
        (hit.point[1]<1.14?'treebed':ui.id===44&&subject(44,ui.idx)?.slug==='cypress'?'interlace':'cypress'):
      hit.id===44&&title==='天一门青铜香炉'?(ui.id===44&&subject(44,ui.idx)?.slug==='tripod'?(hit.point[1]<1.089?'pedestal':hit.point[1]<1.744?'leg':Math.abs(hit.point[0])>.496&&hit.point[1]<2.673?'ear':hit.point[1]<2.142?'chasing':'smokewindow'):'tripod'):
      hit.id===44&&title==='云鹤琉璃影壁'?(ui.id===44&&subject(44,ui.idx)?.slug==='clouds'?'feather':'clouds'):
      hit.id===44&&title==='天一门勾头与滴水'?'goutou':
      hit.id===44&&title==='天一门八方石座'?'stonebase':
      hit.id===44&&/天一门(石望柱|如意瓶栏)/.test(title)?'rail':
      hit.id===44&&(title==='天一门'||title==='天一门琉璃斗栱'||title==='绿琉璃仿木椽')&&hit.point[1]>5.97&&hit.point[1]<6.838?'flowerheads':
      hit.id===44&&title==='天一门'&&hit.point[1]>2.554&&hit.point[1]<5.868&&Math.abs(hit.point[0])<2.394?'voussoir':
      hit.id===44&&title.includes('獬豸')?(hit.point[0]<0?'westbeast':hit.point[1]<1.133?'claw':hit.point[1]>1.644?'fire':'bronze'):
      hit.id===45&&/铜镀金跪象|卧象树池|如意瓶栏|花瓣望柱/.test(title)?(hit.point[0]>0?'kneeling':'westcast'):
      hit.id===45&&title.startsWith('承光门')?(hit.point[2]<-417.2?'passage':'southgate'):
      hit.id===61||hit.id===62?({'净瓶与荷叶':'pierced','云龙望柱':'cloud','合角吻':'kiss','檐角走兽':'kiss','井亭垂兽':'kiss'})[title]|| (hit.point[1]>2.98?'slope':hit.point[1]>2.394?'beam':hit.id===62&&hit.point[1]>1.88&&Math.hypot(hit.point[0]+37.13,hit.point[2]+371.9)<.245?'wheel':hit.point[1]>.681?'cap':'pierced'):
      title==='水法盆壁蟠螭'?'relief':
      title==='石狮承盆水法'?(hit.point[1]>1.44?'mouth':hit.point[1]>.863?'relief':hit.point[1]>.212?'basin':'jet'):
      title==='桥柱石狮'||title==='桥柱幼狮'?(hit.point[0]>-154&&Math.abs(hit.point[2]-321.292)<.54?'raised':'lionpost'):
      title==='连珠莲座'?'lotuspost':title==='桥栏穿花龙'?'bloom':title==='断虹桥'?'bridge':
      title==='方灯'?(hit.id===33||hit.id===34?'light':'lamp'):
      (hit.id===33||hit.id===34)&&title.endsWith('慢道')?'ramps':
      title==='城门铺首与门钉'?(hit.id===0?(Math.abs(hit.point[0])>30?'yemen':null):'nails'):
      title.endsWith('雌狮')?'lion':title.endsWith('雄狮')?'male':/麒麟|獬豸/.test(title)?'bronze':
      /铜缸|铁缸/.test(title)?'vat':({'诚肃门琉璃花心':hit.point[0]<146?'qianxing':'blossom','前星门':'qianxing','奉先门':'fengmen','诚肃门':'chengsu','养心门九花':'blooms','养心门方灯':'lamp','北横街方灯':'lamps','顺贞门鎏金角花':'pegs','云纹铜香炉':'smoke','立式日晷':'dial','鎏金香炉':'burner','鎏金铜亭':'shrine','琉璃团花':'flower','端面团花':'flower','八方白石栏':'vat'})[title]||null
    if(slug){
      const i=detailIndex(hit.id,slug),same=ui.id===hit.id
      if(i>=0&&(!same||ui.idx!==i)&&!(same&&slug==='vat'&&subject(ui.id,ui.idx)?.kind==='vessel'))return go(hit.id,i)
    }
  }
  if(hit.id===35&&hit.part==='琉璃蟠龙'&&!walker.active){
    const idx=dragonView(hit.point)
    if(idx>=2&&(ui.id!==35||ui.idx!==idx))return go(35,idx)
  }
  if(hit.id===3&&!walker.active){
    const focus={'沥粉贴金云龙柱':24,'金漆宝座':25,'蓝地珐琅器与曲腿高几':detailIndex(3,'votive'),'仙鹤与海水山石':detailIndex(3,'crane'),'建极绥猷':23,'蟠龙藻井':26,'云龙御路石':22}[hit.part]
    if(focus&&(ui.id!==3||ui.idx!==focus)&&!(focus===22&&hit.point[2]<145))return go(3,focus)
  }
  if(hit.part==='九龙大石雕'&&!walker.active&&!(ui.id===5&&ui.idx>=5))return go(5,5)
  if(hit.part==='人字柏'&&!walker.active&&!(ui.id===10&&ui.idx===4))return go(10,4)
  if(hit.part==='故宫博物院题字'&&!walker.active&&!(ui.id===11&&ui.idx===2))return go(11,2)
  if(hit.part==='排水螭首'&&!rainView(cam)){
    const j=rainStopIndex(hit.id)
    if(j>0)return go(hit.id,j)
  }
  if(hit.part==='檐角走兽'&&hit.id!==3&&roofIndex(hit.id)>0&&!walker.active&&!ridgeView(ui.id,ui.idx))return go(hit.id,roofIndex(hit.id))
  if(hit.id===3&&!walker.active&&ui.idx!==3&&ui.idx<14){
    const k={'檐角走兽':3,'垂兽':15,'正脊大吻':16,'飞椽与檐椽':20,'平身科斗栱':18,'柱头科斗栱':18,'勾头与滴水':17,'套兽':19}[hit.part]
    if(k)return go(3,k)
  }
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
  const row=crest(world,ui.id),scale=ui.id===3?1:row.scale/1.09
  const span=Math.max(1.346,1.03*h/w)*scale
  move(stabilize({...state,x,y,z,span,lens:3.24*scale/span,dof:1.52*scale,
    yaw:ui.id===3?-2.036:row.yaw,pitch:.037,vp:h<425?.533:.49}))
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
  const hasWall=visible?.some(m=>m.geo.name==='琉璃蟠龙'),hasLetters=visible?.some(m=>m.geo.name.startsWith('匾额'))
  if(hasWall||hasLetters){
    const label=(hasWall?'九龙壁 · Francesco Bini  ':'')+(hasLetters?'匾额改绘  ':'')+'CC BY-SA 4.0 · rocktor.github.io/zijincheng-3d/CREDITS.html'
    ctx.fillText(label,c.width-f,c.height-f*2.42,c.width-2*f)
  }
  c.toBlob(blob=>{
    if(!blob){notice('暂时无法保存画面');return}
    const a=document.createElement('a')
    a.download='紫禁城-'+({day:'日景',evening:'夕照',rain:'雨景',snow:'雪景'})[weather]+'-'+entry(ui.id).name+'-'+(walker.active?'漫游':views(ui.id)[ui.idx][0])+'.png'
    a.href=URL.createObjectURL(blob);a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
}
function resized(){
  if(!ready())return
  pause()
  const [w,h]=size()
  if(walker.active)state=walker.state(w,h)
  else if(!free)state=aim(ui.id,ui.idx,w,h,world)
  else state.vp=w/h<.81?.432:h<510?.459:.482
  queue()
}
function failure(e){
  console.error(e);offline=true;window.palaceArrival?.failed()
  $('loading').hidden=false;$('loading').classList.remove('gone')
  $('progress').textContent='宫城加载中断，请重新载入。'
  $('retry').hidden=false;$('retry').onclick=()=>location.reload()
}
async function start(){
  const launch=window.palaceStartup
  let planReq
  if(launch?.plan)try{
    const p=launch.plan instanceof Uint8Array?JSON.parse(layoutText(launch.plan)):launch.plan
    if(Array.isArray(p?.halls))planReq=p
  }catch{} // Corrupt starter or a stale mirror. Read the original below.
  planReq??=resource('./plan.json',r=>r.json())
  const [firstId,firstView]=reference()
  if(firstView!=='walk')warmBronze(firstId,subject(firstId,firstView)?.slug)
  const materialReq=initialArt(import.meta.url,firstId)
  const gl=location.search.includes('compat=1')?null:canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  let primary=true
  const mapReq=gl?smallMaps(launch?.maps).catch(()=>{primary=false;return surfaces().catch(()=>null)}):null
  const post=gl&&firstId===3&&firstView!=='walk'&&camera(aim(3,firstView,...size()),...size()).courtInterior?prefetchPowder():null
  if(gl)warmPrograms(gl)
  $('progress').textContent='正在绘制建筑纹样'
  const [footprints,art,imgs]=await Promise.all([planReq,materialReq,mapReq])
  delete window.palaceStartup
  let fullMaps,fullReq
  const assets=art.maps
  performance.mark('high-decoded')
  plan=footprints
  world=build(plan)
  performance.mark('high-maps')
  if(gl&&imgs&&!gl.isContextLost()){
    try{gpu=new GPU(canvas,gl,assets,imgs)}catch(e){console.warn(e)}
  }
  if(!gpu){
    if(gl){const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh}
    const {Raster}=await import('./raster.js')
    gpu=new Raster(canvas,assets)
  }else{
    // texSubImage3D has consumed the pixel data. Clear the shared array
    // retained by the completed worker promise before building geometry.
    // Raster still owns and samples its original pixels.
    world.indexed=!gpu.occlude
    assets.length=0
  }
  if(post)await post(gpu)
  performance.mark("high-shader")
  walker=new Pedestrian(world)
  const api={go,queue,pan,rotate,zoom,grab:drag,panFirst:()=>panDefault,setPanFirst,pov:()=>walker.active,walkStep,live:()=>ready()&&!window.palaceArrival&&!$('panel').open,pick,north,focus,pause,footprint,capture,setWeather,mode,
    sculpture,markers:()=>ridgeView(ui.id,ui.idx)?crest(world,ui.id)?.marks:undefined,
    toggleWater,flow:switchFlow,strong:()=>strong,playing:()=>playing,software:()=>gpu.software,
    backend:()=>gpu.backend,overlay:()=>ui?.frame(cam)}
  ui=api.ui=new Interface(api)
  let [id,idx]=reference()
  trackMaps=upgrade(gpu,world,art,queue)
  initialWeather(id,idx)
  if(idx==='walk')enterWalk(id,true)
  else{ui.label(id,idx);state=aim(id,idx,...size(),world)}
  let activeHref=location.href
  const followEntry=()=>{
    if(activeHref===location.href)return
    ;[id,idx]=reference()
    initialWeather(id,idx)
    go(id,idx)
    activeHref=location.href
  }
  // Interiors use their own small set of maps. Load outside masonry, sky
  // and normal maps on first exit, including free camera movement.
  if(gpu.gl&&primary){
    const initial=camera(state,...size())
    if(initial.courtInterior||initial.lining){
      awaitExterior=()=>{
        awaitExterior=null
        surfaces().then(installExterior).catch(()=>{})
      }
    }else fullReq=surfaces().then(data=>fullMaps=data).catch(()=>null)
  }
  $('progress').textContent='正在生成'+entry(id).name+'视角'
  // Ignore resize notifications from browser chrome if the layout has not changed.
  window.addEventListener('resize',()=>{
    const [w,h]=size()
    if(!cam||cam.w!==w||cam.h!==h)resized()
  })
  // A visit can change both ?weather and the hash. Listen for a history
  // traversal even when no standalone fragment change is reported.
  const followVisit=()=>{
    if(window.palaceArrival||shownURL===location.href)return
    shownURL=location.href
    followingHistory=true
    try{
      const next=reference()
      initialWeather(...next)
      go(...next)
    }finally{followingHistory=false}
  }
  window.addEventListener('popstate',followVisit)
  window.addEventListener('hashchange',followVisit)
  function adoptEntry(visibleEntry){
    const first=visibleEntry?.camera(id)
    if(first?.walking&&walker.active&&walker.id===id){
      // Never move the visitor to a second landing while upgrading a view.
      if(first.foot){
        const [x,y,z,displayY,metres]=first.foot
        // Reject a stale or inconsistent floor, even with a cached preview.
        if(walker.map.support(x,z,y)===y)Object.assign(walker,{x,y,z,displayY,metres})
      }
      walker.yaw=first.yaw;walker.pitch=first.pitch;walker.scale=first.scale
      state=walker.state(...size())
    }else if(first&&!walker.active&&ui.id===id&&ui.idx===idx){
      if(!visibleEntry.exact){
        ui.label(id,0);updateURL(id,0);state=aim(id,0,...size(),world)
      }
      Object.assign(state,first,{dof:0})
      constrain(state);free=true
    }
  }
  // A lost graphics driver must not restart this trip or reconstruct the
  // camera from just the URL. Keep the walking surface, gesture and weather.
  async function recover(event){
    event?.preventDefault()
    if(lost||!gpu.gl)return
    lost=true;offline=true
    closeTurn(gpu)
    // Only the last frame is needed for the first fallback draw. Drop
    // inactive buffers before expanding indices into triangle lists.
    if(world.indexed)world.evict(m=>world.releaseBuffers(m,null),1)
    if(pending)cancelAnimationFrame(pending)
    pending=0;submissions.lost();awaitExterior=trackMaps=null
    resetWalk?.();cancelAnimationFrame(waterID)
    performance.mark('palace-interrupted')
    const early=window.palaceArrival
    if(early)early.recovering?.()
    else{
      ui.close()
      document.body.classList.add('recovering')
      $('interface').inert=true
      $('loading').hidden=false;$('loading').classList.remove('gone')
      $('progress').textContent='正在用兼容模式恢复当前视角'
    }
    // The texture arrays used by the old GPU were released at start-up.
    // Rebuild only here. Requests use the same local, cacheable sources.
    const [{Raster},art]=await Promise.all([import('./raster.js'),initialArt(import.meta.url,ui.id)])
    const fresh=canvas.cloneNode(false),old=canvas
    const next=new Raster(fresh,art.maps)
    clearTimeout(gpu.postRelease)
    world.restoreTriangles()
    gpu=next
    canvas=fresh
    installControls(canvas,api,false)
    trackMaps=upgrade(gpu,world,art,queue)
    try{
      const url=new URL(location.href)
      url.searchParams.set('compat','1')
      history.replaceState(history.state,'',url.href)
      const recorded=new URL(activeHref)
      recorded.searchParams.set('compat','1')
      activeHref=recorded.href
    }catch{}
    await showAfterRecovery()
    async function showAfterRecovery(){
      // Wait for any in-progress pointer on the small renderer to finish.
      while(early?.busy)await new Promise(r=>requestAnimationFrame(r))
      offline=false
      if(early){followEntry();early.sealKeys?.();adoptEntry(early)}
      setWeather(weather,false)
      if(walker.active)state=walker.state(...size())
      if(pending)cancelAnimationFrame(pending)
      frame()
      old.replaceWith(fresh)
      // frame() updates the canvas element, not its predecessor.
      ui.conditions()
      $('retry').hidden=true
      $('loading').hidden=true;$('loading').classList.add('gone')
      document.body.classList.remove('loading','recovering')
      $('interface').inert=false
      early?.finish()
      if(early)resetWalk.adopt(early.held,early.stick)
      performance.mark('palace-recovered')
      if(!performance.getEntriesByName('palace-shown').length)performance.mark('palace-shown')
      notice('已用兼容模式恢复视角，材质与光照有所简化',4900)
    }
  }
  const onLoss=e=>recover(e).catch(failure)
  if(gpu.gl)canvas.addEventListener('webglcontextlost',onLoss,{once:true})
  installControls(canvas,api)
  resetWalk=installWalking($('walkPad'),api)
  if(gpu.gl?.isContextLost())return onLoss()
  const next=()=>new Promise(r=>requestAnimationFrame(r))
  await next()
  if(lost)return
  const visibleEntry=window.palaceArrival
  if(visibleEntry){
    followEntry()
    const view=camera({...state,...visibleEntry.camera(id)},...size())
    view.snow=gpu.snow&&gpu.strong
    await world.prewarm(view,!!gpu.software)
    performance.mark('high-shapes')
    if(!lost&&gpu.occlude&&!visibleEntry.busy)await gpu.prepareCoverage(view,world.visible(view))
    if(lost)return
    if(gpu.gl?.isContextLost())return onLoss()
  }
  if(gpu.gl&&fullMaps){
    gpu.installMaps(fullMaps)
    performance.mark('palace-surfaces')
    primary=false
  }
  let revision
  do{
    // A late gesture needs another high-resolution submission. While the
    // previous one is in flight, frame() normally just schedules a retry.
    // Keep the interactive preview until a new camera can actually be sent.
    while(visibleEntry&&!offline&&!lost&&(visibleEntry.busy||gl&&
      submissions.busy(gl,performance.now())))await next()
    if(offline||lost)return
    if(visibleEntry)followEntry()
    visibleEntry?.sealKeys?.()
    revision=visibleEntry?.revision
    adoptEntry(visibleEntry)
    if(pending)cancelAnimationFrame(pending)
    performance.mark("high-render")
    frame()
    performance.mark("high-upload")
    if(gpu.gl?.isContextLost())return onLoss()
    if(visibleEntry){
      const stamp=performance.now(),firstFence=submissions.latest
      while(!offline&&firstFence&&firstFence===submissions.latest&&performance.now()-stamp<128&&
        gl.clientWaitSync(firstFence,0,0)===gl.TIMEOUT_EXPIRED)await next()
      await next()
      if(offline||lost)return
      if(gpu.gl?.isContextLost())return onLoss()
    }
  }while(visibleEntry&&(visibleEntry.busy||visibleEntry.revision!==revision))
  if(visibleEntry)$('loading').hidden=true
  $('loading').classList.add('gone')
  document.body.classList.remove('loading')
  $('interface').inert=false
  visibleEntry?.finish()
  resetWalk.adopt(visibleEntry?.held,visibleEntry?.stick)
  performance.mark('palace-shown')
  function installExterior(images){
    if(!images||offline||lost||!gpu.gl||gpu.gl.isContextLost())return
    gpu.installMaps(images)
    performance.mark('palace-surfaces')
    queue()
  }
  if(gpu.gl&&primary&&fullReq)fullReq.then(installExterior).catch(()=>{})
  setTimeout(()=>{if(!offline)$('loading').hidden=true},460)
  welcome(walker.active)
}
if(page)start().catch(failure)
else work()
