// Compare each editable volume with the live book, the actual drawing
// commands sent to the distance atlas, and the image embedded for first paint.
import {strict as assert} from 'node:assert'
import {readFileSync as read,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {titleBooks,revised} from './letter-sources.mjs'
import {readForms} from '../brush.js'
import {decodeLetters,layer,signs,paintBoard} from '../tablet.js'
import {boards} from '../shots.js'

const buffer=Uint8Array.from(read('assets/calligraphy.bin')).buffer
const live=readForms(buffer)
decodeLetters(buffer)
const cards=JSON.parse(read('tools/swatches.json','utf8'))
const refresh=process.argv.includes('--refresh')
const images={},seen=new Set()
let vertices=0,holes=0,faces=0,checked=0
const registry='tools/title-paint.json'
const suffix={48:'i',51:'c',52:'y',53:'f',54:'b',55:'j'}
for(const {book} of titleBooks())for(const [i,paths] of book){
 const label=i+' '+signs[i],k=layer(i)
 assert.ok(!seen.has(k),label+' repeated layer')
 seen.add(k)
 assert.deepEqual(paths,live.get(i),label+' unbound. Run node tools/bind-inscriptions.mjs')
 for(const {xy,rings,triangles:T} of paths){
   const P=xy.map(p=>p.map(v=>Math.round(v*65535)))
   const cross=(i,j)=>P[i][0]*P[j][1]-P[j][0]*P[i][1]
   let start=0,area=0,panels=0
   for(const n of rings){
     let winding=0
     assert.ok(n>=3,label+' degenerate contour')
     for(let j=0;j<n;j++)winding+=cross(start+j,start+(j+1)%n)
     assert.ok(start?winding<0:winding>0,label+' reversed contour')
     start+=n;area+=winding
   }
   for(let j=0;j<T.length;j+=3){
     const a=T[j],b=T[j+1],c=T[j+2],size=cross(a,b)+cross(b,c)+cross(c,a)
     assert.ok(size>0,label+' empty or flipped triangle')
     panels+=size
   }
   assert.equal(panels,area,label+' hole filled or edge missing')
   vertices+=P.length;holes+=rings.length-1;faces+=T.length/3
 }
 const trace=[]
 // Sign the artwork and palette actually seen by the canvas. A style
 // change, stamp, moved vertex or yellow fallback will invalidate the proof.
 const ctx={set fillStyle(a){trace.push(a)}}
 for(const method of ['fillRect','beginPath','moveTo','lineTo','closePath','fill']){
   ctx[method]=(...p)=>trace.push([method,...p])
 }
 paintBoard(ctx,i)
 if(i===48){
   const mark=paths.filter(r=>r.xy.length===8&&r.xy.every(([u,v])=>u>.47&&u<.52&&v<.225))
   assert.equal(mark.length,1,'德洽六宮 missing centred square')
   assert.deepEqual(mark[0].rings,[4,4],'Leave the seal legend blank')
   assert.equal(trace.filter(r=>r==='#a75b41').length,1,'Vermilion registration')
 }
 const art=Buffer.from(cards[k],'base64')
 assert.equal(art.toString('ascii',8,12),'WEBP',label)
 images[i]=createHash('sha256').update(JSON.stringify([i,k,signs[i],trace])).update(art).digest('hex')
 if(refresh)continue
 const t=boards.find(a=>a.i===i)
 assert.ok(t,label+' missing camera')
 const compressed=read('assets/entry'+t.id+(suffix[i]||'')+'.bin')
 assert.ok(compressed.length<=100*1024,label+' entry size')
 const packet=gunzipSync(compressed)
 const offset=24+6*packet.readUInt32LE(20)+12*packet.readUInt32LE(16)
 const size=packet.readUInt32LE(packet.length-13)
 assert.equal(packet.readUInt16LE(14),k,label+' wrong material in preview')
 assert.ok(packet.subarray(offset,offset+size).equals(art),label+' stale preview. Run npm run build')
 checked++
}
assert.equal(seen.size,revised.size)
if(refresh)writeFileSync(registry,JSON.stringify(images,null,2)+'\n')
else assert.deepEqual(images,JSON.parse(read(registry,'utf8')),'Preview and artwork out of sync. Run python3 tools/swatches.py --revised and npm run build')
console.log({titles:seen.size,vertices,holes,faces,checked})
