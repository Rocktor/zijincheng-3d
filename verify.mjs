import {layoutText} from './layout-packet.js'
import {packLayout} from './tools/layout-pack.mjs'
import {decodeLetters} from './tablet.js'
import {dragonView,positions as wallDragons,WX,WZ,wallAngle} from './screen.js'
import {fall,streams} from './rain.js'
import {hero,spouts,mouth,rainStops} from './dragon.js'
// Run with npm test. This suite does not access a network or an external browser.
import {strict as assert} from 'node:assert'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {build} from './model.js'
import {camera,raycast} from './scene.js'
import {entry,places,city,route,sourceLink} from './atlas.js'
import {axisData,framePlan,innerGrid} from './frames.js'
import {panorama,panoUrl,photographs} from './viewsources.js'
import {aim,views,subject,jumpTo,vessels,looks,registry,stabilize,roofStops,roofIndex,crest,rainStopIndex} from './shots.js'
import {M} from './geometry.js'
import {Pedestrian,landings,walks,nextWalk,walkable} from './walk.js'
import {seatDimensions} from './seat.js'
import {TW,TH,tiles} from './domains.js'
import {mindAxes} from './mind.js'
import {natureAxes,porticoAxes,openings} from './nature.js'
import {gateRows,doorWidths,pegs,studs} from './nature-gate.js'
import {taihe,taiheGrid,taiheAxes} from './halls.js'
import {procession} from './figures.js'
import {floorH} from './stone.js'
import {spans} from './terrain.js'
import {exhibits,nearestExhibit} from './exhibits.js'
import {Raster} from './raster.js'
import {signs} from './materials.js'
import {grab as eyeGrip,track as moveGrip,confine as stayInside,rooms as roomRanges,slide as slideFrame,angleDelta as twistAngle,pair as twoContacts} from './glide.js'
import {installControls,Steering} from './controls.js'
const get=name=>readFileSync(name,'utf8')
const html=get('index.html'),letters=new Set(get('tools/characters.txt'))
// The first view must be a decodable indexed 3D model. Read every
// reference, not just the first triangle or the screenshot of one route.
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {rainView as defaultRain} from './shots.js'
// Check the launch payload against the individual fallbacks, including
// lettering, all packed map channels and the exact current site layout.
{
 const file='assets/prelude.bin',z=readFileSync(''+file)
 const key=createHash('sha256').update(z).digest('hex').slice(0,12)
 assert.ok(html.includes(file+'?v='+key),'Stale launch URL')
 const list=['assets/paint.js','assets/folio.bin','plan.json','style.css','assets/base.webp','assets/sky-base.webp','assets/evening-base.webp']
 const expected=createHash('sha256').update(readFileSync('assets/paint.js')).digest('hex')
 assert.ok(html.includes(expected),'Stale painting worker signature')
 const src=gunzipSync(z)
 assert.equal(src.toString('ascii',0,4),'PZ03')
 for(const input of ['["御花园", 0.00,-0.0,200.1,6000000000,1.2300,1e-4,16778896,-321,0.2321]', '{"1":123.4,"庄[-4.39]":"1234"}']){
   assert.equal(layoutText(packLayout(input)),input)
 }
 assert.throws(()=>layoutText(packLayout('[29.1,111]').subarray(0,14)))
 let pos=4+list.length*4
 for(const [i,f] of list.entries()){
   const n=src.readUInt32LE(4+i*4)
   assert.ok(n>0&&n<=4e6&&pos+n<=src.length,'Bad size '+f)
   const stream=src.subarray(pos,pos+n)
   const actual=f==='plan.json'?Buffer.from(layoutText(stream)):stream
   assert.ok(actual.equals(readFileSync(f)),'Launch payload changed '+f)
   pos+=n
 }
 assert.equal(pos,src.length,'Unexpected trailing launch data')
 console.log('Launch packet verified against '+list.length+' originals, '+z.length+' bytes')
}
{
 const packs=readdirSync('assets').filter(s=>/^entry-?\d+[a-z]?\.bin$/.test(s))
 const paths=new Set()
 let total=0
 for(const f of packs){
   const z=readFileSync('assets/'+f)
   assert.ok(z.length<=100*1024,'Opening pack size '+f+': '+z.length)
   const hash=createHash('sha256').update(z).digest('hex').slice(0,12)
   assert.ok(html.includes(hash),'Orphan or stale opening mesh '+f)
   const d=gunzipSync(z),n=d.readUInt32LE(16),m=d.readUInt32LE(20)
   const span=24+6*m,end=span+12*n
   assert.ok(n%3===0&&n>=3&&n<=2000000&&m>0&&m<=65536&&d.length>=end,f)
   assert.ok(d.readUInt16LE(12)>0&&[0,4,8].every(i=>Number.isFinite(d.readFloatLE(i))),f)
   let index=0,fresh=0
   for(let i=0;i<n;i++){
     const v=d[span+i]|d[span+i+n]<<8
     index=(index+((v>>>1)^-(v&1)))&65535
     if(index===fresh)fresh++
     if(index>=fresh||index>=m)throw Error('Invalid position reference '+f)
   }
   assert.equal(fresh,m,f)
   const ink=({'entry17b.bin':190,'entry17j.bin':191,'entry45.bin':63,'entry45c.bin':185,'entry45y.bin':186,'entry45f.bin':187,'entry63.bin':233,'entry64.bin':234,'entry65.bin':235,'entry66.bin':236})[f]
   if(ink){
     assert.ok(d.length>end+2048,'First frame text missing from '+f)
     assert.equal(d.readUInt16LE(14),ink,'Mismatched gate plaque '+f)
   }
   if(d.length>end)assert.equal(d.subarray(end+8,end+12).toString(),'WEBP',f)
   total+=n
   paths.add(f)
 }
 for(const p of [...places,city])assert.ok(paths.has('entry'+p.id+'.bin'),p.name)
 for(const id of ['3i','3d','3c','3f','21i','21h','38p','38l','2j','2k','19i','19u','19t','47j','47k','47w','47e','47v','45c','45y','45f','17b','17j','0n','11n','12n','13n','44m','44a','44d','44x','44l','44y','44o'])assert.ok(paths.has('entry'+id+'.bin'),id)
 console.log('Verified opening scenes',packs.length,'vertices',total)
}
// Check what the browser actually opens, independently of the route
// generator. No network, filesystem access or DOM in the script contexts.
import {Script,createContext} from 'node:vm'
import {gzipSync} from 'node:zlib'
{
 const root='https://example.invalid/palace/'
 const source=get('tools/first.mjs')
 const loader=html.match(/<!-- fast-open -->\s*<script>([\s\S]*?)<\/script>/)
 assert.ok(loader,'Missing inline entry dispatcher')
 const request=new Script(loader[1]),requests=[]
 const env=createContext({URL,AbortController,document:{body:{dataset:{}}},window:{},
   fetch(path){requests.push(path);return Promise.resolve({ok:true})}})
 const mesh=source.slice(source.indexOf('async function mesh(){'),source.indexOf('function renderer(gl)'))
 assert.ok(mesh.includes('getUint32'),'Missing browser entry decoder')
 const readEntry=new Script(`(async()=>{
   const {ceil}=Math
   let base,views,exact
   ${mesh}
   const [model,palette,sky]=await mesh()
   return {model,palette,sky,base,views}
 })()`)
 const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,12)
 const img=n=>readFileSync('assets/'+n+'.webp')
 const sky=img('horizon'),full=img('swatch')
 const palettes=JSON.parse(get('tools/palettes.json'))
 const banks=[{bytes:full}]
 if(palettes.sha===hash(full))for(const [keys,image] of palettes.bank)
   banks.push({bytes:Buffer.from(image,'base64'),used:new Set(keys)})
 const webp=(buf,label)=>{
   assert.ok(buf.length>=20&&buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP',label)
   assert.equal(buf.readUInt32LE(4)+8,buf.length,label)
   let offset=12,image=false
   while(offset<buf.length){
     const tag=buf.toString('ascii',offset,offset+4),n=buf.readUInt32LE(offset+4)
     if(tag==='VP8 '||tag==='VP8L')image=true
     offset+=8+n+(n&1)
   }
   assert.ok(offset===buf.length&&image,label)
 }
 const hashDigest=hash(full)
 const names=readdirSync('assets').filter(s=>/^entry-?\d+[a-z]?\.bin$/.test(s))
 const files=new Map(),seen=new Set(),used=new Set()
 let largest=0,lights=0,routes=0,links=0,records=0
 for(const file of names){
   const z=readFileSync('assets/'+file),d=gunzipSync(z)
   largest=Math.max(largest,z.length)
   const n=d.readUInt32LE(16),m=d.readUInt32LE(20),head=24+6*m,end=head+12*n
   const tail=d.length-13,art=end+d.readUInt32LE(tail)
   const meta=tail-d.readUInt32LE(tail+4),mode=d[tail+8],colors=meta-d.readUInt32LE(tail+9)
   assert.ok(mode<=3&&end<=art&&art<=colors&&colors<=meta&&meta<tail,'Invalid opening footer '+file)
   const chart=d.subarray(end,art),skyline=d.subarray(art,colors)
   if(chart.length)webp(chart,'Damaged artwork '+file)
   if(skyline.length)assert.ok(sky.equals(skyline),'Damaged sky '+file)
   const palette=colors===meta?full:d.subarray(colors,meta)
   webp(palette,'Damaged palette '+file)
   const bank=banks.find(t=>t.bytes.equals(palette))
   assert.ok(bank,'Unrecognized palette '+file)
   const scope=palettes.entrySheets?.[hash(palette)]
   if(scope){
     const mask=[...new Set(d.subarray(head+9*n,head+10*n))].sort((a,b)=>a-b).join()
     assert.ok(skyline.length&&!file.endsWith('i.bin')&&scope[file.slice(5,-4)]===mask,'Entry sheet mismatch '+file)
   }
   const rows=JSON.parse(d.toString('utf8',meta,tail)),ids=Object.keys(rows)
   assert.ok(ids.length&&ids.every(id=>Number.isInteger(+id)),file+' camera owners')
   const decoded=await readEntry.runInNewContext({
     opening:new Response(z),external:Promise.resolve(new Response(full)),Response,Blob,
     DecompressionStream,TextDecoder,createImageBitmap:blob=>blob,
     id:+ids[0],idx:0,num:'',inside:!skyline.length
   })
   assert.equal(JSON.stringify([decoded.base,decoded.views,...(decoded.model.ground?[decoded.model.ground]:[])]),JSON.stringify(rows[ids[0]]),file+' cameras')
   const {model}=decoded
   assert.equal(model.size,n,file)
   assert.equal(model.scale,d.readUInt16LE(12),file)
   assert.equal(model.card,d.readUInt16LE(14),file)
   assert.ok(d.subarray(0,12).equals(Buffer.from(model.pos.buffer,model.pos.byteOffset,12)),file)
   for(const [value,bytes] of [[model.picture,chart],[decoded.sky,skyline],[decoded.palette,palette]]){
     if(!bytes.length)assert.ok(!value,file)
     else assert.ok(value&&bytes.equals(Buffer.from(await value.arrayBuffer())),file+' texture offset')
   }
   // Independent reconstruction with the 16-bit position index stream.
   // Prediction is per referenced position, never per triangle or line.
   const pts=new Int16Array(m*3),ref=new Uint16Array(n),want=Buffer.alloc(n*16)
   for(let k=0;k<3;k++){
     let last=0
     for(let i=0;i<m;i++){
       const at=24+2*m*k+i,q=d[at]+256*d[at+m]
       last+=(q&1)?-(q+1)/2:q/2
       pts[3*i+k]=last
     }
   }
   let index=0
   for(let i=0;i<n;i++){
     const v=d[head+i]+256*d[head+i+n]
     index=(index+((v&1)?-(v+1)/2:v/2)+65536)%65536
     ref[i]=index
     for(let k=0;k<3;k++)want.writeInt16LE(pts[3*index+k],16*i+2*k)
   }
   for(let k=6;k<16;k++){
     const from=head+(k-4)*n
     const predicted=k===14?(mode&1):k===15?(mode&2):0
     if(!predicted){for(let i=0;i<n;i++)want[16*i+k]=d[from+i];continue}
     lights++
     const last=new Uint8Array(m)
     let p=from+Math.ceil(n/8)
     for(let i=0;i<n;i++){
       if(d[from+(i>>3)]&(1<<(i%8))){
         assert.ok(p<from+n&&last[ref[i]]!==d[p],file+' invalid light change')
         last[ref[i]]=d[p++]
       }
       want[16*i+k]=last[ref[i]]
     }
     if(n%8)assert.ok(!(d[from+(n>>3)]>>(n%8)),file+' light flag padding')
     assert.ok(!d.subarray(p,from+n).some(v=>v),file+' light payload padding')
   }
   assert.ok(want.equals(model.data),file+' browser geometry / lighting mismatch')
   if(bank.used)for(const k of new Set(d.subarray(head+9*n,head+10*n)))assert.ok(bank.used.has(k),file+' missing material '+k)
   files.set('./assets/'+file+'?v='+hash(z),{file,rows,sky:!!skyline.length,external:colors===meta})
   for(const [base,extra] of Object.values(rows))records+=Object.keys(extra).length
 }
 const round=v=>JSON.parse(JSON.stringify(v,(_,x)=>typeof x==='number'?Math.round(x*1e4)/1e4:x))
 const title={benren:'本仁殿',jiyi:'集义殿',chengguang:'承光门',yanhe:'延和门',jifu:'集福门'}
 for(const p of [...places,city]){
   const id=p.id,list=views(id)
   for(let i=0;i<list.length;i++){
     const v=list[i],alias=id===3&&i===23?'inside':v[10]?.slug
     const indoor=!!(v[10]?.a?.inside||['inside','room','motto'].includes(alias)||id===3&&i>=23&&i<=26)
     const exact=i>0&&(alias||id===35||id===3&&[1,2,3,4,14,15,19,21,22,23,24,25,26].includes(i)||i===1&&[0,1,2,4,5,7,8,9,11].includes(id))
     const candidates=[String(i)]
     if(alias)candidates.push(alias)
     if(i===0)candidates.push('')
     for(const key of candidates){
       const hash='#'+p.slug+(key?'/'+key:'')
       env.location=new URL(root+hash)
       requests.length=0
       request.runInContext(env)
       const {id:opened,idx,inside,name}=env.window.palaceOpening
       assert.equal(opened,id,hash);assert.equal(+idx,i,hash)
       assert.equal(inside,indoor,hash+' inside')
       assert.equal(name,(id===45||id===17)&&title[alias]||p.name,hash+' title')
       const asset=files.get(requests[0])
       assert.ok(asset&&asset.rows[id],hash+' missing versioned entry')
       assert.ok(inside||asset.sky,hash+' missing exterior sky')
       if(id===3&&[3,14,15,19].includes(i)){
         assert.ok(requests[0].includes('entry3h.bin?'),'Wrong eaves geometry '+hash)
         assert.ok(!asset.external,'No second texture for '+hash)
       }
       assert.equal(requests.length,asset.external?2:1,hash+' extra request')
       if(asset.external)assert.equal(requests[1],'./assets/swatch.webp?v='+hashDigest,hash)
       const [base,extra]=asset.rows[id]
       assert.deepEqual(base,round(list[0].slice(1,10)),hash+' base')
       if(exact||extra[i]){
         assert.deepEqual(extra[i],round(v.slice(1,10)),hash+' camera')
         used.add(asset.file+'/'+id+'/'+i)
       }
       const {select,routes:menu,showers}=env.window.palaceOpening
       assert.equal(menu[p.slug][0],id,hash+' missing early menu destination')
       assert.equal(showers,defaultRain({place:id,framing:i}),hash+' weather mismatch')
       const direct=requests.splice(0)
       const revisit=select(hash,new AbortController().signal)
       assert.equal(revisit.idx,idx,hash+' menu camera mismatch')
       assert.deepEqual(requests,direct,hash+' menu selected different resources')
       seen.add(asset.file)
       links++
     }
     routes++
   }
 }
 assert.equal(used.size,records,'Orphan opening cameras')
 assert.equal(seen.size,files.size,'Unreachable opening meshes')
 const compressed=gzipSync(html).length
 assert.ok(Buffer.byteLength(html)<100*1024&&compressed<=32*1024,'Oversized initial HTML '+compressed)
 for(const name of readdirSync('.').filter(f=>/\.(html|js)$/.test(f)))
   assert.doesNotMatch(get(''+name),/serviceWorker\s*\.\s*register\s*\(/,name+' unexpected service worker')
 console.log('Entry regression checks',{routes,links,records,lights,largest,compressed})
}
import {vatSection} from './vessels.js'
// Compare both piecewise-linear profiles including their endpoints.
// A mid-height protrusion used to leave a solid green band on iron vats.
for(let alloy=0;alloy<3;alloy++)for(let lod=1;lod<=3;lod++){
 const {profile,inside}=vatSection(alloy,lod)
 const up=inside.slice().reverse()
 for(let j=1;j<up.length;j++)assert.ok(up[j][0]>up[j-1][0],'interior should rise continuously')
 const radial=(p,y)=>{
   let i=1
   while(i<p.length&&p[i][0]<y)i++
   const [a,x]=p[i-1],[b,z]=p[i]
   return x+(z-x)*(y-a)/(b-a)
 }
 for(let [y] of [...profile,...inside]){
   if(y<up[0][0]||y>up.at(-1)[0])continue
   assert.ok(radial(profile,y)-radial(up,y)>.012,'breached cistern '+[alloy,lod,y])
 }
}
import {unpack as decodeFolio} from './folio.js'
const book=readFileSync('assets/calligraphy.bin')
{
 const payload=gunzipSync(readFileSync('assets/folio.bin'))
 const raw=decodeFolio(Uint8Array.from(payload).buffer)
 for(const [k,source] of [['book',book],['font',readFileSync('assets/scene-type.woff2')],['distance',readFileSync('assets/distance.webp')]]){
   assert.ok(source.equals(Buffer.from(raw[k])),'Lossless inscription package '+k)
 }
 const small=readFileSync('assets/zhonghe-sign.bin')
 const original=readForms(Uint8Array.from(small).buffer),compiled=readForms(Uint8Array.from(book).buffer)
 assert.deepEqual([...original.keys()],[38,315,316])
 for(const [k,geometry] of original)assert.deepEqual(compiled.get(k),geometry,'Zhonghe sign '+k)
 console.log('Verified exact inscriptions, counter shapes and triangle order, including the Zhonghe motto, inscription and seal.')
}
assert.equal(decodeLetters(book.buffer.slice(book.byteOffset,book.byteOffset+book.byteLength)),signs.filter(Boolean).length)
// Exercise a room change without warming a secondary ink volume. Reject
// incomplete books, including a set that has both leaves but no seal.
{
 const p=readForms(Uint8Array.from(book).buffer,true)
 for(let k=300;k<315;k++)assert.equal(typeof p.get(k),'function','Unexpected eager contour '+k)
 const original=readForms(Uint8Array.from(readFileSync('assets/yangxin-ink.bin')).buffer)
 assert.deepEqual([...original.keys()],[419,420])
 for(const [key,paths] of original){
   assert.equal(typeof p.get(key),'function','Unexpected eager screen leaf '+key)
   assert.deepEqual(p.get(key)(),paths,'Yangxin inlay '+key)
 }
 const truncated=Uint8Array.from(book)
 assert.throws(()=>decodeLetters(truncated.buffer.slice(0,truncated.length-7)))
 const short=gunzipSync(readFileSync('assets/zhonghe-ink.bin'))
 assert.throws(()=>decodeLetters(Uint8Array.from(short).buffer))
 assert.equal(readFileSync('assets/scene-type.woff2').toString('ascii',0,4),'wOF2')
}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
assert.equal(ids.length,new Set(ids).size,'Duplicate ids')
for(const a of [...get('interface.js').matchAll(/\$\('([^']+)'\)/g),...get('app.js').matchAll(/\$\('([^']+)'\)/g)])assert.ok(ids.includes(a[1]),a[1])
for(const link of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g))assert.ok(existsSync(''+link[1].split('?')[0]))
for(const file of readdirSync('.').filter(s=>s.endsWith('.js'))){
  for(const link of get(''+file).matchAll(/from '\.\/(.*?)'/g))assert.ok(existsSync(''+link[1]),file)
}
for(const asset of ['ashlar','ashlar-n','flags','flags-n','brick','brick-n','plaster','plaster-n','sky','evening','post-study','post-relief','carved-seat','huangji','yangxin','yangxinmen','frame-yangxin','frame-yangxing','hall-preview']){
  const file=readFileSync('assets/'+asset+'.webp')
  assert.equal(file.subarray(8,12).toString(),'WEBP')
}
const photo=readFileSync('assets/shenwumen.jpg')
assert.equal(photo.readUInt16BE(),0xffd8)
assert.equal(photo.readUInt16BE(photo.length-2),0xffd9)
assert.equal(readFileSync('kai.ttf').readUInt32BE(),0x10000)
assert.match(get('OFL-kai.txt'),/OPEN FONT LICENSE/i)
assert.match(get('inscription.js'),/creativecommons\.org\/licenses\/by-sa\/2\.0/)

