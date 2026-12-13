"""Browser regression for the Zhonghe couplets. Run from the public project root.

    pip install pillow playwright
    playwright install chromium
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


def targets(width, height):
    # Measure the same points in the full resolution and fast render.
    # The central 79 percent of the paper excludes the painted rim.
    code = """
    import {aim,views,detailIndex} from './shots.js'
    import {camera} from './scene.js'
    const [w,h]=process.argv.slice(1).map(Number),cols={}
    for(const slug of ['couplets','rightleaf','leftleaf']){
      const c=camera(aim(4,detailIndex(4,slug),w,h),w,h)
      cols[slug]={}
      for(const side of ['rightleaf','leftleaf']){
        if(slug!=='couplets'&&slug!==side)continue
        const [,x,,z]=views(4)[detailIndex(4,side)]
        const project=(dx,f)=>c.project(x+dx,12.689+(0.5-f)*5.38,z).slice(0,2)
        cols[slug][side]=Array.from({length:12},(_,j)=>[project(-.188,j/11),project(.188,j/11)])
      }
    }
    console.log(JSON.stringify(cols))
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", code, str(width), str(height)], cwd=ROOT))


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
    marks = targets(w, h)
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
    page.goto(opts.origin+"?compat="+str(int(opts.compat))+"#zhonghe/couplets", wait_until="commit")

    def capture(tag, slug):
        data = page.screenshot(timeout=120000)
        if opts.output:
            opts.output.mkdir(exist_ok=True, parents=True)
            (opts.output/(tag+".png")).write_bytes(data)
        picture = Image.open(io.BytesIO(data)).convert("RGB")
        assert picture.size == (w, h)
        for side, strips in marks.get(slug, {}).items():
            readings = check_ink(picture, strips)
            valid = sum(b > .019 and t > .16 for b, t in readings)
            print(tag, side, valid, "of 11 rows have ink and paper", flush=True)
            assert valid == 11, (tag, side, readings)

    if not opts.no_gzip:
        page.wait_for_function("()=>!!performance.getEntriesByName('entry-visible').length")
        capture("first", "couplets")
        opts.runtime.set()
    page.wait_for_function("()=>document.body.classList.contains('ready')&&!window.palaceArrival&&document.getElementById('loading').hidden")
    if not opts.compat:
        assert page.evaluate("!!document.querySelector('#view').getContext('webgl2')")

    def settled(slug, tag):
        page.wait_for_function("""slug=>location.hash==='#zhonghe/'+slug &&
             document.querySelector('#view').getAttribute('aria-busy')!=='true'""", arg=slug)
        page.evaluate("""async()=>{for(let i=0;i<5;i++)await new Promise(r=>requestAnimationFrame(r))}""")
        capture(tag, slug)

    settled("couplets", "both")
    for hand in ["rightleaf", "leftleaf"]:
        a, b = marks["couplets"][hand][5]
        x, y = (a[0]+b[0])/2, a[1]+6
        if opts.phone:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
        settled(hand, hand)
        page.get_by_text("看全联", exact=True).filter(visible=True).first.click()
        settled("couplets", "return-"+hand)
    if opts.more:
        for slug in ["inside", "motto", "couplets"]:
            page.evaluate("slug=>{location.hash='zhonghe/'+slug}", slug)
            settled(slug, "revisit-"+slug)
    assert not errors, errors
    assert not any(path.endswith("/zhonghe-ink.bin") for path in requests)
    print("No separate Zhonghe ink request. No page errors.", flush=True)
    browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    for flag in ["phone", "blocked", "compat", "no-gzip", "save-data", "more"]:
        parser.add_argument("--"+flag, action="store_true")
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
