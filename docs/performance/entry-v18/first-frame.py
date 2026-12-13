"""Local first-view measurement. Requires Python, Playwright Chromium and Pillow."""
import argparse, base64, csv, gzip, io, math, mimetypes, os, statistics, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

def quality(encoded):
    # Exclude titles, progress text and weather controls. The background
    # gradient is vertical. Horizontal edges identify model detail.
    with Image.open(io.BytesIO(base64.b64decode(encoded))) as im:
        w,h=im.size
        area=im.crop((int(.12*w),int(.19*h),int(.88*w),int(.645*h))).convert('L')
        sample=im.crop((int(.16*w),int(.24*h),int(.84*w),int(.63*h))).convert('RGB')
    w,h=area.size
    hist=ImageChops.difference(area.crop((3,0,w,h)),area.crop((0,0,w-3,h))).histogram()
    return sample if sum(hist[10:])*10000>=sum(hist)*12 else None

def measure(browser,folder,cache,options):
    assets={}
    class Local(BaseHTTPRequestHandler):
        protocol_version='HTTP/1.1'
        def log_message(self,*args):pass
        def do_GET(self):
            key=urlsplit(self.path).path.lstrip('/') or 'index.html'
            file=(folder/key).resolve()
            if not file.is_relative_to(folder) or not file.is_file() or any(k.startswith('.') for k in Path(key).parts):
                return self.send_error(404)
            compress=file.suffix in {'.css','.js','.html','.svg','.json','.ttf'}
            if key not in assets:
                data=file.read_bytes()
                assets[key]=gzip.compress(data,6) if compress else data
            self.send_response(200)
            self.send_header('Content-Type',mimetypes.guess_type(key)[0] or 'application/octet-stream')
            if compress:self.send_header('Content-Encoding','gzip')
            self.send_header('Content-Length',str(len(assets[key])))
            self.send_header('Cache-Control','public, max-age=600')
            self.end_headers()
            try:self.wfile.write(assets[key])
            except (BrokenPipeError,ConnectionResetError):pass

    http=ThreadingHTTPServer(('127.0.0.1',0),Local)
    http.handle_error=lambda *args:None
    threading.Thread(target=http.serve_forever,daemon=True).start()
    url='http://127.0.0.1:%d/'%http.server_port+options.target
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=2,
                          is_mobile=True,has_touch=True,reduced_motion='reduce',locale='zh-CN')
    page.set_default_timeout(20000)
    cdp=page.context.new_cdp_session(page)
    cdp.send('Network.enable')
    cdp.send('Network.emulateNetworkConditions',dict(offline=False,latency=110,downloadThroughput=250000,
                                                    uploadThroughput=130000,connectionType='cellular4g'))
    frames=[]
    def collect(e):
        cdp.send('Page.screencastFrameAck',{'sessionId':e['sessionId']})
        frames.append((1000*e['metadata'].get('timestamp',0),e['data']))
    if options.method=='cast':cdp.on('Page.screencastFrame',collect)
    def now():return page.evaluate('performance.timeOrigin+performance.now()')
    def shot(bound,reference=None):
        until=time.monotonic()+5
        while time.monotonic()<until:
            if options.method=='direct':
                data=cdp.send('Page.captureScreenshot',{'fromSurface':True,'format':'jpeg','quality':64,
                                                       'captureBeyondViewport':False})['data']
                frames.append((now(),data))
            elif not frames:page.wait_for_timeout(8)
            while frames:
                stamp,data=frames.pop(0)
                if stamp<bound:continue
                crop=quality(data)
                if crop is None:continue
                if reference is None:return stamp,crop,0.
                error=sum(ImageStat.Stat(ImageChops.difference(reference,crop)).mean)/3
                if error>.35:return stamp,crop,error
        raise RuntimeError('No identifiable model or camera change within five seconds')
    try:
        for warm in ([False,True] if cache else [False]):
            if warm:page.goto('about:blank')
            frames.clear()
            if options.method=='cast':
                cdp.send('Page.startScreencast',dict(format='jpeg',quality=52,maxWidth=420,maxHeight=450,everyNthFrame=1))
            page.goto(url,wait_until='commit')
            page.wait_for_function("()=>window.palaceArrival&&document.getElementById('first')?.dataset.frame")
            page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>r(0)))')
            origin,submitted,packet,transfer,title=page.evaluate("""()=>{
                const e=performance.getEntriesByType('resource').find(q=>q.name.includes('/assets/entry'))
                return [performance.timeOrigin,performance.getEntriesByName('entry-drawn')[0].startTime,
                        e.responseEnd,e.transferSize,document.getElementById('subject').textContent]
            }""")
            paint,image,_=shot(origin+submitted-2)
            move=now()
            for event,points in [('touchStart',[(.48,.50)]),('touchMove',[(.55,.51)]),('touchEnd',[])]:
                cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[dict(x=x*390,y=y*844,id=0)for x,y in points]))
            page.wait_for_function("()=>+document.getElementById('first')?.dataset.frame>1 && window.palaceArrival?.revision>0")
            page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>r(0)))')
            changed,_,error=shot(move,image)
            if options.method=='cast':cdp.send('Page.stopScreencast')
            yield dict(method=options.method,cache='warm' if warm else 'cold',title=title,packetBytes=transfer,
                       packetMs=round(packet),submittedMs=round(submitted),visibleMs=round(paint-origin),
                       inputMs=round(move-origin),changedMs=round(changed-origin),responseMs=round(changed-move),
                       sceneDifference=round(error,3))
    finally:
        page.context.close()
        http.shutdown()
        http.server_close()