const data=JSON.parse(get('plan.json'))
assert.match(data.source,/OpenStreetMap/)
assert.ok(data.halls.length>800&&data.water.length&&data.ground.length)
assert.equal(spans.length,5)
assert.equal(taiheGrid.x.length,11)
assert.equal(taiheGrid.z.length,5)
assert.deepEqual(mindAxes.filter((_,i)=>i%3===0),[-18,-6,6,18])
assert.deepEqual(mindAxes.slice(1).map((x,i)=>x-mindAxes[i]),[3,6,3,3,6,3,3,6,3])
assert.deepEqual(natureAxes.filter((_,i)=>i%3===0),[-14.94,-4.918,4.918,14.94])
assert.deepEqual(porticoAxes.slice(1),natureAxes.slice(3,7))
assert.equal(porticoAxes.length,5)
assert.ok(porticoAxes[0]<-8&&porticoAxes.at(-1)<5)
assert.deepEqual(openings.filter(Boolean),[2,4,2])
assert.ok(Math.abs(gateRows.reduce((a,b)=>a+b)-19.85)<1e-6)
assert.deepEqual(doorWidths.map(u=>u>0),[false,true,true,true,false])
assert.equal(pegs,4)
assert.equal(studs,9)
assert.equal(seatDimensions.height,1.725)
assert.equal(seatDimensions.width,1.585)
assert.equal(seatDimensions.seat,.49)
assert.equal(seatDimensions.foot,.30)
for(const [name,[x,y,w,h]] of Object.entries(tiles)){
 assert.ok(x>0&&y>0&&x+w<TW&&y+h<TH,'Texture coordinates for '+name)
 for(const [other,[i,j,s,t]] of Object.entries(tiles))if(other!==name)
   assert.ok(x+w<i||i+s<x||y+h<j||j+t<y,name+' overlaps '+other)
}
for(const axis of ['x','z']){
  const X=taiheAxes[axis]
  assert.ok(X.every((x,j)=>Math.abs(x+X.at(-1-j))<1e-6))
}
assert.ok(Math.abs(taihe.w-60.11)+Math.abs(taihe.d-33.33)<1e-8)
assert.ok(Math.abs(taihe.height+3*floorH-35.05)<1e-9)
import {nailGrid} from './city-gate.js'
import {feet11,post11} from './north-grid.js'
import {fiveMouths} from './meridian.js'
import {northGarden} from './shunzhen.js'
assert.equal(fiveMouths.length,5)
assert.equal(fiveMouths.filter(r=>r[4]).length,2)
assert.equal(northGarden.gates.length,3)
assert.equal(northGarden.lamps.length,4)
assert.equal(northGarden.portals.length,3)
for(const [id,count,face,side] of [[11,20,'WDDDW','P'],[12,24,'WWDWW','WPW'],[13,24,'WWDWW','WPW']]){
 const {n,m}=axisData[id],f=framePlan(id,n,m)
 assert.equal(f.ring,true)
 assert.equal(f.front,face)
 assert.equal(f.sides,side)
 assert.equal(f.posts.filter(p=>p.role==='eave').length,count)
 assert.equal(f.posts.filter(p=>p.role==='eave'&&Math.abs(p.x-f.W/2)<1e-5).length,side.length+3)
 assert.equal(f.ix.length,6)
 assert.equal(f.iz.length,side.length+1)
 assert.equal(new Set(f.posts.map(p=>[p.x.toFixed(3),p.z.toFixed(3)].join('/'))).size,f.posts.length)
}
assert.notDeepEqual(axisData[12].n,axisData[13].n)
assert.notDeepEqual(axisData[12].m,axisData[13].m)
for(const id of [0,'yemen',11,12,13]){
 const nx=id===12||id==='yemen'?8:9
 const pts=nailGrid(id,2.282,5.392)
 assert.equal(pts.length,9*nx)
 assert.equal(new Set(pts.map(a=>a[0])).size,nx)
 assert.equal(new Set(pts.map(a=>a[1])).size,9)
 assert.equal(new Set(pts.map(a=>a.join(','))).size,pts.length)
}
// Independently check four base rows. The south row is local z < 0.
// The measured faces have different lengths, even on a symmetric roof.
const measured11=(row,f)=>{
 const P=Array.from({length:row.length+1},(_,i)=>f(i))
 for(let [i,d] of row.entries())assert.ok(Math.abs(P[i+1]-P[i]-d)<1e-7)
}
measured11([2.85,6.50,6.65,9.74,6.63,6.49,2.88],i=>-post11(7-i,0).x)
measured11(feet11.north,i=>-post11(7-i,3).x)
measured11([2.82,12.25,2.89],j=>post11(7,j).z)
measured11(feet11.east,j=>post11(0,j).z)
for(const slug of ['plaque','chengguang','yanhe','jifu']){
 const stop=jumpTo(45,slug),q=subject(45,stop)
 assert.equal(q.kind,'plaque')
 assert.equal(q.slug,slug)
 assert.equal(q.a.i,({plaque:31,chengguang:51,yanhe:52,jifu:53})[slug])
}
for(const [id,outer,omit] of [[4,20,0],[5,10,6],[7,10,2],[8,0,0],[9,10,0]]){
 const plan=framePlan(id,axisData[id].n,axisData[id].m),inside=innerGrid(plan)
 assert.equal(plan.posts.filter(p=>p.role==='eave').length,outer,'Eave columns '+id)
 assert.equal(inside.filter(p=>p.reduced&&p.front).length,omit,'Front reduction '+id)
 assert.ok(!inside.some(p=>p.reduced&&!p.front))
 if(id===4){
   assert.equal(plan.front.length,3)
   assert.ok(plan.ring&&plan.posts.filter(p=>p.z===plan.D/2&&p.role==='eave').length===6)
 }
 if(id===5)assert.ok(!plan.ring&&plan.sides==='solid')
}
const notes=get('survey.html')
assert.equal(notes.split('<article id="').length-1,places.length)
for(const {slug} of places)assert.ok(notes.includes('<article id="'+slug+'"'))
assert.ok(get('CREDITS.html').includes('id="huangji"'))
for(const [name,r] of Object.entries(panorama)){
 assert.ok(notes.includes(panoUrl(name).replaceAll('&','&amp;')),name)
 assert.match(r,/^\d+ \d+ \d+ \d+$/)
 assert.ok(panoUrl(name).endsWith(r.split(' ')[3]))
}
for(const id of vessels){
 assert.ok(registry.some(a=>a.kind==='vessel'&&a.id===id))
 for(const k of ['vat','rim'])assert.equal(subject(id,jumpTo(id,k)).slug,k)
}
for(const [id,slug,,c,ref] of looks){
 assert.ok(panoUrl(ref)||ref==='石狮水法'&&photographs[ref]==='https://yllhj.beijing.gov.cn/ztxx/lhysh/sh/202308/t20230814_3221918.shtml'||photographs[ref]?.startsWith('https://commons.wikimedia.org/wiki/File:'),ref)
 assert.equal(c.length,9)
 assert.equal(subject(id,jumpTo(id,slug)).slug,slug)
}
assert.equal(route.length,12)
assert.equal(places.length,68)
assert.equal(procession.length,11)
for(const [i,u] of wallDragons.entries()){
  const p=(h,d)=>[WX+u*Math.cos(wallAngle)-d*Math.sin(wallAngle),h,WZ+u*Math.sin(wallAngle)+d*Math.cos(wallAngle)]
  assert.equal(dragonView(p(2.8,.28)),2+i)
  assert.equal(dragonView(p(2.8,-.28)),-1)
  assert.equal(dragonView(p(.62,.44)),-1)
}
assert.equal(new Set(roofStops).size,54)
assert.equal(new Set(rainStops).size,22)
for(const id of rainStops)assert.ok(rainStopIndex(id)>0&&spouts.some(p=>p.id===id),entry(id).name)
const closeUps={
 '3/14':'檐角走兽','3/15':'垂兽','3/16':'正脊大吻','3/17':'勾头与滴水','3/19':'套兽',
 '3/21':'云龙御路石','3/22':'云龙御路石','3/23':'金漆宝座','3/24':'沥粉贴金云龙柱',
 '3/25':'金漆宝座','3/26':'蟠龙藻井','5/5':'九龙大石雕','5/6':'九龙大石雕',
 '11/2':'故宫博物院题字','10/4':'人字柏','36/2':'垂莲柱','35/0':'琉璃蟠龙'
}
assert.equal(exhibits.length,6)
assert.ok(hero&&spouts.length>700)
for(const p of spouts){
  const a=fall(p),b=fall(p,false)
  assert.deepEqual(a.at(0),mouth(p))
  assert.ok(a.width>b.width && a.speed>b.speed)
  assert.ok(Math.abs(a.at(a.end)[1]-a.ground)<1e-8)
  assert.ok(a.ground>=p.tier*floorH)
}
assert.equal(new Set(places.map(p=>p.slug)).size,places.length)
for(const [i,p] of places.entries()){
  assert.equal(p.id,i)
  assert.equal(entry(i),p)
  assert.ok(p.story.length>12)
  assert.match(sourceLink(p),/https:\/\/www\.dpm\.org\.cn\/explore\/building\/\d+\.html/)
  if(i>0&&i<12)assert.ok(route[i-1].z>p.z)
}
const world=build(data)

