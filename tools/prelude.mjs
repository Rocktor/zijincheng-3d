// One versioned response for the files required to start a full scene.
// Byte for byte reversible, including all alpha channels of the normal maps.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {packLayout} from './layout-pack.mjs'
const {layoutText}=await import(pathToFileURL(process.cwd()+'/layout-packet.js'))
const files=['assets/paint.js','assets/folio.bin','plan.json','style.css','assets/base.webp','assets/sky-base.webp','assets/evening-base.webp']
const parts=files.map(f=>f==='plan.json'?packLayout(read(f,'utf8')):read(f))
const head=Buffer.alloc(4+parts.length*4)
head.write('PZ03')
parts.forEach((b,i)=>head.writeUInt32LE(b.length,4+i*4))
const packet=gzipSync(Buffer.concat([head,...parts]),{level:9})
const copy=gunzipSync(packet)
if(!copy.subarray(0,head.length).equals(head))throw Error('Starter header mismatch')
let start=head.length
for(let i=0;i<files.length;i++){
  const end=start+copy.readUInt32LE(4+i*4)
  if(!parts[i].equals(copy.subarray(start,end)))throw Error('Starter changed '+files[i])
  if(i===2&&layoutText(copy.subarray(start,end))!==read(files[i],'utf8'))throw Error('Changed coordinates')
  start=end
}
if(start!==copy.length)throw Error('Unexpected trailing data')
write('assets/prelude.bin',packet)
console.log('Verified '+files.length+' startup resources: '+packet.length+' bytes.')
