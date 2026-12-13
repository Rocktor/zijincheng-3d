#!/usr/bin/env python3
"""Exercise the production bundle over localhost, including idle cleanup.
The browser simulates a touch viewport and the 8 GB memory class. Do not
interpret a software WebGL driver's timing as physical device performance.
"""
import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(sys.argv[1]).resolve()
dst=Path(sys.argv[2]).resolve()
dst.mkdir(parents=True,exist_ok=False)
if (root/'dist'/'index.html').exists():
    root=root/'dist'
class Server(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Server,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,executable_path=os.environ.get("CHROMIUM"),args=[
            '--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
        tab=b.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,
                       device_scale_factor=2,locale='zh-CN',reduced_motion='reduce')
        tab.set_default_timeout(165000)
        errors=[]
        tab.on('pageerror',lambda e:errors.append(str(e)))
        tab.on('response',lambda r:errors.append([r.status,r.url.split('/')[-1]]) if r.status>=400 else None)
        tab.add_init_script("""{
          const proto=WebGL2RenderingContext.prototype,get=proto.getExtension
          proto.getExtension=function(x){
            return x==='WEBGL_debug_renderer_info'?null:get.call(this,x)
          }
          Object.defineProperty(navigator,'deviceMemory',{configurable:true,value:8})
        }""")
        tab.goto(f'http://127.0.0.1:{srv.server_port}/?perf=1#garden/walk',wait_until='domcontentloaded')
        tab.wait_for_function("""()=>!!window.gugongPerf?.cache&&!!gugongPerf.currentView().latest?.walking&&
             !window.palaceArrival&&document.body.classList.contains('ready')""")
        def settle():
            tab.evaluate("""async()=>{
                await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
                const gl=document.querySelector('#view').getContext('webgl2')
                if(!gl||gl.isContextLost())throw Error('missing WebGL')
                const guard=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
                gl.flush()
                const start=performance.now()
                while(gl.clientWaitSync(guard,0,0)===gl.TIMEOUT_EXPIRED){
                  if(performance.now()-start>130000)throw Error('driver timed out')
                  await new Promise(r=>requestAnimationFrame(r))
                }
                gl.deleteSync(guard)
                await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
            }""")
        log=[]
        def record(key):
            r=tab.evaluate("""()=>{const c=document.querySelector('#view'),l=gugongPerf.currentView().latest
              return {size:[innerWidth,innerHeight,devicePixelRatio],pixels:[c.width,c.height],
                label:c.getAttribute('aria-label').split('。')[0],place:l.place,walk:l.walking,
                path:l.path,active:l.activeMB,frameResident:l.residentMB,cache:gugongPerf.cache(),
                samples:gugongPerf.frames().length,glError:l.path==='WebGL'?c.getContext('webgl2').getError():null}
            }""")
            print(key,r,flush=True)
            assert r['glError'] in (0,None)
            assert r['place']=='御花园' and r['walk']
            assert r['path']==('兼容' if key=='recovery' else 'WebGL')
            log.append(dict(step=key,**r))
            (dst/'result.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n')
            if os.environ.get('SHOTS')=='1':
                tab.screenshot(path=dst/(key+'.jpg'),type='jpeg',quality=93,timeout=100000)
            return r
        settle()
        first=record('initial')
        assert first['pixels'][0]>first['pixels'][1] and first['size']==[844,390,2]
        assert first['active']<=65
        tab.wait_for_timeout(1750)
        cdp=tab.context.new_cdp_session(tab)
        def turn(left,right):
            for action,x in [('touchStart',left),('touchMove',right)]:
                cdp.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[{'x':x,'y':177,'id':1}]})
            cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        turn(188,635)
        tab.wait_for_function('()=>gugongPerf.cache().trims>=1')
        settle()
        idle=record('idle')
        before=idle['cache']['latestTrim']['beforeMB']
        after=idle['cache']['latestTrim']['afterMB']
        assert before>after and after<=max(53,idle['active'])+.1
        tab.wait_for_timeout(1950)
        assert tab.evaluate('gugongPerf.frames().length')==idle['samples']
        turn(635,188)
        tab.wait_for_function('n=>gugongPerf.cache().trims>n',arg=idle['cache']['trims'])
        settle()
        record('return')
        tab.evaluate('gugongPerf.reset()')
        tab.set_viewport_size({'width':390,'height':844})
        tab.wait_for_function("()=>!!gugongPerf.currentView().latest")
        settle()
        portrait=record('portrait')
        assert portrait['pixels'][0]<portrait['pixels'][1] and portrait['cache']['residentMB']<=53
        tab.evaluate("document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()")
        tab.wait_for_function("()=>performance.getEntriesByName('palace-recovered').length>0&&gugongPerf.currentView().latest?.path==='兼容'")
        record('recovery')
        assert not errors,errors
        b.close()
finally:
    srv.shutdown()

