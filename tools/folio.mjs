// Run from tools/bundle.mjs in the existing static source directory.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
const {unpack}=await import(pathToFileURL(process.cwd()+'/folio.js'))
const book=readFileSync('assets/calligraphy.bin'),font=readFileSync('kai.ttf'),distance=readFileSync('assets/distance.webp')
const h=[],x=[],y=[],faces=[]
let pos=0
const word=()=>{const n=book.readUInt16LE(pos);pos+=2;return n}
const keep=()=>{const n=word();h.push(n);return n}
keep();keep()
const count=keep()
for(let a=0;a<count;a++){
 keep()
 const shapes=keep()
 for(let j=0;j<shapes;j++){
   const rings=keep(),f=keep()
   let n=0
   for(let r=0;r<rings;r++)n+=keep()
   for(let i=0;i<n;i++){x.push(word());y.push(word())}
   for(let i=0;i<f;i++)faces.push(word())
 }
}
if(pos!==book.length)throw Error('Invalid calligraphy package')
const out=Buffer.alloc(20+book.length)
out.writeUInt32LE(0x314b4e49);out.writeUInt32LE(h.length,4)
out.writeUInt32LE(x.length,8);out.writeUInt32LE(faces.length,12);out.writeUInt32LE(font.length,16)
let cursor=20
for(const n of h){out.writeUInt16LE(n,cursor);cursor+=2}
for(const xs of [x,y,faces]){
 let p=0
 for(let j=0;j<xs.length;j++){
   const d=(xs[j]-p)<<16>>16,v=(d<<1)^(d>>31)
   out[cursor+j]=v;out[cursor+j+xs.length]=v>>>8;p=xs[j]
 }
 cursor+=xs.length*2
}
const result=gzipSync(Buffer.concat([out,font,distance]),{level:9})
const copy=unpack(Uint8Array.from(gunzipSync(result)).buffer)
for(const [k,buf] of Object.entries({book,font,distance}))if(!Buffer.from(copy[k]).equals(buf))throw Error('Lossless check failed: '+k)
writeFileSync('assets/folio.bin',result)
console.log('Verified letter, font and distant surface bytes. '+result.length+' byte delivery.')
