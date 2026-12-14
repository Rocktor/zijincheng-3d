"""Optional refresh after editing the artwork, independent of the runtime.
python3 tools/swatches.py (requires Playwright Chromium or CHROME=/path/to/chromium).
No network access beyond a temporary loopback static server.
"""
from pathlib import Path
import os, json, threading, base64, argparse, subprocess
from urllib.parse import urlparse
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
dist=base.parent/'dist'
if not dist.is_dir():dist=base.parent
class Site(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=dist,**kw)
    def do_GET(self):
        if self.path=='/':
            self.send_response(200)
            self.send_header('Content-Type','text/html')
            self.end_headers()
            self.wfile.write(b'<meta charset="utf-8"><style>@font-face{font-family:Brush;src:url(./brush.ttf)}@font-face{font-family:Kai;src:url(./kai.ttf)}</style>')
        else:super().do_GET()
    def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Site)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path=os.getenv('CHROME'),args=['--disable-dev-shm-usage'])
    page=b.new_page()
    page.goto('http://127.0.0.1:%d/'%srv.server_port)
    data=page.evaluate("""async()=>{
      const {textures}=await import('./materials.js'),{layer,letters,signs,paintBoard}=await import('./tablet.js')
      const {inscription}=await import('./inscription.js'),{ceramicRelief,glazeTile}=await import('./screen.js')
      const {Mesh,M}=await import('./geometry.js')
      const [stone,tiles]=await Promise.all([inscription(),ceramicRelief(),letters(),document.fonts.load('48px Brush','太和殿'),document.fonts.load('48px Kai','紫禁城宮門')])
      const raw=textures(stone,tiles),cards={}
      // Store only the displacement of the coarse vertices, evaluated by
      // the same shader-independent geometry function as the detailed wall.
      cards.height=Array.from({length:9},(_,i)=>{
        const g=new Mesh();glazeTile(g,i,0)
        const pts=g.finish(),depth=new Uint8Array(pts.length/7)
        for(let j=0;j<pts.length;j+=7)depth[j/7]=Math.round(pts[j+2]*1000)+20
        return btoa(String.fromCharCode(...depth))
      })
      function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true,alpha:false})}
      function picture(ctx,quality){return ctx.canvas.toDataURL('image/webp',quality).split(',')[1]}
      const ctx=canvas(256,256),size=40,W=16,H=Math.ceil(raw.length/W),sheet=canvas(size*W,size*H)
      const plaques=new Set(signs.map((v,i)=>v&&layer(i)))
      const wall=canvas(3*128,3*128),far=canvas(72,72*14)
      far.imageSmoothingQuality='high'
      sheet.fillStyle='#f8f7f4';sheet.fillRect(0,0,sheet.canvas.width,sheet.canvas.height)
      sheet.imageSmoothingQuality='high';wall.imageSmoothingQuality='high'
      for (const [i,p] of raw.entries()){
        if(!p)continue
        ctx.putImageData(new ImageData(new Uint8ClampedArray(p.buffer,p.byteOffset,p.byteLength),256,256),0,0)
        if(plaques.has(i))cards[i]=picture(ctx,.85)
        if(i>=100&&i<109){
          const idx=i-100
          wall.drawImage(ctx.canvas,idx%3*128,Math.floor(idx/3)*128,128,128)
        }
        if(i>=79&&i<=83||i>=100&&i<109)far.drawImage(ctx.canvas,0,(i>=100?i-95:i-79)*72,72,72)
        if([79,80,81,82,83,1,3,4,5,6,7,8,9,10,13,14,15,16,17,18,19,21,22,23,24,27,29,67,69,73,74,75,76,77,93,94,146,147,150,153,154,155,156,157,158,159,160,161,162,163,164,173,174,175,176,178,179,180,181,182].includes(i))sheet.drawImage(ctx.canvas,i%W*size,Math.floor(i/W)*size,size,size)
      }
      // Match the vertically compressed bracket stack of the coarse beam material.
      const tower=canvas(120,120)
      for(const [idx,y,h,reps] of [[23,0,12,3],[7,12,22,2],[24,34,45,4],[7,79,41,1]]){
        const p=raw[idx]
        ctx.putImageData(new ImageData(new Uint8ClampedArray(p.buffer,p.byteOffset,p.byteLength),256,256),0,0)
        for(let i=0;i<reps;i++)tower.drawImage(ctx.canvas,i*120/reps,y,120/reps,h)
      }
      for(let i=0;i<10;i++){
        tower.fillStyle='#8c3525';tower.fillRect(i*12+2,35,8,42)
        for(let j=0;j<4;j++){tower.fillStyle=j%2?'#225c50':'#497068';tower.fillRect(i*12+j,36+j*10,12-j*2,5)}
      }
      sheet.drawImage(tower.canvas,7*size,0,size,size)
      const slabs=canvas(256,1280)
      for(const [i,p] of stone.entries())slabs.putImageData(new ImageData(new Uint8ClampedArray(p.buffer),256,256),0,i*256)
      const sky=await createImageBitmap(await(await fetch('./assets/sky.webp')).blob(),{resizeWidth:512,resizeHeight:256,resizeQuality:'high'})
      const upper=canvas(512,128);upper.drawImage(sky,0,0)
      cards.wall=picture(wall,.72)
      const {plateInk}=await import('./brush.js')
      const qian=canvas(512,512)
      qian.fillStyle='#40291a';qian.fillRect(0,0,512,512)
      paintBoard(ctx,37)
      qian.imageSmoothingQuality='high'
      qian.drawImage(ctx.canvas,128,6,256,87)
      plateInk(qian,305,128,6,256,87)
      plateInk(qian,304,126,99,260,50)
      for(const [j,x] of [4,451,65,390].entries())plateInk(qian,300+j,x,6,57,500)
      const qImage=await createImageBitmap(await(await fetch('./assets/qian-screen.webp')).blob())
      qian.drawImage(qImage,127,156,256,256)
      qImage.close()
      const halls={qian:{image:picture(qian,.87)}}
      for(const [id,name,key,tablet] of [[3,'taihe',306,36],[4,'zhonghe',309,38],[5,'baohe',312,39]]){
        const leaf=canvas(512,512)
        leaf.fillStyle='#795334'
        leaf.fillRect(0,0,512,512)
        leaf.imageSmoothingQuality='high'
        if(id===3){
          const base=await createImageBitmap(await(await fetch('./assets/hall-preview.webp')).blob())
          leaf.drawImage(base,0,0,382,512)
          base.close()
        }else{
          paintBoard(ctx,tablet)
          leaf.drawImage(ctx.canvas,4,4,375,137)
          const carvings=await createImageBitmap(await(await fetch('./assets/harmony-relief.webp')).blob())
          leaf.drawImage(carvings,6,146,364,364)
          carvings.close()
          if(id===4){
            // The upper 38% is the Zhonghe crown, woodwork and silk.
            // Reuse the unused lower area for this room's carpet and
            // paper lights. No extra file or second preview transfer.
            leaf.fillStyle='#835733';leaf.fillRect(4,289,373,223)
            const repeat=(m,x,y,w,h,u,v)=>{
              const a=raw[m]
              ctx.putImageData(new ImageData(new Uint8ClampedArray(a.buffer,a.byteOffset,a.byteLength),256,256),0,0)
              leaf.save()
              leaf.beginPath();leaf.rect(x,y,w,h);leaf.clip()
              for(let i=0;i<u;i++)for(let j=0;j<v;j++)
                leaf.drawImage(ctx.canvas,x+w*i/u,y+h*j/v,w/u,h/v)
              leaf.restore()
            }
            repeat(M.zhongheRug,6,294,205,205,1,1)
            repeat(M.zhonghePaper,219,294,150,154,1.5,2.04)
            repeat(M.zhongheLight,219,455,150,48,1.85,.39)
          }
        }
        for(let j=0;j<2;j++)plateInk(leaf,key+j,387+63*j,6,57,500)
        halls[name]={image:picture(leaf,id===3?.706:id===4?.729:.873)}
      }
      // Preserve RGB triplets from the perspectively corrected museum inscription.
      const north=slabs.canvas.toDataURL('image/png').split(',')[1]
      return {halls,far:picture(far,.74),sheet:picture(sheet,.65),sky:picture(upper,.68),cards,north}
    }""")
    b.close()
