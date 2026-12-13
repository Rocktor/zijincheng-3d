from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,json,functools
import os,sys
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[3]
dist=root/'dist' if (root/'dist'/'scene.js').exists() else root
assert (dist/'assets'/'hill.js').exists(), 'Build the worker bundle first.'

class Site(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def translate_path(self,url):
  assert url.startswith('/zijincheng-3d/') or url.startswith('/favicon')
  return super().translate_path(url.replace('/zijincheng-3d/','/',1))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Site,directory=str(dist)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM'),args=['--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':832,'height':516})
 page.on('pageerror',lambda e: print('error',e,flush=True));page.on('console',lambda t: print(t.type,t.text[:180],flush=True) if t.type=='error' else None)
 requested=[]
 page.on('request',lambda req:requested.append(req.url))
 page.goto('http://127.0.0.1:%d/zijincheng-3d/style.css'%srv.server_port)
 out=page.evaluate("""async()=>{
   const {World}=await import('./scene.js')
   const {hill}=await import('./garden-hill.js')
   const {unpack}=await import('./indexed.js')
   const world=new World();hill(world);world.indexed=true
   const gpu={memory:88e6,low:false,gl:{isContextLost:()=>false}}
   const obj=world.items.find(o=>o.name==='堆秀山与御景亭')
   const cam={x:29,z:-421,span:28}
   let results=[]
   const digest=async m=>{
     const data=m.index?unpack(m.data,m.index):m.data
     return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).map(i=>i.toString(16).padStart(2,'0')).join('')
   }
   for(const level of [2,3]){
     world.frame++
     const seed=world.mesh(obj,level-1)
     world.primeHill(cam,gpu)
     const started=performance.now()
     while(!world.hillSpare&&performance.now()-started<15000)await new Promise(r=>setTimeout(r,25))
     const ms=performance.now()-started,stage=world.hillSpare?.data.byteLength
     if(!stage)throw Error('Missing stage '+level+' concurrency='+navigator.hardwareConcurrency)
     const before=world.bytes
     const t=performance.now(),m=world.mesh(obj,level),hot=performance.now()-t
     const active=[...world.loaded].reduce((n,m)=>n+m.data.byteLength+(m.index?.byteLength||0),0)
     if(active!==world.bytes||world.hillSpare)throw Error('Stage accounting')
     const hash=await digest(m)
     world.frame++
     world.evict(()=>{},1)
     const t2=performance.now(),r=world.mesh(obj,level),cold=performance.now()-t2
     if(hash!==await digest(r))throw Error('Surface mismatch')
     results.push({level,ms,stage,before,active,hot,cold,hash})
     world.frame++;world.evict(()=>{},1)
   }
   world.primeHill({...cam,x:0,z:85},gpu)
   world.mesh(obj,2)
   world.primeHill(cam,gpu)
   const wasFetching=world.hillJob?.level===3
   world.primeHill({...cam,z:85},gpu)
   await new Promise(r=>setTimeout(r,420))
   return {results,wasFetching,cancelled:!world.hillSpare&&!world.hillJob,threads:navigator.hardwareConcurrency}
 }""")
 out['workerURLs']=[url.split('/zijincheng-3d/',1)[1] for url in requested if '/assets/hill.js?' in url]
 assert len(out['workerURLs'])==2,out
 print(out,flush=True)
 assert out['wasFetching'] and out['cancelled']
 if len(sys.argv)>2:
  with open(sys.argv[2],'x') as f:json.dump(out,f)
 b.close()
srv.shutdown()
