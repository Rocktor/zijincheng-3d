// Use the actual World.mesh, World.visible and World.prewarm methods.
// A tiny driver selects the same staged meshes deterministically.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {existsSync} from 'node:fs'
const root=resolve(process.argv[2]||'.')
const dir=pathToFileURL((existsSync(resolve(root,'dist/scene.js'))?resolve(root,'dist'):root)+'/')
const {World}=await import(new URL('scene.js',dir))
const {unpack}=await import(new URL('indexed.js',dir))
const w=new World()
w.indexed=true
let quads=13000,large,first,second,nestedBuffer,start,expected,fail=false
const inner=w.add('inner',0,0,1,0,g=>{
 nestedBuffer=g.data.buffer
 g.box(0,0,0,1,1,1,0x124354)
})
const parent=w.add('parent',0,0,2,0,g=>g.piece('child',0,0,0,1,0,m=>{
 start=m.data.length
 for(let j=0;j<quads;j++){
  if(j===12780){
    w.mesh(inner,1)
    assert.notEqual(nestedBuffer,m.data.buffer,'nested builder alias')
  }
  m.quad([j,0,0],[j,1,0],[j,1,1],[j,0,1],0x12abff,255,[0,0,1,1],.93,[0,1,0])
 }
 large=m.data.buffer
 expected=m.words.slice(0,m.n)
}))
const other=w.add('small',0,0,1,0,g=>{
 second=g.data.buffer
 if(fail)throw Error('test interrupt')
 g.box(0,0,0,2,2,2,0xffee88)
})
let partial=false
w.prepare=function*(cam,software,isPartial){
 if(cam.inner){
   assert.equal(this.frameScratch,null,'nested frame owns its own scratch slot')
   assert.equal(this.buildingFrame,true)
   return []
 }
 this.frame++;partial=isPartial
 const host=this.mesh(parent,2)
 first=this.mesh(host.pieces[0],3)
 if(isPartial){assert(!this.frameScratch);yield}
 else if(this.indexed&&!software){
   assert.equal(this.frameScratch.buffer,large)
   w.visible({inner:true})
   assert.equal(this.frameScratch.buffer,large,'parent slot restored')
   assert(this.buildingFrame)
 }
 return [first,this.mesh(other,1)]
}
function check(reused){
 assert.equal(large===second,reused,'borrow policy')
 assert(!w.frameScratch&&!w.buildingFrame)
 assert((w.staging?.byteLength||0)<=2097152)
 const raw=first.index?unpack(first.data,first.index):first.data
 assert.deepEqual(new Uint32Array(raw.buffer),expected)
 assert.notEqual(large,first.data.buffer)
}
function expire(){
 w.frame++
 w.evict(m=>w.releaseBuffers(m),1)
 assert.equal(w.loaded.size,0)
 assert.equal(w.bytes,0)
}
w.visible({})
check(true)
assert.equal(parent.scratchSizes[3].get('child'),quads*2+2)
const initial=start
expire()
w.visible({})
check(true)
const resumed=start
assert(resumed>=quads*42)
expire()
quads+=6400
w.visible({})
check(true)
assert.equal(parent.scratchSizes[3].get('child'),quads*2+2)
expire()
fail=true
assert.throws(()=>w.visible({}),/test interrupt/)
assert(!w.frameScratch&&!w.buildingFrame)
expire()
fail=false
globalThis.requestAnimationFrame=fn=>setImmediate(fn)
await w.prewarm({},false)
assert(partial)
check(false)
w.restoreTriangles()
assert(!first.index);check(false)
expire()
w.visible({},false,true)
check(false)
expire()
console.log(JSON.stringify({initialWords:initial,resumedWords:resumed,changedTriangles:2*quads,indexed:true,nested:true,interrupted:true,warmup:true,raster:true,retainedLargeBuffer:!!w.frameScratch}))
