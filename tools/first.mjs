import {launch} from './delivery.js'
import {localWalker} from './steps.js'
import {grab,track,confine,slide as drift} from './glide.js'
import {installPointers,keyCode,typing,viewRates} from './controls.js'
// A real WebGL scene rendered from an offline LOD of the exact model.
// No framework, no animation loop. Repaint only on gestures or viewport resize.
(()=>{
const $=id=>document.getElementById(id),box=$('arrival'),status=$('quality')
let el=$('first')
const {min,max,ceil,round,cos,sin,asin,hypot,PI,exp}=Math
const clamp=(v,lo,hi)=>min(hi,max(lo,v))
let {id,idx,num,inside,listeners,data:opening,palette:external,name,hash,routes,select,showers}=window.palaceOpening
const menu=$('earlyMenu')
let resetInput,revision=0
delete window.palaceOpening
let base,views,exact
$('subject').textContent=name
let snow,wet,dusk
function changeLight(weather){
  snow=weather==='snow'||weather==='flurry'||!weather&&id===6&&idx===4
  wet=weather==='rain'||weather==='drizzle'||!weather&&showers
  dusk=weather==='evening'
}
changeLight(new URL(location.href).searchParams.get('weather'))
let stepper,thumb=null,thumbX=0,thumbZ=0
const pad=$('earlyWalk')
const ground=(id,num)=>num==='walk'&&__LANDINGS__[id]
let landing=ground(id,num)
// The actual support is resolved offline. Preserve the exact eye point
// when looking, changing field of view or rotating a phone in the hand.
function standing(w,h,pose,ground){
  const [a,b,c,u,v]=landing,yaw=pose?.yaw??u,pitch=pose?.pitch??v,scale=pose?.scale??1
  const r=w/h,lens=(r<.81?.549:max(.697,r*.504))*scale,dist=26,f=dist*cos(pitch)
  const x=(ground?.x??a)-f*sin(yaw),y=(ground?.displayY??b)+1.65-dist*sin(pitch),z=(ground?.z??c)-f*cos(yaw)
  return {x,y,z,yaw,pitch,span:dist/lens,lens,vp:.48,walking:true,scale}
}
const camera=()=>{
  const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight,ar=w/h
  if(landing)return standing(w,h,pos,stepper)
  if(id===-1){
    const vertical=ar<.82,plan=idx===1,full=idx!==2,dx=full?451:108
    const yaw=plan||vertical||!full?0:-.285,pitch=plan?1.57077:vertical?1.08:full?.808:.733
    const lens=plan?28:4.65
    const C=cos(yaw),S=sin(yaw),A=cos(pitch),B=sin(pitch)
    let span=1143,vp=vertical?.447:.46
    for(let j=0;j<5;j++){
      let U=0,R=-Infinity,L=Infinity
      for(let x of [-dx,dx])for(let z of [-571,559])for(let y of [-14,23]){
        const u=S*x+C*z,r=lens/(lens*span-A*u-B*y),v=vp-r*(A*y-B*u)
        U=max(U,Math.abs(r*(C*x-S*z)));R=max(R,v);L=min(L,v)
      }
      const top=vertical?.116:.097,bottom=vertical?.724:h<508?.742:.818
      span*=max((R-L)/(bottom-top),U/(ar*(vertical?.461:.446)))
      vp+=(bottom+top-R-L)/2
    }
    return {x:0,y:9,z:17,yaw,pitch,span,lens,vp}
  }
  const vertical=ar<.81
  let [x,y,z,yaw,pitch,s,l,dof,m]=views[idx]||base
  if(vertical&&id===3&&!views[idx])[x,y,z,yaw,pitch,s,l,m]=[.62,14.56,95,-.113,.037,97,1.745,80.3]
  if((id===3||id===0)&&idx===1)pitch=asin((1.65-y)/(s*l))
  const span=max(s*(ar>2.19?1.044:1),(m||s*1.16)/ar,id===19&&vertical&&(idx===15||idx===16)?3280/h:0)
  return {x,y,z,yaw,pitch,span,lens:l*s/span,vp:id===19&&idx===5?(vertical?.257:h<510?.222:.218):vertical?.432:h<510?.459:.482}
}
let pos,initial,changed=0,frame=0,queued=0,done=false,navigated=false,gl,render,started=false
const points=new Map(),held=new Set()
let keyLock=false
function on(node,type,handler,more={}){node.addEventListener(type,handler,{signal:listeners.signal,...more})}
// If the visitor is already studying one of these objects, its first
// relief belongs in the opening render. Queue it ahead of incidental fonts.
function reserve(){
  const startup=window.palaceStartup
  if(!startup||done||document.body.classList.contains('ready'))return
  const file=inside&&id===routes.taihe[0]?'post-study':
    id===routes.shenwu?.[0]?'north':id===routes.jiulongbi?.[0]?'jiulong-lod':null
  if(!file)return
  const bank=startup.mapsInFlight??=new Map()
  const path='./assets/'+file+'.webp'
  if(bank.has(path))return
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),18500)
  bank.set(path,fetch(path,{priority:'low',signal:ac.signal}).then(r=>r.ok?r.blob():null).catch(()=>null).finally(()=>clearTimeout(timer)))
}
function start(){
  if(started)return
  started=true
  launch('./assets/prelude.bin?v=__PRELUDE__','./assets/folio.bin?v=__FOLIO__','./assets/paint.js?v=__PAINT__','__WORKER_SHA__')
  setTimeout(reserve,155)
}
function dispose(){
  try{gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
  box.remove()
}
function finish(){
  if(done)return
  done=true;listeners.abort()
  if(menu.open)menu.close()
  box.style.pointerEvents='none';box.style.opacity=0
  const focused=box.contains(document.activeElement)
  if(focused)$('view')?.focus({preventScroll:true})
  setTimeout(dispose,345)
  window.palaceArrival?.inlay?.img.close()
  delete window.palaceArrival
}
function abort(error){
  if(done)return
  if(error)console.warn('首屏模型暂不可用',error)
  start();finish()
}
function draw(){
  queued=0
  if(done||!render)return
  try{render(pos);el.dataset.frame=++frame}catch(error){abort(error)}
}
function update(){
  changed++;revision++
  if(landing)pos=camera()
  else if(inside&&exact)confine(pos,id)
  else{
    pos.x=clamp(pos.x,-455,455);pos.z=clamp(pos.z,-562,579)
    pos.y=clamp(pos.y,.16,57)
    const limit=[49,50,52,53,61,62].includes(id)?-1.57075:id===3&&idx>=23||id===21&&num==='octagon'?-1.535:-.94
    pos.pitch=clamp(pos.pitch,max(limit,asin(clamp((.85-pos.y)/(pos.lens*pos.span),-.99999999,.991))),PI*.499994)
  }
  if(render&&!queued)queued=requestAnimationFrame(draw)
}
let anchor
function resetPivot(){anchor=null}
function drag(a,b,f,t){
  const w=el.clientWidth,h=el.clientHeight,room=inside&&exact?id:0
  if(!anchor)anchor=grab(pos,w,h,a[0],a[1],0,!!room)
  track(pos,anchor,w,h,b[0],b[1],f,t,max(.33,initial*.235),min(5350,initial*3.4),room)
  if(room&&confine(pos,room))anchor=grab(pos,w,h,b[0],b[1],anchor.d,true)
  update()
}
function zoom(f,x,y,reuse){
  if(landing){pos.scale=clamp(pos.scale/f,.83,2.5);return update()}
  if(!reuse)resetPivot()
  drag([x,y],[x,y],f,0)
}
function turn(x,y){
  resetPivot()
  const k=PI*.66/max(510,min(el.clientWidth,el.clientHeight))
  if(landing){
    pos.yaw=(pos.yaw-x*k*.57)%(2*PI);pos.pitch=clamp(pos.pitch+y*k*.483,-1.21,1.10)
  }else{
    pos.yaw=(pos.yaw-x*k)%(2*PI);pos.pitch+=y*k*.623
  }
  update()
}
function controls(){
  // A contact may start before the model's network response. Capture on
  // the persistent container and apply its real deltas to the chosen shot
  // once the camera table is available, including a pinch still in flight.
  const waiting=[]
  box.style.touchAction='none'
  function apply(fn,...args){
    if(pos)return fn(...args)
    const previous=waiting[waiting.length-1]
    if(fn===turn&&previous?.[0]===turn){
      previous[1][0]+=args[0];previous[1][1]+=args[1];return
    }
    if(waiting.length<100)waiting.push([fn,args])
  }
  const resetPointers=installPointers(box,{
    live:()=>!done&&!menu.open&&!navigated,
    pov:()=>!!landing,
    panFirst:()=>true,
    pause:()=>apply(resetPivot),
    grab:(...args)=>apply(drag,...args),
    zoom:(...args)=>apply(zoom,...args),
    rotate:(...args)=>apply(turn,...args),
    pan:(dx,dy)=>apply(()=>{
      if(!stepper)return turn(dx,dy)
      stepper.yaw=pos.yaw
      stepper.step(-dx*.025,dy*.025)
      update()
    })
  },on,points)
  // Match the main camera's angular and pan speeds. Browser key-repeat
  // intervals are unrelated to the display clock and can starve handover.
  let lastKey=0,keyTick=0
  function stride(x,z,dt,shifted,right,forward){
    resetPivot()
    if(landing){
      const turn=x*dt*.59
      if(stepper){
        const speed=(shifted?6.5:3.1)*dt/max(1,hypot(right,forward))
        stepper.yaw=pos.yaw-turn
        const moved=stepper.step(right*speed,forward*speed,true)
        const previous=stepper.displayY
        stepper.settle(dt)
        if(!x&&!moved&&previous===stepper.displayY)return
      }
      pos.yaw=(pos.yaw-2*turn)%(2*PI)
    }else{
      const [dx,up,yaw,pitch,inward]=viewRates(x,z,shifted,right,forward)
      if(inward){
        zoom(exp(-inward*dt),el.clientWidth*.5,el.clientHeight*pos.vp)
        resetPivot()
      }
      if(dx||up)drift(pos,dx*dt,up*dt)
      pos.yaw=(pos.yaw+yaw*dt)%(2*PI)
      pos.pitch+=pitch*dt
    }
    update()
  }
  function walking(t,manual=false){
    keyTick=0
    if(done||keyLock&&!manual||navigated||document.hidden)return
    const x=held.has('ArrowRight')-held.has('ArrowLeft')
    const z=held.has('ArrowUp')-held.has('ArrowDown')
    const right=thumbX+held.has('KeyD')-held.has('KeyA')
    const forward=thumbZ+(held.has('KeyW')||!!landing&&z>0)-(held.has('KeyS')||!!landing&&z<0)
    if(!x&&!right&&!forward&&(landing?stepper?.displayY===stepper?.y:!z))return
    const dt=lastKey?clamp((t-lastKey)*.001,0,.0667):.016
    lastKey=t
    apply(stride,x,z,dt,held.has('ShiftLeft')||held.has('ShiftRight'),right,forward)
    if(pos&&!keyLock)keyTick=requestAnimationFrame(walking)
  }
  on(window,'keydown',e=>{
    if(menu.open||typing(e)||document.hidden||navigated)return
    const code=keyCode(e)
    if(code==='ShiftLeft'||code==='ShiftRight'){held.add(code);return}
    if(code.startsWith('Arrow')||/^Key[WASD]$/.test(code)){
      if(!held.has(code)&&!e.repeat){
        held.add(code)
        if(!keyTick){lastKey=0;walking(performance.now(),true)}
      }
    }else if(!landing&&e.key.toLowerCase()==='r'){
      if(!e.repeat){
        resetInput()
        if(pos){pos=camera();changed=0;revision++;draw()}
      }
    }else if(['+','=','-','_'].includes(e.key)){
      if(!keyLock||!e.repeat)apply(f=>zoom(f,el.clientWidth*.5,el.clientHeight*pos.vp),e.key==='-'||e.key==='_'?1.25:.8)
    }else return
    e.preventDefault();e.stopImmediatePropagation()
  },{capture:true})
  on(window,'keyup',e=>{
    // Opposite directions can idle the preview with two physical keys down.
    if(held.delete(keyCode(e))&&held.size&&!keyTick&&!keyLock){lastKey=0;walking(performance.now())}
  },{capture:true})
  function release(){
    thumb=null;thumbX=thumbZ=0
    pad.querySelector('i').style.transform=''
  }
  function slide(e){
    if(e.pointerId!==thumb)return
    const r=pad.getBoundingClientRect(),k=r.width*.31
    const a=(e.clientX-r.x-r.width*.5)/k,b=(r.y+r.height*.5-e.clientY)/k
    const len=max(1,hypot(a,b))
    thumbX=a/len;thumbZ=b/len
    pad.querySelector('i').style.transform='translate('+thumbX*k+'px,'+(-thumbZ*k)+'px)'
    // Before the floor arrives remember only the current direction.
    // A finger lifted during loading must never replay a stale step.
    if(pos&&!keyTick){lastKey=0;walking(performance.now())}
  }
  on(pad,'pointerdown',e=>{
    if(!landing||pos&&!stepper||thumb!==null)return
    e.preventDefault();thumb=e.pointerId;pad.setPointerCapture(thumb)
    slide(e)
  })
  on(pad,'pointermove',slide)
  for(const k of ['pointerup','pointercancel','lostpointercapture'])on(pad,k,e=>{if(e.pointerId===thumb)release()})
  const reset=resetInput=()=>{release();held.clear();resetPointers();waiting.length=0;lastKey=0}
  on(window,'blur',reset)
  on(document,'visibilitychange',reset)
  on(window,'resize',()=>{
    if(!pos)return
    resetPivot()
    if(landing||!changed){pos=camera();initial=pos.span}
    else pos.vp=camera().vp
    draw()
  })
  on(el,'webglcontextlost',()=>abort())
  // The joystick accepts input as soon as its listeners are installed.
  // Let the browser paint controls while the mesh is still in flight.
  const cue=box.querySelector('aside')
  cue.style.visibility='visible'
  if(landing){
    if(!gl){
      // Avoid a second compositing pass over the moving software canvas.
      pad.style.backdropFilter=pad.style.webkitBackdropFilter='none'
      pad.style.boxShadow=pad.querySelector('i').style.boxShadow='none'
    }
    pad.hidden=false
    cue.textContent='推摇杆或按 WASD 行走 · 拖动环顾'
  }
  return swap=>{
    if(swap){
      pad.hidden=!stepper
      cue.textContent=stepper?'推摇杆或按 WASD 行走 · 拖动环顾':'拖动平移 · 双指或滚轮缩放'
    }
    if(landing&&!stepper){
      release();pad.hidden=true;cue.textContent='拖动环顾 · 双指或滚轮缩放'
    }
    for(const [fn,args] of waiting)fn(...args)
    waiting.length=0
    if(held.size||thumb!==null)keyTick=requestAnimationFrame(walking)
  }
}
// Only the selected entrance, its camera coordinates and its own
// detail and horizon are needed to draw this view.
async function mesh(){
  const requested=opening
  const chunks=await decode({data:requested,id,palette:external,inside})
  if(requested!==opening){
    for(const b of [chunks[0].picture,...chunks.slice(1)])b?.close()
    return null
  }
  ;[base,views]=chunks[0].route
  exact=id===-1||!num||!!views[idx]
  return chunks
}
async function decode({data:response,id,palette:external,inside}){
  const r=await response
  if(!r)throw Error('入口模型请求中断')
  const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const dv=new DataView(bytes),size=dv.getUint32(16,true)
  const count=dv.getUint32(20,true),end=24+count*6+size*12
  if(!(count>0&&count<=65536&&size>0&&size<2000000&&size%3===0&&end<=bytes.byteLength))throw Error('三维数据不完整')
  const pos=new Float32Array(bytes,0,3),scale=dv.getUint16(12,true),card=dv.getUint16(14,true)
  const tail=dv.byteLength-13,meta=tail-dv.getUint32(tail+4,true),pictureEnd=end+dv.getUint32(tail,true)
  const color=meta-dv.getUint32(tail+9,true)
  if(color<pictureEnd)throw Error('入口资源长度异常')
  const route=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,meta,tail-meta)))[id]
  const mode=dv.getUint8(tail+8)
  const sheet=color<meta?createImageBitmap(new Blob([bytes.slice(color,meta)],{type:'image/webp'})):
    external.then(async r=>createImageBitmap(await r.blob()))
  const sky=color>pictureEnd&&!inside?createImageBitmap(new Blob([bytes.slice(pictureEnd,color)],{type:'image/webp'})):null
  const extra=bytes.slice(end,pictureEnd)
  const blob=extra.byteLength?new Blob([extra],{type:'image/webp'}):null
  const picture=blob?createImageBitmap(blob):null
  const data=new Uint8Array(size*16),words=new Int16Array(data.buffer)
  const table=new Int16Array(count*3),src=new Uint8Array(bytes)
  let offset=24
  for(let k=0;k<3;k++){
    let last=0
    for(let i=0;i<count;i++){
      const v=src[i+offset]|src[i+offset+count]<<8
      last+=(v>>>1)^-(v&1)
      table[i*3+k]=last
    }
    offset+=count*2
  }
  const ids=mode?new Uint16Array(size):null
  let ref=0
  for(let i=0;i<size;i++){
    const v=src[offset+i]|src[offset+i+size]<<8
    ref=(ref+((v>>>1)^-(v&1)))&65535
    if(ids)ids[i]=ref
    words[8*i]=table[ref*3];words[8*i+1]=table[ref*3+1];words[8*i+2]=table[ref*3+2]
  }
  offset+=2*size
  for(let k=6;k<16;k++,offset+=size){
    if(k>=14&&(mode&(k===14?1:2))){
      const prev=new Uint8Array(count)
      let j=offset+ceil(size/8)
      for(let i=0;i<size;i++){
        const key=ids[i]
        if(src[offset+(i>>>3)]&(1<<(i&7)))prev[key]=src[j++]
        data[i*16+k]=prev[key]
      }
    }else for(let i=0;i<size;i++)data[i*16+k]=src[offset+i]
  }
  const [detail,horizon,palette]=await Promise.all([picture,sky,sheet])
  return [{pos,scale,card,size,data,picture:detail,blob,route,ground:route[2]},palette,horizon]
}