srv.shutdown()
# Rebuild just the new inscriptions when adding more than one external
# board at a stop. Do not disturb hand-processed plates of other rooms.
parser=argparse.ArgumentParser()
subset=parser.add_mutually_exclusive_group()
subset.add_argument('--tablets',type=int,nargs='+',help='List of rendering layer IDs')
subset.add_argument('--revised',action='store_true',help='Regenerate all 38 individually redrawn title layers and their fingerprints')
parser.add_argument('--halls',action='store_true')
parser.add_argument('--zhonghe',action='store_true',help='Rebuild only the Zhonghe entry art')
args=parser.parse_args()
if args.halls or args.zhonghe:
    file=base/'inlays.json'
    old=json.loads(file.read_text())
    for key,art in data['halls'].items():
        if args.zhonghe and key!='zhonghe':continue
        blob=base64.b64decode(art['image'])
        assert blob[8:12]==b'WEBP'
        old[key]=art
        print(key,len(blob))
    file.write_text(json.dumps(old,separators=(',',':'))+'\n')
    raise SystemExit(0)
if args.revised:
    script="""import {revised} from './tools/letter-sources.mjs'
    import {layer} from './tablet.js'
    console.log(JSON.stringify([...revised].map(layer)))"""
    args.tablets=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=base.parent))
if args.tablets:
    file=base/'swatches.json'
    old=json.loads(file.read_text())
    for key in map(str,args.tablets):
        blob=base64.b64decode(data['cards'][key])
        assert blob[8:12]==b'WEBP'
        old[key]=data['cards'][key]
        print(key,len(blob))
    file.write_text(json.dumps(old,separators=(',',':'))+'\n')
    if args.revised:
        subprocess.run(['node','tools/check-tablet-ink.mjs','--refresh'],check=True,cwd=base.parent)
    raise SystemExit(0)
for key,name in [('far','distance'),('sheet','swatch'),('sky','horizon')]:
    d=base64.b64decode(data[key]);assert d[8:12]==b'WEBP'
    (dist/'assets'/(name+'.webp')).write_bytes(d)
    print(name,len(d))
north=base64.b64decode(data['north']);(dist/'assets'/'north.png').write_bytes(north)
print('north',len(north))
(base/'swatches.json').write_text(json.dumps(data['cards'],separators=(',',':'))+'\n')
print('swatches.json',len(json.dumps(data['cards'])))
