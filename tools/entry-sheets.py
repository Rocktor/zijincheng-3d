"""Refresh ordinary outdoor entry tiles, after a normal site build.

CHROME=/path/to/chromium python3 tools/entry-sheets.py --record /tmp/entry-audit.json
npm run build
python3 tools/entry-sheets.py --check /tmp/entry-audit.json

The optional comparisons use the packets currently on disk. No external HTTP.
The generator only updates its own rows in tools/palettes.json. A packet whose
material set changes falls back to normal selection until the next refresh.
"""
from pathlib import Path
import os, json, threading, base64, argparse, gzip, hashlib, struct
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

base=Path(__file__).resolve().parent
dist=base.parent/'dist'
if not (dist/'assets').is_dir():dist=base.parent
parser=argparse.ArgumentParser()
group=parser.add_mutually_exclusive_group()
group.add_argument('--record',type=Path)
group.add_argument('--check',type=Path)
args=parser.parse_args()

def digest(data):return hashlib.sha256(data).hexdigest()
def signature(row):return digest(base64.b64decode(row[1]))[:12]
def compact(obj):return json.dumps(obj,separators=(',',':'))
def require(condition,error):
    if not condition:raise SystemExit(error)

original=(dist/'assets/swatch.webp').read_bytes()
file=base/'palettes.json'
palettes=json.loads(file.read_text())
require(palettes['sha']==digest(original)[:12],'Refresh the primary palettes first.')
old=palettes.pop('entrySheets',{})
master=[row for row in palettes['bank'] if len(row)!=2 or signature(row) not in old]
protected={n:digest((base/n).read_bytes()) for n in ['swatches.json','inlays.json']if (base/n).exists()}
protected['otherPalettes']=digest(compact(master).encode())
protected['swatch']=digest(original)
snap={'protected':protected,'entries':{}}
entries={}
for f in sorted((dist/'assets').glob('entry*.bin')):
    key=f.stem[5:]
    raw=f.read_bytes()
    b=gzip.decompress(raw)
    n,m=struct.unpack_from('<II',b,16)
    start=24+6*m+9*n
    ids=sorted(set(b[start:start+n]))
    mask=','.join(map(str,ids))
    art,cam,_,length=struct.unpack_from('<IIBI',b,-13)
    end=len(b)-13-cam
    begin=end-length
    sky=begin-(start+3*n+art)
    texture=b[begin:end]
    token=digest(texture)[:12]
    # Interior and custom banks retain priority, even if they happen to
    # contain exactly the same material IDs as an ordinary court.
    eligible=sky>0 and not key.endswith('i') and (texture==original or old.get(token,{}).get(key)==mask)
    if eligible:entries[key]=ids
    # Preserve the entire geometry, all artwork, sky, routes and all fields
    # except the colour sheet bytes themselves and their four-byte length.
    snap['entries'][key]=[digest(raw),len(raw),digest(b[:begin]+b[end:-4]),token,mask,eligible]
require(entries,'Build the current model before refreshing the entry palettes.')

if args.check:
    ref=json.loads(args.check.read_text())
    require(protected==ref['protected'],'Other artwork or palette entries changed')
    require(snap['entries'].keys()==ref['entries'].keys(),'Rebuild the comparison after changing the entry set')
    changed=saved=0
    for key,(sha,size,rest,token,mask,eligible) in snap['entries'].items():
        before=ref['entries'][key]
        require(rest==before[2],'Geometry, route, lighting or artwork changed: '+key)
        if sha==before[0]:continue
        require(before[5] and eligible and old.get(token,{}).get(key)==mask,'Unexpected palette replacement: '+key)
        if before[3]==digest(original)[:12]:require(size<before[1],'No saving: '+key)
        changed+=1
        saved+=before[1]-size
    print(compact({'packets':len(snap['entries']),'changed':changed,'bytesSaved':saved}))
    raise SystemExit(0)

