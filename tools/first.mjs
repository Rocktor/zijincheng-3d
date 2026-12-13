// A real WebGL scene rendered from an offline LOD of the exact model.
// No framework, no animation loop. Repaint only on gestures or viewport resize.
(()=>{
const $=id=>document.getElementById(id),box=$('arrival'),status=$('quality')
let el=$('first')
const {min,max,ceil,round,cos,sin,asin,hypot,PI,exp}=Math
const clamp=(v,lo,hi)=>min(hi,max(lo,v))
const {id,idx,num,inside,listeners,data:opening,palette:external,name}=window.palaceOpening
delete window.palaceOpening
let base,views,exact
$('subject').textContent=name
const weather=new URL(location.href).searchParams.get('weather')
const snow=weather==='snow'||weather==='flurry'||!weather&&id===6&&idx===4,wet=weather==='rain'||weather==='drizzle',dusk=weather==='evening'
const camera=()=>{
  const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight,ar=w/h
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
  const span=max(s*(ar>2.19?1.044:1),(m||s*1.16)/ar)
  return {x,y,z,yaw,pitch,span,lens:l*s/span,vp:vertical?.432:h<510?.459:.482}
}
let pos,initial,changed=0,frame=0,queued=0,done=false,navigated=false,gl,render,started=false
const points=new Map()
function on(node,type,handler,more={}){node.addEventListener(type,handler,{signal:listeners.signal,...more})}
function start(){
  if(started)return
  started=true
  const parse=()=>{
    const style=$('styles'),runtime=$('runtime')
    // Fetch in parallel, but the main canvas gets its size and overlays from
    // the CSS. Keep the usable geometry on top if styling is still retrying.
    const preload=document.createElement('link')
    preload.rel='modulepreload';preload.href=runtime.dataset.src
    const next=document.createElement('script')
    next.id=runtime.id;next.type='module';next.src=runtime.dataset.src
    const pending=setTimeout(()=>{
      // Remain interactive if a relay silently drops the stylesheet.
      if(window.palaceArrival)window.palaceArrival.failed()
      else if(document.body.classList.contains('loading')){
        $('retry').hidden=false;$('retry').onclick=()=>location.reload()
      }
    },6400)
    style.onload=()=>{
      clearTimeout(pending)
      if(!done){$('resume').hidden=true;status.textContent='正在载入高清细节'}
      document.body.classList.add('ready')
      runtime.replaceWith(next)
      preload.remove()
    }
    style.href=style.dataset.src
    document.head.append(preload)
    const icon=document.createElement('link')
    icon.rel='icon';icon.href='./seal.svg';document.head.append(icon)
    const retry=$('retry')
    if(retry)new MutationObserver(()=>{if(!retry.hidden)window.palaceArrival?.failed()}).observe(retry,{attributes:true,attributeFilter:['hidden']})
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',parse,{once:true})
  else parse()
}
function dispose(){
  try{gl?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
  box.remove()
}
function finish(){
  if(done)return
  done=true;listeners.abort()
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
  changed++
  pos.y=clamp(pos.y,.16,57)
  pos.pitch=clamp(pos.pitch,max(-.94,asin(clamp((.85-pos.y)/(pos.lens*pos.span),-.897,.991))),PI*.499994)
  if(!queued)queued=requestAnimationFrame(draw)
}
function zoom(f,x,y){
  const {span,yaw,pitch,vp}=pos
  const h=el.clientHeight,k=clamp(span*f,max(.33,initial*.235),min(5350,initial*3.4))/span
  const dx=(x-el.clientWidth/2)*span/h*(1-k),dy=(h*vp-y)*span/h*(1-k)
  pos.x+=cos(yaw)*dx-sin(yaw)*sin(pitch)*dy
  pos.y+=cos(pitch)*dy
  pos.z-=sin(yaw)*dx+cos(yaw)*sin(pitch)*dy
  pos.span*=k
  if(pos.span>164)pos.pitch=max(pos.pitch,.004+clamp((pos.span-168)/880,0,.81))
  update()
}
function turn(x,y){
  const k=PI*.66/max(510,min(el.clientWidth,el.clientHeight))
  pos.yaw=(pos.yaw-x*k)%(2*PI);pos.pitch+=y*k*.623
  update()
}
function controls(){
  const mid=()=>{
    const [a,b=a]=points.values()
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])]
  }
  let last,shift
  on(el,'pointerdown',e=>{
    e.preventDefault();el.setPointerCapture(e.pointerId)
    shift=e.button!==0||e.shiftKey
    points.set(e.pointerId,[e.clientX,e.clientY]);last=mid()
  })
  on(el,'pointermove',e=>{
    if(!points.has(e.pointerId))return
    points.set(e.pointerId,[e.clientX,e.clientY])
    const [x,y,d]=mid(),dx=x-last[0],dy=y-last[1],D=last[2];last=[x,y,d]
    if(!(dx||dy||D!==d))return
    if(points.size===1&&!shift)return turn(dx,dy)
    const k=pos.span/max(300,el.clientHeight),C=cos(pos.yaw),S=sin(pos.yaw)
    pos.x+=k*(-C*dx-S*dy);pos.z+=k*(S*dx-C*dy)
    if(d>6&&D>6)zoom(clamp(D/d,.59,1.68),x,y)
    else update()
  })
  for(const k of ['pointerup','pointercancel','lostpointercapture'])on(el,k,e=>{
    if(points.delete(e.pointerId)&&points.size)last=mid()
  })
  on(el,'contextmenu',e=>e.preventDefault())
  on(el,'wheel',e=>{
    e.preventDefault()
    zoom(exp(clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?340:1)*(e.ctrlKey?.004:.0011),-.22,.22)),e.clientX,e.clientY)
  },{passive:false})
  on(el,'dblclick',e=>zoom(.54,e.clientX,e.clientY))
  on(window,'keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    const move={ArrowLeft:[38,0],ArrowRight:[-38,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key]
    if(move)turn(...move)
    else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1.25:.8,el.clientWidth*.5,el.clientHeight*pos.vp)
    else return
    e.preventDefault();e.stopImmediatePropagation()
  },{capture:true})
  on(window,'blur',()=>points.clear())
  on(window,'resize',()=>{
    if(!changed){pos=camera();initial=pos.span}
    else pos.vp=camera().vp
    draw()
  })
  on(el,'webglcontextlost',()=>abort())
  on(window,'hashchange',()=>{
    navigated=true
    status.textContent='正在前往新视角'
  })
}
// Only the selected entrance, its camera coordinates and its own
// detail and horizon are needed to draw this view.
async function mesh(){
  const r=await opening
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
  ;[base,views]=route
  exact=id===-1||!num||!!views[idx]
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
  return [{pos,scale,card,size,data,picture:detail,blob},palette,horizon]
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
    uniform vec4 center,screen,weather;
    uniform vec3 target,R,U,D;
    out vec2 uv;
    out vec3 tint;
    flat out float m;
    out float fog;
    void main(){
      vec3 p=point/center.w+center.xyz-target;
      float d=screen.x-dot(p,D);
      gl_Position=vec4(dot(p.xz,R.xz)*screen.y,dot(p,U)*screen.z+R.y*d,d-screen.w,d);
      m=floor(rgb.a*255.+.5);uv=coord/(m==170.?4096.:128.);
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
    flat in float m;
    in float fog;
    out vec4 pixel;
    void main(){
      vec3 color=texture(materials,vec3(uv,m)).rgb*tint;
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
  return (geometry,sheet,horizon)=>{
    for(const p of [program,bg])if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)+gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)))
    const {size,pos,scale,card,data,picture}=geometry
    const tex=(unit,target=gl.TEXTURE_2D)=>{
      const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,t)
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      return t
    }
    const picture2D=(i,bitmap)=>{
      tex(i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap)
      gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    }
    picture2D(2,picture||sheet);picture2D(3,horizon||sheet)
    const tmp=document.createElement('canvas'),S=sheet.width/16,H=sheet.height/S
    tmp.width=sheet.width;tmp.height=sheet.height
    const ctx=tmp.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(sheet,0,0)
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
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    for(const [i,a,b] of [[0,3,0],[1,2,6],[2,4,10],[3,2,14]]){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,a,i<2?gl.SHORT:gl.UNSIGNED_BYTE,i>=2,16,b)
    }
    const loc=(k,p=program)=>gl.getUniformLocation(p,k),int=(k,v,p)=>gl.uniform1i(loc(k,p),v)
    for(const p of [program,bg]){
      gl.useProgram(p);gl.uniform4f(loc('weather',p),+wet,+snow,+dusk,+inside)
      if(p===bg)int('clouds',3,bg)
    }
    gl.useProgram(program)
    int('materials',0);int('detail',2)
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
      g.drawImage(image,0,0,w,h);levels.push(g.getImageData(0,0,w,h))
    }
    return levels
  }
  const base=pyramid(sheet,32,16,round(sheet.height*16/sheet.width))
  const wall=card===255,detail=picture&&pyramid(picture,wall?128:card===170?512:256,wall?3:1,wall?3:1)
  const ctx=el.getContext('2d',{alpha:false,willReadFrequently:true})
  const points=new Int16Array(data.buffer)
  let depth
  sheet.close();picture?.close()
  return ({x,y,z,yaw,pitch,span,lens,vp})=>{
    const factor=min(1.21,devicePixelRatio||1,Math.sqrt(423000/(el.clientWidth*el.clientHeight)))
    const w=max(1,round(el.clientWidth*factor)),h=max(1,round(el.clientHeight*factor))
    if(w!==el.width||h!==el.height){el.width=w;el.height=h}
    if(!depth||depth.length!==w*h)depth=new Float32Array(w*h)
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
    for(let i=0;i<size*8;i+=24){
      project(A,i);project(B1,i+8);project(C,i+16)
      if(max(A[2],B1[2],C[2])<near)continue
      const j=i*2+10,m=data[j+3],ny=data[j+4]/255
      const k=wet||snow?.76+ny*.11:data[j+5]/224
      R=data[j]/255*k;G=data[j+1]/255*k;B=data[j+2]/255*(k+.021)
      if(m===1||m===15||m===67||m===68){R*=.913;G*=.826;B*=.8}
      if(m===3||m===4||m===5||m===17||m===18||m===19){R*=.941;G*=.895;B*=.861}
      if(dusk){G*=.77;B*=.61}
      if(snow&&ny>.49){R=.865;G=.926;B=1}
      material=m;surface=base;tileX=m%16;tileY=m>>4
      if(detail&&m===card){tileX=tileY=0;surface=detail;R=G=B=.951}
      if(wall&&m>=100&&m<109){tileX=(m-100)%3;tileY=(m-100)/3|0;surface=detail;R=G=B=.951}
      if(min(A[2],B1[2],C[2])>=near)tri(A,B1,C)
      else{
        const a=clip(A,B1,C,near)
        for(let j=2;j<a.length;j++)tri(a[0],a[j-1],a[j])
      }
    }
    ctx.putImageData(img,0,0)
  }
}

