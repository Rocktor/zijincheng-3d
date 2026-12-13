# Standalone benchmark for a locally served static Pages folder.
import base64,sys,time,os,threading,http.server,pathlib,gzip,json,mimetypes,re,statistics,argparse
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser()
a.add_argument("names",nargs="+")
a.add_argument("--root",default="dist");a.add_argument("--net",default="local")
a.add_argument("--cache",action="store_true");a.add_argument("--count",type=int,default=1)
a.add_argument("--lite",action="store_true");a.add_argument("--move",action="store_true");a.add_argument("--paint",action="store_true");a.add_argument("--force",action="store_true");a.add_argument("--screenshot",action="store_true")
a.add_argument("--rotate",action="store_true")
a.add_argument("--hold",action="store_true")
a.add_argument("--rate",type=int,default=1);a.add_argument("--notes",default="run")
a.add_argument("--mode",default="computer");a.add_argument("--timeout",type=int,default=80000)
# Introductory text/gradient alone reaches 4,124 JPEG characters. The
# three measured architectural scenes are all above 10,000 characters.
a.add_argument("--min-frame",type=int,default=6500)
args=a.parse_args()
folder=pathlib.Path(args.root).resolve()
variants={'after':folder}
if os.getenv('BASELINE'):variants['before']=pathlib.Path(os.environ['BASELINE']).resolve()
out=pathlib.Path('runs');out.mkdir(exist_ok=True)
cache={}
line=threading.Lock()
origin=time.time()
seen=[]
pause=None
def send(handler):
    url=urlparse(handler.path).path
    name=url.lstrip('/') or "index.html"
    path=(folder/name).resolve()
    t=round((time.time()-origin)*1000)
    rec=[name,t,None,handler.path]
    seen.append(rec)
    if pause:pause(name)
    if args.notes=='slowworker' and name=='assets/paint.js':time.sleep(20)
    if args.net=='train':
        first=1.44 if name=='index.html' else 1.4 if name.startswith('assets/entry') else 2.16
        with line: time.sleep(first)
    if args.net=='wan':
        time.sleep(1.46 if name=='index.html'else 2.12)
    if args.net=='cliff':
        lag={'index.html':1.46,'style.css':7.1,'palace.js':2.08,'assets/folio.bin':10.05,'assets/paint.js':2.11,'assets/distance.webp':4.8}
        time.sleep(lag.get(name,1.52))
    rec[2]=round((time.time()-origin)*1000)
    print('serve',rec,flush=True)
    if any(name.endswith(k) for k in os.getenv('FAIL','').split(',') if k):
        return handler.send_error(404)
    if not path.is_relative_to(folder) or not path.exists() or not path.is_file():return handler.send_error(404)
    if path not in cache:
        data=path.read_bytes()
        compress=path.suffix in ['.css','.js','.html','.svg','.json','.ttf']
        cache[path]=(gzip.compress(data,6) if compress else data,compress)
    data,compress=cache[path]
    handler.send_response(200);handler.send_header("Content-Type",mimetypes.guess_type(str(path))[0] or 'application/octet-stream')
    if compress:handler.send_header("Content-Encoding","gzip")
    handler.send_header("Content-Length",str(len(data)))
    handler.send_header("Cache-Control","public, max-age=600")
    handler.end_headers()
    try:handler.wfile.write(data)
    except Exception:pass