function swatches(sheet,data){
  // The shared sheet can carry hundreds of materials. Only keep the
  // tiles addressed by this entrance. Lighting still uses the original
  // material number, including for JS-clipped triangles and on snow days.
  const table=new Uint8Array(256),used=new Set()
  for(let i=13;i<data.length;i+=16)used.add(data[i])
  const S=sheet.width/16,keys=[...used].sort((a,b)=>a-b)
  keys.forEach((m,i)=>table[m]=i)
  const rows=ceil(keys.length/16)
  function pack(g,size){
    for(let i=0;i<keys.length;i++){
      const m=keys[i]
      g.drawImage(sheet,(m%16)*S,(m>>4)*S,S,S,(i%16)*size,(i>>4)*size,size,size)
    }
  }
  return {table,rows,pack}
}

function renderer(gl){
  const program=gl.createProgram()
  function stage(type,text){
    const s=gl.createShader(type)
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+text)
    gl.compileShader(s);gl.attachShader(program,s)
  }
  stage(gl.VERTEX_SHADER,`
    layout(location=0) in vec3 point;
    layout(location=1) in vec2 coord;
    layout(location=2) in vec4 rgb;
    layout(location=3) in vec2 axis;
    uniform highp uvec4 lookup[64];
    uniform vec4 center,screen,weather;
    uniform vec3 target,R,U,D;
    out vec2 uv;
    out vec3 tint;
    flat out float m,layer;
    out float fog;
    void main(){
      vec3 p=point/center.w+center.xyz-target;
      float d=screen.x-dot(p,D);
      gl_Position=vec4(dot(p.xz,R.xz)*screen.y,dot(p,U)*screen.z+R.y*d,d-screen.w,d);
      m=floor(rgb.a*255.+.5);layer=float(lookup[int(m)>>2][int(m)&3]);uv=coord/(m==170.?4096.:128.);
      vec3 col=rgb.rgb;
      if(m==1.||m==15.||m==67.||m==68.)col*=vec3(.918,.832,.82);
      if(m==4.||m==5.||m==3.||m==17.||m==19.||m==18.)col*=vec3(.938,.906,.887);
      float k=axis.y*1.1383;
      col*=mix(vec3(k,k,k+.033),vec3(.733,.767,.84)+axis.x*.11,max(weather.x,weather.y));
      col*=mix(vec3(1.),vec3(1.03,.77,.6),weather.z);
      tint=mix(col,vec3(.865,.926,1.),weather.y*smoothstep(.3,.65,axis.x));
      fog=screen.x>800.?.06:clamp((d-105.)*.00141,0.,.79);
    }
  `)
  stage(gl.FRAGMENT_SHADER,`
    precision highp sampler2DArray;
    uniform sampler2DArray materials;
    uniform sampler2D detail;
    uniform float painting;
    in vec2 uv;
    in vec3 tint;
    flat in float m,layer;
    in float fog;
    out vec4 pixel;
    void main(){
      vec3 color=texture(materials,vec3(uv,layer)).rgb*tint;
      if(painting>0.&&m==painting)color=texture(detail,clamp(uv,.001,.999)).rgb*.94;
      if(painting==255.&&m>=100.&&m<109.){
        float i=m-100.;
        color=texture(detail,(vec2(mod(i,3.),floor(i/3.))+clamp(uv,.004,.996))/3.).rgb*.96;
      }
      pixel=vec4(mix(color,vec3(.756,.809,.862),fog),1.);
    }
  `)
  gl.linkProgram(program)
  const bg=gl.createProgram()
  const attach=(type,source)=>{
    const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);gl.compileShader(s);gl.attachShader(bg,s)
  }
  attach(gl.VERTEX_SHADER,`out vec2 st;
    void main(){
      st=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(st*2.-1.,1.,1.);
    }`)
  attach(gl.FRAGMENT_SHADER,`in vec2 st;
    uniform sampler2D clouds;
    uniform vec3 R,U,D;
    uniform vec4 cam;
    uniform vec4 weather;
    out vec4 pixel;
    void main(){
      vec3 dir=normalize((st.x-.5)*cam.x*R+(st.y-1.+cam.y)*U-D*cam.z);
      float u=atan(dir.x,dir.z)*.159155+.7059;
      vec3 mist=texture(clouds,vec2(u,.992-asin(max(0.,dir.y))*.63662)).rgb;
      vec3 color=mix(vec3(.712,.784,.861),mist*vec3(.811,.978,1.145),smoothstep(-.063,.152,dir.y));
      color=mix(color,vec3(.595,.661,.744)*(.78+.4*mist.g),weather.x);
      color=mix(color,vec3(.862,.888,.962)*(.826+.27*mist.g),weather.y);
      color=mix(color,mix(vec3(1.,.783,.596),vec3(.387,.37,.521),smoothstep(-.05,.27,dir.y)),weather.z);
      pixel=vec4(mix(color,vec3(.17,.098,.064),weather.w),1.);
    }`)
  gl.linkProgram(bg)
  // WebGL implementations can defer shader translation until draw time.
  // Prime these two small pipelines while the HTTPS response is in flight.
  const dummy=gl.createVertexArray()
  gl.bindVertexArray(dummy)
  const boot=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,boot)
  gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(48),gl.STATIC_DRAW)
  for(const [i,a,x] of [[0,3,0],[1,2,6],[2,4,10],[3,2,14]]){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a,i<2?gl.SHORT:gl.UNSIGNED_BYTE,i>=2,16,x)
  }
  gl.viewport(0,0,1,1)
  gl.useProgram(bg);gl.drawArrays(gl.TRIANGLES,0,3)
  gl.useProgram(program);gl.uniform1i(gl.getUniformLocation(program,'detail'),2)
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.flush();gl.bindVertexArray(null);gl.deleteVertexArray(dummy);gl.deleteBuffer(boot)
  let release
  return (geometry,sheet,horizon)=>{
    const atlases=[]
    for(const p of [program,bg])if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)))
    const {size,pos,scale,card,data,picture}=geometry
    const tex=(unit,target=gl.TEXTURE_2D)=>{
      const t=gl.createTexture();atlases.push(t);gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,t)
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      return t
    }
    const picture2D=(i,bitmap)=>{
      tex(i)
      if(bitmap)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap)
      else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
      gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    }
    // An unaddressed sampler still needs a complete texture. Do not make
    // a second full copy of the material sheet just to bind a placeholder.
    picture2D(2,picture||card&&sheet);picture2D(3,horizon||!inside&&sheet)
    const {table,rows:H,pack}=swatches(sheet,data)
    const tmp=document.createElement('canvas'),S=sheet.width/16
    tmp.width=sheet.width;tmp.height=H*S
    const ctx=tmp.getContext('2d',{willReadFrequently:true})
    pack(ctx,S)
    const src=ctx.getImageData(0,0,tmp.width,tmp.height).data,raw=new Uint8Array(src.length)
    for(let j=0;j<H;j++)for(let i=0;i<16;i++)for(let y=0;y<S;y++){
      const from=((j*S+y)*16+i)*S*4
      raw.set(src.subarray(from,from+S*4),((j*16+i)*S+y)*S*4)
    }
    tex(0,gl.TEXTURE_2D_ARRAY)
    gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.REPEAT)
    gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,S,S,H*16,0,gl.RGBA,gl.UNSIGNED_BYTE,raw)
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    tmp.width=tmp.height=1
    for(const a of [sheet,picture,horizon])a?.close()
    const VA=gl.createVertexArray()
    gl.bindVertexArray(VA)
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    release?.()
    release=()=>{
      gl.deleteVertexArray(VA);gl.deleteBuffer(buffer)
      for(const t of atlases)gl.deleteTexture(t)
    }
    for(const [i,a,b] of [[0,3,0],[1,2,6],[2,4,10],[3,2,14]]){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a,i<2?gl.SHORT:gl.UNSIGNED_BYTE,i>=2,16,b)
    }
    const loc=(k,p=program)=>gl.getUniformLocation(p,k),int=(k,v,p)=>gl.uniform1i(loc(k,p),v)
    gl.useProgram(bg);int('clouds',3,bg)
    gl.useProgram(program)
    int('materials',0);int('detail',2)
    gl.uniform4uiv(loc('lookup[0]'),new Uint32Array(table))
    gl.uniform1f(loc('painting'),card)
    gl.uniform4f(loc('center'),...pos,scale)
    return ({x,y,z,yaw,pitch,span,lens,vp})=>{
      const w=el.clientWidth,h=el.clientHeight
      const factor=min(devicePixelRatio||1,1.35,Math.sqrt(528000/max(w*h,1)))
      if(el.width!==round(w*factor)||el.height!==round(h*factor)){
        el.width=max(1,round(w*factor));el.height=max(1,round(h*factor))
      }
      const C=cos(yaw),S=sin(yaw),P=cos(pitch),Q=sin(pitch)
      gl.viewport(0,0,el.width,el.height)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      for(const p of [bg,program]){
        gl.useProgram(p)
        gl.uniform4f(loc('weather',p),+wet,+snow,+dusk,+inside)
        gl.uniform3f(loc('R',p),C,p===bg?0:1-2*vp,-S)
        gl.uniform3f(loc('U',p),-S*Q,P,-C*Q)
        gl.uniform3f(loc('D',p),S*P,Q,C*P)
        if(p===bg){
          gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST)
          gl.uniform4f(loc('cam',p),w/h,vp,lens,0)
          gl.drawArrays(gl.TRIANGLES,0,3)
        }else{
          gl.bindVertexArray(VA);gl.enable(gl.DEPTH_TEST)
          gl.uniform3f(loc('target'),x,y,z)
          gl.uniform4f(loc('screen'),span*lens,2*lens*h/w,2*lens,max(.104,span*lens*.0034))
          gl.drawArrays(gl.TRIANGLES,0,size)
        }
      }
      gl.flush()
    }
  }
}
function clipLine(a,b,z){
  const k=(z-a[2])/(b[2]-a[2])
  return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,z,a[3]+(b[3]-a[3])*k,a[4]+(b[4]-a[4])*k]
}
function clip(A,B,C,near){
  let points=[],prev=C
  for(const p of [A,B,C]){
    if((prev[2]>=near)!==(p[2]>=near))points.push(clipLine(prev,p,near))
    if(p[2]>=near)points.push(p)
    prev=p
  }
  return points
}
// Optional numerical accelerator for the exact depth scanline below.
// Keep the JavaScript implementation when Wasm is blocked, unavailable,
// or memory cannot be reserved. No work is scheduled on the GPU path.
let rasterCode
function nativeLines(base,detail,data,table){
  try{
    rasterCode??=new WebAssembly.Module(Uint8Array.from('__CPU_RASTER__'.match(/../g),v=>parseInt(v,16)))
    const state={}
    const {m,r,p}=new WebAssembly.Instance(rasterCode,{e:{c:i=>state.clip(i)}}).exports
    const levels=detail?[base,detail]:[base]
    let bytes=4194624+data.byteLength
    for(const list of levels)for(let k=1;k<list.length;k++)bytes+=list[k].data.byteLength
    m.grow(Math.ceil(bytes/65536))
    const raw=new Uint8Array(m.buffer)
    const tiles=new Uint32Array(m.buffer,4194304,16)
    raw.set(table,4194368)
    let at=4194624,j=0
    // Retain only one copy of the texture pyramid and positions.
    // The near-plane clipper and the plain JS fallback share these views.
    for(const list of levels)for(let k=1;k<list.length;k++){
      const image=list[k],end=at+image.data.byteLength
      tiles[j++]=at;tiles[j++]=image.width
      raw.set(image.data,at)
      list[k]={address:at,width:image.width,data:raw.subarray(at,end)}
      at=end
    }
    raw.set(data,at)
    return Object.assign(state,{r,p,start:at,end:at+data.byteLength,vertices:raw.subarray(at,at+data.byteLength),
      colour:new Uint8ClampedArray(m.buffer,0,2097152),z:new Float32Array(m.buffer,2097152,524288)})
  }catch{}
}
// A CPU raster path for machines whose "WebGL" is itself an emulation.
// Use the same triangles, near-plane clipping, perspective and depth buffer.
// The handover to the full scene does not change the selected renderer there.
function raster({data,size,pos:origin,scale,card,picture},sheet,horizon){
  const tmp=document.createElement('canvas')
  function pyramid(image,size,X,Y){
    const levels=[size]
    for(const k of [1,2,8,16]){
      const w=tmp.width=X*size/k,h=tmp.height=Y*size/k
      const g=tmp.getContext('2d',{willReadFrequently:true})
      if(image===sheet)pack(g,size/k)
      else g.drawImage(image,0,0,w,h)
      levels.push(g.getImageData(0,0,w,h))
    }
    return levels
  }
  const {table,rows,pack}=swatches(sheet,data)
  const base=pyramid(sheet,sheet.width>=2048?128:sheet.width>=1024?64:32,16,rows)
  const wall=card===255,detail=picture&&pyramid(picture,wall?128:card===170?512:256,wall?3:1,wall?3:1)
  // Fade the photographed sky into the local gradient along the edges.
  // A hard cutoff would draw a horizontal seam between distant roofs.
  if(horizon){
    const sky=document.createElement('canvas')
    sky.width=horizon.width;sky.height=horizon.height
    const s=sky.getContext('2d',{willReadFrequently:true})
    s.drawImage(horizon,0,0);horizon.close()
    s.globalCompositeOperation='destination-in'
    for(const [x,y,a,b] of [[0,sky.height,.045,.81],[sky.width,0,.023,.977]]){
      const fade=s.createLinearGradient(0,0,x,y)
      fade.addColorStop(0,'#0000');fade.addColorStop(a,'#000')
      fade.addColorStop(b,'#000');fade.addColorStop(1,'#0000')
      s.fillStyle=fade;s.fillRect(0,0,sky.width,sky.height)
    }
    horizon=sky
  }
  const ctx=el.getContext('2d',{alpha:false,willReadFrequently:true})
  const kernel=nativeLines(base,detail,data,table)
  if(kernel)data=kernel.vertices
  const points=new Int16Array(data.buffer,data.byteOffset,data.byteLength/2)
  let depth
  box.classList.add('cpu')
  sheet.close();picture?.close()
  return ({x,y,z,yaw,pitch,span,lens,vp})=>{
    const factor=min(1.21,devicePixelRatio||1,Math.sqrt(423000/(el.clientWidth*el.clientHeight)))
    const w=max(1,round(el.clientWidth*factor)),h=max(1,round(el.clientHeight*factor))
    if(w!==el.width||h!==el.height){el.width=w;el.height=h}
    const fast=w*h<=524288&&kernel
    if(fast){depth=fast.z;depth.fill(0,0,w*h)}
    else if(!depth||depth.length!==w*h)depth=new Float32Array(w*h)
    else depth.fill(0)
    const dist=span*lens,f=h*lens,cx=w*.5,cy=h*vp,near=max(.05,dist*.0017)
    const co=cos(yaw),si=sin(yaw),U=cos(pitch),V=sin(pitch)
    const eyeX=(x+si*U*dist-origin[0])*scale,eyeY=(y+V*dist-origin[1])*scale,eyeZ=(z+co*U*dist-origin[2])*scale
    const high=inside?'#2b190f':wet?'#566680':snow?'#acbacc':dusk?'#7c6676':'#5274a7'
    const low=inside?'#22160d':dusk?'#ffcca7':snow?'#d0dae8':'#bccbda'
    const top=cy+f*pitch
    const gradient=ctx.createLinearGradient(0,top-f*.36,0,top)
    gradient.addColorStop(0,high);gradient.addColorStop(1,low)
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h)
    if(!inside&&horizon&&top>0){
      const W=2*PI*f,H=W*.25
      const u=.2059+yaw/(2*PI)
      ctx.save();ctx.setTransform(-1,0,0,1,w,0);ctx.globalAlpha=dusk?.12:wet||snow?.19:.53
      for(let start=(w*.5-u*W)%W-W;start<w;start+=W)ctx.drawImage(horizon,start,top-H,W,H)
      ctx.restore()
    }
    const img=ctx.getImageData(0,0,w,h),rgb=img.data
    if(fast)fast.colour.set(rgb)
    const A=[],B1=[],C=[]
    let R,G,B,surface,tileX,tileY,material
    function project(q,i){
      const X=points[i]-eyeX,Y=points[i+1]-eyeY,Z=points[i+2]-eyeZ
      const j=si*X+co*Z
      q[0]=f/scale*(co*X-si*Z)
      q[1]=f/scale*(V*j-U*Y)
      q[2]=(-U*j-V*Y)/scale
      const d=data[i*2+13]===170?4096:128
      q[3]=points[i+3]/d
      q[4]=points[i+4]/d
      q[5]=data[2*i+15]
    }
    function tri(p,q,r){
      const Z=1/p[2],Z1=1/q[2],Z2=1/r[2]
      const X=p[0]*Z+cx,Y=p[1]*Z+cy
      const X1=q[0]*Z1+cx,Y1=q[1]*Z1+cy,X2=r[0]*Z2+cx,Y2=r[1]*Z2+cy
      const minX=Math.max(0,Math.ceil(Math.min(X,X1,X2))),maxX=Math.min(w-1,Math.floor(Math.max(X,X1,X2)))
      const minY=Math.max(0,Math.ceil(Math.min(Y,Y1,Y2))),maxY=Math.min(h-1,Math.floor(Math.max(Y,Y1,Y2)))
      if(maxX<minX||maxY<minY)return
      const u=X1-X,v=Y1-Y,U=X2-X,V=Y2-Y
      const det=u*V-v*U
      if(Math.abs(det)<.002)return
      const ds=V/det,dj=-v/det
      const scale=Math.abs(((q[3]-p[3])*(r[4]-p[4])-(r[3]-p[3])*(q[4]-p[4]))/det)
      const tile=surface,level=tile[0]
      const scale2=scale*level*level*(material===1?12:1)
      const mip=scale2>145?3:scale2>15?2:scale2>2.4?1:0
      const atlas=tile[1+mip],tex=atlas.data,stride=atlas.width,size=level>>(mip*1+ +(mip>1)),mask=size-1
      const offset=((tileX+tileY*stride)*size)*4
      const a=p[3]*Z,b=p[4]*Z,k=q[3]*Z1-a,l=q[4]*Z1-b,o=r[3]*Z2-a,t=r[4]*Z2-b
      const w0=Z1-Z,w1=Z2-Z
      const filtered=tile===detail&&mip<2
      const lit=material===0&&p[5]>0&&!snow&&!wet&&q[5]!=null&&r[5]!=null
      const left=lit?q[5]/p[5]-1:0,right=lit?r[5]/p[5]-1:0
      if(fast)return fast.r(minX,maxX,minY,maxY,w,atlas.address+offset,stride,size,mask,+filtered,
        X,Y,u,v,U,V,det,ds,dj,a,b,k,l,o,t,Z,w0,w1,left,right,R,G,B,dist>800?.05:.76)
      // A projected thin facet can cover a large bounding rectangle. Clamp
      // each scanline to its three half-planes before the depth test.
      // Slopes equal to zero reject a whole row or impose no bound.
      const stepT=-ds-dj,ks=1/ds,kj=1/dj,kt=1/stepT
      for(let y=minY;y<=maxY;y++){
        const iy=y-Y,ix=minX-X
        let s=(ix*V-iy*U)/det,j=(iy*u-ix*v)/det
        let lo=0,hi=maxX-minX
        const edgeS=(-.000001-s)*ks,edgeJ=(-.000001-j)*kj,edgeT=(s+j-1.000001)*kt
        if(ds>0)lo=max(lo,edgeS);else if(ds<0)hi=min(hi,edgeS)
        if(dj>0)lo=max(lo,edgeJ);else if(dj<0)hi=min(hi,edgeJ)
        if(stepT>0)lo=max(lo,edgeT);else if(stepT<0)hi=min(hi,edgeT)
        if((!ds&&s<-.000001)||(!dj&&j<-.000001)||(!stepT&&s+j>1.000001))continue
        const skip=ceil(lo),begin=minX+skip,end=minX+Math.floor(hi)
        if(end<begin)continue
        s+=skip*ds;j+=skip*dj
        for(let x=begin,id=y*w+x;x<=end;x++,s+=ds,j+=dj,id++){
          const depthV=Z+w0*s+w1*j
          if(depthV<=depth[id])continue
          const d=1/depthV
          const fx=(a+k*s+o*j)*d*size-(filtered?.5:0),fy=(b+l*s+t*j)*d*size-(filtered?.5:0)
          const tx=Math.floor(fx)&mask,ty=Math.floor(fy)&mask
          const idx=offset+(tx+stride*ty)*4
          depth[id]=depthV
          const n=id*4
          const fog=d<=105?0:Math.min((d-105)*.00138,dist>800?.05:.76)
          if(filtered){
            const dx=fx-Math.floor(fx),dy=fy-Math.floor(fy),next=tx===mask?0:4,below=ty===mask?0:stride*4
            const ax=1-dx,ay=1-dy,b=idx+below,e=idx+next,t1=b+next,mix=.951*(1-fog)
            rgb[n]=mix*((tex[idx]*ax+tex[e]*dx)*ay+(tex[b]*ax+tex[t1]*dx)*dy)+fog*191
            rgb[n+1]=mix*((tex[idx+1]*ax+tex[e+1]*dx)*ay+(tex[b+1]*ax+tex[t1+1]*dx)*dy)+fog*205
            rgb[n+2]=mix*((tex[idx+2]*ax+tex[e+2]*dx)*ay+(tex[b+2]*ax+tex[t1+2]*dx)*dy)+fog*219
          }else{
            const light=(1-fog)*(1+s*left+j*right)
            rgb[n]=R*tex[idx]*light+fog*191
            rgb[n+1]=G*tex[idx+1]*light+fog*203
            rgb[n+2]=B*tex[idx+2]*light+fog*219
          }
        }
      }
    }
    function triangle(i){
      project(A,i);project(B1,i+8);project(C,i+16)
      if(max(A[2],B1[2],C[2])<near)return
      const j=i*2+10,m=data[j+3],ny=data[j+4]/255
      const k=wet||snow?.76+ny*.11:data[j+5]/224
      R=data[j]/255*k;G=data[j+1]/255*k;B=data[j+2]/255*(k+.021)
      if(m===1||m===15||m===67||m===68){R*=.913;G*=.826;B*=.8}
      if(m===3||m===4||m===5||m===17||m===18||m===19){R*=.941;G*=.895;B*=.861}
      if(dusk){G*=.77;B*=.61}
      if(snow&&ny>.49){R=.865;G=.926;B=1}
      material=m;surface=base;tileX=table[m]%16;tileY=table[m]>>4
      if(detail&&m===card){tileX=tileY=0;surface=detail;R=G=B=.951}
      if(wall&&m>=100&&m<109){tileX=(m-100)%3;tileY=(m-100)/3|0;surface=detail;R=G=B=.951}
      if(min(A[2],B1[2],C[2])>=near)tri(A,B1,C)
      else{
        const a=clip(A,B1,C,near)
        for(let j=2;j<a.length;j++)tri(a[0],a[j-1],a[j])
      }
    }
    if(fast){
      fast.clip=triangle
      try{
        fast.p(w,h,fast.start,fast.end,base[0],detail?.[0]||0,card,+wet,+snow,+dusk,
          eyeX,eyeY,eyeZ,co,si,U,V,f/scale,scale,near,cx,cy,dist>800?.05:.76)
      }finally{fast.clip=null}
      rgb.set(fast.colour.subarray(0,rgb.length))
    }else for(let i=0;i<size*8;i+=24)triangle(i)
    ctx.putImageData(img,0,0)
    const shade=ctx.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#070f165f');shade.addColorStop(.21,'transparent')
    shade.addColorStop(.67,'transparent');shade.addColorStop(1,'#0c1010dc')
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  }
}

