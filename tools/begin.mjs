// This line is executed near the start of the HTML response, before
// the camera tables, shaders or images are on the wire.
(()=>{
const {routes,hashes,separate,skin}=__ROUTING__
function select(hash,signal){
  const [slug,num]=hash.slice(1).split('/')
  const [id,links,variants,indoor,place,titles,rain]=Object.prototype.hasOwnProperty.call(routes,slug)?routes[slug]:routes.taihe
  const idx=Object.prototype.hasOwnProperty.call(links,num)?links[num]:+num||0
  const inside=indoor.includes(idx),variant=Object.prototype.hasOwnProperty.call(variants,idx)?variants[idx]:''
  const pack=num==='walk'&&variants.walk?variants.walk.slice(1):variant[0]==='@'?variant.slice(1):id+(variant||(inside&&hashes[id+'i']?'i':''))
  const data=fetch('./assets/entry'+pack+'.bin?v='+hashes[pack],{priority:'high',cache:'force-cache',signal}).then(r=>r.ok?r:null).catch(()=>null)
  const palette=separate.includes(String(pack))?fetch('./assets/swatch.webp?v='+skin,{priority:'high',cache:'force-cache',signal}).then(r=>r.ok?r:null).catch(()=>null):null
  return {id,idx,num,inside,data,palette,showers:rain?.includes(idx)||false,name:titles?.[idx]||place}
}
const listeners=new AbortController()
const choice=select(location.hash,listeners.signal)
document.body.dataset.approach=choice.inside?'inside':new URL(location.href).searchParams.get('weather')||'day'
window.palaceOpening={...choice,listeners,select,routes,hash:location.hash}
})()