// The inside joinery follows the jamb grid. The end bays of Baohe
// and Qianqing lie outside the chosen central room. Preserve their
// jamb spacing on both sides, without opening a side corridor.
import {roomBays} from './rooms.js'
{
 const expected={
   4:['D4 D4 D4','W4 D4 W4','W4 D4 W4'],
   5:['W4 D4 D4 D6 D4 D4 W4','B0 B0 D4 D6 D4 B0 B0','B0'],
   7:['W4 W4 D4 D6 D4 W4 W4','B0 B0 D4 D6 D4 B0 B0','B0']
 }
 for(const id of [4,5,7]){
   const plan=framePlan(id,axisData[id].n,axisData[id].m)
   const c=camera(aim(id,plateIndex(id,'inside'),1364,736,world),1364,736)
   const {sw,sd,S}=c.lining
   for(const side of [true,false])for(const v of [-1,1]){
     const row=roomBays(plan,S,sw/S,sd/S,v,side)
     assert.equal(row.map(b=>b.kind+b.panes).join(' '),expected[id][side?2:v===1?0:1])
     const dir=side?v:-v,grid=side?plan.iz:plan.ix
     for(let j=0;j<row.length-1;j++){
       const pos=(row[j].x*dir+row[j].w*.5)*S
       const next=(row[j+1].x*dir-row[j+1].w*.5)*S
       assert.ok(Math.abs(pos-next)<1e-5&&grid.some(a=>Math.abs(a-pos)<1e-4),'Door alignment '+id)
     }
   }
 }
 for(const key of ['qian-screen','harmony-relief']){
   const data=readFileSync('assets/'+key+'.webp')
   const hash=createHash('sha256').update(data).digest('hex').slice(0,12)
   assert.ok(get('seat.js').includes(key+'.webp?v='+hash))
   assert.ok(get('CREDITS.html').includes(key+'.webp'))
 }
 console.log('Interior joinery verified against the exterior jambs on 12 sides.')
}
// Compare two depths and both sides from the actual combined views.
// Cover the four corners and a 5 x 13 grid on each plate. A central
// ornament or throne must not take a click meant for one of the leaves.
import {brushPaths,readForms} from './brush.js'
import {detailIndex as plateIndex,qianPick,leafPick} from './shots.js'
{
 let probes=0,viewsChecked=0
 for(const [id,name,first,count] of [[3,'taihe',306,3],[4,'zhonghe',309,3],[5,'baohe',312,3],[7,'qianqing',300,6]]){
   const volume=readFileSync('assets/'+name+'-ink.bin')
   const original=readForms(Uint8Array.from(gunzipSync(volume)).buffer)
   assert.equal(original.size,count)
   for(let k=first;k<first+count;k++){
     assert.deepEqual(brushPaths(k),original.get(k),name+' stored facsimile '+k)
     assert.equal(brushPaths(k),brushPaths(k),'Contour cache '+k)
   }
   for(let j=first;j<first+count;j++){
     const paths=brushPaths(j)
     assert.ok(paths.length>0&&paths.every(p=>p.triangles.length>=3),'Ink paths '+j)
     if(j<304||j>305&&j%3!==2){
       const y=paths.flatMap(p=>p.xy.map(v=>v[1]))
       assert.ok(Math.min(...y)<.175&&Math.max(...y)>.825,'Mounted field '+j)
     }
   }
 }
 for(const id of [3,4,5,7]){
   const leaves=id===7?['frontright','frontleft','rearright','rearleft']:['rightleaf','leftleaf']
   for(const [w,h] of [[1364,736],[390,844],[568,320]]){
     for(const slug of ['couplets',...leaves]){
       const j=plateIndex(id,slug),what=[id,slug,w,h].join('/')
       assert.ok(j>0&&subject(id,j)?.a?.lettering,what)
       const c=camera(aim(id,j,w,h,world),w,h)
       const v=world.visible(c)
       const ready=v.filter(m=>m.geo.inkVolume===id)
       assert.ok(ready.length&&ready.every(m=>m.inkReady),what+' ink installed')
       for(const side of slug==='couplets'?leaves:[slug]){
         const q=views(id)[plateIndex(id,side)]
         const W=id===7?.208:id===3?.294:id===5?.216:.184
         const H=id===7?1.711:id===3?3.534:id===5?2.04:2.616
         const Y=q[2]+(id===7?.087:H*.04)
         for(const u of [-1,-.5,0,.5,1])for(let i=-6;i<=6;i++){
           const [x,y,z]=c.project(q[1]+u*W,Y+i*H/6,q[3])
           assert.ok(z>0&&x>0&&x<w&&y>0&&y<h,what+' '+side+' outside the view')
           const hit=raycast(c,v,x,y)
           const target=hit&&(id===7?qianPick(hit.point):leafPick(id,hit.point))
           assert.equal(target,side,what+' '+side+' at '+[u,i]+' behind '+hit?.part)
           probes++
         }
       }
       viewsChecked++
       world.evict(()=>{},157286400)
     }
   }
 }
 assert.equal(probes,3900)
 console.log('Inscription views and unobstructed targets',viewsChecked,probes)
}

