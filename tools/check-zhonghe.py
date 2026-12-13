"""Browser regression for the Zhonghe couplets. Run from the public project root.

    pip install pillow playwright
    playwright install chromium
    python3 tools/check-zhonghe.py --blocked --phone --all-halls
    python3 tools/check-zhonghe.py --blocked --phone --output /tmp/zhonghe

CHROME can point at an installed Chromium. This uses the actual drawing code,
including the 3-D preview. No external network, camera fixtures or DOM text
are used to decide whether a board has visible ink.
"""
import argparse
import functools
import http.server
import io
import json
import os
from pathlib import Path
import subprocess
import threading
from urllib.parse import urlsplit
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
if (ROOT / "dist/index.html").is_file():
    ROOT = ROOT / "dist"


class Site(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        # Hold the runtime at the HTTP server so testing a first view
        # never depends on timing the next frame in the renderer.
        if urlsplit(self.path).path == "/palace.js":
            self.server.runtime.wait(90)
        super().do_GET()

    def log_message(self, *args):
        pass


def targets(width, height, hall):
    # Project the paper inside each rim. Preserve the perspective of the
    # front and rear leaves in Qianqing, and the oblique Baohe closeups.
    code = """
    import {aim,views,detailIndex} from './shots.js'
    import {camera} from './scene.js'
    import {anchors} from './anchors.js'
    import {qianField} from './qianqing.js'
    import {couplets} from './words.js'
    import {motto} from './court.js'
    const [W,H,hall]=process.argv.slice(1),w=+W,h=+H,cols={}
    const id={zhonghe:4,taihe:3,baohe:5,qianqing:7}[hall]
    const leaves=id===7?['frontright','frontleft','rearright','rearleft']:['rightleaf','leftleaf']
    const room=anchors.find(a=>a.kind==='hall'&&a.id===id)
    for(const slug of ['couplets',...leaves]){
      const c=camera(aim(id,detailIndex(id,slug),w,h),w,h)
      cols[slug]={}
      for(const side of leaves){
        if(slug!=='couplets'&&slug!==side)continue
        const [,x,,z]=views(id)[detailIndex(id,side)]
        let y,dy,dx,n
        if(id===7){
          const j=+side.startsWith('rear'),[,bottom,,width,height]=qianField[j]
          y=room.y+(bottom+height/2-3.793)*room.S
          dx=.39*(width*(j?.754:.776)+.013)*room.S
          dy=(height-width*(j?.246:.224)+.014)*room.S
          n=couplets[2+j][0].length
        }else{
          [y,dy,dx]=id===3?[12.856,7.274,.28]:id===4?[12.689,5.38,.188]:[12.111,4.196,.148]
          n=(id===3?motto[1]:couplets[id-4][0]).length
        }
        const project=(d,f)=>c.project(x+d,y+(0.5-f)*dy,z).slice(0,2)
        cols[slug][side]=Array.from({length:n+1},(_,j)=>[project(-dx,j/n),project(dx,j/n)])
      }
    }
    console.log(JSON.stringify(cols))
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", code, str(width), str(height), hall], cwd=ROOT))


def check_ink(picture, slat):
    # Test all eleven strips, including both ends. Count dark ink and
    # ochre field separately so a clipped, shadowed or solid panel fails.
    seen = []
    for a, b in zip(slat, slat[1:]):
        x0, y0 = a[0]
        x1, y1 = b[1]
        black, paper, count = 0, 0, 0
        for y in range(round(y0), round(y1)):
            t = (y+.5-y0)/(y1-y0)
            L = round(x0 + (b[0][0]-x0)*t)
            R = round(a[1][0] + (x1-a[1][0])*t)
            for x in range(L, R):
                r, g, v = picture.getpixel((x, y))
                black += r < 121 and g < 87 and v < 78
                paper += r > 122 and r > g*1.09 and g > v*1.21
                count += 1
        seen.append([round(black/count, 3), round(paper/count, 3)])
    return seen


def scenario(p, opts):
    w, h = (390, 844) if opts.phone else (1016, 864)
    hall = opts.hall
    marks = targets(w, h, hall)
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME"), headless=True,
                                args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
    page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="reduce",
                            is_mobile=opts.phone, has_touch=opts.phone, locale="zh-CN")
    page.set_default_timeout(130000)
    # Headless Chromium normally selects the compatibility renderer.
    # Exercise real WebGL calls under software GL for the GPU test.
    if not opts.compat:
        page.add_init_script("""{const proto=WebGL2RenderingContext.prototype,ext=proto.getExtension
            proto.getExtension=function(k){return k==='WEBGL_debug_renderer_info'?null:ext.call(this,k)} }""")
    if opts.no_gzip:
        page.add_init_script("delete window.DecompressionStream")
    if opts.save_data:
        page.add_init_script("Object.defineProperty(navigator.connection,'saveData',{get(){return true}})")
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda req: requests.append(urlsplit(req.url).path))
    if opts.no_gzip:
        opts.runtime.set()
    if opts.blocked:
        page.route("**/*-ink.bin*", lambda r: r.abort())
        page.route("**/harmony-relief.webp*", lambda r: r.abort())
    page.goto(opts.origin+"?compat="+str(int(opts.compat))+"#"+hall+"/couplets", wait_until="commit")

    failures = []

    def capture(tag, slug):
        tag = hall+"-"+tag
        data = page.screenshot(timeout=120000)
        if opts.output:
            opts.output.mkdir(exist_ok=True, parents=True)
            (opts.output/(tag+".png")).write_bytes(data)
        picture = Image.open(io.BytesIO(data)).convert("RGB")
        assert picture.size == (w, h)
        for side, strips in marks.get(slug, {}).items():
            readings = check_ink(picture, strips)
            valid = sum(b > .019 and t > .16 for b, t in readings)
            print(tag, side, valid, "of", len(readings), "rows have ink and paper", flush=True)
            if valid != len(readings):
                failures.append((tag, side, [(i+1, x) for i, x in enumerate(readings) if x[0] <= .019 or x[1] <= .16]))

    if not opts.no_gzip:
        page.wait_for_function("()=>!!performance.getEntriesByName('entry-visible').length")
        capture("first", "couplets")
        opts.runtime.set()
    page.wait_for_function("()=>document.body.classList.contains('ready')&&!window.palaceArrival&&document.getElementById('loading').hidden")
    if not opts.compat:
        assert page.evaluate("!!document.querySelector('#view').getContext('webgl2')")

    def settled(slug, tag):
        page.wait_for_function("""path=>location.hash==='#'+path &&
             document.querySelector('#view').getAttribute('aria-busy')!=='true'""", arg=hall+"/"+slug)
        page.evaluate("""async()=>{for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r))}""")
        capture(tag, slug)

    def go(slug):
        page.evaluate("path=>{location.hash=path}", hall+"/"+slug)
        settled(slug, "revisit-"+slug)

    itinerary = [hall]
    if opts.all_halls:
        itinerary.extend(v for v in ["zhonghe", "baohe", "taihe", "qianqing"] if v != hall)
    for i, hall in enumerate(itinerary):
        if i:
            marks = targets(w, h, hall)
            go("couplets")
        else:
            settled("couplets", "both")
        for hand, strips in marks["couplets"].items():
            a, b = strips[len(strips)//2]
            x, y = (a[0]+b[0])/2, a[1]+2
            if opts.phone:
                page.touchscreen.tap(x, y)
            else:
                page.mouse.click(x, y)
            settled(hand, hand)
            page.get_by_text("看全联", exact=True).filter(visible=True).first.click()
            settled("couplets", "return-"+hand)
        if opts.more:
            for slug in ["inside", "motto", "couplets"]:
                go(slug)
    if opts.all_halls:
        hall = opts.hall
        marks = targets(w, h, hall)
        go("couplets")
    assert not errors, errors
    assert not any(path.endswith("-ink.bin") for path in requests), requests
    assert not failures, failures
    print("No separate ink requests. No page errors.", flush=True)
    browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for flag in ["phone", "blocked", "compat", "no-gzip", "save-data", "more", "all-halls"]:
        parser.add_argument("--"+flag, action="store_true")
    parser.add_argument("--hall", choices=["zhonghe", "taihe", "baohe", "qianqing"], default="zhonghe")
    parser.add_argument("--output", type=Path)
    opts = parser.parse_args()
    site = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Site, directory=str(ROOT)))
    opts.runtime = site.runtime = threading.Event()
    opts.origin = "http://127.0.0.1:%s/" % site.server_port
    threading.Thread(target=site.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            scenario(p, opts)
    finally:
        opts.runtime.set()
        site.shutdown()
        site.server_close()
