// Bind the complete facsimile sets before publication. A route change
// never depends on a later decoration request. Keep the original contours,
// counters, triangulation and seals, also when rebuilding a bound book.
import {titleBooks} from './letter-sources.mjs'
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
if(!parts.has(38))throw Error('Missing Zhonghe tablet')
const names=[['qianqing',300,6],['taihe',306,3],['zhonghe',309,3],['baohe',312,3]]
for(const [name,start,count] of names){
 const set=records(gunzipSync(readFileSync('assets/'+name+'-ink.bin')))
 if(set.size!==count)throw Error('Invalid inscription set '+name)
 for(let i=start;i<start+count;i++){
   if(!set.has(i))throw Error('Missing original '+name+' '+i)
   parts.set(i,set.get(i))
 }
}
const sign=records(readFileSync('assets/zhonghe-sign.bin'))
if([...sign.keys()].join(',')!=='38,315,316')throw Error('Incomplete Zhonghe motto and marginal inscriptions')
for(const [key,v] of sign)parts.set(key,v)
const wings=records(readFileSync('assets/yangxin-ink.bin'))
if([...wings.keys()].join(',')!=='419,420')throw Error('Missing Yangxin screen leaf')
for(const [key,part] of wings)parts.set(key,part)
for(const {data} of titleBooks())for(const [key,part] of records(data)){
 parts.set(key,part)
}
const data=Buffer.concat([old.subarray(0,6),...[...parts].sort(([a],[b])=>a-b).map(([,v])=>v)])
data.writeUInt16LE(parts.size,4)
if(!data.equals(old)){
 if(process.argv.includes('--check'))throw Error('Inscription sources changed. Run npm run build.')
 writeFileSync(file,data)
}
