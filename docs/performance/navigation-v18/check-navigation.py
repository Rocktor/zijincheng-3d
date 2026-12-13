#!/usr/bin/env python3
"""Offline navigation QA. Run from the project root with Python, Playwright and Chromium."""
import argparse,functools,http.server,json,os,pathlib,shutil,threading
from playwright.sync_api import sync_playwright

class Local(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*_): pass

def newpage(browser,w,h,error_log,touch=True):
    p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=touch,has_touch=touch,
        reduced_motion='reduce',locale='zh-CN')
    p.on('pageerror',lambda e:error_log.append('page: '+str(e)))
    p.on('console',lambda m:error_log.append('console: '+m.text[:400]) if m.type=='error' else None)
    p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
    fixture(p,BASE)
    return p

SIZES=['320x568','360x640','375x667','390x844','430x932','568x320','667x375','852x393','736x414','768x1024','900x640','1024x768','1366x768']

SETUP = """
async()=>{
 const [{Interface},{entry,route,places},{views,subject,detailIndex,boards,roomsInTour,roofStops,ridgeView,vessels},{walkable},{rainStops}]=await Promise.all(
  ['./interface.js','./atlas.js','./shots.js','./walk.js','./dragon.js'].map(x=>import(x)))
 const api = {
  isWalk:false,panDefault:true,isHard:true,sim:true,sky:'day',trial:false,destinations:[],
  go(id,i=0){
   if(!views(id)[i]&&(i!=='walk'||!walkable(id)))throw Error('Unknown view '+[id,i])
   if(api.trial){api.destinations.push([id,i]);return}
   api.isWalk=i==='walk'; ui.label(id,api.isWalk?0:i)
  },
  overlay(){},queue(){},zoom(){},north(){},sculpture(){},capture(){},markers:()=>[[1,2,3],[2,3,4],[3,4,5]],
  live:()=>true,backend:()=>'TEST',pov:()=>api.isWalk,software:()=>false,
  mode:()=>api.sky,strong:()=>api.isHard,playing:()=>api.sim,
  panFirst:()=>api.panDefault,setPanFirst:on=>api.panDefault=on,
  setWeather(key,refresh=true){
    api.sky=key;if(refresh)ui.conditions()
    for(const t of ['day','evening','rain','snow'])document.getElementById(t).setAttribute('aria-pressed',String(key===t))
  },
  flow(){api.isHard=!api.isHard;ui.conditions()},
  toggleWater(){api.sim=!api.sim}
 }
 const ui=new Interface(api)
 const sites=[entry(-1),...places],total=sites.reduce((n,p)=>n+views(p.id).length,0)
 const query=s=>document.querySelector(s),nodes=s=>[...document.querySelectorAll(s)]
 const shown=n=>n.offsetWidth&&n.offsetHeight
 const rect=n=>n.getBoundingClientRect()
 const overlap=(a,b,pad=2)=>a.left+pad<b.right&&b.left+pad<a.right&&a.top+pad<b.bottom&&b.top+pad<a.bottom
 const tick=()=>new Promise(r=>requestAnimationFrame(r))
 const selector='#interface button,#walkPad,#pins button,#credits,#hint'
 const testRect=()=>{
   const issues=[],buttons=nodes(selector).filter(shown)
   const bounds=buttons.map(n=>rect(n))
   for(let i=0;i<buttons.length;i++){
     const n=buttons[i],a=bounds[i],name=n.id||n.textContent
     if(a.left<-.6||a.top<-.6||a.right>innerWidth+.6||a.bottom>innerHeight+.6)
       issues.push(['outside',name,Math.round(a.left),Math.round(a.top)])
     if(n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+2)
       issues.push(['overflow',name,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight])
     const label=(n.getAttribute('aria-label')||n.textContent||n.title||'').trim()
     if(!label)issues.push(['empty button',name])
     for(let j=i+1;j<bounds.length;j++)if(overlap(a,bounds[j]))issues.push(['overlap',name,buttons[j].id||buttons[j].textContent])
   }
   if(document.documentElement.scrollWidth>innerWidth)issues.push(['page overflow'])
   if(query('#name').scrollWidth>query('#name').clientWidth+2)issues.push(['name clipped'])
   if(!query('#panel').open&&query('#views').childElementCount>5)issues.push(['too many controls',query('#views').childElementCount])
   return issues
 }
 const grid=(all=true)=>{
   const errors={},beg=performance.now()
   let checks=0,longest='',maxButtons=0
   const check=(id,i,sky)=>{
     api.setWeather(sky,false);api.go(id,i)
     const label=query('#name').textContent
     maxButtons=Math.max(maxButtons,query('#views').childElementCount)
     if(label.length>longest.length)longest=label
     if(i!=='walk'&&ridgeView(id,i)){
       ui.drawFigure({span:12,focal:65,w:innerWidth,h:innerHeight,project:()=>[innerWidth/2,innerHeight*.58,20]})
     }
     for(const msg of testRect()){
       const k=msg.join(':')
       if(!errors[k])errors[k]=[id,i,sky,label,0]
       errors[k][4]++
     }
     checks++
   }
   for(const p of sites){
     const id=p.id
     if(!all&&![-1,0,2,3,5,6,7,10,11,35,44,45,50,54].includes(id))continue
     const frames=views(id)
     for(let i=0;i<frames.length;i++)check(id,i,'day')
     if(walkable(id))check(id,'walk','rain')
     check(id,0,'snow')
     check(id,0,'rain')
     if(roofStops.includes(id))check(id,frames.findIndex((v,i)=>ridgeView(id,i)),'rain')
   }
   return {size:innerWidth+'x'+innerHeight,checks,longest,maxButtons,errors,elapsedMs:Math.round(performance.now()-beg)}
 }
 const catalogue=()=>{
   const issues=[]
   let links=0,allButtons=0,articles=0
   const drawer=(title)=>{
     const panel=query('#panel')
     if(panel.scrollWidth>panel.clientWidth+1)issues.push([title,'overflow',panel.scrollWidth-panel.clientWidth])
     for(const n of nodes('#panel button,#panel a').filter(shown)){
       if(n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+2)issues.push([title,'overflow',n.innerText])
       if(!n.innerText.trim()&&!n.getAttribute('aria-label'))issues.push([title,'missing accessible name'])
       if(n.tagName==='A'&&/undefined|null|#undefined/.test(n.href))issues.push([title,'invalid link',n.href])
     }
   }
   const own=(buttons,filter=()=>true)=>{
     api.destinations.length=0;api.trial=true
     for(const b of buttons)b.click()
     api.trial=false
     return api.destinations.filter(filter).map(([id,i])=>id+'/'+i)
   }
   for(const p of sites){
     const {id}=p,frames=views(id)
     api.go(id,0)
     ui.near(id);drawer('near '+p.name)
     const list=nodes('#panelBody .smallList button')
     const targets=own(list)
     for(let i=0;i<frames.length;i++)if(!targets.includes(id+'/'+i))issues.push([p.name,i,'missing view'])
     if(targets.length!==frames.length)issues.push([p.name,'bad total',targets.length,frames.length])
     links+=list.length;ui.close()
     for(let i=0;i<frames.length;i++){
       api.go(id,i)
       ui.details()
       drawer(p.name+'/'+i);articles++
       ui.close()
       const buttons=nodes('#views button')
       const labels=buttons.map(n=>n.innerText.trim())
       if(new Set(labels).size!==labels.length)issues.push([id,i,'duplicate action',labels])
       api.trial=true
       for(const b of buttons){
         b.click()
         if(query('#panel').open)ui.close()
         allButtons++
       }
       api.trial=false
     }
   }
   let reports={}
   const checkMenu=(n,open,selector,expected=null)=>{
     ui.close();open();drawer(n)
     const count=nodes(selector).length
     reports[n]=count
     if(expected!=null&&expected!==count)issues.push([n,count,expected])
   }
   checkMenu('city',()=>ui.guide(),'#panelBody .choice',route.length)
   checkMenu('side',()=>ui.more(),'#panelBody .sides button',places.length-route.length)
   checkMenu('plaque',()=>ui.album(),'#panelBody .sides button',boards.length)
   checkMenu('deity',()=>ui.album('lion'),'#panelBody .sides button')
   checkMenu('bronze',()=>ui.album('vessel'),'#panelBody .sides button')
   checkMenu('rooms',()=>ui.album('room'),'#panelBody .sides button')
   checkMenu('garden',()=>ui.gardenMenu(),'#panelBody .sides button')
   checkMenu('drains',()=>ui.drainage(),'#panelBody .sides button',rainStops.length)
   checkMenu('eaves',()=>ui.corners(),'#panelBody .sides button',roofStops.length)
   checkMenu('stone',()=>ui.collection('stone'),'#panelBody .sides button')
   checkMenu('trees',()=>ui.collection('garden'),'#panelBody .sides button')
   checkMenu('craft',()=>ui.craft(),'#panelBody .sides button')
   checkMenu('flanks',()=>ui.flankMenu(),'#panelBody button',33)
   checkMenu('help',()=>ui.help(),'#panelBody .terms dd')
   ui.close()
   return {places:places.length,walk:sites.filter(p=>walkable(p.id)).length,frames:total,links,articles,allButtons,reports,issues}
 }
 Object.assign(window,{api,ui,sites,total,grid,catalogue,testRect})
 api.go(3,0)
 await document.fonts.ready
 return {sites:places.length,frames:total}
}
"""
def fixture(p,base):
    src=(DIST/'index.html').read_text(encoding='utf-8')
    body=src[src.index('<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" class="symbols"'):]
    markup='<!doctype html><html lang=zh-CN><head><title>UI tests</title><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel=stylesheet href=style.css><style>#loading{display:none!important}#view{background:linear-gradient(#84aabf,#9b4e37 58%,#888)}</style></head><body class=ready>'+body
    p.route('**/test.html',lambda r:r.fulfill(status=200,content_type='text/html; charset=utf-8',body=markup))
    p.goto(base+'test.html')
    return p.evaluate(SETUP)

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('root',nargs='?',type=pathlib.Path,default=pathlib.Path.cwd())
    args.add_argument('--browser',default=os.environ.get('PALACE_BROWSER') or shutil.which('chromium'))
    args.add_argument('--output',type=pathlib.Path,default=pathlib.Path('navigation-report.json'))
    args.add_argument('--quick',action='store_true',help='Smoke test three sizes without auditing every article')
    opt=args.parse_args()
    DIST=opt.root/'dist' if (opt.root/'dist/index.html').is_file() else opt.root
    if not (DIST/'interface.js').is_file():args.error('Expected interface.js and index.html at root or dist/')
    report=dict(errors=[],grids=[])
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Local,directory=str(DIST.resolve())))
    BASE='http://127.0.0.1:%d/'%srv.server_port
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            b=pw.chromium.launch(headless=True,executable_path=opt.browser,args=['--disable-dev-shm-usage','--disable-background-networking'])
            p=newpage(b,390,844,report['errors'])
            if not opt.quick:
                report['catalogue']=p.evaluate('catalogue()')
                print('catalogue',report['catalogue'],flush=True)
            touch=True
            for size in (['320x568','568x320','1366x768'] if opt.quick else SIZES):
                w,h=map(int,size.split('x'))
                if (w<860)!=touch:
                    p.close()
                    touch=w<860
                    p=newpage(b,w,h,report['errors'],touch)
                p.set_viewport_size(dict(width=w,height=h))
                p.evaluate('()=>document.fonts.ready')
                row=p.evaluate('all=>grid(all)',not opt.quick)
                report['grids'].append(row)
                print(size,row['checks'],len(row['errors']),'issues',flush=True)
            b.close()
    finally:
        srv.shutdown()
        srv.server_close()
    opt.output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    if report['errors'] or report.get('catalogue',{}).get('issues') or any(r['errors'] for r in report['grids']):
        raise SystemExit(1)
