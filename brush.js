// The four Qianqing leaves and the paired tablets in the outer court
// keep the brushwork in the same coordinates at every scale. Zhonghe's
// two leaves and two seals are bound into the required tablet book. The
// remaining volumes are loaded by hall. No external photograph is used.
import {resource} from './resource.js'
import {M,C} from './geometry.js'
// Binary contour reader shared by plaques and hanging inscriptions.
export function readForms(buffer){
 const data=new DataView(buffer)
 let n=0
 const word=()=>{const v=data.getUint16(n,true);n+=2;return v}
 if(word()!==0x4a5a||word()!==1)throw Error('无法识别题字数据')
 const count=word(),found=new Map()
 for(let j=0;j<count;j++){
   const id=word(),N=word(),shapes=[]
   for(let k=0;k<N;k++){
     const r=word(),f=word()
     const rings=Array.from({length:r},word),V=rings.reduce((n,a)=>n+a,0)
     const xy=Array.from({length:V},()=>[word()/65535,word()/65535])
     const triangles=Uint16Array.from({length:f},word)
     if(f%3||triangles.some(index=>index>=V))throw Error('题字网格有误')
     shapes.push({rings,xy,triangles})
   }
   found.set(id,shapes)
 }
 if(n!==data.byteLength||found.size!==count)throw Error('题字数据不全')
 return found
}
const pages=new Map(),active=new Map(),notifying=new Set()
const volumes={
  3:['taihe-ink','d7130fcc6c7f',306,3],
  4:['zhonghe-ink','05bc045025e1',309,3],
  5:['baohe-ink','12a23500811e',312,3],
  7:['qianqing-ink','768d4ec8481d',300,6]
}
export function installInk(id,bytes){
  const found=bytes instanceof Map?bytes:readForms(bytes)
  const [,,start,count]=volumes[id]
  if(found.size!==count)throw Error('楹联数量不符')
  for(let i=start;i<start+count;i++)if(!found.get(i)?.length)throw Error('缺少整幅墨迹')
  for(const [key,paths] of found)pages.set(key,paths)
  return true
}
export function warmInk(id){
  if(!volumes[id])return
  const [file,digest,start]=volumes[id]
  if(pages.has(start))return Promise.resolve(true)
  if(active.has(id))return active.get(id)
  const next=resource('./assets/'+file+'.bin?v='+digest,async response=>{
    let bytes=await response.arrayBuffer()
    if(new DataView(bytes).getUint16(0)===0x1f8b)
      bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    return installInk(id,bytes)
  }).then(()=>{active.delete(id);return true},()=>{
    setTimeout(()=>active.delete(id),15000)
    return false
  })
  active.set(id,next)
  return next
}
// Doorway and exterior views never wait for this. An interior can be
// opened by panning, by deep link or from a still-loading map.
export function watchInk(cam,visible,world,gl,queue){
  const id=cam.lining?.id||(cam.courtInterior?3:0)
  if(!volumes[id]||notifying.has(id)||!visible.some(m=>m.geo.inkVolume===id&&!m.inkReady))return
  notifying.add(id)
  warmInk(id).then(ok=>{
    notifying.delete(id)
    if(!ok)return
    for(const old of world.loaded){
      if(old.geo.inkVolume!==id||old.inkReady)continue
      world.releaseBuffers(old,gl)
      world.bytes-=old.data.byteLength+(old.index?.byteLength||0)
      old.geo.cache[old.level]=null
      old.geo.key=world.serial++
      world.loaded.delete(old)
    }
    queue()
  })
}
export function brushPaths(key){return pages.get(key)}

