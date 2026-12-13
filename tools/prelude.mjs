// One versioned response for the files required to start a full scene.
// Byte for byte reversible, including all alpha channels of the normal maps.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const files=['assets/paint.js','assets/folio.bin','plan.json','style.css','assets/base.webp','assets/sky-base.webp','assets/evening-base.webp']
const parts=files.map(f=>read(f))
const head=Buffer.alloc(4+parts.length*4)
head.write('PZ02')
parts.forEach((b,i)=>head.writeUInt32LE(b.length,4+i*4))
const packet=gzipSync(Buffer.concat([head,...parts]),{level:9})
const copy=gunzipSync(packet)
if(!copy.subarray(0,head.length).equals(head))throw Error('Starter header mismatch')
let start=head.length
for(let i=0;i<files.length;i++){
  const end=start+copy.readUInt32LE(4+i*4)
  if(!parts[i].equals(copy.subarray(start,end)))throw Error('Starter changed '+files[i])
  start=end
}
if(start!==copy.length)throw Error('Unexpected trailing data')
write('assets/prelude.bin',packet)
console.log('Verified '+files.length+' startup resources: '+packet.length+' bytes.')