// Every exterior door and sill window must be in front of the paper
// backing of the room. Centre-of-frame hits on the roof cannot test this.
{
 let checked=0
 for(const [w,h] of [[1364,736],[390,844]])for(const side of [1,-1]){
   const z=89.52+(side>0?taiheAxes.z.at(-2):taiheAxes.z[0])
   const eye={x:0,y:11.77,z,yaw:side>0?0:Math.PI,pitch:0,span:Math.max(36,64*h/w),lens:(side===1?48:23)/Math.max(36,64*h/w),vp:.48,place:3,framing:0}
   for(const soft of [false,true]){
     const c=camera(eye,w,h)
     const v=world.visible(c,false,soft).filter(a=>a.geo.id===3&&['太和殿','太和殿内'].includes(a.geo.name))
     assert.ok(!v.some(m=>m.geo.name==='太和殿内'),'Backing exposed from the yard')
     for(let j=0;j<11;j++){
       const X=taiheAxes.x,x=X[j]*.391+X[j+1]*.609
       // Probe normal to the wall, clear of the independent porch columns.
       const front=camera({...eye,x},w,h),hit=raycast(front,v,front.cx,front.cy)
       assert.equal(hit.part,'太和殿','Outer elevation '+[w,side,soft,j])
       assert.ok(Math.abs(hit.point[2]-z)<.786,'Front/back axis '+[w,side,soft,j])
       checked++
     }
     world.evict(()=>{},157286400)
   }
 }
 const c=camera(aim(3,23,1280,760,world),1280,760)
 const inside=world.visible(c)
 assert.ok(c.courtInterior&&inside.some(m=>m.geo.name==='太和殿内'))
 assert.ok(!inside.some(m=>m.geo.name==='太和殿'))
 console.log('Taihe doors, windows and separate room lining',checked)
 world.evict(()=>{},157286400)
}
import {pins as tianyiPins} from './tianyi.js'
{
 const gate=world.items.find(o=>o.name==='天一门')
 const pine=world.items.find(o=>o.name==='门外连理柏')
 const other=world.items.find(o=>o.name==='人字柏')
 const wall=world.mesh(gate,2).pieces
 const all=name=>wall.filter(p=>p.name===name)
 const bases=all('天一门八方石座')
 assert.deepEqual(bases.map(p=>Math.sign(p.x)),[-1,1])
 assert.ok(bases.every(p=>p.z>other.z&&p.z<gate.z))
 const grid=tianyiPins()
 assert.deepEqual(grid.map(row=>row.length),[9,9,9,9,9,9,8,7,4])
 for(const row of grid)for(const [x,y] of row){
   assert.ok(x>.06&&x<1.9&&y>0)
   assert.ok(y<2.368||Math.hypot(x,y-2.368)<1.898)
 }
 const bronze=all('铜鎏金獬豸')
 assert.deepEqual(bronze.map(p=>p.auspice.side),[-1,1])
 assert.equal(all('云鹤琉璃影壁').length,4) // two walls, front and back
 assert.equal(all('天一门青铜香炉').length,1)
 const fire=all('天一门青铜香炉')[0]
 for(const p of bronze){
   assert.equal(p.gardenCast,'xiezhi')
   assert.ok(Math.abs(p.y-.667-.707568)<1e-4)
   assert.ok(Math.abs(p.z+367.478)<.001&&Math.abs(Math.abs(p.x)-4.09)<.001)
   assert.ok(other.z<gate.z&&gate.z<p.z&&p.z<fire.z&&fire.z<pine.z&&pine.z<places[46].z)
 }
 assert.ok(Math.abs(fire.z+361.72)<.001)
 assert.ok(wall.some(p=>p.name==='绿琉璃仿木椽'))
 assert.ok(!wall.some(p=>p.name==='飞椽与檐椽'))
 const roll=all('天一门勾头与滴水').filter(p=>Math.abs(p.z+372.0735)<.006&&p.y>7)
 assert.equal(roll.reduce((n,p)=>n+p.firedRun.n,0),29)
 assert.equal(roll.reduce((n,p)=>n+p.firedRun.lips,0),30)
 assert.ok(all('天一门仰瓦').length>30)
 const pitch=10.574/30
 for(const p of roll){
   assert.ok(Math.abs(p.firedRun.gap-pitch)<.0001)
   const runoff=world.mesh(p,2).drips
   assert.equal(runoff.length,p.firedRun.lips)
   for(const [x,y,z] of runoff){
      assert.ok(z>-372.029&&z<-371.962&&y>6.71)
      assert.ok(Math.abs(x/pitch-.5-Math.round(x/pitch-.5))<1e-4,'spout alignment')
   }
 }
 const front=all('匾额 · 天一門')[0]
 assert.ok(Math.abs(front.y-6.223)<.0001&&Math.abs(front.tablet.h-.651)<.0001)
 const posts=all('天一门石望柱')
 assert.equal(posts.length,18)
 assert.equal(new Set(posts.map(p=>[p.x.toFixed(3),p.z.toFixed(3)].join('/'))).size,posts.length)
 const bed=world.mesh(pine,2).pieces
 assert.equal(bed.filter(p=>p.name==='树池云纹望柱').length,6)
 assert.equal(bed.filter(p=>p.name==='树池如意净瓶').length,18)
 const player=new Pedestrian(world)
 for(const [x,z,near] of [[0,fire.z,.94],[4.09,bronze[0].z,1.46],[-4.09,bronze[1].z,1.46]]){
    assert.ok(player.start(44))
    Object.assign(player,{x,z:z+2.163,y:.092,yaw:0})
    player.step(0,3.76)
    assert.ok(Math.abs(player.z-z-near)<.136,'Blocked at the base '+x+' '+player.z)
 }
 console.log('Tianyi gate, pierced screens, clearances, flanking castings, tree beds and court sequence passed.')
}

import {bridgeLine,bridgeHeight,marker as bridgeMark} from './duanhong.js'
import {readStone,cubs as bridgeCubs} from './bridge-lions.js'
import {grove as ancientLocusts} from './grove.js'
import {paired as academicHalls,ritual as ancestralHall} from './wings-plan.js'
import {pond as libraryPool,library as bookTower} from './library-plan.js'
import {approach as sideRamps} from './plaza-gates.js'
import {bridgeMaps} from './bridge-relief.js'
// V13. Check the actual building footprints and the emitted meshes. Do
// not infer the presence of a plaque, passage or animal from a caption.
{
 const sum=xs=>xs.reduce((s,v)=>s+v,0)
 for(const a of [...academicHalls,ancestralHall]){
   const n=a.id===23?9:5
   for(const b of [a.hall,a.bed]){
     assert.equal(b.n.length,n)
     assert.ok(Math.abs(sum(b.n)-b.w)<.00001&&Math.abs(sum(b.m)-b.d)<.00001)
     assert.ok(b.n[0]<b.n[n>>1])
   }
   assert.ok(a.z-a.hall.d/2>a.z2+a.bed.d/2)
   if(a.id===23)assert.ok(Math.abs(a.walk-sum(a.hall.n.slice(2,7)))<.00001)
   else assert.equal(a.gate.beams.length,5)
 }
 assert.deepEqual([sideRamps.length,sideRamps.height,sideRamps.plaza[0]],[17.75,2.62,29.9])
 assert.equal(bookTower.spans.length,6)
 assert.equal(bookTower.offset,-bookTower.spans[0]/2)
 assert.equal(bookTower.x,libraryPool.x)
 assert.equal(libraryPool.x,academicHalls[1].x)
 assert.ok(libraryPool.z-libraryPool.b>bookTower.z+bookTower.depth/2)
 assert.deepEqual([bridgeLine.length,bridgeLine.width],[18.7,9.2])
 assert.equal(ancientLocusts.length,18)
 assert.equal(ancientLocusts.filter(p=>p[4]>0).length,17)
 for(const d of [-1,1])for(let j=0;j<10;j++){
   const [x,h,z]=bridgeMark(d,j)
   assert.ok(x*d>3.21&&x*d<bridgeLine.width/2)
   assert.equal(h,bridgeHeight(z))
   assert.ok(Math.abs(h-bridgeHeight(-z))<.00001)
   assert.ok(!j||z<bridgeMark(d,j-1)[2])
 }
 const q=world.items.find(o=>o.name==='断虹桥')
 for(const l of [0,1,2]){
    const list=world.mesh(q,l).pieces
    const count=n=>list.filter(p=>p.name===n).length
    assert.deepEqual([count('连珠莲座'),count('桥柱石狮'),count('桥柱幼狮'),count('桥栏穿花龙')],[20,20,14,36])
    assert.equal(count('桥柱幼狮'),sum(bridgeCubs.flat()))
    assert.equal(new Set(list.filter(p=>p.finialLion&&!p.cub).map(p=>p.direction+'/'+p.position)).size,20)
 }
 const maps=[]
 bridgeMaps(maps)
 for(let t=M.apron;t<M.apron+5;t++)assert.equal(maps[t].length,256*256*4)
 for(let k=0;k<4;k++)for(let j=0;j<256;j++){
    const a=(j*256+208)*4,b=j*256*4
    assert.deepEqual(maps[M.apron+k].subarray(a,a+192),maps[M.apron+k+1].subarray(b,b+192),'relief gutter')
 }
 for(const tag of ['detail','close']){
    const bin=readFileSync('assets/duanhong-'+tag+'.bin')
    const hash=createHash('sha256').update(bin).digest('hex').slice(0,12)
    assert.ok(get('bridge-lions.js').includes(tag+'.bin?v='+hash))
    const raw=gunzipSync(bin)
    const stone=readStone(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
    assert.equal(stone.length,tag==='detail'?4:2)
    for(const item of stone)assert.ok(item.index.length/3>2700)
 }
 console.log('Verified paired halls, the library, 20 posts, 34 lions, approach grades and relief joins.')
}

import {towerDepths,towerPlan,sets12} from './tower-base.js'
// Test actual winding, corners, bearings and heights. A rotated copy
// without the change of handedness fails two long-arm checks here.
for(const id of [24,25,26,27]){
 const t=entry(id),d=towerDepths(id)
 assert.deepEqual(d,[t.z,t.x,-t.z,-t.x].map(v=>v>0?1.6:3.98))
 const posts=towerPlan(id)
 assert.equal(new Set(posts.map(a=>a.join('/'))).size,20)
 for(const tier of [0,1,2]){
   const r=towerPlan(id,[1.865,1.103,1.014][tier],tier===2)
   let projecting=0,valleys=0
   for(let j=0;j<r.length;j++){
     const [x,z]=r[j],[u,v]=r[(j+1)%r.length],[a,b]=r[(j+2)%r.length]
     const turn=(u-x)*(b-v)-(v-z)*(a-u)
     assert.ok(Math.abs(turn)>.01)
     turn<0?projecting++:valleys++
   }
   assert.deepEqual([projecting,valleys],tier===2?[4,0]:[12,8])
 }
 for(let j=0;j<4;j++){
   const [a,b,c]=posts.slice(5*j,5*j+3)
   assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-1.565)<.0001)
   assert.ok(Math.abs(Math.hypot(c[0]-b[0],c[1]-b[1])-d[j])<.0001)
   assert.equal(sets12(d[j],5*j+2,0),6)
   assert.equal(sets12(d[j],5*j+2,1),4)
   assert.equal(sets12(d[j],5*j+1,0),d[j]>3?4:1)
 }
 const obj=world.items.find(o=>o.id===id&&o.name==='紫禁城角楼')
 for(let l=0;l<=3;l++)assert.ok(world.mesh(obj,l).bounds.every(Number.isFinite),'non-finite tower surface '+[id,l])
 const m=world.mesh(obj,1),p=m.data
 assert.ok(Math.abs(m.bounds[4]-27.50)<.001,'corner tower finial')
 assert.equal(m.markers.length,4,'rider and three beasts')
 const bases=[],r=9.9+1.22+.106
 for(let i=0;i<p.length;i+=7)if(Math.abs(p[i+1]-r)<.00001)bases.push([p[i]-t.x,p[i+2]-t.z])
 for(const [x,z] of posts){
   const hit=bases.filter(([u,v])=>Math.abs(Math.hypot(u-x,v-z)-.24)<.00005)
   assert.equal(hit.length,30,'base of turret post '+[id,x,z])
 }
}

