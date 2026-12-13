#!/usr/bin/env python3
"""Serve an in-memory instrumentation of the local release for a paired trial."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit
import mimetypes
import re
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
if (root / 'dist/app.js').is_file():
    root = root / 'dist'
app = (root / 'app.js').read_text(encoding='utf-8')
assert (root / 'present.js').is_file(), 'Use the source tree containing present.js'
run = r"""async function surveyAB(){
 const out=document.createElement('pre')
 out.setAttribute('id','gpu-test-report')
 out.style.cssText='white-space:pre-wrap;pointer-events:none;position:fixed;z-index:100000;top:8px;left:24%;color:white;background:#121a;max-height:92%;font:12px/1.4 monospace;max-width:74vw;padding:5px'
 document.body.appendChild(out)
 const untilFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
 const report=s=>out.append(document.createTextNode(s+'\n'))
 if(!gpu?.gl||gpu.occlude||!window.gugongPerf||navigator.deviceMemory<=2){
   return report('Use the printed URL and the standard WebGL path on a device above the 2 GB tier.')
 }
 const diag=window.gugongPerf
 const gl=gpu.gl
 const drained=async()=>{for(let i=0;submissions.busy(gl,performance.now());i++){
   if(i>=220)throw Error('Timed out waiting for the GPU')
   await untilFrame()
 }}
 const metric=(a,p)=>a.slice().sort((a,b)=>a-b)[Math.ceil(a.length*p)-1]
 const modes=['warm','base','pair','pair','base']
 const steps=72
 const span=1.24
 report('method n median/p95 interval  avg  wait  cpuP95 submitP95 uploadsMB medTris(k) px hash')
 for(const route of ['walk','garden','taihe']){
  if(route==='walk')go(10,'walk')
  if(route==='garden')go(10,0)
  if(route==='taihe')go(3,0)
  await untilFrame()
  await drained()
  const original=walker.active?walker.yaw:state.yaw
  function target(i){
   const p=original+span*Math.min(i,steps-i)*2/steps
   if(walker.active){walker.yaw=p;state=walker.state(...size())}
   else state.yaw=p
  }
  report(route)
  for(const mode of modes){
    if(gl.isContextLost()||offline)return report('error')
    await drained()
    globalThis.benchMode=mode
    target(0);queue()
    await untilFrame()
    await drained()
    diag.reset()
    const ticks=[]
    for(let i=1;i<=steps;i++){
      target(i)
      const prev=world.frame
      queue()
      do{await untilFrame()}while(world.frame===prev&&!offline)
      if(offline||gl.isContextLost())return report('render stopped')
      ticks.push(performance.now())
    }
    await drained()
    const rows=diag.frames(),t=ticks.slice(1).map((n,i)=>n-ticks[i])
    const rgb=new Uint8Array(canvas.width*canvas.height*4)
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',rgb))].map(n=>n.toString(16).padStart(2,'0')).join('')
    if(gl.getError()!==gl.NO_ERROR||!rgb.some(x=>x))throw Error('no rendered data')
    report([mode,t.length,metric(t,.5).toFixed(1)+'/'+metric(t,.95).toFixed(1),((ticks.at(-1)-ticks[0])/t.length).toFixed(2),rows.reduce((s,r)=>s+r.fenceRetries,0),metric(rows.map(r=>r.sceneMs),.95),metric(rows.map(r=>r.submitMs),.95),rows.reduce((s,r)=>s+r.uploadedMB,0).toFixed(1),Math.round(metric(rows.map(r=>r.triangles),.5)/1000),canvas.width,hash.slice(0,12)].join(' '))
  }
 }
 globalThis.benchMode='base'
 queue()
 report('done')
}
if(page)start().then(()=>surveyAB()).catch(failure)
else work()
"""
assert app.count('const overlap=mayOverlap(') == 1
assert app.count('if(page)start().catch(failure)\nelse work()') == 1
profile = app.replace('const overlap=mayOverlap(',
                      "const overlap=globalThis.benchMode!=='base'&&mayOverlap(")
profile = profile.replace('if(page)start().catch(failure)\nelse work()', run).encode('utf-8')


class Probe(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        name = unquote(urlsplit(self.path).path).lstrip('/') or 'index.html'
        if not re.fullmatch(r'(?:assets/)?[A-Za-z0-9_-]+\.(?:js|html|css|ttf|webp|jpg|bin|svg|json)', name):
            self.send_error(404)
            return
        f = root / name
        if not f.is_file() or f != f.resolve():
            self.send_error(404)
            return
        content = profile if name == 'palace.js' else f.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', mimetypes.guess_type(name)[0] or 'application/octet-stream')
        self.send_header('Content-Length', str(len(content)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        try:
            self.wfile.write(content)
        except (ConnectionResetError, BrokenPipeError):
            pass


class Server(ThreadingHTTPServer):
    request_queue_size = 64


with Server(('127.0.0.1', 0), Probe) as server:
    print(f'http://127.0.0.1:{server.server_port}/?perf=1#garden/walk', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