class Site(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):send(self)
    protocol_version="HTTP/1.1"
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Site)
srv.handle_error=lambda *x:None
threading.Thread(target=srv.serve_forever,daemon=True).start()
root='http://127.0.0.1:%d/'%srv.server_port
monitor="""(()=>{
 let obs=window.loadResults={raw:[],long:[],updates:[]},f=performance.now.bind(performance)
 try{new PerformanceObserver(e=>e.getEntries().forEach(t=>obs.long.push([Math.round(t.startTime),Math.round(t.duration)]))).observe({type:'longtask',buffered:true})}catch{}
 if(window.WebGL2RenderingContext){
   const read=new WeakMap(),p=WebGL2RenderingContext.prototype,loc=p.getUniformLocation,fa=p.uniform3fv,fb=p.uniform4f
   p.getUniformLocation=function(program,name){
      const ret=loc.call(this,program,name)
      if(ret)read.set(ret,name)
      return ret
   }
   let axis,lens
   p.uniform3fv=function(place,arg,...extra){
      if(this.canvas.id==='view'){
        if(read.get(place)==='axis')axis=Array.from(arg)
        if(read.get(place)==='eye'&&axis&&lens)obs.high={axis,lens,eye:Array.from(arg),t:Math.round(f())}
      }
      return fa.call(this,place,arg,...extra)
   }
   p.uniform4f=function(place,...arg){
      if(this.canvas.id==='view'&&read.get(place)==='lens')lens=arg
      return fb.call(this,place,...arg)
   }
 }
 window.probeCamera=()=>{
   const entry=window.palaceArrival
   if(!entry)return
   const o=obs
   for(let i=-1;i<258;i++){
     const cam=entry.camera(i)
     if(!cam)continue
     const {x,y,z,yaw,pitch,span,lens,vp}=cam
     const axis=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)]
     const eye=[x,y,z].map((v,j)=>v+axis[j]*span*lens)
     o.low={...cam,eye,axis,idx:i,revision:entry.revision,t:Math.round(f())}
     break
   }
 }
 let last=''
 function probe(){
   const note=document.getElementById('quality')?.textContent||''
   if(last!==note){last=note;obs.updates.push([Math.round(f()),last])}
   const full=document.body&&!document.body.classList.contains("loading")&&document.getElementById('view')
   const lite=document.getElementById('first')?.dataset.frame
   const now=Math.round(f())
   if(lite&&!obs.first){
     obs.first=now;obs.preview=document.getElementById('first').dataset.renderer
     obs.exact=window.palaceArrival?.exact
     obs.openingName=document.getElementById('subject')?.textContent
     const a=window.palaceArrival
     if(a){
        const end=a.finish
        a.finish=()=>{
            probeCamera()
            obs.atSwap={low:obs.low,high:obs.high,t:Math.round(f())}
            return end()
        }
     }
     requestAnimationFrame(()=>obs.seen=Math.round(f()))
   }
   if(full&&!obs.full){
     obs.full=now;obs.firstHQ=obs.high
     requestAnimationFrame(()=>obs.final=Math.round(f()))
   }
   if(!obs.full)requestAnimationFrame(probe)
 }
 requestAnimationFrame(probe)
})();"""
def benchmark(page,ref,N,repeat=False):
    url=root+(ref if ref.startswith('?') else '#'+('' if ref=='default' else ref))
    stamp=args.notes+'_'+mode+'_'+args.mode+'_'+args.net+'_'+re.sub('[^a-z0-9]+','_',ref)+'_'+str(N)+('_warm' if repeat else '')
    global origin
    origin=time.time();seen.clear()
    scts=[]
    warnings=[]
    page.on('console',lambda m:warnings.append(m.text[:350]) if m.type in ('error','warning') and not m.text.startswith('[.WebGL-') else None)
    def extract(e):
        session.send("Page.screencastFrameAck",{"sessionId":e["sessionId"]})
        if len(scts)<(1100 if args.hold else 410):
            scts.append((e["metadata"].get("timestamp",0),len(e["data"]),e["data"]))
    if args.paint:
        session.on("Page.screencastFrame",extract)
        session.send("Page.startScreencast",{"format":"jpeg","quality":52,"maxWidth":420,"maxHeight":450,"everyNthFrame":1})
    if os.getenv('TRACE'):
        events=[];complete=[]
        session.on("Tracing.tracingComplete",lambda params:complete.append(True))
        session.on("Tracing.dataCollected",lambda x:events.extend(x['value']))
        session.send("Tracing.start",{"categories":"toplevel,devtools.timeline,blink.user_timing,v8,renderer.scheduler,cc,gpu,viz"})
    page.goto(url,wait_until='commit',timeout=args.timeout)
    page.wait_for_function("()=>window.loadResults?.seen||window.loadResults?.final", timeout=args.timeout)
    t=page.evaluate("Math.round(performance.now())")
    gate=page.evaluate("performance.timeOrigin+(performance.getEntriesByName('entry-drawn')[0]?.startTime||0)-2")
    if args.paint:
        to=time.time()+3.5
        while not any(size>args.min_frame and stamp*1000>=gate for stamp,size,_ in scts) and time.time()<to:page.wait_for_timeout(8)
    if args.move:
        if ref.endswith('/walk'):
            page.evaluate("probeCamera();loadResults.init=loadResults.low")
            if touch:
                pad=page.evaluate("()=>{const p=document.getElementById('earlyWalk');const r=p.getBoundingClientRect();return [r.x+r.width/2,r.y+.19*r.height,r.width]}")
                assert 0<pad[0]<390 and 0<pad[1]<844 and pad[2]>40,pad
            page.evaluate("loadResults.move=Math.round(performance.now())")
            if touch:
                session.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pad[0],'y':pad[1],'id':0}]})
            else:
                page.keyboard.down('w')
            if args.hold:
                page.evaluate("""()=>{
                  const entry=palaceArrival,finish=entry.finish,o=loadResults
                  entry.finish=()=>{
                    probeCamera()
                    o.handoff={low:o.low,high:o.high,stick:entry.stick}
                    finish()
                  }
                }""")
                page.wait_for_function("()=>window.loadResults?.final&&loadResults.handoff?.high", timeout=args.timeout)
                if touch:
                    assert page.evaluate("""()=>{const s=loadResults.handoff.stick;return !!s&&document.getElementById('walkPad').hasPointerCapture(s[0])}"""),'missing pointer transfer'
                page.wait_for_function("""()=>{const p=loadResults.handoff.high.eye,q=loadResults.high.eye
                    return Math.hypot(q[0]-p[0],q[2]-p[2])>.35}""",timeout=13000)
                page.evaluate("loadResults.heldUntil=loadResults.high")
            else:
                page.wait_for_timeout(410)
            if touch:
                session.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else:
                page.keyboard.up('w')
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
            if args.hold:
                released=page.evaluate("Math.round(performance.now())")
                # The full scene eases the last velocity over three or more
                # actual frames. A slow software GPU can take seconds for these.
                page.wait_for_function("t=>loadResults.high.t>t&&performance.now()-loadResults.high.t>4200",arg=released,timeout=29000)
                a=page.evaluate("loadResults.high.eye")
                page.evaluate("t=>loadResults.release={issued:t,settled:loadResults.high}",released)
                page.wait_for_timeout(670)
                b=page.evaluate("loadResults.high.eye")
                print('release',a,b,flush=True)
                assert max(abs(x-y) for x,y in zip(a,b))<.001,'drift after release'
            page.evaluate("probeCamera();loadResults.walked=loadResults.low?.foot?.[4]||0")
        else:
            (w,h)=page.viewport_size.values()
            page.evaluate("loadResults.move=Math.round(performance.now())")
            if touch:
                def dispatch(which,points):
                    session.send("Input.dispatchTouchEvent",{'type':which,'touchPoints':[{'x':x*w,'y':y*h,'id':i} for i,(x,y) in enumerate(points)]})
                dispatch('touchStart',[(.48,.50)])
                dispatch('touchMove',[(.55,.51)])
                dispatch('touchEnd',[])
                dispatch('touchStart',[(.43,.48),(.57,.52)])
                dispatch('touchMove',[(.405,.477),(.595,.523)])
                dispatch('touchEnd',[])
            else:
                page.mouse.move(w*.48,h*.5)
                page.mouse.down();page.mouse.move(w*.55,h*.51,steps=2);page.mouse.up()
                page.mouse.wheel(0,-111)
            page.wait_for_timeout(210)
        if args.rotate:
            (w,h)=page.viewport_size.values()
            page.set_viewport_size({'width':h,'height':w})
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        if page.evaluate("!!loadResults.first"):
            page.wait_for_function("()=>+document.getElementById('first')?.dataset.frame>1||loadResults.full",timeout=args.timeout)
            page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>r(0)))")
        page.evaluate("probeCamera();loadResults.after=Math.round(performance.now())")
    if args.screenshot:page.screenshot(path=str(out/(stamp+'_lite.jpg')),type='jpeg',quality=91)
    if not args.lite:
        page.wait_for_function("()=>window.loadResults.final", timeout=args.timeout)
        if args.screenshot:
            page.wait_for_timeout(550)
            page.screenshot(path=str(out/(stamp+'_full.jpg')),type='jpeg',quality=91)
    if args.paint:
        current=page.evaluate("performance.timeOrigin+(loadResults.full||loadResults.move||loadResults.first||0)")
        until=time.time()+(14 if not args.lite else 2.25)
        def recorded():
            start=next((d for t,l,d in scts if l>args.min_frame and t*1000>=gate),None)
            if not start:return False
            if args.lite and not args.move:return True
            prev=next((d for t,l,d in reversed(scts) if l>args.min_frame and t*1000<current),start)
            return any(t*1000>=current+(0 if args.lite else 345) and l>args.min_frame and d!=prev for t,l,d in scts)

        while time.time()<until and not recorded():page.wait_for_timeout(24)
        page.wait_for_timeout(35)
        epoch=page.evaluate('performance.timeOrigin')
        session.send("Page.stopScreencast")
        session.remove_listener("Page.screencastFrame",extract)
        timeline=[(round(t*1000-epoch),length) for t,length,d in scts]
        print('frames',timeline,flush=True)
        for idx,(t,length,data) in enumerate(scts):
            if length>1800 and (idx<12 or idx>=len(scts)-2):(out/(stamp+'_shot'+str(idx)+'.jpg')).write_bytes(base64.b64decode(data))
    result=page.evaluate("""()=>{const o=loadResults,now=Math.round(performance.now())
      o.backend=document.getElementById('first')?.dataset.renderer||'full';o.marks=Object.fromEntries(performance.getEntriesByType('mark').map(x=>[x.name,Math.round(x.startTime)]))
      o.raw=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(x=>[new URL(x.name).pathname.split('/').pop(),Math.round(x.startTime),Math.round(x.responseEnd),x.transferSize])
      o.res=o.raw.map(x=>x[3]).reduce((a,b)=>a+b,0)
      o.label=document.getElementById('view')?.getAttribute('aria-label')
      o.hash=location.hash
      if(o.handoff?.high)o.high=o.handoff.high
      if(o.low&&o.high){
        o.delta=Math.max(...o.low.axis.map((v,j)=>Math.abs(v-o.high.axis[j])),...o.low.eye.map((v,j)=>Math.abs(v-o.high.eye[j])),Math.abs(2*o.low.lens-o.high.lens[1]),Math.abs(1-2*o.low.vp-o.high.lens[2]))
      }
      o.last=now
      return o}""")
    if args.paint:
        result['timeline']=timeline
        result['paint']=next((t for t,l in timeline if l>args.min_frame and t>=result.get('marks',{}).get('entry-drawn',result.get('full',0))-2),None)
        if result['paint'] is not None:
            data=next(d for (t,l),(_,_,d) in zip(timeline,scts) if t==result['paint'] and l>args.min_frame)
            # Gate on model pixels in the top-centre, away from the joystick
            # and overlay. A moving knob alone is not a changed scene.
            import io
            from PIL import Image,ImageChops,ImageStat
            def crop(encoded):
                a=Image.open(io.BytesIO(base64.b64decode(encoded))).convert('RGB')
                w,h=a.size
                return a.crop((int(.16*w),int(.24*h),int(.84*w),int(.63*h)))
            initial=crop(data)
            def diff(encoded):
                b=crop(encoded)
                if b.size!=initial.size:return -1
                return sum(ImageStat.Stat(ImageChops.difference(initial,b)).mean)/3
            result['movementFrames']=[(t,round(diff(d),3)) for (t,l),(_,_,d) in zip(timeline,scts) if l>args.min_frame and t>=result.get('move',999999) and t<result.get('after',999999)]
            result['changed']=next((t for t,d in result['movementFrames'] if d>.08),None)
        end=result.get('full',999999)
        prev=next((d for (t,l),(_,_,d) in reversed(list(zip(timeline,scts))) if t<end and l>args.min_frame),None)
        result['finalPaint']=next((t for (t,l),(_,_,d) in zip(timeline,scts) if l>args.min_frame and t>=end+345 and d!=prev),None)
        print('transition',result.get('movementFrames',[])[:5],'metres',result.get('walked'),'error',result.get('delta'))
        if result.get('atSwap') and result['atSwap'].get('low') and result['atSwap'].get('high'):
            lo,hi=result['atSwap']['low'],result['atSwap']['high']
            result['transferError']=max([abs(a-b) for k in ('eye','axis')for a,b in zip(lo[k],hi[k])]+[abs(2*lo['lens']-hi['lens'][1]),abs(1-2*lo['vp']-hi['lens'][2])])
        if result.get('paint') is not None:
            # Compare the subject in the centre of the frame. Ignore loading
            # text, guide controls and the thumb disc on the lower left.
            if not result.get('finalPaint') and result.get('full'):
                print("No naturally submitted frame at least 345 ms after readiness")
            if result.get('full') and not args.hold:
                centre=[]
                for (t,size),(_,_,jpg) in zip(timeline,scts):
                    if t<result.get('after',0)-100 or size<args.min_frame:continue
                    shot=crop(jpg).convert('L')
                    stats=ImageStat.Stat(shot)
                    centre.append([t,round(stats.mean[0],2),round(stats.stddev[0],2)])
                result['levels']=centre
            for k in ['paint','changed','finalPaint']:
                T=result.get(k)
                if T is None:continue
                pic=next((d for (t,l),(_,_,d) in zip(timeline,scts) if t==T and l>args.min_frame),None)
                if pic:(out/(stamp+'_'+k+'.jpg')).write_bytes(base64.b64decode(pic))
    if os.getenv('TRACE'):
      session.send("Tracing.end")
      to=time.time()+7
      while not complete and time.time()<to:page.wait_for_timeout(20)
      trace=[x for x in events if x.get('dur',0)>3500 or x.get('name','') in ['thread_name','entry-drawn','navigationStart','entry-arrived','entry-visible']]
      (out/(stamp+'-trace.events')).write_text(json.dumps(trace))
    result.update(served=seen,warnings=warnings)
    print('messages',result['updates'],warnings[:3],flush=True)
    (out/(stamp+'.json')).write_text(json.dumps(result,indent=2))
    print(stamp, json.dumps({k:result.get(k) for k in ['openingName','exact','preview','first','paint','changed','walked','after','full','final','finalPaint','transferError','delta','marks','res']}), 'long tasks',sorted(result['long'],key=lambda x:-x[1])[:5],flush=True)