import {qinanGrid as measured,qinRails,qinMouths} from './qinan-plan.js'
// Physical rings at the stone base, including those embedded in the wall.
// The porch is a different building part and cannot fill a missing post.
{
 const q=measured
 assert.deepEqual(q.footX,[4.03,4.15,4.71,4.15,4.03])
 assert.deepEqual(q.footZ,[1.65,7.34,1.65])
 assert.ok(Math.abs(q.upperW-17.6325)<.00001&&Math.abs(q.upperD-7.1905)<.00001)
 const X=[-10.535,-6.505,-2.355,2.355,6.505,10.535]
 const Z=[-5.32,-3.67,3.67,5.32]
 const hall=world.items.find(o=>o.name==='钦安殿')
 for(const level of [1,2]){
   const p=world.mesh(hall,level).data,b=new Uint8Array(p.buffer,p.byteOffset,p.byteLength)
   const holes=new Set(),rings=new Map(),n=level===1?10:20
   for(let i=0;i<p.length;i+=7){
     if(b[i*4+23]!==M.wood||Math.abs(p[i+1]-2.123)>.00009)continue
     const x=p[i],z=p[i+2]-q.center
     for(let u=0;u<X.length;u++)for(let v=0;v<Z.length;v++){
       const d=Math.hypot(x-X[u],z-Z[v]),key=u+' '+v
       const inner=u>0&&u<5&&v>0&&v<3
       if(d>.263)continue
       if(inner&&(u===2||u===3))holes.add(key)
       if(Math.abs(d-(inner?.255:.233))>.00005)continue
       if(!rings.has(key))rings.set(key,new Set())
       rings.get(key).add(x+'/'+z)
     }
   }
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
     const key=i+' '+j,missing=(i===2||i===3)&&(j===1||j===2)
     assert.equal(rings.get(key)?.size||0,missing?0:n,'Qinan pedestal '+level+' '+key)
   }
   assert.equal(rings.size,20);assert.equal(holes.size,0)
 }
 assert.equal(qinRails.filter(p=>p.water).length,1)
 const rear=qinRails.filter(p=>p.z===q.north&&Math.abs(p.x)<q.half)
 assert.equal(rear.length,15)
 assert.ok(rear[7].water&&Math.abs(rear[7].x)<1e-8)
 const a=world.mesh(world.items.find(o=>o.name==='钦安殿月台'),2)
 const all=k=>a.pieces.filter(p=>p.name===k)
 const heads=all('龙凤望柱头').filter(p=>Math.abs(p.z-q.north)<.0001).sort((a,b)=>a.x-b.x)
 assert.equal(heads.length,16)
 assert.deepEqual(heads.slice(8).map(p=>p.form),[0,1,2,0,0,1,2,0])
 assert.deepEqual(heads.slice(0,8).map(p=>p.form).reverse(),heads.slice(8).map(p=>p.form))
 assert.equal(all('六龙丹陛石').length,1)
 assert.equal(all('双龙戏水栏板').length,2) // front and back of a single panel
 assert.ok(all('双龙戏水栏板').every(v=>Math.abs(v.x)<1e-6&&Math.abs(v.z-q.north)<.11))
 assert.ok(all('六龙丹陛石').every(v=>Math.abs(v.x)<1e-6&&v.z>q.front&&v.z<q.front+q.mainRun))
 assert.equal(qinMouths.length,40)
 assert.equal(qinMouths.filter(p=>p.corner).length,6)
 assert.equal(spouts.filter(p=>p.id===10).length,40)
 for(const p of qinMouths){
   assert.ok(p.z!==q.front||Math.abs(p.x)>q.mainHalf)
   assert.ok(Math.abs(p.x)!==q.apron||Math.abs(p.z-q.side)>q.sideHalf)
 }
 console.log('Qinan structure verified at both tiers of detail: 16 perimeter + 4 inner shafts, 4 omitted. Rear panel, sloping stone, 40 outlets.')
}

import {decodeCast,trackBronzes} from './garden-cast.js'
const precast16=world.mesh(world.items.find(o=>o.name==='天一门'),2).pieces
  .filter(p=>p.gardenCast==='xiezhi').flatMap(p=>[1,3].map(l=>world.mesh(p,l)))
assert.ok(precast16.every(m=>!m.casting))
for(const [key,size] of [['chengguang',[.8,1.1,1.6]],['xiezhi',[.69,1.35,1.3]]]){
 const z=readFileSync('assets/'+key+'.bin')
 assert.ok(z.length<1100000)
 assert.ok(get('garden-cast.js').includes(createHash('sha256').update(z).digest('hex').slice(0,12)))
 const a=gunzipSync(z)
 const levels=decodeCast(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),key)
 for(const {points,normals,ao,index} of levels){
   assert.ok(points.length>5000&&points.length<=65535)
   assert.equal(points.length,normals.length);assert.equal(ao.length,points.length)
   assert.ok(normals.every(n=>Math.abs(Math.hypot(...n)-1)<.002))
   for(let i=0;i<3;i++){
     const u=points.map(p=>p[i]),a=Math.min(...u),b=Math.max(...u)
     assert.ok(Math.abs(b-a-size[i])<1e-5)
     assert.ok(Math.abs(i===1?a:a+b)<1e-5)
   }
   assert.ok(index.every(i=>i<points.length))
   if(key==='chengguang'){
     // Both folded forelegs and both rear feet must meet the slab.
     for(const side of [-1,1])for(const z of [-.7,.42])
       assert.ok(points.some(p=>side*p[0]>.153&&p[1]<.019&&Math.abs(p[2]-z)<.092))
   }
 }
 assert.ok(levels[1].index.length>levels[0].index.length*3)
 // A completed decode must retire every cached approximation even
 // when both sides of the gate and multiple levels are already built.
 if(key==='xiezhi'){
    const e=world.items.find(o=>o.id===44&&o.name==='天一门')
    const objs=world.mesh(e,2).pieces.filter(p=>p.gardenCast===key)
    assert.equal(objs.length,2)
    assert.equal(precast16.length,4)
    let scheduled=0
    const cam=camera(aim(44,views(44).findIndex(v=>v[10]?.slug==='bronze'),390,844,world),390,844)
    trackBronzes(cam,precast16,world,null,()=>scheduled++)
    await Promise.resolve()
    assert.equal(scheduled,1)
    assert.ok(precast16.every(m=>!world.loaded.has(m)&&!m.geo.cache[m.level]))
    for(const p of objs)for(let level of [1,3]){
      const tile=world.mesh(p,level)
      assert.ok(tile.casting===key&&tile.data.length>levels[level===3?1:0].index.length*7)
    }
 }
}

// Measure the actual drawn posts. Test an upward sightline through each
// curb, above the sheave, to reject a replacement cap covering the hole.
for (const id of [61,62]){
 const {x,z}=entry(id),m=world.mesh(world.items.find(o=>o.id===id),2)
 const p=m.data,names=m.pieces.map(o=>o.name)
 for(const [name,n] of [['云龙望柱',12],['净瓶与荷叶',12],['合角吻',8],['井亭垂兽',8],['檐角走兽',32]]){
   assert.equal(names.filter(s=>s===name).length,n,name+' '+id)
 }
 const rings=[[],[],[],[]]
 for(let i=0;i<p.length;i+=7){
   const a=p[i]-x,b=p[i+2]-z
   if(Math.abs(p[i+1]-.368)<1e-5&&Math.abs(Math.hypot(Math.abs(a)-.97,Math.abs(b)-.97)-.108)<.00006)rings[(a>0?2:0)+(b>0?1:0)].push([a,b])
 }
 for(let k=0;k<4;k++){
   const v=rings[k];assert.ok(v.length>=24)
   for(let d=0;d<2;d++){
     const pts=v.map(t=>t[d])
     assert.ok(Math.abs(Math.abs(Math.min(...pts)+Math.max(...pts))-1.94)<.0001,'column axis '+id)
   }
 }
 for(let i=0;i<p.length;i+=21){
   if(Math.max(p[i+1],p[i+8],p[i+15])<2.524)continue
   const det=(a,b)=>(p[i+a]-x)*(p[i+b+2]-z)-(p[i+b]-x)*(p[i+a+2]-z)
   const s=[det(0,7),det(7,14),det(14,0)]
   if(Math.abs(s[0]+s[1]+s[2])<1e-7)continue
   assert.ok(Math.min(...s)<0&&Math.max(...s)>0,'open skylight '+id)
 }
 assert.equal(views(id).some(v=>v[10]?.slug==='wheel'),id===62)
}

// Check the stone column bases in the actual drawn meshes at both levels.
for(const lod of [1,2]){
 const obj=world.items.find(a=>a.name==='神武门城楼')
 const p=world.mesh(obj,lod).data,h=9.9+axisData[11].plinth+.02*.3325*1.15
 const feet=new Set()
 for(let i=0;i<p.length;i+=7)if(Math.abs(p[i+1]-h)<.00002)feet.add(p[i]+','+p[i+2])
 const pts=[...feet].map(s=>s.split(',').map(Number)),n=lod===1?9:20
 assert.equal(pts.length,n*20)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   if(i&&i<7&&j&&j<3)continue
   const {x,z}=post11(i,j)
   const ring=pts.filter(([a,b])=>Math.hypot(a+x,b+468.37+z)<.61)
   assert.equal(ring.length,n,'column base '+[i,j])
   for(const [a,b] of ring)assert.ok(Math.abs(Math.hypot(a+x,b+468.37+z)-1.53*.3325)<.0001)
 }
}

