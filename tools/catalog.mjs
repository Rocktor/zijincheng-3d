// Build the camera registry from the live pieces. No model construction
// or plan scanning is needed when a visitor first opens a deep link.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const root=new URL(existsSync(new URL('../dist/model.js',import.meta.url))?'../dist/':'../',import.meta.url)
const {build}=await import(new URL('model.js',root))
const {signs}=await import(new URL('tablet.js',root))
const world=build(JSON.parse(readFileSync(new URL('plan.json',root))))
const list=[],blocks=[],round=(k,v)=>typeof v==='number'?Math.round(v*1e5)/1e5:v
const records=['tablet','guardian','auspice','hall','vessel']
for(const host of world.items){
 if(host.id<0||host.spout)continue
 const body=world.mesh(host,1)
 if(body.blocks)blocks.push(...body.blocks)
 for(const p of body.pieces){
   const kind=records.find(k=>p[k])
   if(!kind)continue
   const {id,x,y,z}=p
   list.push({id,x,y,z,...(kind==='auspice'?{type:p.auspice.kind,s:p.auspice.s,side:p.auspice.side}:kind==='hall'?{...p.hall,offset:p.hall.z,z}:p[kind]),kind})
 }
 world.evict(()=>{},30000000)
}
list.sort((a,b)=>a.id-b.id||records.indexOf(a.kind)-records.indexOf(b.kind)||(a.i-b.i||a.side-b.side||0))
const indices=list.filter(k=>k.kind==='tablet').map(k=>k.i)
assert.deepEqual(indices.sort((a,b)=>a-b),signs.map((name,i)=>name?i:-1).filter(i=>i>=0))
const src='// Generated from the 3D model by tools/catalog.mjs. Units are metres.\nexport const anchors=[\n'+list.map(k=>'  '+JSON.stringify(k,round)).join(',\n')+'\n]\nexport const blocks='+JSON.stringify(blocks,round)+'\n'
const file=new URL('anchors.js',root)
if(process.argv.includes('--check'))assert.equal(readFileSync(file,'utf8'),src,'Regenerate camera positions with node tools/catalog.mjs')
else writeFileSync(file,src)
console.log(records.map(key=>key+' '+list.filter(k=>k.kind===key).length).join(' / '))
