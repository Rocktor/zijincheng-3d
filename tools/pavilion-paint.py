"""Export actual painted layers for bridge pavilion entry meshes.
Uses the same material generator and font setup as tools/swatches.py.
Writes only the local authoring data file. Run at authoring time.
"""
from pathlib import Path
import os, sys, json, threading, base64, hashlib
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
      const {textures}=await import('./materials.js'),{letters,layer}=await import('./tablet.js')
      const {flanks}=await import('./court-plan.js')
      const {inscription}=await import('./inscription.js'),{ceramicRelief}=await import('./screen.js')
      const [stone,tiles]=await Promise.all([inscription(),ceramicRelief(),letters(),document.fonts.load('48px Brush','太和殿'),document.fonts.load('48px Kai','紫禁城宮門')])
      const raw=textures(stone,tiles)

      const old=await createImageBitmap(await(await fetch('./assets/swatch.webp')).blob())
      function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true,alpha:false})}
      function picture(ctx,quality){return ctx.canvas.toDataURL('image/webp',quality).split(',')[1]}
      const base=canvas(256,256)
      const oldSize=old.width/16
      const rows=Math.ceil(raw.length/16)
      const sheet=(ids,size,quality)=>{
        const out=canvas(size*16,rows*size)
        out.fillStyle='#f8f7f4';out.fillRect(0,0,size*16,rows*size)
        out.imageSmoothingQuality='high'
        for(const i of ids){
          const x=i%16,y=i>>4
          if(i>=201&&i<=210||i>=220&&i<=232||size===64&&[76,77,161,163].includes(i)&&raw[i]){
            const tile=raw[i]
            if(!tile)throw Error('Missing pavilion paint '+i)
            base.putImageData(new ImageData(new Uint8ClampedArray(tile.buffer,tile.byteOffset,tile.byteLength),256,256),0,0)
            out.drawImage(base.canvas,x*size,y*size,size,size)
          }else if(i<old.width/oldSize*old.height/oldSize){
            out.drawImage(old,x*oldSize,y*oldSize,oldSize,oldSize,x*size,y*size,size,size)
          }
        }
        return [ids,picture(out,quality)]
      }
      const bank={a40_70:sheet(Array.from({length:rows*16},(_,i)=>i),40,.70)}
      for(const east of [false,true]){
        const tiles=east?[202,203,204,205,209,210]:[201,208,210]
        const sides=[1,3,4,5,6,12,15,17,24,26,27,67,98,206,207]
        for(const n of [40,64,128]){
          for(const q of n===128?[.62,.45]:[.7]){
            const extra=n===40?[0,7,14,21,23,31,130,131,132,133,134]:n===64?[0,2,7,14,21,31,76,77,130,161,163]:[]
            const ids=[...sides,...tiles,...extra].sort((a,b)=>a-b)
            if(n===40)bank[(east?'c':'b')+'40_70']=sheet([...new Set([...ids,2,76,77,161,163,east?211:118])].sort((a,b)=>a-b),n,q)
            bank[(east?'e':'w')+n+'_'+Math.round(q*100)]=sheet(ids,n,q)
          }
        }
      }
      // The four court gate signs have separate high-resolution cards.
      // Their material IDs still belong to the sheet coverage test. Keep
      // the same tile size and positions, reserving more detail for the
      // surrounding gates than the generic pavilion fallback. A future
      // unlisted material forces the existing full-sheet fallback.
      const cards=flanks.map(({sign})=>layer(sign))
      bank.a40_94=sheet([0,1,2,3,4,5,6,7,8,12,15,16,17,18,19,21,23,24,26,27,67,130,132,159,160,...cards],40,.94)
      // Tianyi Gate also supplies the garden's ground-level entrance.
      bank.tianyi=sheet([0,1,2,3,4,5,6,7,12,15,17,18,19,21,22,24,26,27,31,64,67,68,110,130,132],40,.70)
      // Garden courtyard palettes use the same 16-column layout as
      // the common one. Omit tiles the four small roofs cannot reference.
      bank.a40_69=sheet([0,1,3,4,5,6,12,14,15,17,21,24,27,31,67,74,77,130,132,161,206,214],40,.69)
      bank.a40_68=sheet([0,1,3,4,5,6,12,15,21,24,27,31,67,77,130,132,161,163,202,203,204,205,206,209,210,215,216],40,.68)
      // The circular pavilions use different phoenix paintings and a cut grille.
      for(const E of [false,true])for(const n of [40,64,96,128]){
        const ids=[0,1,2,3,4,5,6,7,10,11,12,15,17,20,23,24,26,27,30,31,67,68,71,72,73,74,75,76,77,92,93,95,98,130,132,153,156,157,161,164,177,201,206,207,208,209,210,21,212,213,220+Number(E),222,223]
        if(n===40)bank[(E?'s':'q')+n+'_68']=sheet(ids,n,.68)
        else bank[(E?'s':'q')+n+'_64']=sheet([0,6,12,74,77,149,201,E?209:208,220+Number(E)],n,.64)
      }
      return bank
    }""")
    b.close()
srv.shutdown()
file=base/'palettes.json'
palettes=json.loads(file.read_text())
digest=hashlib.sha256((dist/'assets/swatch.webp').read_bytes()).hexdigest()[:12]
assert palettes['sha']==digest,'Generate the standard palette banks before painting the pavilions.'
bank=[p for p in palettes['bank'] if len(p)==2]
if '--gates-only' in sys.argv:
    # Replacing just this bank leaves every unrelated painted tile intact.
    bank=[p for p in palettes['bank'] if len(p)==2 or p[2]!='a40_94']
    data={'a40_94':data['a40_94']}
for key in sorted(data,key=lambda k:-len(data[k][1])):
    print(key,len(base64.b64decode(data[key][1])))
    bank.append(data[key]+[key])
palettes['bank']=bank
file.write_text(json.dumps(palettes,separators=(',',':'))+'\n')