// Project the whole run in a single plane without resampling glyphs onto
// square cells. The same field and seal positions are used at every LOD.
const marks=[
  [[.145,.493,.171,.021,.185],[.144,.604,.173,.021,.137]],
  [],[[.176,.442,.174,.021,.109],[.176,.556,.173,.02,.086]],[],
]
export function plateInk(ctx,key,x,y,w,h){
  const paths=pages.get(key)
  if(!paths)throw Error('Ink volume not loaded '+key)
  const winter=key<304
  const ground=ctx.createLinearGradient(0,y,0,y+h)
  ground.addColorStop(0,winter?'#bd9857':'#d8a442')
  ground.addColorStop(.7,winter?'#d5b26e':'#ecbb58')
  ground.addColorStop(1,winter?'#c9a56a':'#d4a345')
  ctx.fillStyle=key===304?'#89251c':ground
  if(key!==305)ctx.fillRect(x,y,w,h)
  ctx.fillStyle=key===304?'#d5ab61':key===305?'#c2a369':winter?'#32261e':'#22180e'
  for(const {rings,xy} of paths){
    let n=0
    ctx.beginPath()
    for(const count of rings){
      for(let j=0;j<count;j++){
        const [u,v]=xy[n++]
        if(j)ctx.lineTo(x+w*u,y+h*v)
        else ctx.moveTo(x+w*u,y+h*v)
      }
      ctx.closePath()
    }
    ctx.fill('evenodd')
  }
  if(key>=306&&key%3===0){
    ctx.fillStyle='#864020'
    for(const {rings,xy} of pages.get(key+2)){
      let i=0
      ctx.beginPath()
      for(const n of rings){
        for(let j=0;j<n;j++){
          const [u,v]=xy[i++]
          if(j)ctx.lineTo(x+u*w,y+v*h)
          else ctx.moveTo(x+u*w,y+v*h)
        }
        ctx.closePath()
      }
      ctx.fill('evenodd')
    }
  }
  for(const [u,v,a,b,opacity] of marks[key-300]||[]){
    ctx.lineWidth=Math.max(.65,w*.017)
    ctx.strokeStyle='rgba(147,50,28,'+opacity+')'
    ctx.strokeRect(x+w*(u-a/2),y+h*(v-b/2),w*a,h*b)
  }
}
export function inkFace(g,key,mat,x,y,z,w,h){
 const l=x-w/2,r=x+w/2,t=y+h,front=[0,0,1]
 const shapes=pages.get(key)
 g.quad([l,t,z],[r,t,z],[r,y,z],[l,y,z],C.white,mat,[0,0,1,1],.974,front)
 if(!shapes||g.openingInk)return
 g.inkReady=true
 const d=z+.0035
 for(const {xy,triangles:T} of shapes){
    const P=xy.map(([u,v])=>[l+u*w,t-v*h,d])
    for(let j=0;j<T.length;j+=3)g.tri(P[T[j]],P[T[j+1]],P[T[j+2]],key<304?0x382d27:0x261911,M.ink,undefined,1.077,front)
 }
 if(key>=306&&key%3===0){
    for(const {xy,triangles:T} of pages.get(key+2)){
      const P=xy.map(([u,v])=>[l+u*w,t-v*h,d])
      for(let j=0;j<T.length;j+=3)g.tri(P[T[j]],P[T[j+1]],P[T[j+2]],0x944321,M.ink,undefined,1.039,front)
    }
 }
 for(const [u,v,a,b] of marks[key-300]||[]){
   const X=l+u*w,Y=t-v*h,D=.0048
   for(const side of [-1,1]){
     g.box(X+w*a*side/2,Y-b*h/2,d,D,b*h,.002,0x995632,M.board)
     g.box(X,Y+(h*b*side-D)/2,d,w*a,D,.002,0x995632,M.board)
   }
 }
}

// Use a shared surface for each trace. UVs remain in inscription space
// across triangulation edges. No repeated metallic noise per triangle.
export function bandGold(g,key,x,y,z,w,h,col,l){
 const shapes=pages.get(key)
 if(!shapes)return
 g.inkReady=true
 const X=x-w/2,Y=y+h,N=[0,0,1]
 if(key===304){
   // The small blue roundel above the frontal dragon. The main shape
   // is in the traced field. Keep the thin strokes legible at high LOD.
   const u=X+w*.4965,t=Y-h*.124
   g.oval(u,t,z+.003,.089,.091,.0024,0xe6c886,M.foil,l?24:12)
   g.oval(u,t,z+.007,.079,.08,.0028,0x212b65,M.board,l?24:12)
   if(l){
     // Bright dots in the eye sockets survive on the museum detail.
     // The fine eyebrows are a shaded approximation of the chasing.
     const ax=X+w*.4971,ay=Y-h*.442
     for(const sign of [-1,1]){
       g.oval(ax+sign*.0185,ay,z+.004,.013,.0097,.004,0x7c4b22,M.board,8)
       g.oval(ax+sign*.0185,ay+.001,z+.007,.0055,.0051,.003,0x1d3262,M.board,7)
       g.oval(ax+sign*.0171,ay+.003,z+.009,.002,.002,.002,0xffedb4,M.foil,6)
       g.rod([ax+sign*.004,ay+.005,z+.003],[ax+sign*.038,ay+.019,z+.003],.0039,0xffed9a,M.foil,6)
     }
     const strokes=[
       [[-5.5,4.9],[-.4,5.1]],[[-4.51,4.72],[-4.24,.223]],
       [[-4.51,3.34],[-1.23,3.62]],[[-4.31,1.83],[-1.24,2.08]],
       [[-1.076,4.95],[-1.167,-.523]],[[-5.188,.128],[-.14,1.147]],
       [[.49,3.95],[4.834,4.073],[4.257,1.149],[1.086,.717],[.49,3.95]],
       [[-3.115,-1.704],[.516,-1.176],[3.449,-.953]],
       [[-.096,-1.433],[.183,-4.927]],[[-3.063,-3.33],[3.344,-2.946]],
       [[-4.083,-5.253],[-.157,-4.994],[4.217,-4.935]]
     ]
     const p=([a,b])=>[u+.00937*a,t+.00914*b,z+.011]
     for(const line of strokes)for(let i=1;i<line.length;i++)
       g.rod(p(line[i-1]),p(line[i]),.00481,0xf7dc9c,M.foil,5)
   }
 }
 for(const {xy,triangles:T,rings} of shapes){
    const P=xy.map(([u,v])=>[X+u*w,Y-v*h,z])
    for(let j=0;j<T.length;j+=3){
      const a=T[j],b=T[j+1],c=T[j+2]
      g.tri(P[a],P[b],P[c],col,M.foil,[...xy[a],...xy[b],...xy[c]],key===304?1.055:.962,N)
    }
    if(l>=2&&key===304&&P.length>100){
      let start=0
      for(const n of rings){
        for(let k=0;k<n;k++){
          const a=P[start+k],b=P[start+(k+1)%n]
          if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>.016)
            g.quad(a,b,[b[0],b[1],z-.005],[a[0],a[1],z-.005],0x93521d,M.foil)
        }
        start+=n
      }
    }
 }
}