const checked=new WeakSet()
const fn=v=>Number.isFinite(v)
function validMesh(m){
  if(checked.has(m))return
  const p=m.data,b=new Uint8Array(p.buffer,p.byteOffset,p.byteLength)
  assert.equal(p.length%21,0,m.geo.name)
  assert.ok(m.bounds.every(fn),m.geo.name)
  // Last two 32-bit words hold bytes, not floating point values.
  for(let i=0;i<p.length;i+=7){
    if(!fn(p[i])||!fn(p[i+1])||!fn(p[i+2])||!fn(p[i+3])||!fn(p[i+4])||b[i*4+23]>M.last)
      throw Error('Invalid vertex in '+m.geo.name+' at word '+i)
  }
  checked.add(m)
}
let cases=0,peak=0,evicted=0,markers=false
function recycle(){world.evict(()=>{evicted++},92000000)}
for(const p of [city,...places]){
  const choices=views(p.id)
  for(let j=0;j<choices.length;j++)for(const [w,h] of [[1364,936],[390,844],[568,320]]){
    const s=aim(p.id,j,w,h,world),c=camera(s,w,h)
    const context=[p.name,j,w,h].join('/')
    assert.ok(c.eye.every(fn)&&c.eye[1]>.7,context)
    const [x,y,d]=c.project(s.x,s.y,s.z)
    assert.ok(Math.abs(x-c.cx)+Math.abs(y-c.cy)+Math.abs(d-c.dist)<1e-6,context)
    if((p.id===0||p.id===3)&&j===1)assert.ok(Math.abs(c.eye[1]-1.65)<.00001)
    if(p.id===-1&&j<2){
      for(let X of [-448,448])for(let Z of [-552,573]){
        const [a,b]=c.project(X,0,Z)
        assert.ok(a>0&&b>0&&a<w&&b<h,context+' overview extent')
      }
    }
    const v=world.visible(c)
    assert.ok(v.length,context)
    for(let m of v)validMesh(m)
    const hit=raycast(c,v,c.cx,c.cy)
    // The front and oblique views of a well look straight through its
    // open bay. Both front column centres still have to land on the well.
    const skyWell=(p.id===61||p.id===62)&&choices[j][10]?.slug==='sky'
    const openWell=(p.id===61||p.id===62)&&j<2
    if(skyWell){
      assert.equal(hit.id,-1,context+' covered skylight')
      assert.ok(!Number.isFinite(hit.distance),context+' blocked upward ray')
      for(let k of [-1,1]){
        const [a,b]=c.project(p.x+k*.531,3.846,p.z)
        assert.ok(a>0&&a<c.w&&b>0&&b<c.h,context+' skylight edge clipped')
        assert.equal(raycast(c,v,a,b).id,p.id,context+' octagon missing')
      }
    }else if(openWell){
      for(let t of [-1,1]){
        const [a,b]=c.project(p.x+t*.97,1.518,p.z+.97)
        assert.ok(a>0&&a<c.w&&b>0&&b<c.h,context+' post clipped')
        assert.equal(raycast(c,v,a,b).id,p.id,context+' front post')
      }
      assert.ok(hit.distance>c.dist*.57,context+' close obstruction')
      if(hit.id!==p.id)assert.ok(hit.distance>c.dist*1.116,context+' open air')
    }else if(p.id===61||p.id===62){assert.equal(hit.id,p.id,context);assert.ok(hit.distance>c.dist*.54,context)}
    if(choices[j][10]?.kind==='plaque')assert.ok(hit.part.startsWith('匾额 · '),context+' '+hit.part)
    if([0,11,12,13,45].includes(p.id)&&j===roofIndex(p.id))assert.equal(hit.part,'檐角走兽',context)
    const spot=choices[j][10]
    if(p.id===44){
      const key=spot?.slug
      const focus={
        bronze:'铜鎏金獬豸',fire:'铜鎏金獬豸',claw:'铜鎏金獬豸',westbeast:'铜鎏金獬豸',beard:'铜鎏金獬豸',profile:'铜鎏金獬豸',
        cypress:'门外连理柏',interlace:'门外连理柏',treebed:'树池如意净瓶',clouds:'云鹤琉璃影壁',feather:'云鹤琉璃影壁',
        tripod:'天一门青铜香炉',smokewindow:'天一门青铜香炉',ear:'天一门青铜香炉',leg:'天一门青铜香炉',
        chasing:'天一门青铜香炉',pedestal:'天一门青铜香炉',stonebase:'天一门八方石座',portal:'天一门',
        rail:'天一门石望柱',voussoir:'天一门',flowerheads:'天一门',goutou:'天一门勾头与滴水',northface:'天一门'
      }[key]
      if(focus)assert.equal(hit.part,focus,context+' '+key)
      if(key==='portal'){
        // A shot starting on the edge of the pagoda roof could still
        // see the door at the central ray, so sample the arch as well.
        for(const x of [-1.21,0,1.21]){
          const [u,f]=c.project(x,4.736,-373.022)
          const a=raycast(c,v,u,f)
          assert.ok(a.distance>c.dist*.68,context+' obstructed by '+a.part)
        }
      }
    }

    if(p.id===10&&spot?.kind==='study'){
      const expectation={twins:'双龙戏水栏板',floral:'穿花龙栏板',finial:'龙凤望柱头',fengpost:'龙凤望柱头',steps:'六龙丹陛石',scroll:'六龙丹陛石',porch:'钦安殿前抱厦',crown:'钦安殿宝顶',curb:'行龙砖',censer:'古铜方香炉',eastwing:'东香亭',westwing:'西香亭'}[spot.slug]
      if(expectation)assert.equal(hit.part,expectation,context)
      if(spot.slug==='finial'||spot.slug==='fengpost')assert.equal(hit.detailKey,spot.slug,context+' target')
      if(spot.slug==='steps'){
        // Six heads as three pairs on one slab, not three separate objects.
        const q=measured,leaves=v.filter(m=>m.geo.leaves).map(m=>({...m,geo:{...m.geo,leaves:false}}))
        for(let t of [.191,.475,.793])for(let f of [-1,1]){
          const [a,b,d]=c.project(.227*f,.206+q.h-(q.h-.072)*t,q.front+q.mainRun*t)
          assert.ok(a>w*.04&&a<w*.96&&b>h*.076&&b<h*.849,context+' frame')
          assert.equal(raycast(c,v,a,b).part,'六龙丹陛石',context+' relief occluded')
          assert.ok(raycast(c,leaves,a,b).distance>d-.16,context+' leaves over the carved stone')
        }
      }
    }
    if(p.id===45){
      if(['trunk','kneeling','saddle','westcast'].includes(spot?.slug))assert.match(hit.part,/铜镀金跪象/,context)
      if(spot?.slug==='southgate')assert.match(hit.part,/承光门/,context)
    }
    if(spot?.slug==='turn'||spot?.slug==='yemen')assert.ok(hit.distance>c.dist*.69,context+' wall in front of camera')
    if(spot?.kind==='plaque'){
      const a=spot.a,failed=[]
      for(const u of [-.422,0,.422])for(const vSign of [-.432,0,.432]){
        if(!u&&!vSign)continue
        const r=a.w*u,h=a.h*vSign,s=h*Math.sin(a.angle)
        const [X,Y,Z]=c.project(a.x+r*Math.cos(a.yaw)+s*Math.sin(a.yaw),a.y+h*Math.cos(a.angle),a.z-r*Math.sin(a.yaw)+s*Math.cos(a.yaw))
        const probe=raycast(c,v,X,Y)
        if(!probe.part.startsWith('匾额 · ')||X<0||X>=c.w||Y<0||Y>=c.h||Math.abs(Z-probe.distance)>a.h*.165)failed.push([u,vSign,probe.part,Math.round((probe.distance-Z)*100)/100])
      }
      assert.deepEqual(failed,[],context+' inscription obscured')
    }
    if(spot?.kind==='vessel')assert.match(hit.part,/铜缸|铁缸/,context+' '+hit.part)
    if(spot?.slug==='vat')assert.ok(hit.distance>c.dist*.5,context+' vessel camera clipped')
    if(p.id===20&&j===1)assert.equal(hit.part,'慈宁宫',context)
    if(spot?.kind==='study'){
      const q={phoenix:'龙凤御路石',paper:'慈宁宫',backgate:'慈宁门',stone:'云龙御路石',flower:'琉璃团花',screen:'琉璃团花',shrine:'鎏金铜亭',burner:'鎏金香炉',
        posts:'沥粉贴金云龙柱',plinth:'沥粉贴金云龙柱',scales:'沥粉贴金云龙柱',eastgold:'沥粉贴金云龙柱',talon:'沥粉贴金云龙柱',
        crane:'仙鹤与海水山石',runner:'宝座前陈设',votive:'蓝地珐琅器与曲腿高几',chair:'金漆宝座',
        elephant:'宝象与嵌饰高几',luduan:'甪端香熏与方几',tower:'盘龙香亭',dais:'金漆宝座'}[spot.slug]
      if(q)assert.equal(hit.part,q,context)
      const north={
        19:{smoke:'云纹铜香炉',dial:'立式日晷',poem:'养心殿 · 陈设',cases:'养心殿 · 陈设',stand:'养心殿 · 陈设',lattice:'养心殿'},
        38:{fire:'铜鎏金麒麟'},
        39:{hood:'养性殿',sash:'养性殿',dial:'养性殿日晷',pines:'东侧白皮松'},
        47:{blooms:'养心门九花',lamp:'养心门方灯'},
        48:{doors:'养性门',studs:'养性门',return:'养性门'}
      }[p.id]?.[spot.slug]
      if(north)assert.equal(hit.part,north,context)
    }
    if(p.id===3&&spot?.slug==='posts'){
      const columns=v.filter(m=>m.geo.name==='沥粉贴金云龙柱')
      assert.equal(columns.length,6,context+' all shafts in frustum')
      for(const {geo:o} of columns){
        const x=o.x,z=o.z
        assert.ok(Math.abs(Math.abs(o.x)-taiheAxes.x[6])<1e-5)
        assert.ok(taiheAxes.z.slice(1,4).some(t=>Math.abs(z-89.52-t)<1e-5))
        // The rear couplets conceal the centres of two columns. At
        // least one exposed section of the correct shaft must be visible.
        assert.ok([13.17,16,9.32,17.73,15.63].some(Y=>[0,.299,-.291,.392,-.398].some(offset=>{
          const [a,b,d]=c.project(x+c.a[0]*offset,Y,z+c.a[2]*offset)
          if(d<0||a<0||b<0||a>=w||b>=h)return false
          const pick=raycast(c,v,a,b)
          return pick.part===o.name&&Math.hypot(pick.point[0]-x,pick.point[2]-z)<.527
        })),context+' occlusion '+x+','+z)
      }
    }
    if(p.id===3&&j===23){
      assert.equal(v.filter(m=>m.geo.name==='蓝地珐琅器与曲腿高几').length,4,context)
      assert.equal(v.filter(m=>m.geo.name==='仙鹤与海水山石').length,2,context)
      for(const name of ['宝象与嵌饰高几','甪端香熏与方几','盘龙香亭'])assert.equal(v.filter(m=>m.geo.name===name).length,2,context+' '+name)
      assert.ok(v.every(m=>m.geo.id===3)&&c.courtInterior,context)
    }

    const focus=closeUps[p.id+'/'+j]
    if(focus)assert.equal(hit.part,focus,context)
    if(roofStops.includes(p.id)&&j===roofIndex(p.id)){
      const marks=crest(world,p.id).marks
      // Yangxinmen has a rider followed by one beast on the short hip.
      if(p.id===47)assert.equal(marks.length,2,context)
      else assert.ok(marks.length>=4&&marks.length<=11,context)
      for(const a of marks){
        const [x,y,z]=c.project(...a)
        assert.ok(x>0&&x<w&&y>0&&y<h&&z>0,context+' procession bounds')
      }
    }
    if(rainStops.includes(p.id)&&j===rainStopIndex(p.id)){
      assert.equal(hit.part,'排水螭首',context)
      assert.ok(hit.distance>c.dist*.56,context+' spout camera clipped')
      const ribbon=streams(c,v,true)
      assert.ok(ribbon.data.length>0&&ribbon.data.length%21===0,context+' stream')
    }
    const shared=['三大殿','后三宫','广场','横街','回望','桥上','甬路','门洞']
    if(p.id===3&&j>=11&&j<=13){
      const wet=streams(c,v,true)
      assert.ok(wet.data.length>0&&wet.data.length%21===0)
      for(let k=0;k<wet.data.length;k+=7)assert.ok(Number.isFinite(wet.data[k]+wet.data[k+1]+wet.data[k+2]))
      if(j===11)assert.equal(hit.part,'排水螭首',context)
    }
    // The court gates stand open. The centre ray goes into the garden,
    // and the beam over that same opening must still belong to Shunzhen.
    const opening=p.id===45&&['passage','flank'].includes(spot?.slug)
    if(opening){
      const port=spot.slug==='passage'
      const [X,Y]=c.project(...(port?[-.24,3.86,-418.689]:[13.41,3.19,-422.84]))
      assert.equal(raycast(c,v,X,Y).part,'承光门与两翼',context+' lintel')
      assert.equal(hit.part,port?'钦安殿':'堆秀山与御景亭',context+' open door')
      assert.ok(hit.distance>c.dist*1.5)
    }
    // Seen at an angle the open passage looks through to the opposite
    // side range. The closed gates stop the very same ray. Sample both
    // front posts and the lintel as well, including the narrow phone view.
    const throughMiddle=(p.id===63||p.id===64)&&j===0
    if(p.id>=63&&p.id<=66){
      if(j<=1)for(const [dx,level,dz] of [[-3.008,4.55,4.18],[3.008,4.55,4.18],[0,7.79,3.7]]){
        const [a,b]=c.project(p.x+dx,level,p.z+dz)
        assert.ok(a>0&&a<w&&b>0&&b<h,context+' cropped portal')
        assert.equal(raycast(c,v,a,b).id,p.id,context+' missing portal frame')
      }
      if(throughMiddle){
        assert.equal(hit.part,p.id===63?'保和殿东庑':'保和殿西庑',context+' blocked throughway')
        assert.ok(hit.distance>c.dist*2,context)
      }else{
        assert.ok(hit.distance>c.dist*.73&&hit.distance<c.dist*1.29,context)
        const part=[p.name,p.name,p.name,'檐角走兽',null,p.name+' · 砖坡与栏板',p.name,p.name,'山花 · 卷草',p.name+' · 掖墙与横庑'][j]
        if(part)assert.equal(hit.part,part,context)
      }
    }
    const sharedStair=p.id===4&&spot?.slug==='longsteps'
    if(sharedStair||p.id===3&&['flanks','eaststeps','weststeps'].includes(spot?.slug))
      assert.equal(hit.part,'三台',context)
    const expectedOwner=throughMiddle?-1:sharedStair?3:p.id===10&&j===2?52:p.id===10&&j===3?54:(p.id===49||p.id===50)&&spot?.slug==='gallery'?(p.id===49?43:51):opening?(spot.slug==='passage'?10:54):p.id===20&&spot?.slug==='backgate'?38:p.id
    if(p.id>=0&&!openWell&&!skyWell&&!shared.includes(choices[j][0]))assert.equal(hit.id,expectedOwner,context+' '+hit.part)
    if(p.id===3&&j===3){
      const a=v.find(m=>m.geo.name==='太和殿')
      assert.equal(a.markers.length,procession.length)
      assert.equal(a.level,3,context)
      for(let P of a.markers){
        const [x,y,z]=c.project(...P)
        assert.ok(x>0&&x<w&&y>0&&y<h&&z>0)
      }
      markers=true
    }
    if(p.id===3&&j>=5&&j<=10){
      assert.equal(hit.part,j===10?'鎏金铜缸':'丹陛陈设',context)
      assert.equal(nearestExhibit(hit.point),j,context)
    }
    peak=Math.max(peak,v.reduce((n,m)=>n+m.data.length/21,0))
    recycle();cases++
  }
}
assert.ok(markers&&evicted>0)
console.log('Model and camera checks:',cases,'views across 3 screen sizes,',peak,'peak triangles.')
// A pause in a gesture must never change the set of drawn meshes or their detail.
for(const [id,j] of [[3,0],[3,3],[1,2],[0,0],[-1,0],[3,22],[3,24],[11,2],[5,5],[35,6],[36,2],[10,4],[7,roofIndex(7)]]){
  for(const sw of [false,true]){
    const cam=camera(aim(id,j,390,844,world),390,844)
    const levels=active=>world.visible(cam,active,sw).map(m=>[m.geo.key,m.level])
    assert.deepEqual(levels(true),levels(false))
    recycle()
  }
}
assert.ok(stabilize({x:999,y:-1,z:999,yaw:0,pitch:-2,span:0,lens:.6}).span>=1.75)
// Both routes pass through an open middle portal, go down the far
// slope and stop at the closed rear doors. Exercise real collision cells,
// not just a plan or a screenshot of an empty opening.
{
 const user=new Pedestrian(world)
 const go=(...stages)=>{
   for(const [x,z,y] of stages){
     user.step(x-user.x,user.z-z)
     assert.ok(Math.abs(user.x-x)+Math.abs(user.z-z)<.009&&Math.abs(user.y-y)<.049,
       'Blocked or hovering at '+[x,z,y]+' -> '+[user.x,user.z,user.y])
   }
 }
 for(const v of [1,-1]){
   const X=v*78.38
   assert.ok(user.start(v>0?63:64))
   go([X,121,1.394],[X,113,2.637],[X,104,2.71],[X,98,2.71],[X,88,2.292],
      [X,73,.072],[X,31,.072],[X,0,.072],[X,-20,2.359],[X,-32,2.71])
   user.step(0,3)
   assert.ok(user.z>-33.16&&user.z<-32.48,'Closed leaves must stop a visitor')
   Object.assign(user,{x:58.61*v,z:132.49,y:0})
   go([44*v,132.49,2.71],[41.56*v,132.49,2.71],[41.56*v,121.49,5.42],[32.61*v,121.49,8.13])
   Object.assign(user,{x:65.42*v,z:110.14,y:2.71})
   go([58*v,110.14,5.42])
   Object.assign(user,{x:52.15*v,z:30.72,y:.04})
   go([41.11*v,30.72,2.018],[35.55*v,30.72,3.825],[20.49*v,30.72,8.13])
 }
 for(const p of spouts){
   const d=Math.abs(p.x)
   assert.ok(d<66.45||d>90.4||Math.abs(p.z-101.61)>11.4&&Math.abs(p.z+33.18)>11.4,'Outlet in gate deck')
   assert.ok(!(d>51&&d<69&&Math.min(Math.abs(p.z-101.61),Math.abs(p.z+33.18))<.758),'Outlet in stepped wall')
 }
}
const walker=new Pedestrian(world)
// A walker passes through the fork in both directions but not through
// either bole. Both octagonal stones obstruct a direct approach.
{
  const M=walker.map
  for(let x of [-.048,0,.048])for(let v of [-1,1]){
    let h=.105
    for(let i=0;i<=60;i++){
      h=M.support(x,-383.39+v*(i-30)*.044,h)
      assert.ok(h!==undefined,'arch path '+x+' '+v+' '+i)
    }
  }
  for(let s of [-1,1]){
    assert.equal(M.support(.739*s,-383.39,.114),undefined)
    assert.equal(M.support(5.813*s,-380.111,.079),undefined)
    assert.ok(M.support(6.405*s,-380.111,.079)!==undefined)
  }
}
// The mountain sprays are fed from the two basins rather than the
// gravity drains. Their simulated jets must fall back inside the basins.
{
  const bowls=world.items.filter(o=>o.waterwork)
  assert.equal(bowls.length,2)
  for(const o of bowls)for(const strong of [true,false]){
    const source=o.waterwork,f=fall(source,strong),q=f.at(f.end)
    assert.ok(source.jet&&f.at(f.end*.4)[1]>2.49&&Math.abs(q[1]-1.366)<1e-5)
    assert.ok(Math.hypot(q[0]-o.x,q[2]-o.z)<.645)
  }
  const c=camera(aim(54,views(54).findIndex(s=>s[10]?.slug==='jet'),390,844,world),390,844)
  const v=world.visible(c)
  assert.ok(streams(c,v,true,true).data.length>0)
  assert.equal(streams(c,v.filter(m=>!m.geo.waterwork),true,true).data.length,0)
}
// A path across both thresholds, from the floor and from the garden.
// All four arms are permeable. The closed sidelights must still stop us.
for(const id of [52,53]){
 const {x,z}=entry(id),obj=world.items.find(m=>m.id===id&&m.name===entry(id).name)
 const v=world.mesh(obj,1).data,b=new Uint8Array(v.buffer,v.byteOffset,v.byteLength)
 let phoenix=0
 for(let i=0;i<v.length;i+=21)if(b[i*4+23]===M.springFeng+Number(id===52))phoenix++
 assert.equal(phoenix,40,'twenty painted panels '+id)
 for(const [u,w] of [[0,1],[1,0],[0,-1],[-1,0]]){
   let h=.96
   for(let j=0;j<=224;j++){
     const r=.081*(112-Math.abs(j-112))
     h=walker.map.support(x+u*r,z+w*r,h)
     assert.ok(Number.isFinite(h),'passable step '+[id,u,w,r])
   }
   assert.ok(Math.abs(h-.96)<.004,'pavilion floor')
   assert.equal(walker.map.support(x+u*6.353-w*1.313,z+w*6.353+u*1.313,h),undefined)
 }
}
// Test both directions of the hidden openings in addition to the
// default axis walk. Each of the two doors should stop the visitor.
{
 const place=(x,z,yaw=0)=>Object.assign(walker,{x,z,yaw,metres:0,y:.04})
 for(const [x] of fiveMouths){
   place(x,449)
   walker.step(0,-41.242)
   assert.ok(Math.abs(walker.z-490.242)<.001,'north mouth '+x)
   if(Math.abs(x)<20)continue
   const v=Math.sign(x)
   walker.step(-v*15,0)
   assert.ok(v*walker.x>41.80&&v*walker.x<42.06)
   place(v*32,490.242)
   walker.step(v*21,0)
   assert.ok(v*walker.x>40.8&&v*walker.x<41.10)
   place(v*32,522.01)
   walker.step(v*33,0)
   assert.ok(v*walker.x<40.3,'former hole in wing')
 }
 for(const id of [11,12,13])for(const dx of [-9.31,0,9.31]){
   const {x,z,yaw}=entry(id),u=Math.cos(yaw),v=Math.sin(yaw)
   place(x+u*dx+v*19,z-v*dx+u*19,yaw)
   walker.step(0,38)
   assert.ok(dx?walker.metres>6.7&&walker.metres<7:Math.abs(walker.metres-38)<1e-6,'portal '+[id,dx])
 }
 place(-.24,-412)
 walker.step(0,22)
 assert.ok(walker.z< -429&&walker.z> -430)
 place(-18.94,-422.921)
 walker.step(37,0)
 assert.ok(walker.x>17.99,'lateral gates open in the photographed view')
}

