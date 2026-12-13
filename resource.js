// Network retries are confined to initial scene construction. They do not
// interrupt an active view, restore WebGL contexts or restart the camera.
export async function resource(path,decode){
  const url=new URL(path,import.meta.url)
  const reserved=globalThis.palaceStartup?.mapsInFlight?.get(path)
  if(reserved){
    const blob=await reserved
    if(blob)try{return await decode(new Response(blob))}catch{}
  }
  for(let attempt=0;attempt<3;attempt++){
    if(attempt){
      await new Promise(done=>setTimeout(done,attempt===1?340:1040))
      url.searchParams.set('retry',String(attempt))
    }
    const cancel=new AbortController()
    const timeout=setTimeout(()=>cancel.abort(),attempt?24000:16000)
    try{
      const res=await fetch(url,{signal:cancel.signal})
      if(!res.ok)throw Error(url.pathname+' HTTP '+res.status)
      return await decode(res)
    }catch(error){
      if(attempt===2)throw error
    }finally{clearTimeout(timeout)}
  }
}