// The small entrance controller remains live as long as the primary
// renderer is preparing. Keep displaying its last complete 3D model
// until a replacement has been decoded and can be drawn in this frame.
function navigatorFor(init,ingest,accept){
  const toggle=$('earlyGuide'),places=$('earlyPlaces'),find=$('earlyFind'),level=$('earlyLevel')
  const list=Object.entries(routes)
  const slug=()=>list.find(([,r])=>r[0]===id)?.[0]
  const active=()=>snow?'snow':wet?'rain':dusk?'evening':'day'
  const keepWeather=()=>{
    const key=new URL(location.href).searchParams.get('weather')
    return key==='flurry'||key==='drizzle'?key:active()
  }
  const replace=(target,season)=>{
    const url=new URL(location.href)
    url.hash=target
    if(season)url.searchParams.set('weather',season)
    try{history.replaceState(null,'',url.href)}catch{}
  }
  const current=()=>{for(const b of menu.querySelectorAll('[data-weather]'))b.setAttribute('aria-pressed',String(active()===b.dataset.weather))}
  function close(){menu.close();el.focus({preventScroll:true})}
  function open(){
    resetInput()
    if(!places.childElementCount)for(const [key,[place,,,,label]] of list){
      if(place<0)continue
      const b=document.createElement('button')
      b.type='button';b.textContent=label;b.dataset.slug=key
      places.append(b)
    }
    find.value=''
    for(const b of places.children){
      b.hidden=false
      b.setAttribute('aria-pressed',String(b.dataset.slug===slug()))
    }
    current()
    level.hidden=!ground(id,'walk')
    level.textContent=landing?'返回全景':'进入漫游'
    menu.showModal()
    places.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
  let pending
  async function visit(target){
    close()
    pending?.abort()
    const controller=pending=new AbortController()
    const timer=setTimeout(()=>controller.abort(),23000)
    navigated=true;keyLock=false
    const next=select(target,controller.signal)
    status.textContent='正在前往'+next.name
    try{
      const chunks=await decode(next),[geometry,sheet,horizon]=chunks
      if(done||pending!==controller||controller.signal.aborted){
        for(const a of [geometry.picture,sheet,horizon])a?.close()
        if(controller.signal.aborted)throw Error('timeout')
        return
      }
      const early=!render
      const drawNext=early?null:init(...chunks)
      resetInput()
      ;({id,idx,num,inside,name}=next)
      ;[base,views]=geometry.route
      exact=id===-1||!num||!!views[idx]
      landing=ground(id,num);stepper=null
      changed=0;revision++
      hash=target
      replace(hash,keepWeather())
      $('subject').textContent=name
      reserve()
      if(early){
        opening=next.data
        accept(chunks)
        return
      }
      if(landing&&geometry.ground)try{stepper=localWalker(landing,geometry.ground)}catch{}
      render=drawNext;pos=null;pos=camera();initial=pos.span
      ingest(true)
      identify()
      status.textContent='正在载入高清细节'
      draw()
      performance.mark('entry-changed')
    }catch{
      if(!done&&pending===controller){
        replace(hash,keepWeather())
        status.textContent='未能载入'+next.name+'，可在导览重试'
      }
    }finally{
      clearTimeout(timer)
      if(pending===controller){pending=null;navigated=false}
    }
  }
  on(toggle,'click',open)
  on($('earlyClose'),'click',close)
  on($('earlyOverview'),'click',()=>visit('#city'))
  on(level,'click',()=>visit('#'+slug()+(landing?'':'/walk')))
  on(find,'input',()=>{for(const b of places.children)b.hidden=!b.textContent.includes(find.value.trim())})
  on(menu,'click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.slug)return visit('#'+b.dataset.slug)
    const season=b.dataset.weather
    if(season){
      changeLight(season)
      revision++
      replace(hash,season)
      current();close();draw()
    }
  })
  listeners.signal.addEventListener('abort',()=>pending?.abort(),{once:true})
  on(window,'hashchange',()=>{if(location.hash!==hash)visit(location.hash)})
  toggle.hidden=false
  if(location.hash!==hash)visit(location.hash)
}
function identify(){
  el.setAttribute('aria-label',name+(stepper?' 地面漫游，可拖动环顾、推摇杆或按 WASD 行走':' 三维预览，W、S 缩放，A、D 左右平移'))
}

