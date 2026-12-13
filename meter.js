// Opt in with ?perf=1. All values stay in this tab. No GL finish/readback,
// hardware identifiers, requests, storage or frame loops are added.
export function diagnostics(){
  let rows=[],queued=0,stalls=0,start,prepared,prev,last=0,current,installed
  const panel=document.createElement('div')
  panel.setAttribute('aria-hidden','true')
  panel.style.cssText='position:fixed;z-index:20;pointer-events:none;left:10px;top:32%;padding:5px 8px;background:#131813cf;color:#f1e6cc;border-radius:5px;white-space:pre;font:11px/1.48 monospace;max-width:94vw'
  document.body.appendChild(panel)
  const round=n=>Math.round(n*10)/10
  function stats(key){
    const a=rows.map(x=>x[key]).filter(Number.isFinite).sort((a,b)=>a-b)
    const p=x=>a[Math.ceil(x*a.length)-1]??null
    return {n:a.length,p50:p(.5),p95:p(.95),peak:p(1)}
  }
  function snapshot(){
    return {latest:rows.length?{...rows[rows.length-1]}:null,intervalMs:stats('intervalMs'),sceneMs:stats('sceneMs'),
      submitMs:stats('submitMs'),requestMs:stats('requestMs'),fenceRetries:stats('fenceRetries'),
      draws:stats('draws'),triangles:stats('triangles'),residentMB:stats('residentMB'),uploadedMB:stats('uploadedMB')}
  }
  window.gugongPerf=Object.freeze({snapshot,frames:()=>rows.map(r=>({...r})),reset(){rows=[];prev=null;queued=0;last=0;stalls=0}})
  function install(gl){
    if(!gl||gl===installed)return
    installed=gl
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
      start=performance.now()
      const requested=queued||start
      current={path:gpu.software?'兼容':gpu.occlude?'WebGL · 覆盖筛选':'WebGL',draws:0,triangles:0,uploadedMB:0,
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
      r.meshes=visible.length;r.residentMB=round(world.bytes/1e6);r.uploadedMB=round(r.uploadedMB)
      let active=0,gpu=0
      for(const m of world.loaded){
        if(m.stamp===world.frame)active+=m.data.byteLength+(m.index?.byteLength||0)
        if(m.buffer)gpu+=m.data.byteLength+(m.index?.byteLength||0)
      }
      r.activeMB=round(active/1e6);r.bufferMB=round(gpu/1e6)
      if(rows.length>=160)rows.shift()
      rows.push(r)
      if(!last||end-last>330){
        last=end
        const f=stats('intervalMs')
        panel.textContent=r.path+' · '+place+'  n='+f.n+
          '\n帧间隔 中位 / P95  '+(f.p50??'–')+' / '+(f.p95??'–')+' ms'+
          '\n场景 '+r.sceneMs+' ms · 提交 '+r.submitMs+' ms · 等待 '+r.fenceRetries+' 次'+
          '\n绘制 '+r.draws+' 次 · '+round(r.triangles/1e4)+' 万三角面'+
          '\n网格 '+r.residentMB+' MB · 本帧上传 '+r.uploadedMB+' MB'
      }
    }
  }
}
