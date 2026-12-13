// Taihe Hall | 沥粉贴金云龙柱. The low and close views share the exact
// same height field, sampled once around the post and once over its height.
import {M,TAU} from './geometry.js'
import {resource} from './resource.js'
const name='沥粉贴金云龙柱'
const W=384,H=1280
let profile
function ridge(u,v){
  if(!profile)return 0
  const x=Math.floor((u-Math.floor(u))*W),y=Math.min(H-1,Math.floor(v*H))
  return (profile[y*W+x]-53)*.000021
}
export function goldPost(g,l,side,row,dims){
  const [radius,top,base]=dims||[.4988,10.635,.185],length=top-base
  const count=[16,28,52,108][l],rows=!dims&&profile?[2,23,75,219][l]:[2,8,16,36][l]
  const offset=-side*[.103,.353,.447][row]
  function vertex(a,b){
    const u=.5-side*(a/count-.5),v=b/rows,t=offset+(a/count-.5)*TAU
    const X=Math.sin(t),Z=Math.cos(t)
    const R=radius+(dims?0:ridge(u,v))
    return [[X*R,top-v*length,Z*R],[X,0,Z],u]
  }
  let prev
  for(let j=0;j<=rows;j++){
    const band=[]
    for(let i=0;i<=count;i++){
      band.push(vertex(i,j))
      if(!j||!i)continue
      const [a,A,u]=prev[i-1],[b,B,U]=prev[i],[c,D]=band[i],[d,E]=band[i-1]
      g.quad(a,b,c,d,0xfff9f3,M.powder,[u,(j-1)/rows,U,j/rows],1,[A,B,D,E])
    }
    prev=band
  }
  if(dims)return
  // White stone plinth. The shaft meets the painted beam directly.
  const n=[14,24,36,64][l]
  g.box(0,.004,0,1.417,.047,1.417,0x928d84,M.marble)
  g.lathe(0,.045,0,[[0,.658],[.031,.662],[.078,.642],[.116,.597],[.136,.548],[.144,.524],[.144,.477]],0xc5bdae,M.marble,n)
}

function miniMap(img){
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,W,H)
  const pixels=ctx.getImageData(0,0,W,H).data
  const buf=new Uint8Array(W*H)
  for(let i=0;i<buf.length;i++)buf[i]=pixels[i*4]
  return buf
}
function upload(gpu,img){
  const gl=gpu.gl
  if(!gl){
    // Keep the full study height field in the software renderer. The
    // close view can then relight the gilded plaster at its real aspect.
    if(gpu.gilding&&profile){gpu.gilding({width:W,height:H,values:profile});return}
    // The simple fallback reuses the coarse height map for directional shading.
    const pixels=new Uint8Array(256*256*4)
    for(let i=0;i<65536;i++){
      const x=i%256/256,y=(i>>8)/256
      const f=.92+ridge(x,y)*77+(ridge(x+.002,y)-ridge(x-.002,y))*103
      pixels.set([Math.min(253,186*f),Math.min(211,121*f),Math.min(155,63*f),255],i*4)
    }
    gpu.replaceLayers(M.powder,[pixels])
    return
  }
  if(gl.isContextLost())return
  // RED only, including the mip chain. The other five shafts share this
  // allocation. Reuse the texture object when the larger file has decoded.
  gl.activeTexture(gl.TEXTURE14)
  gpu.postMap??=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,gpu.postMap)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,img)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.activeTexture(gl.TEXTURE0)
}
// Reuse the same response if the first draw outruns its study map.
// A late consumer can decode its own bitmap even if the primer has
// already closed its handle. Keep only the small compressed source.
let study
async function readImage(tier,gpu){
  const read=()=>resource('./assets/post-'+(tier===1?'study':'relief')+'.webp',r=>r.blob())
  const blob=tier===1?await(study??=read().catch(e=>{study=null;throw e})):await read()
  if(gpu?.postAway)return null
  let img
  try{img=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}
  catch{
    img=new Image();img.src=URL.createObjectURL(blob)
    try{await img.decode()}catch(e){if(tier===1)study=null;throw e}finally{URL.revokeObjectURL(img.src)}
  }
  return img
}
// A close-up of a gilded post already has its relief in the first mesh.
// The material worker can finish before the post itself. Keep the current
// interactive canvas while the already requested relief catches up, with
// a bound for stalled links. Never replace a mesh during assembly.
export function prefetchPowder(){
  let image
  const ready=readImage(1).then(img=>image=img).catch(()=>null)
  return async gpu=>{
    if(!image&&gpu.gl){
      let timer
      await Promise.race([ready,new Promise(done=>{timer=setTimeout(done,3100)})])
      clearTimeout(timer)
    }
    if(!image){ready.then(img=>img?.close?.());return}
    try{
      if(gpu.gl&&!gpu.gl.isContextLost()){
        profile=miniMap(image)
        upload(gpu,image)
        gpu.postPlace=3;gpu.postTier=1
      }
    }catch{}finally{image.close?.();image=null}
  }
}
async function load(gpu,world,tier){
  const img=await readImage(tier,gpu)
  if(!img)return
  try{
    if(gpu.postAway||gpu.gl?.isContextLost())return
    if(!profile){
      profile=miniMap(img)
      for(const m of world.loaded)if(m.geo.name===name){
        world.loaded.delete(m);world.bytes-=m.data.byteLength+(m.index?.byteLength||0);m.geo.cache[m.level]=null
        world.releaseBuffers(m,gpu.gl)
      }
    }
    upload(gpu,img)
    gpu.postTier=tier
  }finally{img.close?.()}
}
function releasePost(gpu){
  if(gpu.postRelease)clearTimeout(gpu.postRelease)
  if(gpu.postMap)gpu.gl.deleteTexture(gpu.postMap)
  gpu.postFields=gpu.postMap=null
  gpu.postTier=gpu.postRelease=0
  gpu.postAway=true
}
export function trackPowder(gpu,world,cam,visible,redraw){
  const [x,y,z]=cam.eye
  const near=Math.abs(x)<19&&y>7.5&&y<20.81&&z>73&&z<106&&visible.some(v=>v.geo.name===name)
  if(!near){
    if(!gpu.postAway&&(gpu.postTier||gpu.postTask)&&gpu.postPlace!==cam.place)releasePost(gpu)
    else if(gpu.postTier&&!gpu.postRelease)gpu.postRelease=setTimeout(()=>releasePost(gpu),41000)
    return
  }
  gpu.postAway=false;gpu.postPlace=cam.place
  if(gpu.postRelease){clearTimeout(gpu.postRelease);gpu.postRelease=0}
  const gl=gpu.gl
  if(gpu.postTask||gpu.postTier===2||performance.now()<gpu.postRetry)return
  if(gpu.postTier&&(!gl||cam.span>11||navigator.connection?.saveData||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096))return
  const tier=gpu.postTier?2:1
  gpu.postTask=load(gpu,world,tier).catch(()=>{if(!gpu.postAway)gpu.postRetry=performance.now()+30000}).finally(()=>{
    gpu.postTask=null;if(!gpu.postAway)redraw()
  })
}
