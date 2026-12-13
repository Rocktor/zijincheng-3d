// Only the selected preview has high priority. Start the scene when
// its bytes arrive or while a distant server is still finding them.
async function packed(file,send,program){
  if(typeof DecompressionStream==='undefined')return null
  const cancel=new AbortController()
  let timer
  const fresh=()=>{
    clearTimeout(timer)
    timer=setTimeout(()=>cancel.abort(),28000)
  }
  try{
    fresh()
    const r=await fetch(file,{cache:'force-cache',priority:'high',signal:cancel.signal})
    if(!r.ok)return null
    // The self-contained generator and lettering lead the packet so
    // painting overlaps the rest of the maps and scene download.
    const stream=r.body.pipeThrough(new DecompressionStream('gzip')).getReader()
    let dst=new Uint8Array(32),at=0,index=-1
    const part=[]
    for(;;){
      const {done,value}=await stream.read()
      if(done)break
      fresh()
      let offset=0
      while(offset<value.length){
        if(!dst)throw Error('额外的启动数据')
        const n=Math.min(dst.length-at,value.length-offset)
        dst.set(value.subarray(offset,offset+n),at)
        at+=n;offset+=n
        if(at===dst.length){
          if(index===-1){
            const head=new DataView(dst.buffer)
            if(head.getUint32(0)!==0x505a3032)throw Error('启动包格式异常')
            for(let i=0;i<7;i++){
              const size=head.getUint32(4+i*4,true)
              if(!size||size>4e6)throw Error('启动包长度异常')
              part.push(new Uint8Array(size))
            }
          }else if(!index)program(dst.buffer)
          else if(index===1){
            if(new DataView(dst.buffer).getUint16(0)!==0x1f8b)throw Error('题字数据异常')
            send(dst.buffer);performance.mark('opening-letter')
          }
          dst=part[++index];at=0
        }
      }
    }
    if(dst)throw Error('启动包下载不全')
    const [script,book,layout,style,...other]=part,text=new TextDecoder()
    const plan=JSON.parse(text.decode(layout)),css=text.decode(style)
    if(!plan.halls||!css.includes('#stage'))return null
    performance.mark('opening-packet')
    return {css,plan,maps:other.map(b=>new Blob([b],{type:'image/webp'}))}
  }catch{return null}finally{clearTimeout(timer)}
}

async function original(file){
  const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),24000)
  try{
    const r=await fetch(file,{cache:'force-cache',signal:cancel.signal})
    return r.ok?await r.arrayBuffer():null
  }catch{return null}finally{clearTimeout(timer)}
}

// Start the original generator once. Its clock only runs while CPU work
// is expected. Preserve the bytes if a site blocks worker scripts.
function paint(path,folio,local){
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return
  let stop,awaiting
  const ready=new Promise(resolve=>{
    let worker,watch,linked=false,sent=false,closed=false
    function release(){
      if(local)URL.revokeObjectURL(local)
      local=null
    }
    const finish=value=>{
      if(closed)return
      closed=true;clearTimeout(watch);release();worker?.terminate()
      resolve(value)
    }
    stop=()=>finish(null)
    const limit=()=>{
      clearTimeout(watch)
      watch=setTimeout(stop,linked&&sent?17000:35000)
    }
    // Once the window can paint locally, a stalled optional worker
    // request must not hold up the whole application.
    awaiting=()=>{
      if(!linked&&!closed){clearTimeout(watch);watch=setTimeout(stop,3600)}
    }
    function run(){
      const fallback=()=>{
        if(!local||linked||closed)return stop()
        release();worker?.terminate();run()
      }
      try{
        const job=worker=new Worker(local||path,{type:'module',name:'palace-paint'})
        job.onerror=e=>{e.preventDefault();if(worker===job)fallback()}
        job.onmessage=e=>{
          if(job!==worker||closed)return
          if(e.data?.linked){release();linked=true;limit();return}
          if(!e.data?.maps)return stop()
          performance.mark('opening-art')
          finish(e.data)
        }
        limit()
        folio.then(bytes=>{
          if(closed||job!==worker)return
          if(!bytes)return stop()
          sent=true;limit()
          job.postMessage(bytes)
        }).catch(stop)
        performance.mark('opening-paint')
      }catch{fallback()}
    }
    run()
  })
  let taken=false
  return ()=>{if(!taken){taken=true;awaiting();return ready}return Promise.resolve(null)}
}
export function launch(packetPath,folioPath,workerPath,sha){
  let complete,sent=false,program
  const source=new Promise(resolve=>program=resolve)
  const folio=new Promise(resolve=>{complete=bytes=>{sent=true;resolve(bytes)}})
  const packet=packed(packetPath,complete,program)
  packet.then(()=>{
    program(null)
    if(!sent)complete(original(folioPath))
  })
  const pending=source.then(async bytes=>{
    if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return
    // Verify the exact locally bundled module before running it. Preserve
    // the regular versioned worker route for CSP or non-secure contexts.
    let local
    if(bytes&&globalThis.crypto?.subtle)try{
      const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
      if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')===sha){
        local=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
        performance.mark('opening-module')
      }
    }catch{}
    return paint(workerPath,folio,local)
  })
  const boot=window.palaceStartup={folio,painting:async()=>(await pending)?.()}
  const parse=()=>{
    const $=id=>document.getElementById(id),style=$('styles'),runtime=$('runtime')
    const preload=document.createElement('link')
    preload.rel='modulepreload';preload.fetchPriority='low';preload.href=runtime.dataset.src
    // Keep lettering and its painter ahead of the larger runtime on
    // serial connections. It can paint in parallel with the last transfer.
    setTimeout(()=>{if(!attached)document.head.append(preload)},72)
    let attached=false
    function attach(){
      if(attached)return
      attached=true
      $('interface').inert=true
      document.body.classList.add('ready')
      const next=document.createElement('script')
      next.id=runtime.id;next.type='module';next.src=runtime.dataset.src
      runtime.replaceWith(next);preload.remove()
      const icon=document.createElement('link')
      icon.rel='icon';icon.href='./seal.svg';document.head.append(icon)
    }
    packet.then(b=>{
      if(b){
        boot.plan=b.plan;boot.maps=b.maps
        const css=document.createElement('style')
        css.textContent=b.css;document.head.append(css)
        if(css.sheet){attach();return}
      }
      // An old mirror or a truncated package falls back to the separate
      // canonical files. A delay alone is never reported as an outage.
      style.onload=attach
      style.href=style.dataset.src
    })
    const retry=$('retry')
    if(retry)new MutationObserver(()=>{if(!retry.hidden)window.palaceArrival?.failed()}).observe(retry,{attributes:true,attributeFilter:['hidden']})
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',parse,{once:true})
  else parse()
}
