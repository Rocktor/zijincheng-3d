#!/usr/bin/env python3
"""Run local, app-level test instrumentation. The test bundle and its route driver only run on a loopback server."""
import functools,http.server,json,os,pathlib,subprocess,sys,threading,time,urllib.parse
from playwright.sync_api import sync_playwright
P=pathlib.Path
root=P(sys.argv[1]).resolve() if len(sys.argv)>1 else P(__file__).resolve().parents[3]
dst=P(sys.argv[2] if len(sys.argv)>2 else 'garden-browser-check').resolve()
dst.mkdir(parents=True,exist_ok=False)
name='browser'
mode=sys.argv[3] if len(sys.argv)>=4 else 'coverage'
width,height=[int(x) for x in os.environ.get('SIZE','340x222').split('x')]
N=int(os.environ.get('N','1'))
touch=os.environ.get('TOUCH','1')=='1'
loss=os.environ.get('LOSS','0')=='1'
stops=os.environ.get('STOPS','3/0,10/0,10/1,10/4,10/-1,3/0').split(',')
dist=root/'dist' if (root/'dist'/'app.js').exists() else root
def make():
    app=(dist/'app.js').read_text()
    if "import {diagnostics}" not in app:
        raise RuntimeError('Use the runtime with ?perf=1 diagnostics.')
    key='  meter?.end(world,cam,visible,entry(ui.id).name)'
    assert key in app
    app=app.replace(key,key+'\n  window.frameDriver?.()')
    app+="""
if(page)window.gardenHarness={
  go,
  lose(){
    const old=gpu,gl=gpu.gl,ext=gl.getExtension('WEBGL_lose_context')
    if(!ext)throw Error('Cannot exercise WEBGL_lose_context')
    const meshes=[...world.loaded],slots=(old.elementPool||[]).flatMap(x=>x?[...x]:[])
    window.checkLoss=()=>({
      slots:(old.elementPool||[]).reduce((n,x)=>n+(x?.size||0),0),
      refs:slots.reduce((n,s)=>n+s.refs,0),
      shared:meshes.filter(m=>m.shared).length,
      paged:meshes.filter(m=>m.extraVaos).length,
      stale:meshes.filter(m=>m.shared||m.buffer||m.elements||m.vao||m.extraVaos||m.index).length,
      indexed:!!world.indexed,compat:!gpu.gl,walking:!!walker.active,
      eye:[walker.x,walker.y,walker.z,walker.yaw,walker.pitch],
      frame:world.frame,title:canvas.getAttribute('aria-label')?.split('。')?.[0]
    })
    const before=window.checkLoss()
    ext.loseContext()
    return before
  },
  summary(){
    const gl=gpu.gl
    return {canvas:[canvas.width,canvas.height],
      low:!!gpu.low,limit:gpu.memory,dpr:devicePixelRatio,coarse:matchMedia('(pointer:coarse)').matches,gl:!!gl,occlude:!!gpu.occlude,indexed:!!world.indexed,lost:!!gl?.isContextLost(),glError:gl?.getError(),
      hillStatus:world.hillJob?.level||0,hillReady:world.hillSpare?.level||0,
      title:canvas.getAttribute('aria-label')?.split('。')?.[0],count:world.loaded.size,frame:world.frame,
      latest:gugongPerf.snapshot().latest}
  },
  settled(){const gl=gpu.gl;return !pending&&(!fence||!gl||gl.clientWaitSync(fence,0,0)!==gl.TIMEOUT_EXPIRED)},
  run(n){
    gugongPerf.reset()
    const origin={...state}
    let i=0
    return new Promise(done=>{
      window.frameDriver=()=>{
        if(i>=n){
          window.frameDriver=null
          done({stats:gugongPerf.snapshot(),frames:gugongPerf.frames()})
          return
        }
        const t=2*Math.PI*(++i)/(n===1?4:n)
        if(walker.active){
          walker.turn(.012*Math.cos(t),.003*Math.sin(t))
          walker.step(.018,-.058,true);walker.settle(.016)
          state=walker.state(...size())
        }else{
          state={...origin,yaw:origin.yaw+.112*Math.sin(t),pitch:origin.pitch+.027*(1-Math.cos(t)),
            span:origin.span*(1-.074*(1-Math.cos(t))),x:origin.x+.011*origin.span*Math.sin(2*t)}
        }
        queue()
      }
      window.frameDriver()
    })
  }
}
"""
    result=subprocess.run(['npx','--offline','--yes','esbuild@0.25.12','--bundle','--format=esm','--target=es2020','--minify','--charset=utf8','--log-level=warning'],input=app,cwd=dist,encoding='utf8',stdout=subprocess.PIPE,check=True)
    out=dst/(name+'.bundle.js')
    out.write_text(result.stdout)
    return out
