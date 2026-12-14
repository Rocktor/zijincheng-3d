// Opt in with ?perf=1. All values stay in this tab. No GL finish/readback,
// hardware identifiers, requests, storage or frame loops are added.
export function diagnostics(){
  let rows=[],queued=0,stalls=0,start,prepared,prev,last=0,current,installed,viewKey,viewFrames=0
  let cacheMB=0,trims=0,latestTrim=null
  function cacheSettled(before,after){
    cacheMB=round(after/1e6)
    latestTrim={beforeMB:round(before/1e6),afterMB:cacheMB}
    trims++
    // Idle cleanup does not draw a frame. Reflect the live allocation
    // without rewriting any historic frame or restarting the renderer.
    panel.textContent=panel.textContent.replace(/缓存 [\d.]+/,'缓存 '+cacheMB)
  }
  const panel=document.createElement('div')
  panel.setAttribute('aria-hidden','true')
  panel.style.cssText='position:fixed;z-index:20;pointer-events:none;left:10px;top:32%;padding:5px 8px;background:#131813cf;color:#f1e6cc;border-radius:5px;white-space:pre;font:11px/1.48 monospace;max-width:calc(100vw - 36px);overflow:hidden;text-overflow:ellipsis'
  document.body.appendChild(panel)
  const round=n=>Math.round(n*10)/10
  function recent(){
    if(!viewFrames)return []
    const scope=rows.slice(-viewFrames)
    if(viewFrames<=160)scope[0]={...scope[0],intervalMs:null}
    return scope
  }
  function stats(key,history=rows){
    const a=history.map(x=>x[key]).filter(Number.isFinite).sort((a,b)=>a-b)
    const p=x=>a[Math.ceil(x*a.length)-1]??null
    return {n:a.length,p50:p(.5),p95:p(.95),peak:p(1)}
  }
  function report(history){
    const statsFor=key=>stats(key,history)
    return {latest:history.length?{...history[history.length-1]}:null,intervalMs:statsFor('intervalMs'),sceneMs:statsFor('sceneMs'),
      submitMs:statsFor('submitMs'),requestMs:statsFor('requestMs'),fenceRetries:statsFor('fenceRetries'),
      draws:statsFor('draws'),triangles:statsFor('triangles'),residentMB:statsFor('residentMB'),uploadedMB:statsFor('uploadedMB')}
  }
  window.gugongPerf=Object.freeze({cache:()=>({residentMB:cacheMB,trims,latestTrim:latestTrim&&{...latestTrim}}),snapshot:()=>report(rows),currentView:()=>report(recent()),frames:()=>rows.map(r=>({...r})),reset(){rows=[];prev=null;queued=0;last=0;stalls=viewFrames=trims=0;latestTrim=viewKey=null;panel.textContent=""}})
  function install(gl){
    if(gl===installed)return
    installed=gl
    if(!gl)return
    // Count actual submissions across passes, including the emulated
    // coverage pass. Never call getParameter or synchronise the driver.
    for(const name of ['drawArrays','drawElements','bufferData']){
      const call=gl[name]
      try{gl[name]=function(...args){
        if(current){
          if(name==='bufferData')current.uploadedMB+=(args[1]?.byteLength||0)/1e6
          else{
            current.draws++
            if(args[0]===gl.TRIANGLES)current.triangles+=(name==='drawArrays'?args[2]:args[1])/3
          }
        }
        return call.apply(this,args)
      }}catch{}
    }
  }
  return {
    queue(){if(!queued)queued=performance.now()},
    stalled(){stalls++},
    begin(gpu){
      install(gpu.gl)
      if(gpu.gl)gpu.cacheSettled=cacheSettled
      start=performance.now()
      const requested=queued||start
      current={light:gpu.dusk?'夕照':'日景',path:gpu.software?'兼容':gpu.occlude?'WebGL · 覆盖筛选':'WebGL',draws:0,triangles:0,uploadedMB:0,
        intervalMs:prev&&requested-prev.end<=100?round(start-prev.start):null,fenceRetries:stalls,
        waitMs:round(start-requested)}
      queued=0;stalls=0
    },
    ready(){prepared=performance.now()},
    end(world,cam,visible,place){
      const end=performance.now(),r=current
      prev={start,end};current=null
      r.sceneMs=round(prepared-start);r.submitMs=round(end-prepared);r.requestMs=round(end-start+r.waitMs)
      r.place=place;r.framing=cam.framing;r.walking=!!cam.walking
      // Virtual camera only. Diagnose missed keys and jumps across the preview handoff.
      r.x=cam.x;r.y=cam.y;r.z=cam.z;r.yaw=cam.yaw;r.pitch=cam.pitch;r.span=cam.span;r.lens=cam.lens
      r.meshes=visible.length;r.residentMB=round(world.bytes/1e6);r.uploadedMB=round(r.uploadedMB)
      let active=0,gpu=0
      const seen=new Set()
      for(const m of world.loaded){
        if(m.stamp===world.frame)active+=m.data.byteLength+(m.index?.byteLength||0)
        if(m.buffer){
          gpu+=m.data.byteLength
          if(m.elements&&!seen.has(m.elements)){
            gpu+=m.index.byteLength
            seen.add(m.elements)
          }
        }
      }
      cacheMB=r.residentMB
      r.activeMB=round(active/1e6);r.bufferMB=round(gpu/1e6)
      if(rows.length>=160)rows.shift()
      rows.push(r)
      // Never mix another camera, viewport or fallback mode into the
      // live reading. Preserve the full ring for before/after analysis.
      const key=[r.path,place,r.framing,r.walking,cam.w,cam.h,cam.wet,cam.snow,r.light].join('|')
      const changed=key!==viewKey
      if(changed){viewKey=key;viewFrames=0}
      viewFrames=Math.min(161,viewFrames+1)
      if(changed||viewFrames===2||!last||end-last>330){
        last=end
        const f=stats('intervalMs',recent())
        const span=f.n?f.p50+' / '+f.p95+' ms':'采样中'
        const compact=cam.w<720||cam.h<510
        const title=place+(r.walking?' · 漫游':'')
        // A portrait phone has only a narrow strip between the
        // navigation bars. Keep the caption and the artwork readable.
        panel.textContent=compact?
          title+' · 中位/P95 '+span+
          '\n活动 '+r.activeMB+' · 缓存 '+r.residentMB+' MB · 等待 '+r.fenceRetries+' 次':
          r.path+' · '+title+'  n='+f.n+
          '\n帧间隔 中位 / P95  '+span+
          '\n场景 '+r.sceneMs+' ms · 提交 '+r.submitMs+' ms · 等待 '+r.fenceRetries+' 次'+
          '\n绘制 '+r.draws+' 次 · '+round(r.triangles/1e4)+' 万三角面'+
          '\n活动 '+r.activeMB+' · 缓存 '+r.residentMB+' · 上传 '+r.uploadedMB+' MB'
      }
    }
  }
}
