"""Compare full-resolution procedural materials from two local, built checkouts."""
from pathlib import Path
import http.server,json,os,sys,threading
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
class Assets(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        path=urlparse(self.path).path
        kind="text/javascript"
        if path=="/":
            body=b'<!doctype html><title>Material check</title>'
            kind="text/html"
        elif path=="/__probe.js":
            body=b"import {work} from './supply.js';work()"
        else:
            f=(self.server.assets/path.lstrip("/")).resolve()
            if not f.is_relative_to(self.server.assets) or not f.is_file():return self.send_error(404)
            if path=='/assets/folio.bin':kind="application/octet-stream"
            elif f.suffix!=".js":return self.send_error(404)
            body=f.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type",kind)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.end_headers()
        self.wfile.write(body)
def measure(browser,base):
    with http.server.ThreadingHTTPServer(("127.0.0.1",0),Assets) as server:
        server.assets=Path(base).resolve()
        threading.Thread(target=server.serve_forever,daemon=True).start()
        page=browser.new_page()
        try:
            page.goto("http://127.0.0.1:%d/"%server.server_port)
            return page.evaluate("""async()=>{
              const file=await (await fetch('/assets/folio.bin')).arrayBuffer()
              const worker=new Worker('/__probe.js',{type:'module'})
              const data=await new Promise((resolve,reject)=>{
                worker.onerror=e=>reject(Error(e.message))
                worker.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data)
                worker.postMessage(file,[file])
                setTimeout(()=>reject(Error('Worker timed out')),45000)
              })
              worker.terminate()
              const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('')
              const layers=[]
              for(const pixels of data.maps)layers.push(await sha(pixels))
              const relief=[]
              for(const field of data.carved)relief.push(await sha(field.height),await sha(field.pixels))
              return {layers,relief}
            }""")
        finally:
            page.close()
            server.shutdown()
if len(sys.argv)!=3:raise SystemExit('Usage: python3 fingerprint.py before after')
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path=os.getenv("CHROME") or None)
    try:
        a,c=[measure(b,base)for base in sys.argv[1:]]
    finally:
        b.close()
if a!=c:raise SystemExit("Material or relief mismatch")
print("Identical SHA-256 values for",len(a["layers"]),"layers and",len(a["relief"]),"height/pixel arrays.")
print(json.dumps(a))