assert.equal(landings.length,places.length)
assert.deepEqual(walks.flat().sort((a,b)=>a-b),places.map(p=>p.id))
assert.equal(walker.start(-1),false)
assert.equal(walker.start(landings.length),false)
for(const p of places){
  assert.ok(walkable(p.id))
  assert.equal(nextWalk(nextWalk(p.id,1),-1),p.id)
  assert.ok(walker.start(p.id),p.name)
  for(const [w,h] of [[1364,936],[390,844],[568,320]]){
    const cam=camera(walker.state(w,h),w,h)
    assert.ok(Math.abs(cam.eye[1]-walker.y-1.65)<.00001)
    assert.ok(Math.abs(cam.eye[0]-walker.x)<.00001&&Math.abs(cam.eye[2]-walker.z)<.00001)
    const meshes=world.visible(cam)
    assert.ok(meshes.some(m=>m.geo.id===p.id),p.name)
    const r=raycast(cam,meshes,cam.cx,cam.cy)
    const aimId=p.id===1?2:p.id===10?44:p.id
    assert.equal(r.id,aimId,p.name+' entrance hidden by '+r.part)
    assert.ok(r.distance>2.7,p.name+' obstruction')
    recycle()
  }
  assert.ok(walker.step(0,1),p.name)
  assert.ok(walker.metres>.988,p.name+' first step blocked')
}
walker.start(0)
walker.step(0,154.2)
assert.ok(Math.abs(walker.z-399.8)<.001&&walker.y>1.26&&walker.y<1.35,'on the central bridge')
walker.step(0,110)
assert.ok(walker.z>298&&walker.z<301&&walker.y>4.2,'blocked by closed central gate')
walker.start(1)
walker.step(0,23);walker.step(10,0)
assert.ok(walker.x>2.5&&walker.x<3.9,'stays inside the bridge rail')
walker.start(3)
walker.step(0,75)
assert.ok(Math.abs(walker.y-8.13)<.001,'climbs three terraces')
walker.step(0,100)
assert.ok(walker.z>100&&walker.z<108,'stops at the hall door')
console.log('Walk tests passed for all '+landings.length+' starts, ground elevation, steps, walls, gates and bridge rails.')
// Exercise the rasterizer directly with a synthetic neutral surface palette.
globalThis.devicePixelRatio=1
let pixelData
const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:image=>{pixelData=image.data}}
const palette=Array(M.last+1).fill(new Uint8Array(256*256*4).fill(255))
const fallback=new Raster({getContext:()=>ctx},palette)
for(let id of [-1,0,1,3,10,11]){
  const c=camera(aim(id,0,304,226),304,226)
  const v=world.visible(c,false,true)
  fallback.render(world,c,v,false)
  const settled=pixelData.slice()
  fallback.render(world,c,world.visible(c,true,true),true)
  assert.deepEqual(pixelData,settled,'Drag/release changed software pixels')
  assert.ok(pixelData.some((v,i)=>v>0&&i%4<3),entry(id).name)
  if(id>=0)assert.equal(raycast(c,v,c.cx,c.cy).id,id,'software '+entry(id).name)
}
// Input and projection. Tests use CSS pixels even when the renderer has a
// higher pixel ratio. An oblique camera ray is intentionally not unit length.
{
  const c=camera({x:0,y:0,z:0,yaw:0,pitch:0,span:8,lens:2,vp:.5},800,600)
  const face={bounds:[-20,-20,0,20,20,0],geo:{id:3,name:'target'},data:Float32Array.from(
    [[-20,-20],[20,-20],[0,20]].flatMap(([x,y])=>[x,y,0,0,0,0,0]))}
  const hit=raycast(c,[face],637,345)
  assert.ok(Math.abs(hit.distance-16)<1e-8)
  assert.ok(Math.hypot(...hit.point.map((x,i)=>x-c.eye[i]))>hit.distance)
  let projections=0,interiors=0
  for(const [w,h]of [[320,568],[390,844],[568,320],[1024,768],[1920,1080]]){
    for(const pitch of [-1.522,-.118,.08,.547,.76,1.3,1.57075])for(const yaw of [-3.1,-1.2,0,.48,2.14]){
      for(const lens of [.2,.351,1.2,4.65,28])for(const f of [.72,1,1.24]){
        const s={x:13,y:8,z:-27,yaw,pitch,span:12.8,lens,vp:.432}
        const X=w*.308,Y=h*.567
        const a=eyeGrip(s,w,h,X,Y,lens*s.span*.824,pitch<0)
        for(let t=0;t<5;t++){
          const x=X+t*w*.071,y=Y-t*h*.062
          moveGrip(s,a,w,h,x,y,f,.071)
          const [u,v]=camera(s,w,h).project(a.X,a.Y,a.Z)
          assert.ok(Math.hypot(u-x,v-y)<1e-6,'Lost pointer anchor '+[pitch,yaw,lens,f,t])
          projections++
        }
      }
    }
    const cityPlan=aim(-1,1,w,h),original=cityPlan.span
    const pinned=eyeGrip(cityPlan,w,h,120,140,0,false)
    moveGrip(cityPlan,pinned,w,h,170,200,1,0,1.75,27900/cityPlan.lens)
    assert.equal(cityPlan.span,original,'Dragging cannot crop the city plan')
    for(const key of Object.keys(roomRanges)){
      const id=Number(key)
      for(const [i,v] of views(id).entries()){
        const q=v[10]
        if(!(q?.a?.inside||q?.kind==='room'||id===3&&i>=23&&i<=26))continue
        const s=aim(id,i,w,h)
        const inside=()=>{
          const c=camera(s,w,h)
          assert.equal(c.courtInterior?3:c.lining?.id,id,'Eye crossed a wall '+[id,i,w,h])
        }
        inside()
        assert.equal(stayInside(s,id),false,'Initial camera outside the safe volume '+[id,i])
        const pin=eyeGrip(s,w,h,w*.68,h*.36,0,true)
        for(let n=0;n<48;n++){
          const f=n<24?1.223:.81
          moveGrip(s,pin,w,h,w*.68,h*.36,f,0,.32,5350,id)
          stayInside(s,id)
          assert.ok(Number.isFinite(s.span)&&s.span>=.31999)
          inside()
        }
        for(let k=0;k<8;k++){
          s.yaw=k*Math.PI/4
          s.pitch=k%2?1.569:-1.52
          slideFrame(s,k%2?150:-150,k%3?-250:250)
          stayInside(s,id)
          inside()
        }
        interiors++
      }
    }
  }
  assert.ok(Math.abs(twistAngle(Math.PI-.01,-Math.PI+.01)-.02)<1e-10)
  assert.deepEqual(twoContacts([5,7],[9,7]),[7,7,4,0])
  console.log('Pointer projection checks',projections,'interior checks',interiors)
}
// Real handler order, including one pointer left after a two-finger gesture.
{
  const listeners=new Map()
  let rotate=0,pan=0,scale=1,twist=0,picks=0,walking=false,panFirst=true,relax=0
  const zooms=[]
  const surface={addEventListener:(name,fn)=>listeners.set(name,fn),setPointerCapture(){}}
  globalThis.document={addEventListener(){}}
  installControls(surface,{
    pause(){relax++},live:()=>true,pov:()=>walking,panFirst:()=>panFirst,
    grab:(a,b,f,t)=>{pan+=b[0]-a[0];scale*=f;twist+=t},
    rotate:dx=>rotate+=dx,pan:dx=>pan+=dx,
    zoom:(f,...args)=>{scale*=f;zooms.push([f,...args])},pick:()=>picks++
  })
  const event=(name,id,x,y,rest={})=>listeners.get('pointer'+name)({button:0,pointerId:id,clientX:x,clientY:y,preventDefault(){},...rest})
  const swipe=(rest={})=>{
    event('down',1,100,100,rest);event('move',1,118,105);event('up',1,118,105)
  }
  swipe()
  assert.equal(pan,18);assert.equal(rotate,0)
  swipe({button:2});swipe({shiftKey:true})
  panFirst=false;swipe()
  assert.equal(rotate,54);assert.equal(pan,18)
  panFirst=true
  event('down',1,100,100);event('down',2,200,100)
  event('move',2,245,129)
  event('up',2,245,129)
  const before=pan
  event('move',1,110,110);event('up',1,110,110)
  assert.equal(pan-before,10);assert.ok(scale<.8&&twist>.1)
  assert.equal(rotate,54);assert.equal(picks,0)
  event('down',1,88,87);event('cancel',1,88,87);event('up',1,88,87)
  for(let i=0;i<2;i++){event('down',1,99,101);event('up',1,99,101)}
  assert.equal(picks,0);assert.equal(zooms.length,1)
  assert.deepEqual(zooms[0].slice(1,3),[99,101])
  const wheel=x=>listeners.get('wheel')({clientX:x,clientY:97,deltaMode:0,deltaY:-58,preventDefault(){}})
  wheel(162);wheel(162);wheel(180)
  assert.ok(zooms[2][3]);assert.ok(!zooms[3][3])
  let visited=0
  const target={closest:s=>s==='.tag'?target:null,click:()=>visited++}
  const offset=pan
  swipe({target})
  assert.equal(pan-offset,18);assert.equal(visited,0)
  event('down',1,120,160,{target});event('up',1,120,160)
  assert.equal(visited,1)
  walking=true
  swipe();swipe({shiftKey:true})
  assert.equal(rotate,90)
  assert.ok(relax>=9);assert.equal(picks,0)
  console.log('Mouse, touch, pinch, twist, wheel, cancellation and walking look passed.')
}
// Integrate at several refresh rates. The first tick, maximum yaw per
// frame, diagonal movement, and the release tail are bounded independently.
function drive(hz,diagonal=false){
  const c=new Steering(),total=[0,0,0,0],angle=[],move=[]
  const s=diagonal?3.1/Math.sqrt(2):3.1
  c.set(0,diagonal?s:0,s,1.18,0)
  for(let i=1;i<=hz*2;i++){
    const a=c.read(1000*i/hz)
    if(i===hz)c.set(1000,0,0,0,0)
    total[0]+=a.x;total[1]+=a.z;total[2]+=a.yaw;total[3]+=a.pitch
    move.push(Math.hypot(a.x,a.z));angle.push(a.yaw)
    if(i>hz*1.25)assert.equal(a.active,false)
  }
  assert.ok(Math.max(...angle)<=1.18/hz+.00001)
  assert.ok(move[0]<3.1/hz*.39)
  assert.ok(angle.slice(0,hz).every(a=>a>0))
  assert.ok(move.slice(hz).reduce((a,b)=>a+b)<.085)
  return [Math.hypot(total[0],total[1]),total[2]]
}
const reference=drive(60)
for(const hz of [20,30,45,60,90,120,144]){
  for(const diag of [true,false]){
    const list=drive(hz,diag)
    assert.ok(Math.abs(list[0]-reference[0])<.00023)
    assert.ok(Math.abs(list[1]-reference[1])<.00018)
  }
}
const tap=new Steering()
tap.set(3,0,3.1,1.18,0);tap.set(12,0,0,0,0)
const firstTap=tap.read(16.66)
assert.ok(firstTap.z>0&&firstTap.z<.02&&firstTap.yaw<.01)
tap.set(70,0,6.5,-1.18,0)
const lost=tap.read(1500)
assert.ok(Math.abs(lost.yaw)<.08&&lost.z<.441)
tap.clear();assert.equal(tap.read(1540).active,false)
console.log('Continuous movement passed at 20, 30, 45, 60, 90, 120 and 144 Hz.')

await import('./tools/check-view-keys.mjs')
