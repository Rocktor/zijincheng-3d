import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
const source=process.argv[2]||fileURLToPath(new URL('../../../',import.meta.url))
const root=existsSync(join(source,'dist','garden-cast.js'))?join(source,'dist'):source
const dir=pathToFileURL(resolve(root)+'/')
const site=existsSync(new URL('indexed.js',dir))?'indexed':'baseline'
if(!global.gc)throw Error('Run node --expose-gc bronze.mjs')
const {decodeCast,bronzeMesh}=await import(new URL('garden-cast.js',dir))
const {Mesh}=await import(new URL('geometry.js',dir))
function usage(){
  global.gc();global.gc()
  let {heapUsed,arrayBuffers}=process.memoryUsage()
  return {heapUsed,arrayBuffers,combined:heapUsed+arrayBuffers}
}
const names=['xiezhi','chengguang']
let before=usage()
for(const key of names){
  const out=gunzipSync(readFileSync(new URL('assets/'+key+'.bin',dir)))
  const levels=decodeCast(out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength),key)
  for(const {points,normals,ao,index} of levels){
    assert.equal(points.length,normals.length)
    assert.equal(points.length,ao.length)
    assert.ok(normals.every(n=>Math.abs(Math.hypot(...n)-1)<.002))
    assert.ok(index.every(i=>i<points.length))
  }
}
const digest=[]
for(const key of names)for(const l of [1,3]){
  const g=new Mesh(2)
  g.at(.452,.336,-360.198,.065,()=>bronzeMesh(g,l,key))
  digest.push(createHash('sha256').update(new Uint8Array(g.finish().buffer)).digest('hex'))
}
setImmediate(()=>{
  const after=usage(),delta=after.combined-before.combined
  console.log(JSON.stringify({site,before,after,delta,digest}))
})
