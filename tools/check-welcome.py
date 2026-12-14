"""Check the first-visit gesture cue, landmarks, and alternative routes.
Run from the repo after npm run build with CHROME or Playwright's Chromium.
"""
import argparse
import functools
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


class Assets(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if urlsplit(self.path).path == '/palace.js':
            self.server.gate.wait(85)
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


class Host(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 60


def run(browser, host, width, height, route, action, store):
    phone = width <= 700
    context = browser.new_context(viewport=dict(width=width, height=height),
        has_touch=phone, is_mobile=phone, reduced_motion='reduce', locale='zh-CN')
    page = context.new_page()
    page.set_default_timeout(45000)
    page.add_init_script("""{
        window.sawCue = false
        const seen = new MutationObserver(changes=>{
          if(changes.some(r=>r.target.id==='welcome' && !r.target.hidden)) window.sawCue=true
        })
        seen.observe(document,{attributes:true,attributeFilter:['hidden'],subtree:true})
    }""")
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('response', lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)
    if store != 'local':
        names = ['localStorage'] if store == 'session' else ['localStorage','sessionStorage']
        page.add_init_script("""
          for(const name of """+json.dumps(names)+""")
            Object.defineProperty(window, name, {get(){throw new Error('storage blocked')}})
        """)
    if args.webgl:
        page.add_init_script("""{
          const p=WebGL2RenderingContext.prototype, ext=p.getExtension
          p.getExtension=function(k){return k==='WEBGL_debug_renderer_info'?null:ext.call(this,k)}
        }""")
    url = 'http://127.0.0.1:%d/?compat=%d#%s' % (host.server_port, not args.webgl, route)
    cue = page.locator('#welcome')
    marks = page.locator('#tags')
    def tap(item):
        item.tap() if phone else item.click()

    def photo(name):
        if args.output:
            page.screenshot(path=str(args.output / ('%s-%s.jpg' % (width, name))), type='jpeg', quality=92,
                            timeout=145000 if args.webgl else 45000)

    def start(first):
        if first:
            host.gate.clear()
        else:
            host.gate.set()
        try:
            if first:
                page.goto(url, wait_until='commit')
                page.wait_for_function("()=>window.palaceArrival && performance.getEntriesByName('entry-visible').length>0")
                assert cue.is_visible(), (width, route, 'preview')
                assert ('推摇杆' if route.endswith('/walk') else '单指' if phone else '滚轮') in cue.inner_text()
                photo('first')
                box = cue.bounding_box()
                osm = page.locator('#osm').bounding_box()
                assert box['x'] >= 0 and box['x']+box['width'] < osm['x'], (box, osm)
                assert box['y']+box['height'] <= height+1, box
                if action=='close':
                    tap(cue.locator('button'))
                elif action=='wheel':
                    page.mouse.move(width*.42, height*.51)
                    page.mouse.wheel(0, -62)
                elif action=='key':
                    page.keyboard.press('d')
                    page.keyboard.press('ArrowLeft')
                elif action=='touch':
                    page.touchscreen.tap(91, height//2)
                elif action=='drag':
                    page.mouse.move(width*.45, height*.51)
                    page.mouse.down()
                    page.mouse.move(width*.62, height*.47, steps=6)
                    page.mouse.up()
                if action!='timeout':
                    cue.wait_for(state='hidden')
            else:
                first_time = page.evaluate('performance.timeOrigin')
                page.reload(wait_until='commit')
                page.wait_for_function("()=>performance.getEntriesByName('palace-shown').length>0")
                assert page.evaluate('performance.timeOrigin') != first_time
                assert not page.evaluate('window.sawCue')
                photo('repeat')
        finally:
            host.gate.set()
        page.wait_for_function("""()=>document.body.classList.contains('ready') && !window.palaceArrival &&
          document.querySelector('#loading').hidden""")
        if first and action=='timeout':
            if cue.is_visible():
                photo('ready')
                box = cue.bounding_box()
                osm = page.locator('footer a').bounding_box()
                assert box['x']+box['width'] < osm['x'], (box, osm)
            cue.wait_for(state='hidden',timeout=9600)
        assert page.evaluate('window.sawCue') == first
        assert urlsplit(page.url).fragment == route, (route, page.url)
        if route == 'taihe/3':
            assert page.evaluate("""()=>performance.getEntriesByType('resource')
                .some(r=>r.name.includes('/assets/entry3h.bin?'))""")
        assert cue.is_hidden()
        assert page.locator('#pins button:visible').count() == 0
        assert marks.get_attribute('aria-pressed') == 'false'
        assert page.locator('#notice').is_hidden()
        assert page.evaluate('document.documentElement.scrollWidth') <= width+1
        photo('clean')

    start(True)
    if store != 'blocked':
        start(False)
    if route=='changchun/inside':
        row = page.locator('#views')
        assert row.locator('button:visible').count() == 4
        tap(row.get_by_text('看匾', exact=True))
        page.wait_for_function("()=>location.hash==='#changchun/motto' && document.querySelector('#view').getAttribute('aria-busy')!=='true'")
        assert page.locator('#name').inner_text()=='德洽六宮'
        photo('motto')
        tap(row.get_by_text('进殿', exact=True))
        page.wait_for_function("()=>location.hash==='#changchun/inside'")
        tap(row.get_by_text('殿目', exact=True))
        page.locator('#panel[open]').wait_for()
        assert page.locator('#panel .adjacentRooms button').count()==2
        tap(page.locator('#close'))
        assert cue.is_hidden()
    if route=='city':
        tap(marks)
        page.locator('#pins button:visible').first.wait_for()
        assert marks.get_attribute('aria-pressed')=='true'
        photo('labels')
        tap(marks)
        assert page.locator('#pins button:visible').count()==0
    if route=='taihe/3':
        tap(marks)
        page.locator('#procession').wait_for()
        tap(page.locator('#inner'))
        photo('ridge')
        tap(marks)
        assert page.locator('#procession').is_hidden()
    if action in ('close','wheel','timeout'):
        tap(page.locator('#help'))
        assert '非测绘复原' in page.locator('#panelBody').inner_text()
        tap(page.locator('#close'))
        tap(page.locator('#route'))
        tap(page.locator('#panel').get_by_text('主题', exact=True).first)
        for name in ['红墙白雪','各处飞檐','雨中寻龙']:
            assert page.locator('#panelBody').get_by_text(name, exact=True).count() >= 1, name
        tap(page.locator('#panelBody').get_by_text('红墙白雪', exact=True).first)
        page.wait_for_function("()=>location.hash==='#qianqingmen/4' && document.body.classList.contains('snow')")
        assert cue.is_hidden()
        photo('snow')
    assert not errors, errors
    print(width, route, action, store, 'ok', flush=True)
    context.close()


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path)
    parser.add_argument('--webgl', action='store_true')
    parser.add_argument('--width', type=int, nargs='+')
    args=parser.parse_args()
    if args.output:
        args.output.mkdir(exist_ok=True, parents=True)
    root=Path(__file__).resolve().parents[1]
    host=Host(('127.0.0.1',0),functools.partial(Assets,directory=str(root)))
    host.gate=threading.Event()
    threading.Thread(target=host.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.getenv('CHROME'), headless=True,
                args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
            for case in [
                (1240,805,'taihe','wheel','local'),
                (390,844,'changchun/inside','close','local'),
                (320,660,'city','timeout','session'),
                (568,320,'taihe/walk','touch','blocked'),
                (1160,760,'taihe/3','key','blocked'),
                (916,620,'yangxin/couplets','drag','local'),
            ]:
                if not args.width or case[0] in args.width:
                    run(browser,host,*case)
            browser.close()
    finally:
        host.gate.set()
        host.shutdown()
        host.server_close()
