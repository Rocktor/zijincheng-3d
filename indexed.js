// Exact indexing for the hardware path. Each packed vertex consists of
// five floats, a tint/material word and an AO/normal word, either of which
// can resemble NaN. Compare and copy the seven original *words*. Never
// weld across a UV seam, a normal edge or a change of material.
const recent=new Int32Array(8192)
let remap=new Uint32Array(0)
export function pack(m){
  const count=m.n/7
  if(count<600)return
  const src=m.words
  const indices=count<=remap.length?remap:new Uint32Array(count)
  if(indices.length<=300000)remap=indices
  // A direct-mapped, bounded hash cache is sufficient for adjacent quads
  // and strips. A collision creates a duplicate, never a false match.
  recent.fill(-1,0,count<4096?1024:8192)
  const shift=count<4096?22:19
  let n=0
  for(let i=0,k=0;i<count;i++,k+=7){
    const key=Math.imul(src[k]^Math.imul(src[k+1],31)^Math.imul(src[k+2],977),0x9e3779b1)>>>shift
    const j=recent[key],p=j*7
    if(j>=0&&src[p]===src[k]&&src[p+1]===src[k+1]&&src[p+2]===src[k+2]&&
        src[p+3]===src[k+3]&&src[p+4]===src[k+4]&&src[p+5]===src[k+5]&&src[p+6]===src[k+6]){
      indices[i]=j
      continue
    }
    const dst=n*7
    for(let s=0;s<7;s++)src[dst+s]=src[k+s]
    indices[i]=recent[key]=n++
  }
  // WebGL 2 reserves the all-ones index for primitive restart.
  const Type=n<=65535?Uint16Array:Uint32Array
  const vertices=n*7
  const buffer=new ArrayBuffer(vertices*4+count*Type.BYTES_PER_ELEMENT)
  const data=new Float32Array(buffer,0,vertices)
  new Uint32Array(buffer,0,vertices).set(src.subarray(0,vertices))
  const index=new Type(buffer,vertices*4,count)
  index.set(indices.subarray(0,count))
  return {data,index}
}
export function unpack(data,index){
  const src=new Uint32Array(data.buffer,data.byteOffset,data.length)
  const out=new Uint32Array(index.length*7)
  for(let i=0,k=0;i<index.length;i++,k+=7){
    const p=index[i]*7
    for(let s=0;s<7;s++)out[k+s]=src[p+s]
  }
  return new Float32Array(out.buffer)
}

// The eye can see only a small sliver of a detailed hill or courtyard.
// Keep the topology and order intact. Split a submission only when that
// saves a sizeable block of triangles, with at most two extra draws.
const words=3*512
const spans=new Uint32Array(6)
function rangesOf(mesh){
  const p=mesh.data,I=mesh.index,boxes=[]
  for(let s=0;s<I.length;s+=words){
    const end=Math.min(s+words,I.length)
    let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X
    for(let i=s;i<end;i++){
      const j=I[i]*7,a=p[j],b=p[j+1],c=p[j+2]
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
  for(let j=0;j<pairs;j+=2)gl.drawElements(gl.TRIANGLES,spans[j+1],type,spans[j]*I.BYTES_PER_ELEMENT)
  return true
}
