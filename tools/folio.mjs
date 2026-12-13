// Run from tools/bundle.mjs in the existing static source directory.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
const {unpack}=await import(pathToFileURL(process.cwd()+'/folio.js'))
const book=readFileSync('assets/calligraphy.bin'),font=readFileSync('assets/scene-type.woff2'),distance=readFileSync('assets/distance.webp')
const h=[],x=[],y=[],A=[],B=[],C=[]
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
   // An ear is usually followed by another along the remaining
   // perimeter. Record corrections, including all bridges over holes.
   // This is lossless for arbitrary triangulations and winding orders.
   const next=[]
   for(let r=0;r<rings;r++){
     const n=keep(),first=next.length
     if(n<3)throw Error('Bad inscription perimeter')
     for(let i=1;i<n;i++)next.push(first+i)
     next.push(first)
   }
   for(let i=0;i<next.length;i++){x.push(word());y.push(word())}
   if(f%3)throw Error('Incomplete triangle')
   let p=0
   for(let i=0;i<f;i+=3){
     const a=word(),b=word(),c=word()
     if(Math.max(a,b,c)>=next.length)throw Error('Bad inscription index')
     // Follow the contour left by the previous ear. Skipping removed
     // vertices makes this a short count even on finely traced curves.
     // Absolute escapes cover bridges, restarts and disconnected rings.
     let node=p,steps=0
     while(node!==a&&steps<24){node=next[node];steps++}
     const code=steps<24?steps:24+a
     if(code>65535)throw Error('Oversized calligraphy shape')
     A.push(code);B.push(b-next[a]);C.push(c-next[b])
     p=next[a]=c
   }
 }
}
if(pos!==book.length)throw Error('Invalid calligraphy package')
const out=Buffer.alloc(20+book.length)
out.writeUInt32LE(0x334b4e49);out.writeUInt32LE(h.length,4)
out.writeUInt32LE(x.length,8);out.writeUInt32LE(A.length*3,12);out.writeUInt32LE(font.length,16)
let cursor=20
for(const n of h){out.writeUInt16LE(n,cursor);cursor+=2}
for(const xs of [x,y,A,B,C]){
 let p=0
 for(let j=0;j<xs.length;j++){
   const d=(xs[j]-(xs===x||xs===y?p:0))<<16>>16,v=(d<<1)^(d>>31)
   const packed=xs===A?xs[j]:v
   out[cursor+j]=packed;out[cursor+j+xs.length]=packed>>>8;p=xs[j]
 }
 cursor+=xs.length*2
}
const result=gzipSync(Buffer.concat([out,font,distance]),{level:9})
const copy=unpack(Uint8Array.from(gunzipSync(result)).buffer)
for(const [k,buf] of Object.entries({book,font,distance}))if(!Buffer.from(copy[k]).equals(buf))throw Error('Lossless check failed: '+k)
writeFileSync('assets/folio.bin',result)
console.log('Verified letter, font and distant surface bytes. '+result.length+' byte delivery.')