async function prepare(){
  if(!('DecompressionStream' in window))return abort()
  const requests=mesh()
  if(!location.search.includes('compat=1'))gl=el.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'})
  const driver=gl?.getExtension('WEBGL_debug_renderer_info')
  if(driver&&/SwiftShader|llvmpipe|softpipe|software rasterizer|Basic Render Driver/i.test(gl.getParameter(driver.UNMASKED_RENDERER_WEBGL))){
    // Do not enqueue a second software GL translation pipeline before the
    // main renderer. This check remains local and is never transmitted.
    const next=el.cloneNode(false)
    el.replaceWith(next);el=next;gl.getExtension('WEBGL_lose_context')?.loseContext();gl=null
  }
  if(!gl)el.classList.add('direct')
  const ingest=controls()
  const init=gl?renderer(gl):raster
  // Initialize the real menu before the mesh arrives. A faster chosen
  // destination can win the first draw without displaying a stale model.
  let replacement,accept
  const choosing=new Promise(resolve=>accept=chunks=>{replacement=chunks;resolve(chunks)})
  navigatorFor(init,ingest,accept)
  const gate=new MutationObserver(()=>{
    if(!document.body.classList.contains('loading'))finish()
  })
  gate.observe(document.body,{attributes:true,attributeFilter:['class']})
  listeners.signal.addEventListener('abort',()=>gate.disconnect(),{once:true})
  const arrivals=await Promise.race([requests,choosing])
  const chunks=replacement||arrivals
  if(arrivals&&arrivals!==chunks)for(const b of [arrivals[0].picture,...arrivals.slice(1)])b?.close()
  gate.disconnect()
  el.dataset.renderer=gl?'WebGL 2':'Depth rasterizer'
  if(done||!document.body.classList.contains('loading'))return finish()
  performance.mark('entry-arrived')
  start()
  // Keep the 400px square at the top left of the two room atlases
  // (primers.mjs). It can feed the same seat sampler until its full
  // image is decoded, without another request or a blank colour pass.
  const paired=id===4||id===5
  const primerId=id,primer=inside&&(paired||id===19||id===21)&&chunks[0].picture?.width===512&&chunks[0].blob
  if(primer)setTimeout(async()=>{
    if(done)return
    try{
      const img=paired?await createImageBitmap(primer,6,146,364,364):await createImageBitmap(primer,0,0,400,400)
      if(!done&&primerId===id&&window.palaceArrival)window.palaceArrival.inlay={id,img}
      else img.close()
    }catch{}
  },480)
  if(landing&&chunks[0].ground)try{
    stepper=localWalker(landing,chunks[0].ground)
  }catch{}
  pos=camera();initial=pos.span
  ingest(!!replacement)
  render=init(...chunks)
  status.textContent='正在载入高清细节'
  identify()
  box.hidden=false
  draw()
  if(!frame||done)return
  window.palaceArrival={
    get busy(){return points.size>0||navigated||menu.open},
    get stick(){return thumb===null?null:[thumb,thumbX,thumbZ]},
    sealKeys(){keyLock=true},
    get held(){return [...held]},
    // Return a fresh copy only when the visitor has adjusted this exact view.
    // For a still-loading monument detail, preserve gestures on the parent view.
    camera(id2){
      if(navigated||id2!==id||!changed&&!landing)return null
      if(!stepper)return {...pos}
      const {x,y,z,displayY,metres}=stepper
      return {...pos,foot:[x,y,z,displayY,metres]}
    },
    get revision(){return revision},
    get exact(){return exact||!!landing},
    finish,
    recovering(){status.textContent='正在恢复高清视角'},
    failed(){status.textContent='高清资源加载中断';$('resume').hidden=false;$('resume').onclick=()=>location.reload()}
  }
  performance.mark('entry-drawn')
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    performance.mark('entry-visible')
    start()
  }))
}
// On bandwidth-limited links let the selected entrance arrive before
// competing for bytes. A slow server can overlap the two round-trips.
const requestTime=performance.getEntriesByType('navigation')[0]?.responseStart||0
setTimeout(start,requestTime>710?590:2180)
prepare().catch(abort)
})()