async function folio(){
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return null
  // The first scene's bytes are already in memory. Give the shared
  // lettering a head start while the main renderer is still in flight.
  const token=new AbortController(),timer=setTimeout(()=>token.abort(),9500)
  try{
    const res=await fetch('./assets/folio.bin?v=__FOLIO__',{signal:token.signal,cache:'force-cache'})
    return res.ok?await res.arrayBuffer():null
  }catch{return null}finally{clearTimeout(timer)}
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
  const init=gl?renderer(gl):raster,chunks=await requests
  el.dataset.renderer=gl?'WebGL 2':'Depth rasterizer'
  if(done||!document.body.classList.contains('loading'))return
  performance.mark('entry-arrived')
  const ink=folio()
  // Keep the 400px square at the top left of the two room atlases
  // (primers.mjs). It can feed the same seat sampler until its full
  // image is decoded, without another request or a blank colour pass.
  const primer=inside&&(id===19||id===21)&&chunks[0].picture?.width===512&&chunks[0].blob
  if(primer)setTimeout(async()=>{
    if(done)return
    try{
      const img=await createImageBitmap(primer,0,0,400,400)
      if(!done&&window.palaceArrival)window.palaceArrival.inlay={id,img}
      else img.close()
    }catch{}
  },480)
  pos=camera();initial=pos.span
  render=init(...chunks)
  status.textContent='正在载入高清细节'
  el.setAttribute('aria-label',name+' 三维预览，可拖动旋转、双指或滚轮缩放')
  box.hidden=false
  draw()
  if(!frame||done)return
  controls()
  window.palaceArrival={
    folio:ink,
    get busy(){return points.size>0},
    // Return a fresh copy only when the visitor has adjusted this exact view.
    // For a still-loading monument detail, preserve gestures on the parent view.
    camera(id2){return !navigated&&id2===id&&changed?{...pos}:null},
    get revision(){return changed},
    get exact(){return exact},
    finish,
    failed(){status.textContent='高清资源加载中断';$('resume').hidden=false;$('resume').onclick=()=>location.reload()}
  }
  performance.mark('entry-drawn')
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    performance.mark('entry-visible')
    start()
  }))
}
setTimeout(start,1800)
prepare().catch(abort)
})()
