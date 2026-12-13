"""Offline WebGL 2 checks for switching between palace interiors.

Run from the project with python3 tools/check-room-textures.py. Install
Playwright and Chromium first, or set CHROME to an existing executable.
All images are from the published project. No remote network is used.
"""
import functools
import http.server
import os
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
if (ROOT / "dist/index.html").is_file():
    ROOT = ROOT / "dist"


class Local(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


CHECK = r"""async low=>{
 const {trackSeat}=await import('./seat.js')
 const gl=document.createElement('canvas').getContext('webgl2')
 const gpu={gl,low}, world={loaded:new Set()}, cap=low?2:3
 const check=(ok,message)=>{if(!ok)throw Error(message)}
 const expect=()=>{const e=gl.getError();check(e===gl.NO_ERROR,'WebGL '+e)}
 function read(tex,level,width,height){
   const fb=gl.createFramebuffer()
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb)
   gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,level)
   check(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE,'incomplete')
   const pixels=new Uint8Array(width*height*4)
   gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.deleteFramebuffer(fb)
   expect();return pixels
 }
 function compare(gpu){
   const {seatMap:tex,seatRegion:key,seatWidth:w,seatHeight:h}=gpu
   let n=0
   while((Math.max(w,h)>>n)>256)n++
   return [key,w>>n,h>>n,read(tex,n,w>>n,h>>n)]
 }
 const scene=id=>({span:8,place:id||10,lining:id===3||!id?null:{id},courtInterior:id===3})
 const targets=[{geo:{name:'金漆宝座'}}]
 const visit=(id,done)=>trackSeat(gpu,world,scene(id),targets,done)
 const seq=[4,7,3,5,7,4,19,21,19,4,5,3,21,7,4,7,3,5]
 let count=0,reused=0,peak=0,swaps=[],copies=0
 const retained=new Set()
 for(const id of seq){
   const next=({4:8,5:8,7:7,3:1,19:3,21:2})[id]
   const from=gpu.seatRegion
   const was=gpu.seatMap,card=gpu.seatCards?.get(next)
   const old=was&&from!==next?compare(gpu):undefined
   const same=next===from&&was
   const cached=!!gpu.seatCards?.has(from)
   let resolve
   const loaded=new Promise(done=>{resolve=done})
   const t=performance.now()
   visit(id,resolve)
   const elapsed=performance.now()-t
   expect()
   const ids=gpu.seatCards
   if(same){
     check(was===gpu.seatMap&&!gpu.seatPrimer,'shared atlas unnecessarily replaced')
     continue
   }
   if(old){
     if(!cached){swaps.push(elapsed);copies++}
     const [k,W,H,source]=old
     const dest=ids.get(k)
     check(!!dest&&gl.isTexture(dest),'missing card for '+k)
     check(!gl.isTexture(was),'full size atlas retained')
     const pixels=read(dest,0,W,H)
     check(pixels.every((x,i)=>x===source[i]),'mipmap changed in transfer')
     check(ids.size<=cap,'texture limit exceeded')
     for(const tex of ids.values())retained.add(tex)
     const live=Array.from(retained).filter(x=>gl.isTexture(x))
     check(live.length===ids.size,'untracked texture')
     peak=Math.max(peak,live.length)
     count++
   }
   if(card){
     check(gpu.seatMap===card&&gpu.seatPrimer&&gpu.seatRegion===next,'wrong card during switch')
     gl.activeTexture(gl.TEXTURE15)
     check(gl.getParameter(gl.TEXTURE_BINDING_2D)===card,'card not bound')
     gl.activeTexture(gl.TEXTURE0)
     reused++
   }else check(!gpu.seatMap,'another hall showed through')
   await loaded
   check(gpu.seatMap&&!gpu.seatPrimer&&gpu.seatRegion===next,'missing full-size '+next)
   gl.finish();expect()
 }
 check(peak===cap&&reused>1&&count>=15,'incomplete test')
 const full=gpu.seatMap
 trackSeat(gpu,world,{...scene(0),place:seq.at(-1)},targets,()=>{})
 check(gpu.seatTimer&&gpu.seatMap===full,'brief turn discarded the texture')
 visit(0,()=>{})
 check(!gpu.seatTimer&&!gpu.seatMap&&!gl.isTexture(full),'room atlas left outdoors')
 check(gpu.seatCards.size===0&&!Array.from(retained).some(x=>gl.isTexture(x)),'outdoor leak')
 expect()
 const {trackPowder}=await import('./powder.js')
 const {GPU}=await import('./webgl.js')
 const artist=Object.assign(Object.create(GPU.prototype),{gl,low})
 const chair={place:3,eye:[0,11,90],span:6}
 const park={place:10,eye:[0,5,-400],span:20}
 const nearPost=[{geo:{name:'沥粉贴金云龙柱'}}], noop=()=>{}
 function post(g,x,m){trackPowder(g,world,x,m,noop)}
 // Leave while still fetching. No late texture or missed return is allowed.
 post(artist,chair,nearPost)
 const delay=artist.postTask
 post(artist,park,[])
 await delay;expect()
 check(!artist.postMap&&!artist.postTier,'late post uploaded at garden')
 for(let i=0;i<2;i++){
   post(artist,chair,nearPost)
   await artist.postTask
   expect()
 }
 const postTier=artist.postTier
 check(artist.postMap&&postTier>=1,'gilding not restored')
 const postTex=artist.postMap
 post(artist,chair,[])
 check(artist.postRelease&&gl.isTexture(postTex),'looking aside removed gilding')
 post(artist,park,[])
 check(!artist.postRelease&&!artist.postMap&&!artist.postTier&&!gl.isTexture(postTex),'gilding leaked')
 const wall={place:35}
 artist.trackScreen(wall,[],noop)
 const pending=artist.wallRequest
 artist.trackScreen(park,[],noop)
 await pending
 check(!artist.wallReady&&!artist.wallRequest&&!artist.wallMap,'late wall upload')
 artist.trackScreen(wall,[],noop)
 await artist.wallRequest
 check(artist.wallReady&&gl.isTexture(artist.wallMap),'wall not restored')
 const wallTex=artist.wallMap
 // The wall can also come into view from the adjacent gate.
 const gate={place:34}
 artist.trackScreen(gate,[{geo:{name:'琉璃蟠龙'},level:2}],noop)
 artist.trackScreen(gate,[],noop)
 check(artist.wallRelease&&gl.isTexture(wallTex),'looking aside dropped wall')
 artist.trackScreen(park,[],noop)
 check(!artist.wallRelease&&!artist.wallRequest&&!artist.wallReady&&!gl.isTexture(wallTex),'wall leaked')
 const early={gl,low}
 let late=0
 trackSeat(early,world,scene(4),targets,()=>{late++})
 trackSeat(early,world,scene(0),targets,()=>{late++})
 for(let i=0;i<240&&early.seatJobs?.size;i++)await new Promise(requestAnimationFrame)
 check(!early.seatJobs?.size&&!early.seatMap&&!late,'stale room repainted outdoors')
 expect()
 swaps.sort((a,b)=>a-b)
 return {cap,peak,comparisons:count,immediate:reused,copies,postTier,late,
   dispatchP50:swaps[Math.floor(swaps.length/2)],dispatchMax:swaps.at(-1)}
}"""


def main():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Local, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get("CHROME"), headless=True,
                                        args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
            for low in (True, False):
                page = browser.new_page()
                page.goto("http://127.0.0.1:%d/OFL.txt" % server.server_port)
                print("low" if low else "normal", page.evaluate(CHECK, low), flush=True)
                page.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