bundle=make()
if mode=='build': sys.exit()
class Serve(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def translate_path(self,path):
        if urllib.parse.urlsplit(path).path=='/palace.js': return str(bundle)
        return super().translate_path(path)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Serve,directory=str(dist)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
def run():
    errors=[]
    data={'touch':touch,'mode':mode,'stops':[],'errors':errors}
    def report(s):
        errors.append(s)
        print(s,flush=True)
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
        page=b.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1,locale='zh-CN',reduced_motion='reduce')
        page.on('pageerror',lambda e:report('page error '+str(e)[:400]))
        page.on('console',lambda m:report(m.type+': '+m.text[:300]) if m.type=='error' or m.type=='warning' and 'ReadPixels' not in m.text else None)
        page.set_default_timeout(180000)
        if mode=='hardware':
            page.add_init_script("""const proto=WebGL2RenderingContext.prototype,get=proto.getExtension;proto.getExtension=function(x){return x==='WEBGL_debug_renderer_info'?null:get.call(this,x)}""")
        launch=os.environ.get('START','taihe')
        page.goto('http://127.0.0.1:%d/?perf=1#%s'%(srv.server_port,launch),wait_until='domcontentloaded')
        for i in range(30):
            page.wait_for_timeout(2000)
            partial=page.evaluate("""()=>({ready:!!window.gardenHarness&&!!window.gugongPerf&&!window.palaceArrival&&!document.body.classList.contains("loading"),title:document.getElementById('progress').textContent,marks:performance.getEntriesByType('mark').slice(-4).map(m=>m.name),debug:!!window.gugongPerf,arrival:!!window.palaceArrival,cls:document.body.className})""")
            if i%4==0 or partial['ready']:print(partial,flush=True)
            if partial['ready']:break
        assert partial['ready']
        page.wait_for_function('gardenHarness.settled()')
        print('loaded',page.evaluate('gardenHarness.summary()'),flush=True)
        page.evaluate("""for(const e of document.querySelectorAll('[aria-hidden=true]'))if(e.style.top==='32%')e.style.visibility='hidden'""")
        for k,key in enumerate(stops):
            a,c=map(int,key.split('/'))
            t0=time.monotonic()
            if k or page.evaluate('!gugongPerf.snapshot().latest') or not ((launch=='garden' and key=='10/0') or (launch=='taihe' and key=='3/0')):
                page.evaluate('([a,b])=>{gugongPerf.reset();gardenHarness.go(a,b<0?"walk":b)}',[a,c])
            page.wait_for_function('gugongPerf.snapshot().latest!==null&&gardenHarness.settled()')
            before=page.evaluate('gardenHarness.summary()')
            page.wait_for_timeout(750)
            page.wait_for_function('gardenHarness.settled()')
            stop=page.evaluate('gardenHarness.summary()')
            print(key,'ready',round(time.monotonic()-t0,2),'s','idle delta',stop['frame']-before['frame'],'GL',stop['glError'],'path',stop['latest']['path'],flush=True)
            if os.environ.get('SHOTS','1')=='1':
                page.screenshot(path=str(dst/(name+'-'+str(k)+'.png')),timeout=120000)
            data['progress']={'stop':key,'before':before,'idle':stop}
            (dst/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False))
            row=page.evaluate('(n)=>gardenHarness.run(n)',N)
            page.wait_for_function('gardenHarness.settled()')
            row.update({'stop':key,'before':before,'idle':stop,'after':page.evaluate('gardenHarness.summary()')})
            if os.environ.get('SHOTS','1')=='1':
                page.screenshot(path=str(dst/(name+'-'+str(k)+'-moved.png')),timeout=120000)
            print(key,'interval',row['stats']['intervalMs'],'calls',row['stats']['draws']['p50'],'tri',row['stats']['triangles']['p50'],'cache',row['stats']['residentMB']['p50'],flush=True)
            data['progress']=None
            data['stops'].append(row)
            (dst/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False))
        if loss:
            before=page.evaluate('gardenHarness.lose()')
            page.wait_for_function('performance.getEntriesByName("palace-recovered").length>0')
            after=page.evaluate('window.checkLoss()')
            page.evaluate('gardenHarness.run(1)')
            moved=page.evaluate('window.checkLoss()')
            print('loss',before,after,moved,flush=True)
            data['loss']={'before':before,'after':after,'moved':moved}
            (dst/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False))
            assert before['indexed'] and before['refs']>0 and before['slots']>0 and before['paged']>0
            assert after['compat'] and after['walking'] and not after['indexed']
            assert not any(after[k] for k in ['refs','slots','shared','stale','paged'])
            assert before['eye']==after['eye'] and before['title']==after['title']
            assert moved['eye']!=after['eye'] and moved['frame']>after['frame']
            if os.environ.get('SHOTS','1')=='1':
                page.screenshot(path=str(dst/'recovered.png'),timeout=120000)
        b.close()
try:run()
finally:srv.shutdown()
