import {unpack} from './folio.js'
// Transfer heavy canvas painting and height fields from one short-lived
// module worker. The lightweight startup worker and the fallback in the
// main bundle invoke this same function. A blocked worker or a browser
// without OffscreenCanvas uses the local path.
import {resource} from './resource.js'
import {textures,SZ,prepareTextures} from './materials.js'
import {decodeLetters,letters,letterFile} from './tablet.js'
import {M} from './geometry.js'
import {engraving,installCarving,styles} from './relief.js'
import {ceramicRelief} from './screen.js'
import {inscription} from './inscription.js'

const url=f=>new URL('./'+f,import.meta.url)
async function rawImage(name){
  const reserved=globalThis.palaceStartup?.mapsInFlight?.get('./assets/'+name+'.webp')
  if(reserved){
    const blob=await reserved
    if(blob)return blob
  }
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),18500)
  try{
    const res=await fetch(url('assets/'+name+'.webp'),{signal:ac.signal})
    if(!res.ok)throw Error('无法读取 '+name)
    return await res.blob()
  }finally{clearTimeout(t)}
}
function canvas(w,h){
  const c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d',{willReadFrequently:true})
}
function pixels(ctx){return new Uint8Array(ctx.getImageData(0,0,SZ,SZ).data.buffer)}
// These individual low mips keep all location-specific lettering and the
// dragon screen visible when far away, without fetching two large images.
async function distant(blob){
  const img=await createImageBitmap(blob||await rawImage('distance'))
  const ctx=canvas(SZ,SZ),s=img.width
  const group=(start,n)=>Array.from({length:n},(_,j)=>{
    const i=(start===M.letter?0:5)+j
    ctx.drawImage(img,0,i*s,s,s,0,0,SZ,SZ)
    return pixels(ctx)
  })
  const stone=group(M.letter,5),tiles=group(M.screen,9)
  img.close()
  return [stone,tiles]
}
async function north(){
  try{
    const img=await createImageBitmap(await rawImage('north'))
    if(img.width!==SZ||img.height!==SZ*5)throw Error('神武门题字尺寸异常')
    const ctx=canvas(SZ,SZ)
    const layers=Array.from({length:5},(_,i)=>{
      ctx.drawImage(img,0,-i*SZ)
      return pixels(ctx)
    })
    img.close();return layers
  }catch{return inscription()}
}
async function paintSource(payload){
  if(payload){
    try{
      const raw=await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      const {book,font,distance}=unpack(raw)
      const kai=new FontFace('Kai',font)
      return await Promise.all([book,distant(new Blob([distance],{type:'image/webp'})),kai.load()])
    }catch(e){if(typeof document==='undefined')throw e}
  }
  const text=resource(letterFile,r=>r.arrayBuffer())
  const kai=new FontFace('Kai','url("'+url('kai.ttf')+'")')
  return Promise.all([text,distant(),kai.load()])
}
export async function work(){
  try{
    if(typeof OffscreenCanvas==='undefined'||typeof FontFace==='undefined'||!self.fonts)throw Error('缺少后台绘制环境')
    const jobs=new Promise(r=>self.onmessage=event=>r(paintSource(event.data)))
    const carved=Array.from({length:styles},(_,i)=>{
      const {height,pixels,size,rows}=engraving(i)
      return {height,pixels,size,rows}
    })
    const paints=prepareTextures()
    paints.next()
    const [book,[stone,tiles],kai]=await jobs
    self.fonts.add(kai);decodeLetters(book)
    const maps=paints.next([stone,tiles]).value
    const transfers=new Set([book,...maps.map(v=>v.buffer),...carved.flatMap(v=>[v.height.buffer,v.pixels.buffer])])
    self.postMessage({book,maps,carved},[...transfers])
  }catch(e){self.postMessage({error:String(e)})}
}
function receive({book,maps,carved}){
  decodeLetters(book);carved.forEach((v,i)=>installCarving(i,v))
  performance.mark('palace-worker')
  return maps
}
async function paint(workerURL){
  const launch=window.palaceStartup,arrived=launch?.painting
  if(arrived)try{
    const ready=await arrived()
    if(ready)return receive(ready)
  }catch{}
  // A blocked module worker should cost CPU, never a second transfer.
  if(launch){
    const bytes=await launch.folio
    if(bytes)try{
      const [book,[stone,tiles],kai]=await paintSource(bytes)
      document.fonts.add(kai);decodeLetters(book)
      return textures(stone,tiles)
    }catch{}
  }else if(typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'){
    let worker,timer
    try{
      worker=new Worker(workerURL,{type:'module',name:'palace-surfaces'})
      const {book,maps,carved}=await new Promise((resolve,reject)=>{
        const sender=worker
        Promise.resolve(window.palaceStartup?.folio).then(bytes=>{
          if(worker===sender)sender.postMessage(bytes||null,bytes?[bytes]:[])
        }).catch(reject)
        worker.onmessage=e=>e.data?.error?reject(Error(e.data.error)):resolve(e.data)
        worker.onerror=e=>{e.preventDefault();reject(Error(e.message||'Worker unavailable'))}
        timer=setTimeout(()=>reject(Error('Worker unavailable')),18000)
      })
      return receive({book,maps,carved})
    }catch(e){console.warn('改用前台绘制',e)}
    finally{clearTimeout(timer);worker?.terminate()}
  }
  const [[stone,tiles]]=await Promise.all([distant().catch(()=>Promise.all([north(),ceramicRelief().catch(()=>null)])),letters(),document.fonts.load('48px Kai','紫禁城宮門').catch(()=>{})])
  return textures(stone,tiles)
}
export async function initialArt(workerURL,id){
  // Fetch full northern calligraphy on entry through the north gate and the
  // relief on entry through the east court. Other routes defer these bytes.
  const [maps,stone,tiles]=await Promise.all([paint(workerURL),id===11?north().catch(()=>null):null,id===35?ceramicRelief().catch(()=>null):null])
  for(const [first,layers] of [[M.letter,stone],[M.screen,tiles]])layers?.forEach((v,i)=>{maps[first+i]=v})
  return {maps,stone:!!stone,tiles:!!tiles}
}
const opts={premultiplyAlpha:'none',colorSpaceConversion:'none'}
export async function smallMaps(packed){
  const [raw,...sky]=packed?
    [packed[0],...await Promise.all(packed.slice(1).map(b=>createImageBitmap(b,opts)))]:
    await Promise.all([rawImage('base'),...['sky','evening'].map(async name=>createImageBitmap(await rawImage(name+'-base'),opts))])
  // The WebP atlas has eight losslessly encoded layers of RGBA data.
  const n=64
  return [...await Promise.all(Array.from({length:8},(_,i)=>createImageBitmap(raw,0,i*n,n,n,opts))),...sky]
}
export function upgrade(gpu,world,maps,redraw){
  // A single upload after decode, never a cascade of partial texture changes.
  const lazy=(index,load,active)=>{
    if(!active)return
    let task
    return ()=>{
      if(task)return
      task=load().then(layers=>{
        gpu.replaceLayers(index,layers)
        if(index===M.screen)for(const m of world.loaded)if(m.geo.name==='琉璃蟠龙'){
          world.loaded.delete(m);world.bytes-=m.data.byteLength;m.geo.cache[m.level]=null
          if(m.buffer){gpu.gl.deleteBuffer(m.buffer);gpu.gl.deleteVertexArray(m.vao)}
        }
        redraw()
      }).catch(()=>{setTimeout(()=>task=null,30000)})
    }
  }
  const stone=lazy(M.letter,north,!maps.stone)
  const wall=lazy(M.screen,ceramicRelief,!maps.tiles)
  return (cam,visible)=>{
    if(stone&&(cam.place===11||visible.some(m=>m.geo.name==='故宫博物院题字'&&Math.hypot(m.geo.x-cam.eye[0],m.geo.z-cam.eye[2])<185)))stone()
    if(wall&&(cam.place===35||visible.some(m=>m.geo.name==='琉璃蟠龙'&&m.level>0)))wall()
  }
}