def main():
    cli=argparse.ArgumentParser(description='Measure the first live 3D image, then touch-drag and check the resulting image.')
    cli.add_argument('site',type=Path,help='Published folder or source root')
    cli.add_argument('--before',type=Path,help='Optional unmodified reference folder')
    cli.add_argument('--browser',default=os.getenv('CHROME'))
    cli.add_argument('--target',default='',help='Hash or query, e.g. #taihe/plaque')
    cli.add_argument('--method',choices=['cast','direct'],default='cast')
    cli.add_argument('--runs',type=int,default=5)
    cli.add_argument('--warm',action='store_true')
    cli.add_argument('--output',type=Path,default=Path('first-frame.csv'))
    opts=cli.parse_args()
    if opts.target and not opts.target.startswith(('#','?')):cli.error('target must be a hash or a query')
    cases=[('after',opts.site)]
    if opts.before:cases.insert(0,('before',opts.before))
    results=[]
    with sync_playwright() as p:
        for i in range(opts.runs):
            for name,src in (cases[::-1] if i%2 else cases):
                folder=(src/'dist' if (src/'dist/index.html').is_file() else src).resolve()
                if not (folder/'index.html').is_file():cli.error('index.html is missing')
                b=p.chromium.launch(executable_path=opts.browser or None,headless=True,
                                    args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
                try:
                    for row in measure(b,folder,opts.warm,opts):
                        results.append(dict(sample=i+1,version=name,**row))
                        print(i+1,name,row,flush=True)
                        with opts.output.open('w',newline='',encoding='utf8')as stream:
                            writer=csv.DictWriter(stream,fieldnames=results[0].keys())
                            writer.writeheader()
                            writer.writerows(results)
                finally:b.close()
    for name,_ in cases:
        for kind in ('cold','warm'):
            for field in ('visibleMs','changedMs'):
                v=sorted(row[field]for row in results if row['version']==name and row['cache']==kind)
                if v:print(name,kind,field,'n',len(v),'p50',statistics.median(v),'p90',v[math.ceil(.9*len(v))-1],
                           'at most one second',sum(x<=1000 for x in v))
if __name__=='__main__':main()

