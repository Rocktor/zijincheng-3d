"""Real key events through the entry handoff, full model, search and walk.

Run python3 tools/check-keyboard.py after npm run build. Requires Playwright
and Chromium. Set CHROME for a local browser. No external connections.
"""
import argparse
import functools
import http.server
import os
import threading
from math import cos, sin
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent.parent
if (ROOT / 'dist/index.html').is_file():
    ROOT = ROOT / 'dist'


class Site(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path == '/palace.js':
            self.server.upgrade.wait(90)
        super().do_GET()

    def log_message(self, *args):
        pass


def view(page):
    return page.evaluate('gugongPerf.frames().at(-1)')


def position(row):
    return [row[k] for k in ('x', 'y', 'z', 'yaw', 'pitch', 'span', 'lens')]


def tick(page, n=4):
    page.evaluate('async n=>{while(n-->0)await new Promise(r=>requestAnimationFrame(r))}', n)


def settle(page):
    page.evaluate("""async()=>{
        const until=performance.now()+255
        while(performance.now()<until) await new Promise(r=>requestAnimationFrame(r))
    }""")
    tick(page, 3)
    # A browser animation tick isn't necessarily a submitted 3D frame.
    # A software WebGL driver can still be waiting on an earlier GPU fence.
    page.wait_for_function("()=>!window.pendingTestFrames?.size", polling=25)
    return view(page)


def run(browser, origin, upgrade, opt):
    page = browser.new_page(viewport={'width': opt.width, 'height': opt.height},
                            has_touch=opt.touch, is_mobile=opt.touch, reduced_motion='reduce', locale='zh-CN')
    errors = []
    page.set_default_timeout(120000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
    if opt.webgl:
        page.add_init_script("""{
            const p=WebGL2RenderingContext.prototype, get=p.getExtension
            p.getExtension=function(s){return s==='WEBGL_debug_renderer_info'?null:get.call(this,s)}
            // Only observe frame completion. Keep native timings and cancellation.
            const raf=window.requestAnimationFrame.bind(window)
            const caf=window.cancelAnimationFrame.bind(window)
            const pending=window.pendingTestFrames=new Set()
            window.requestAnimationFrame=fn=>{
                const id=raf(t=>{pending.delete(id);fn.call(window,t)})
                pending.add(id)
                return id
            }
            window.cancelAnimationFrame=id=>{pending.delete(id);caf(id)}
        }""")
    kb = page.keyboard
    def shot(name):
        if opt.output:
            opt.output.mkdir(exist_ok=True, parents=True)
            page.screenshot(path=opt.output/(name+'.png'), timeout=120000)

    def hold(keys, n=6):
        for key in keys:
            kb.down(key)
        tick(page, n)
        for key in reversed(keys):
            kb.up(key)
        return settle(page)

    def recenter():
        kb.press('r')
        return settle(page)

    def go(where):
        page.evaluate("s=>location.hash=s", where)
        page.wait_for_function("s=>location.hash==='#'+s", arg=where)
        tick(page, 4)
        return settle(page)

    def describe(label, state):
        print(label, state.get('place','preview'), [round(v,4) for v in position(state)], flush=True)

    page.goto(origin+'?perf=1&compat='+str(int(not opt.webgl))+'#zhonghe/couplets', wait_until='commit')
    page.wait_for_function("()=>!!window.palaceArrival")
    kb.down('w')
    page.wait_for_function("()=>palaceArrival.camera(4)?.span>0")
    entry = page.evaluate("palaceArrival.camera(4)")
    kb.down('d')
    tick(page, 4)
    moving = page.evaluate("palaceArrival.camera(4)")
    assert moving['span'] < entry['span'] and moving['x'] > entry['x'], (entry, moving)
    kb.up('d')
    kb.up('w')
    describe('early W+D', moving)
    kb.press('r')
    assert page.evaluate("palaceArrival.camera(4)===null")
    # Opposing keys should stop without a frame loop. Releasing just one
    # must resume the other key, even during the lightweight arrival.
    kb.down('a')
    page.wait_for_function("()=>palaceArrival.camera(4)?.x<0")
    kb.down('d')
    tick(page, 3)
    stop = page.evaluate("palaceArrival.camera(4)")
    tick(page, 2)
    assert page.evaluate("palaceArrival.camera(4).x") == stop['x']
    kb.up('d')
    tick(page, 3)
    first = page.evaluate("palaceArrival.camera(4)")
    assert first['x'] < stop['x'], (first, stop)
    # Hold both through the transition so neither axis can hit a hard limit.
    # After upgrade, releasing D must move left without a new A keydown.
    kb.down('d')
    tick(page, 2)
    first = page.evaluate("palaceArrival.camera(4)")
    upgrade.set()
    page.wait_for_function("()=>document.body.classList.contains('ready')&&!window.palaceArrival&&!!window.gugongPerf")
    still = settle(page)
    assert abs(still['x'] - first['x']) < .001, (first, still)
    kb.up('d')
    page.wait_for_function("x=>gugongPerf.frames().at(-1).x<x", arg=first['x'])
    tick(page, 3)
    kb.up('a')
    adopted = settle(page)
    describe('held A+D through handoff, released D', adopted)
    assert adopted['x'] < first['x'], (first, adopted)
    assert ('WebGL' in adopted['path']) == opt.webgl, adopted
    home = recenter()
    describe('centre', home)
    shot('centre')
    near = hold(['w'])
    describe('W', near)
    assert near['span'] < home['span']*.995
    shot('zoom')
    far = hold(['s'])
    describe('S', far)
    assert far['span'] > near['span']
    kb.down('s')
    kb.down('w')
    settle(page)
    stop = view(page)
    assert position(settle(page)) == position(stop)
    kb.up('s')
    tick(page, 5)
    kb.up('w')
    resumed = settle(page)
    assert resumed['span'] < stop['span']
    print('Opposing keys pause and resume in both renderers', flush=True)
    recenter()
    right = hold(['d'])
    assert right['x'] > home['x'] and right['yaw'] == home['yaw'] and right['span'] == home['span']
    left = hold(['a'])
    assert left['x'] < right['x']
    recenter()
    both = hold(['w', 'd'])
    describe('W+D', both)
    assert both['span'] < home['span'] and both['x'] > home['x']
    shot('both')
    # No leftover movement once the keys are up.
    assert position(settle(page)) == position(both)
    opposite = hold(['s', 'a'])
    assert opposite['span'] > both['span'] and opposite['x'] < both['x']
    base = recenter()
    assert position(base) == position(home)
    higher = hold(['Shift','ArrowUp'])
    assert higher['y'] > home['y'] and higher['pitch'] == home['pitch']
    turned = hold(['ArrowLeft'])
    assert turned['yaw'] < higher['yaw']
    recenter()
    kb.down('w')
    tick(page)
    kb.press('/')
    kb.up('w')
    field = page.locator('#panel input[type=search]')
    field.wait_for(state='visible')
    page.wait_for_function("()=>document.activeElement.type==='search'")
    previous = position(view(page))
    kb.type('wasdr', delay=22)
    assert field.input_value() == 'wasdr'
    assert position(view(page)) == previous
    kb.press('Escape')
    kb.press('Escape')
    page.wait_for_function("()=>!document.querySelector('dialog[open]')")
    assert position(settle(page)) == previous
    print('Search, reset, tilt and release passed', flush=True)
    base = go('taihe')
    assert base['place']=='太和殿' and not base['walking']
    pan = hold(['d'])
    dx, dz = pan['x']-base['x'], pan['z']-base['z']
    assert dx*cos(base['yaw'])-dz*sin(base['yaw'])>0
    assert abs(dx*sin(base['yaw'])+dz*cos(base['yaw']))<1e-6
    assert pan['span']==base['span'] and pan['yaw']==base['yaw']
    shot('outdoor')
    # Blur while moving should cancel even if the browser misses a keyup.
    kb.down('w')
    page.wait_for_function("s=>gugongPerf.frames().at(-1).span<s", arg=pan['span'])
    tick(page)
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    stop = settle(page)
    assert stop['span'] < pan['span']
    assert position(settle(page)) == position(stop)
    kb.up('w')
    wide = go('city')
    overview = hold(['a','w'])
    assert overview['span'] < wide['span'] and overview['x'] < wide['x']
    floor = go('garden/walk')
    assert floor['walking']
    walked = hold(['w','ArrowRight'])
    describe('garden W + right', walked)
    assert walked['walking'] and walked['yaw'] != floor['yaw']
    assert walked['span'] == floor['span'] and walked['lens'] == floor['lens']
    assert position(recenter()) == position(floor)
    kb.press('Escape')
    tick(page)
    assert not settle(page)['walking']
    assert not errors, errors
    print('Exterior, blur, overview and garden walk passed. No page errors.', flush=True)
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--webgl',action='store_true')
    parser.add_argument('--touch',action='store_true')
    parser.add_argument('--width',type=int,default=960)
    parser.add_argument('--height',type=int,default=640)
    parser.add_argument('--output',type=Path)
    opt = parser.parse_args()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Site,directory=str(ROOT)))
    srv.upgrade = threading.Event()
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.environ.get('CHROME'),headless=True,
                args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
            run(browser, 'http://127.0.0.1:%d/'%srv.server_port, srv.upgrade, opt)
            browser.close()
    finally:
        srv.upgrade.set()
        srv.shutdown()
        srv.server_close()


if __name__=='__main__':
    main()