from playwright.sync_api import sync_playwright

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
    data=page.evaluate("""async entries=>{
      const {textures}=await import('./materials.js'),{letters}=await import('./tablet.js')
      const {inscription}=await import('./inscription.js'),{ceramicRelief}=await import('./screen.js')
      const [stone,tiles]=await Promise.all([inscription(),ceramicRelief(),letters(),document.fonts.load('48px Brush','太和殿'),document.fonts.load('48px Kai','紫禁城宮門')])
      const raw=textures(stone,tiles)
      function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true,alpha:false})}
      function picture(ctx,quality){return ctx.canvas.toDataURL('image/webp',quality).split(',')[1]}
      const ctx=canvas(256,256),size=40,W=16,H=Math.ceil(raw.length/W),sheet=canvas(size*W,size*H)
      sheet.fillStyle='#f8f7f4';sheet.fillRect(0,0,sheet.canvas.width,sheet.canvas.height)
      sheet.imageSmoothingQuality='high'
      const painted=new Set([79,80,81,82,83,1,3,4,5,6,7,8,9,10,13,14,15,16,17,18,19,21,22,23,24,27,29,67,69,73,74,75,76,77,93,94,146,147,150,153,154,155,156,157,158,159,160,161,162,163,164,173,174,175,176,178,179,180,181,182])
      for (const [i,p] of raw.entries()){
        if(!p)continue
        ctx.putImageData(new ImageData(new Uint8ClampedArray(p.buffer,p.byteOffset,p.byteLength),256,256),0,0)
        if(painted.has(i))sheet.drawImage(ctx.canvas,i%W*size,Math.floor(i/W)*size,size,size)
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
      {
        // Encode the same uncompressed painted tiles as swatch.webp, at
        // their original offsets. Never recompress the already lossy swatch.
        const old=await createImageBitmap(await(await fetch('./assets/swatch.webp')).blob())
        if(old.width!==W*size||old.height%size||old.height>H*size)throw Error('Unrecognized tile sheet dimensions')
        const rows=old.height/size
        const groups=[]
        for(const [id,ids] of Object.entries(entries)){
          if(ids.some(i=>i>=W*rows))continue
          groups.push({ids:new Set(ids),tiles:new Set(ids.filter(k=>painted.has(k))),members:[id]})
        }
        // Bound the authoring bank by merging the sets of tiles with the
        // smallest total increase in material references across entrances.
        while(groups.length>1){
          let best=Infinity,first,second
          for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){
            const x=groups[a],y=groups[b]
            let cost=0
            for(const m of x.tiles)if(!y.tiles.has(m))cost+=y.members.length
            for(const m of y.tiles)if(!x.tiles.has(m))cost+=x.members.length
            if(cost<best){best=cost;first=a;second=b}
          }
          if(best>0&&groups.length<=19)break
          const x=groups[first],y=groups.splice(second,1)[0]
          for(const m of y.ids)x.ids.add(m)
          for(const m of y.tiles)x.tiles.add(m)
          x.members.push(...y.members)
        }
        const w=old.width,h=old.height,ref=sheet.getImageData(0,0,w,h).data
        const work=canvas(w,h),test=canvas(w,h)
        const read=image=>{test.drawImage(image,0,0);return test.getImageData(0,0,w,h).data}
        const prior=read(old)
        old.close()
        const bank=[]
        for(const {ids,tiles,members} of groups){
          work.fillStyle='#f8f7f4';work.fillRect(0,0,w,h)
          for(const m of tiles){
            const x=m%W*size,y=Math.floor(m/W)*size
            work.drawImage(sheet.canvas,x,y,size,size,x,y,size,size)
          }
          function score(v,use=ids){
            let sum=0,squared=0,net=0,q=0
            for(const m of use)for(let y=0;y<size;y++){
              let n=4*((Math.floor(m/W)*size+y)*w+m%W*size)
              for(let x=0;x<size;x++,n+=4)for(let k=0;k<3;k++){
                const d=v[n+k]-ref[n+k]
                sum+=Math.abs(d);squared+=d*d;net+=d;q++
              }
            }
            return [sum/q,10*Math.log10(q*255*255/Math.max(.001,squared)),net/q]
          }
          const baseline=score(prior),variants=[]
          for(const quality of [.73,.77,.81,.85,.90]){
            const b=picture(work,quality)
            const blob=await(await fetch('data:image/webp;base64,'+b)).blob()
            const candidate=await createImageBitmap(blob)
            const pixels=read(candidate),measure=score(pixels)
            candidate.close()
            variants.push([quality,blob.size,...measure])
            if(measure[0]<=baseline[0]&&measure[1]>=baseline[1]+.7&&members.every(id=>{
              const a=score(prior,entries[id]),b=score(pixels,entries[id])
              return b[0]<=a[0]&&b[1]>=a[1]
            })){
              bank.push({keys:[...ids].sort((a,b)=>a-b),b,baseline,members,variants})
              break
            }
          }
        }
        return bank
      }
    }""",entries)
    b.close()
srv.shutdown()
chosen=[v for v in data if len(base64.b64decode(v['b']))<len(original)]
require(chosen,'No smaller eligible variants')
index={}
next_bank=list(master)
known={signature(v) for v in master}
for row in chosen:
    bank=[row['keys'],row.pop('b')]
    token=signature(bank)
    # Never reclassify a hand-curated or pre-existing tile as an ordinary one.
    if token in known:continue
    if token not in index:
        next_bank.append(bank)
        index[token]={}
    for key in row['members']:
        index[token][key]=','.join(map(str,entries[key]))
    print(compact(row))
require(index,'No independent variants')
palettes['bank']=next_bank
palettes['entrySheets']=index
if args.record:args.record.write_text(compact(snap)+'\n')
file.write_text(compact(palettes)+'\n')

