// The interior tablet and its two original inscription leaves travel in
// the same required brush book. The small preview uses its own atlas.
// Repack byte-for-byte (including counter winding, triangles and seals)
// even when rebuilding from an already bound book on GitHub Pages.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
function records(buf){
 if(buf.readUInt32LE(0)!==0x00014a5a)throw Error('Unknown inscription book')
 const parts=new Map(),count=buf.readUInt16LE(4)
 let p=6
 const read=()=>{const v=buf.readUInt16LE(p);p+=2;return v}
 for(let k=0;k<count;k++){
   const start=p,key=read(),n=read()
   if(parts.has(key)||!n)throw Error('Duplicate or missing mount '+key)
   for(let j=0;j<n;j++){
     const rings=read(),indices=read()
     let points=0
     for(let i=0;i<rings;i++)points+=read()
     p+=4*points+2*indices
   }
   parts.set(key,buf.subarray(start,p))
 }
 if(p!==buf.length)throw Error('Truncated inscription book')
 return parts
}
const file='assets/calligraphy.bin'
const old=readFileSync(file),parts=records(old)
const pair=records(gunzipSync(readFileSync('assets/zhonghe-ink.bin')))
if(!parts.has(38)||[...pair.keys()].join(',')!=='309,310,311')throw Error('Zhonghe tablet, both leaves and seals required')
const sign=records(readFileSync('assets/zhonghe-sign.bin'))
if([...sign.keys()].join(',')!=='38,315,316')throw Error('Incomplete Zhonghe motto and marginal inscriptions')
for(const [key,v] of [...pair,...sign])parts.set(key,v)
const data=Buffer.concat([old.subarray(0,6),...parts.values()])
data.writeUInt16LE(parts.size,4)
if(!data.equals(old)){
 if(process.argv.includes('--check'))throw Error('Zhonghe leaves changed. Run npm run build.')
 writeFileSync(file,data)
}
