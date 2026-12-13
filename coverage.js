// Software WebGL can spend most of a close-up shading completely hidden
// triangles. Find the samples that survive at the SAME viewport and depth,
// then submit just those triangles in their original order and precision.
// Real GPUs keep their normal path. Shadows, reflections and picking still
// see the unmodified meshes.
import {viewTest} from './visibility.js'
export function emulated(gl){
 try{
   const info=gl.getExtension('WEBGL_debug_renderer_info')
   return info&&/SwiftShader|llvmpipe|softpipe|software rasterizer|Basic Render Driver/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 }catch{return false}
}
export const idsVertex=src=>src.replace('void main(){',`
uniform uint offset;
flat out uint triangle;
void main(){
 triangle=offset+uint(gl_VertexID)/3u;`)
export const idsFragment=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
flat in uint triangle;
flat in float material;
in vec2 uv;
uniform sampler2DArray diffuse;
out vec4 frag;
void main(){
  if(((material>=65.&&material<=66.)||material==194.||material==223.)&&texture(diffuse,vec3(uv,material)).a<.392)discard;
  // Conditional interior calligraphy is always submitted to the original
  // shader. Do not let its transparent backing occlude anything here.
  if(material==142.||material==143.)discard;
  frag=vec4(float(triangle&255u),float((triangle>>8u)&255u),float((triangle>>16u)&255u),255.)/255.;
}`
export function dimensions(low,w,h){
 const factor=Math.min((devicePixelRatio||1)*1.28,Math.sqrt((low?940000:1880000)/(w*h)),1.85)
 return [Math.max(1,Math.round(w*factor)),Math.max(1,Math.round(h*factor))]
}
async function readLater(gl,w,h,bytes){
 const pbo=gl.createBuffer()
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo)
 gl.bufferData(gl.PIXEL_PACK_BUFFER,bytes.length,gl.STREAM_READ)
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0)
 gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 gl.flush()
 try{
   const start=performance.now()
   for(;;){
     if(gl.isContextLost())return false
     const status=gl.clientWaitSync(fence,0,0)
     if(status===gl.WAIT_FAILED)return false
     if(status!==gl.TIMEOUT_EXPIRED)break
     // Retain work already submitted on a slow software GPU. Throwing
     // this pass away after 3s forces a full blocking rerender of the
     // same triangles. The separate foreground canvas remains responsive.
     if(performance.now()-start>14000)return false
     await new Promise(resolve=>requestAnimationFrame(resolve))
   }
   gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo)
   gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,bytes)
   return !gl.isContextLost()
 }finally{
   gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
   gl.deleteBuffer(pbo);gl.deleteSync(fence)
 }
}
function coverageKey(cam,w,h){
 return [...cam.eye,...cam.a,...cam.c,cam.lens,cam.vp,cam.aspect,cam.span,cam.h,w,h].join(',')
}
// Identity and order both matter, including after asynchronous replacements.
// Only inspect a completed coverage pass. Never force a readback here.
export function cachedCoverage(gpu,cam,visible,w,h,key=coverageKey(cam,w,h)){
 const saved=gpu.lastCover
 if(saved&&saved.key===key&&saved.list.length===visible.length&&visible.every((v,i)=>v===saved.list[i]))return saved.spans
}
export function visibility(gpu,cam,visible,out,prime=false){
 const gl=gpu.gl,shader=gpu.occlude
 if(!shader||!out?.fb)return
 const {w,h}=out
 const key=coverageKey(cam,w,h)
 const cached=cachedCoverage(gpu,cam,visible,w,h,key)
 if(cached)return cached
 const total=visible.reduce((n,m)=>n+m.data.length/21,0)
 if(total>=16777215)return
 const rows=[],test=viewTest(cam),{u,p}=shader
 gl.bindFramebuffer(gl.FRAMEBUFFER,out.fb)
 gl.viewport(0,0,w,h)
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.useProgram(p)
 gl.uniform3fv(u.rightV,cam.a);gl.uniform3fv(u.upV,cam.b);gl.uniform3fv(u.axis,cam.c)
 gl.uniform4f(u.lens,2*cam.lens/cam.aspect,2*cam.lens,1-2*cam.vp,gpu.near)
 gl.uniform3fv(u.eye,cam.eye);gl.uniform1f(u.rollFade,gpu.rollFade)
 gl.uniform1i(u.diffuse,0)
 gl.disable(gl.DITHER)
 let off=1
 for(const m of visible){
   if(m.bounds&&!test(m.bounds))continue
   const n=m.data.length/21
   rows.push([m,off,n]);gl.uniform1ui(u.offset,off)
   gpu.draw(m,true,test);off+=n
 }
 gl.enable(gl.DITHER)
 const pixels=new Uint8Array(w*h*4)
 const install=()=>{
   const keep=new Uint8Array(off)
   let count=0
   for(let j=0;j<pixels.length;j+=4){
     const t=pixels[j]|pixels[j+1]<<8|pixels[j+2]<<16
     if(t>=off)return
     if(t&&!keep[t]){keep[t]=1;count++}
   }
   if(!count)return
   // A room close-up might keep less than 1% of the input. Allocate
   // for surviving samples and grow only for unmasked calligraphy.
   const spans=new Map()
   let indices=new Uint32Array(3*Math.min(off,count+96))
   const materials=spans.materials=new Uint8Array(256)
   let n=0
   for(const [m,start,size] of rows){
     const first=n
     const bytes=new Uint8Array(m.data.buffer,m.data.byteOffset,m.data.byteLength)
     for(let i=0,j=23;i<size;i++,j+=84)if(keep[start+i]||bytes[j]===142||bytes[j]===143){
       materials[bytes[j]]=materials[bytes[j+28]]=materials[bytes[j+56]]=1
       if(n>=indices.length){
         const next=new Uint32Array(Math.min(off*3,indices.length*2))
         next.set(indices);indices=next
       }
       const k=i*3
       indices[n++]=k;indices[n++]=k+1;indices[n++]=k+2
     }
     spans.set(m,{first,n:n-first})
   }
   gl.bindVertexArray(null)
   gpu.selectBuf??=gl.createBuffer()
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gpu.selectBuf)
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices.subarray(0,n),gl.STREAM_DRAW)
   gpu.lastCover={key,list:visible,spans}
   return spans
 }
 if(prime)return readLater(gl,w,h,pixels).then(ok=>ok&&install())
 gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 return install()
}