if __name__=='__main__':
    with sync_playwright() as p:

        for ref in args.names:
            for j in range(args.count):
              for mode in list(variants)[::(1 if (j+args.names.index(ref))%2 else -1)]:
                folder=variants[mode]
                n=j
                cache.clear()
                b=p.chromium.launch(headless=True,executable_path=os.getenv('CHROME') or None,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
                touch=args.mode=='mobile'
                page=b.new_page(viewport={'width':390,'height':844} if touch else {'width':1220,'height':824},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1,reduced_motion='reduce',locale="zh-CN")
                page.on('console',lambda msg:print('console',msg.type,msg.text[:480],flush=True) if msg.type in ('error','warning') and not msg.text.startswith('[.WebGL-') else None)
                page.on('pageerror',lambda e:print("ERROR",str(e),flush=True))
                page.add_init_script(monitor)
                if args.force:page.add_init_script("""(()=>{const p=WebGL2RenderingContext.prototype,v=p.getExtension;p.getExtension=function(name,...args){if(this.canvas.id==='first'&&name==='WEBGL_debug_renderer_info')return null;return v.call(this,name,...args)}})()""")
                page.set_default_timeout(args.timeout)
                session=page.context.new_cdp_session(page)
                if args.net!='local':
                    latency,mbps={'4g':(110,2),'edge':(175,1.5),'slow':(240,1),'fast':(45,8),'bad':(225,.65),'high':(1500,2),'train':(110,2),'cliff':(110,2),'wan':(110,2)}[args.net]
                    session.send('Network.enable')
                    session.send('Network.emulateNetworkConditions',{'offline':False,'latency':latency,'downloadThroughput':mbps*125000,'uploadThroughput':mbps*65000,'connectionType':'cellular4g'})
                if args.rate>1:session.send('Emulation.setCPUThrottlingRate',{'rate':args.rate})
                benchmark(page,ref,n)
                if args.cache:
                    page.goto('about:blank')
                    benchmark(page,ref,n,True)
                page.context.close()
                b.close()
    srv.shutdown()
