// Exact indexing for the hardware path. Each packed vertex consists of
// five floats, a tint/material word and an AO/normal word, either of which
// can resemble NaN. Compare and copy the seven original *words*. Never
// weld across a UV seam, a normal edge or a change of material.
const recent=new Int32Array(16384)
let remap=new Uint16Array(0)
// Boundaries coincide with visibility blocks and never split a triangle.
// A shared VBO uses different attribute offsets on the rare, large meshes.
const words=3*512
export function vertexBase(index,k){
  return index?.bases?.[Math.floor(k/words)]||0
}
export function pack(m){
  const count=m.n/7
  if(count<60)return
  const src=m.words
  const indices=count<=remap.length?remap:new Uint16Array(count)
  if(indices.length<=300000)remap=indices
  const shift=count<4096?21:18
  recent.fill(-1,0,1<<(32-shift))
  let n=0,base=0,pages,bases
  for(let start=0;start<count;start+=words){
    const end=Math.min(start+words,count)
    // WebGL 2 reserves 65535 for primitive restart. At worst every
    // index in the next block is a new vertex.
    if(n-base+end-start>65535){
      pages??=[0]
      bases??=new Uint32Array(Math.ceil(count/words))
      pages.push(start)
      base=n
    }
    if(bases)bases[start/words]=base
    for(let i=start,k=i*7;i<end;i++,k+=7){
      // The same position often has several distinct normals and UVs.
      // Include all seven packed words in the key to keep them separate.
      const p0=Math.imul(src[k],31)^Math.imul(src[k+1],977)^Math.imul(src[k+2],10133)
      const p1=Math.imul(src[k+3],103)^Math.imul(src[k+4],293)^Math.imul(src[k+5],6151)^src[k+6]
      let key=Math.imul(p0^p1,0x9e3779b1)>>>shift
      // Small repeated eaves share an element buffer only when their
      // entire index sequence matches. Resolve hash collisions on these
      // tiny meshes. Larger meshes use a bounded, direct-mapped lookup.
      let j,p,match=false
      for(;;){
        j=recent[key];p=j*7
        if(j>=base&&src[p]===src[k]&&src[p+1]===src[k+1]&&src[p+2]===src[k+2]&&
          src[p+3]===src[k+3]&&src[p+4]===src[k+4]&&src[p+5]===src[k+5]&&src[p+6]===src[k+6]){
          match=true
          break
        }
        if(j<base||count>=600)break
        key=(key+1)&2047
      }
      if(match){indices[i]=j-base;continue}
      const dst=n*7
      for(let s=0;s<7;s++)src[dst+s]=src[k+s]
      indices[i]=n-base
      recent[key]=n++
    }
  }
  const vertices=n*7
  const buffer=new ArrayBuffer(vertices*4+count*2)
  const data=new Float32Array(buffer,0,vertices)
  new Uint32Array(buffer,0,vertices).set(src.subarray(0,vertices))
  const index=new Uint16Array(buffer,vertices*4,count)
  index.set(indices.subarray(0,count))
  if(pages){index.pages=pages;index.bases=bases}
  return {data,index}
}
export function unpack(data,index){
  const src=new Uint32Array(data.buffer,data.byteOffset,data.length)
  const out=new Uint32Array(index.length*7)
  for(let i=0,k=0;i<index.length;i++,k+=7){
    const p=(vertexBase(index,i)+index[i])*7
    for(let s=0;s<7;s++)out[k+s]=src[p+s]
  }
  return new Float32Array(out.buffer)
}

// The eye can see only a small sliver of a detailed hill or courtyard.
// Keep the topology and order intact. Split a submission only when that
// saves a sizeable block of triangles, with at most two extra draws.
const spans=new Uint32Array(6)
function rangesOf(mesh){
  const p=mesh.data,I=mesh.index,boxes=[]
  for(let s=0;s<I.length;s+=words){
    const end=Math.min(s+words,I.length),offset=vertexBase(I,s)
    let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
    for(let i=s;i<end;i++){
      const j=(offset+I[i])*7,a=p[j],b=p[j+1],c=p[j+2]
      x=Math.min(x,a);y=Math.min(y,b);z=Math.min(z,c)
      X=Math.max(X,a);Y=Math.max(Y,b);Z=Math.max(Z,c)
    }
    boxes.push([x,y-.13,z,X,Y,Z])
  }
  return boxes
}
export function clippedDraw(gl,mesh,type,test){
  const I=mesh.index,n=I.length
  if(!test||n<3*7200)return false
  const boxes=mesh.partialBounds??=rangesOf(mesh)
  let from=-1,used=0,pairs=0
  for(let i=0;i<=boxes.length;i++){
    if(i<boxes.length&&test(boxes[i])){
      if(from<0)from=i*words
    }else if(from>=0){
      if(pairs===spans.length)return false
      const len=Math.min(n,i*words)-from
      spans[pairs++]=from;spans[pairs++]=len
      used+=len
      from=-1
    }
  }
  if(!pairs)return true
  if(n-used<(pairs===2?3*1024:pairs*3*1536))return false
  for(let j=0;j<pairs;j+=2)drawRange(gl,mesh,type,spans[j],spans[j+1])
  return true
}

// All pages share the vertex and index buffers. Each VAO points to the
// beginning of its own vertex range and uses the same original stride.
export function drawRange(gl,mesh,type,start,count){
  const I=mesh.index,pages=I.pages
  if(!pages){gl.drawElements(gl.TRIANGLES,count,type,start*I.BYTES_PER_ELEMENT);return}
  const end=start+count
  for(let j=0;j<pages.length;j++){
    const first=Math.max(start,pages[j]),limit=Math.min(end,pages[j+1]??I.length)
    if(limit<=first)continue
    gl.bindVertexArray(j===0?mesh.vao:mesh.extraVaos[j-1])
    gl.drawElements(gl.TRIANGLES,limit-first,type,first*I.BYTES_PER_ELEMENT)
  }
}

// Repeated small timber parts have many identical index sequences. Share
// only those element buffers, per renderer. A retained key owns a short
// copy of the pattern, never a view into the evicted mesh's vertex data.
function same(a,b){
  for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false
  return true
}
export function bindElements(gpu,m){
  const gl=gpu.gl,I=m.index
  let bucket
  if(I.length<600){
    const pool=gpu.elementPool??=[]
    bucket=pool[I.length]??=new Set()
    for(const part of bucket)if(same(I,part.pattern)){
      part.refs++
      m.shared=part
      m.elements=part.buffer
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.elements)
      return
    }
  }
  m.elements=gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.elements)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW)
  if(bucket&&bucket.size<6){
    m.shared={bucket,refs:1,buffer:m.elements,pattern:I.slice()}
    bucket.add(m.shared)
  }
}
export function releaseElements(m,gl){
  const entry=m.shared
  m.shared=null
  if(entry){
    if(--entry.refs)return
    entry.bucket.delete(entry)
  }
  if(gl&&m.elements)gl.deleteBuffer(m.elements)
}
