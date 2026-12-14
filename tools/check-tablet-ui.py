"""End-to-end inspection of the actual album, source panel and Yangxin leaves.

Run after npm run build. Requires Playwright and Chromium. Use CHROME for
an existing browser. All page requests stay on a temporary loopback server.
"""
import argparse
import functools
import json
import os
import subprocess
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--phone', action='store_true')
parser.add_argument('--all', action='store_true', help='Visit all 68 using the album')
parser.add_argument('--output', type=Path, help='Optional directory for inspection screenshots')
args = parser.parse_args()
if args.output:
    args.output.mkdir(exist_ok=True, parents=True)

# Only use public scene records to determine the expected navigation order.
script = """
import {boardGroups,boardLabel} from './interface.js'
import {tabletRecord} from './tablet-records.js'
import {tabletKey} from './tablet.js'
import {entry} from './atlas.js'
const rows=boardGroups().flatMap(([,group])=>group.map(item=>({
    id:item.i, name:boardLabel(item), hash:'#'+entry(item.id).slug+'/'+tabletKey(item),
    reading:tabletRecord(item).reading, title:tabletRecord(item).sign
})))
console.log(JSON.stringify(rows))
"""
rows = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script], cwd=root))
assert len(rows) == 68
lookup = {item['id']: item for item in rows}


class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if urlsplit(self.path).path == '/palace.js':
            self.server.full.wait(75)
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


class Host(ThreadingHTTPServer):
    request_queue_size = 50
    daemon_threads = True


def run(browser, host):
    width, height = (370, 810) if args.phone else (1232, 794)
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=args.phone, has_touch=args.phone,
                            locale='zh-CN', reduced_motion='reduce')
    page.set_default_timeout(60000)
    faults, local = [], []
    page.on('pageerror', lambda err: faults.append(str(err)))
    page.on('request', lambda req: local.append(urlsplit(req.url)))
    page.on('response', lambda r: faults.append([r.status, r.url]) if r.status >= 400 else None)

    def snap(label):
        if args.output:
            page.screenshot(path=str(args.output / (label + '.jpg')), type='jpeg', quality=92)

    def click(target):
        if isinstance(target, str):
            target = page.get_by_text(target, exact=True).filter(visible=True).first
        if args.phone:
            target.tap()
        else:
            target.click()

    def landed(route):
        page.wait_for_function("""h=>location.hash===h && !document.querySelector('#panel').open &&
              document.querySelector('#view').getAttribute('aria-busy')!=='true'""", arg=route)
        page.evaluate("async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)}")
        assert page.evaluate('document.documentElement.scrollWidth') <= width + 1, route
        assert not faults, faults

    def album():
        click('匾目')
        page.locator('#panel[open]').wait_for()
        assert page.locator('#panelTitle').inner_text() == '匾额寻踪'
        assert page.locator('#panelBody button[aria-description]').count() == 68

    base = 'http://127.0.0.1:%d/?compat=1&perf=1' % host.server_port
    try:
        page.goto(base + lookup[6]['hash'], wait_until='commit')
        page.wait_for_function("()=>!!window.palaceArrival && performance.getEntriesByName('entry-visible').length")
        assert [r.path for r in local if '/assets/entry' in r.path] == ['/assets/entry6.bin']
        snap('first')
    finally:
        host.full.set()
    page.wait_for_function("""()=>document.body.classList.contains('ready')&&!window.palaceArrival &&
        document.querySelector('#loading').hidden""", timeout=120000)
    page.add_style_tag(content='div[aria-hidden=true][style*="monospace"]{display:none!important}')
    landed(lookup[6]['hash'])
    snap('full')
    album()
    buttons = page.locator('#panelBody button[aria-description]')
    labels = buttons.evaluate_all("els => els.map(e=>[e.textContent,e.getAttribute('aria-description')])")
    assert labels == [[r['name'], r['reading']] for r in rows]
    assert [e.inner_text() for e in page.locator('#panelBody [aria-current=true]').all()] == ['乾清門']
    snap('album')
    visits = rows if args.all else [lookup[i] for i in [6, 17, 45, 4, 9, 11, 48, 51, 52, 53, 54, 55, 64]]
    for j, item in enumerate(visits):
        if j:
            album()
        click(page.locator('#panelBody').get_by_text(item['name'], exact=True))
        landed(item['hash'])
        click(page.locator('#details'))
        page.locator('#panel[open]').wait_for()
        assert page.locator('#panelTitle').inner_text() == item['title'], item
        assert item['reading'] in page.locator('#panelBody').inner_text(), item
        links = page.locator('#panelBody a').evaluate_all('els=>els.map(e=>e.href)')
        assert any('dpm.org.cn' in url for url in links), (item, links)
        assert page.locator('#panel').evaluate('n=>n.scrollWidth<=n.clientWidth+1'), item
        if item['id'] in (6, 17, 48):
            snap('reading-' + str(item['id']))
        click(page.locator('#close'))
        print(j + 1, item['hash'], item['title'], flush=True)

    album()
    click('另看神武门城台 · 故宫博物院题字')
    landed('#shenwu/2')
    click(page.locator('#details'))
    click('看门名')
    landed(lookup[11]['hash'])
    for text, expected in [('羲和門匾', lookup[29]['hash']), ('德洽六宫', lookup[48]['hash'])]:
        page.keyboard.press('/')
        query = page.locator('#panel input[type=search]')
        query.fill(text)
        query.press('Enter')
        landed(expected)
    page.evaluate("location.hash='yangxin/motto'")
    landed('#yangxin/motto')
    click('屏联')
    landed('#yangxin/couplets')
    snap('wings')
    for side in (1, -1):
        span = max(4.873, 5.641 * height / width)
        x = width / 2 + side * 1.945 * height / span
        y = height * (.432 if width / height < .81 else .482)
        if args.phone:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
        key = 'rightleaf' if side > 0 else 'leftleaf'
        landed('#yangxin/' + key)
        snap(key)
        click('看全联')
        landed('#yangxin/couplets')
    assert not [r for r in local if r.scheme in ('https', 'http') and r.hostname != '127.0.0.1']
    books = ('axis-ink', 'east23', 'gates23', 'garden23', 'yangxin-ink')
    assert not [r for r in local if any(key + '.bin' in r.path for key in books)]
    print('68 album labels,', len(visits), 'visits, readings, sources, search and both screen leaves passed')
    page.close()


with Host(('127.0.0.1', 0), functools.partial(Files, directory=str(root))) as host:
    host.full = threading.Event()
    threading.Thread(target=host.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as engine:
            app = engine.chromium.launch(executable_path=os.getenv('CHROME'), headless=True,
                                         args=['--disable-dev-shm-usage', '--disable-gpu'])
            run(app, host)
            app.close()
    finally:
        host.full.set()
        host.shutdown()
