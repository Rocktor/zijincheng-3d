// Validate the compact hardware path with a strict, deterministic WebGL command model.
// Run with "node verify-pages.mjs PATH_TO_DIST".
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const dir=pathToFileURL(resolve(process.argv[2])+'/')
const {pack,unpack}=await import(new URL('indexed.js',dir))
const {GPU}=await import(new URL('webgl.js',dir))
const {World}=await import(new URL('scene.js',dir))
const live=new Set(),vaos=new Set()
let array,vao,raw,read=[],uploads=0,verified=0
const gl={
 ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,STATIC_DRAW:3,FLOAT:4,UNSIGNED_BYTE:5,UNSIGNED_SHORT:6,TRIANGLES:7,
 createBuffer(){const b={};live.add(b);return b},
 createVertexArray(){const v={props:[],enable:[]};vaos.add(v);return v},
 deleteBuffer(b){assert(live.delete(b),'Double free of GPU buffer')},
 deleteVertexArray(v){assert(vaos.delete(v),'Double free of VAO')},
 bindBuffer(target,b){assert(live.has(b),'Deleted buffer');if(target===1)array=b;else vao.elements=b},
 bindVertexArray(v){assert(vaos.has(v),'Deleted VAO');vao=v},
 bufferData(target,view){const b=target===1?array:vao.elements;assert(!b.view);b.view=view;uploads+=view.byteLength},
 vertexAttribPointer(n,size,type,normal,stride,offset){
  assert.equal(stride,28);assert.equal(size,[3,2,4,4][n]);assert.equal(type,n<2?4:5);assert(!normal)
  vao.props[n]={array,offset}
 },
 enableVertexAttribArray(n){vao.enable[n]=true},
 drawElements(mode,count,type,offset){
  assert.equal(mode,7);assert.equal(count%3,0);assert.equal(type,6);assert.equal(offset%6,0)
  assert(live.has(vao.elements));assert(vao.elements.view instanceof Uint16Array)
  const I=vao.elements.view,F=vao.props[0].array.view,P=new Uint32Array(F.buffer,F.byteOffset,F.length)
  const base=vao.props[0].offset
  assert.equal(base%28,0)
  for(let j=0;j<4;j++){
   assert(vao.enable[j]);assert(live.has(vao.props[j].array))
   assert.equal(vao.props[j].offset,base+[0,12,20,24][j]);assert.equal(vao.props[j].array.view,F)
  }
  const start=offset/2,end=start+count
  assert(end<=I.length);assert(start>=0)
  for(let i=start;i<end;i++){
   if(I[i]===65535)throw Error('Primitive restart')
   const p=(I[i]+base/28)*7
   for(let j=0;j<7;j++)if(P[p+j]!==raw[i*7+j])throw Error('Wrong vertex at '+i+' component '+j)
  }
  verified+=count
  read.push([start,end])
 }
}
const gpu=Object.assign(Object.create(GPU.prototype),{gl}),world=new World()
const block=3*512
function make(count,start=0,repeat=0){
 const src=new Uint32Array(count*7),f=new Float32Array(src.buffer)
 for(let i=0;i<count;i++){
  const k=7*i,n=(repeat?i%repeat:i)+start
  f[k]=n;f[k+1]=n%11;f[k+2]=-(n%97);f[k+3]=n%2?1:-0;f[k+4]=n%4
  src[k+5]=n%3?0x7ffabcde:0xff8abcde
  src[k+6]=n%5?0x7fc12345:0x80000000
 }
 const m=pack({n:src.length,words:src.slice()})
 assert(m)
 assert.deepEqual(new Uint32Array(unpack(m.data,m.index).buffer),src)
 m.raw=src;return m
}
function submit(m,test){
 raw=m.raw;read=[]
 GPU.prototype.draw.call(gpu,m,false,test)
 return read
}
function contiguous(spans){
 const ranges=[]
 for(const [a,b] of spans){
  if(ranges.length&&a===ranges.at(-1)[1])ranges.at(-1)[1]=b
  else ranges.push([a,b])
 }
 return ranges
}
const pages=[]
for(const n of [65532,65535,65538,65538*3+51,block*181+42]){
 const m=make(n)
 const before=uploads
 assert.deepEqual(contiguous(submit(m)),[[0,n]])
 assert.equal(uploads-before,m.data.byteLength+m.index.byteLength)
 assert.equal(live.size,2);assert.equal(vaos.size,m.index.pages?.length||1)
 assert.deepEqual(submit(m,()=>false),[])
 assert.deepEqual(contiguous(submit(m,([x])=>x>=block*4&&x<block*39)),[[block*4,block*39]])
 if(n>block*100){
  assert.deepEqual(contiguous(submit(m,([x])=>x<block*45||x>=block*80&&x<block*100)),[[0,block*45],[block*80,block*100]])
 }
 assert.deepEqual(contiguous(submit(m)),[[0,n]])
 pages.push([n,m.index.pages?.length||1])
 world.releaseBuffers(m,gl);assert(!live.size&&!vaos.size)
}
const a=make(270,0,24),b=make(270,23,24),c=make(270,51,25)
for(const m of [a,b,c])submit(m)
assert.equal(a.elements,b.elements)
assert.notEqual(a.elements,c.elements)
assert.equal(live.size,5)
world.releaseBuffers(a,gl);assert.equal(live.size,4);submit(b)
world.releaseBuffers(c,gl);assert.equal(live.size,2);submit(b)
world.releaseBuffers(b,gl);assert(!live.size&&!vaos.size)
assert.equal(gpu.elementPool[270].size,0)
const z=make(65538*3)
world.bytes=z.data.byteLength+z.index.byteLength;world.loaded=new Set([z])
world.restoreTriangles()
assert(!z.index&&!z.buffer&&!z.shared&&!z.extraVaos)
assert.deepEqual(new Uint32Array(z.data.buffer),z.raw)
assert.equal(world.bytes,z.raw.byteLength)
// Simulate a driver loss while several VAOs still share an index buffer.
// The driver invalidates the GL handles first. Any attempted delete or
// draw in restoreTriangles() would trip the strict assertions above.
const abandoned=[make(270,0,24),make(270,23,24),make(270,51,25),make(65538*3+51)]
for(const m of abandoned)submit(m)
const entries=[...gpu.elementPool[270]]
assert.equal(entries.length,2)
assert.equal(entries.reduce((n,e)=>n+e.refs,0),3)
world.indexed=true;world.loaded=new Set(abandoned)
world.bytes=abandoned.reduce((n,m)=>n+m.data.byteLength+m.index.byteLength,0)
live.clear();vaos.clear()
world.restoreTriangles()
assert(!world.indexed)
assert.equal(gpu.elementPool[270].size,0)
assert(entries.every(e=>e.refs===0))
const size=abandoned.reduce((n,m)=>n+m.raw.byteLength,0)
assert.equal(world.bytes,size)
for(const m of abandoned){
 assert(!m.index&&!m.shared&&!m.buffer&&!m.vao&&!m.extraVaos&&!m.elements)
 assert.deepEqual(new Uint32Array(m.data.buffer),m.raw)
 world.releaseBuffers(m,gl)
}
world.restoreTriangles()
assert.equal(world.bytes,size)
console.log(JSON.stringify({pages,verified,uploads,liveBuffers:live.size,liveVAOs:vaos.size,restoredBytes:size,abandonedRefs:entries.reduce((a,e)=>a+e.refs,0)}))
