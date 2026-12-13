// This line is executed near the start of the HTML response, before
// the camera tables, shaders or images are on the wire.
(()=>{
const {routes,hashes,separate,skin}=__ROUTING__
const [slug,num]=location.hash.slice(1).split('/')
const [id,links,variants,indoor,place,titles]=Object.prototype.hasOwnProperty.call(routes,slug)?routes[slug]:routes.taihe
const idx=Object.prototype.hasOwnProperty.call(links,num)?links[num]:+num||0
const inside=indoor.includes(idx),variant=Object.prototype.hasOwnProperty.call(variants,idx)?variants[idx]:''
const pack=num==='walk'&&variants.walk?variants.walk.slice(1):variant[0]==='@'?variant.slice(1):id+(variant||(inside&&hashes[id+'i']?'i':''))
const listeners=new AbortController()
const data=fetch('./assets/entry'+pack+'.bin?v='+hashes[pack],{priority:'high',cache:'force-cache',signal:listeners.signal}).then(r=>r.ok?r:null).catch(()=>null)
const palette=separate.includes(String(pack))?fetch('./assets/swatch.webp?v='+skin,{priority:'high',cache:'force-cache',signal:listeners.signal}).then(r=>r.ok?r:null).catch(()=>null):null
document.body.dataset.approach=inside?'inside':new URL(location.href).searchParams.get('weather')||'day'
window.palaceOpening={id,idx,num,inside,listeners,data,palette,name:titles?.[idx]||place}
})()
