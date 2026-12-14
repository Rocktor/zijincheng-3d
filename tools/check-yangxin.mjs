import {fieldPoint} from '../yangxin-screen.js'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {anchors} from '../anchors.js'
import {build} from '../model.js'
import {aim,detailIndex,leafPick} from '../shots.js'
import {camera,raycast} from '../scene.js'
import {readForms,brushPaths} from '../brush.js'
import {decodeLetters,signs} from '../tablet.js'
const data=name=>Uint8Array.from(readFileSync('assets/'+name+'.bin')).buffer
const hand=readForms(data('yangxin-ink')),book=readForms(data('calligraphy'),true)
assert.equal(decodeLetters(data('calligraphy')),signs.filter(Boolean).length)
for(const [key,path] of hand){
  assert.equal(typeof book.get(key),'function')
  assert.deepEqual(path,brushPaths(key))
  assert.ok(path.reduce((n,p)=>n+p.triangles.length/3,0)>800)
}
const world=build(JSON.parse(readFileSync('plan.json'))),a=anchors.find(k=>k.kind==='hall'&&k.id===19)
let tested=0,fail=[],log=[]
const sizes=[[1364,736],[390,844],[568,320],[320,568],[1024,768]]
for(const [w,h] of sizes){
 for(const slug of ['motto','inside','poem','couplets','rightleaf','leftleaf','cases']){
   const c=camera(aim(19,detailIndex(19,slug),w,h,world),w,h)
   const meshes=world.visible(c)
   const detail=meshes.find(x=>x.geo.name==='养心殿 · 陈设')
   assert.ok(detail?.inkReady,'Inlay absent '+slug)
   if(slug==='cases')continue
   let X=[],Y=[]
   for(const v of [-1,1]){
     const key=v===1?'rightleaf':'leftleaf'
     if(slug.endsWith('leaf')&&slug!==key)continue
     for(const u of [.096,.263,.5,.725,.916])for(let n=0;n<=12;n++){
        const t=.043+.914*n/12,[x,y,z]=c.project(...fieldPoint(a,v,u,t)),hit=raycast(c,meshes,x,y)
        tested++
        X.push(x);Y.push(y)
        if(x<0||x>w||y<0||y>h||z<0||!hit.point||leafPick(19,hit.point)!==key)
          fail.push([w,h,slug,key,u,Math.round(t*1000),hit.part,Math.round(x),Math.round(y),hit.point])
     }
   }
   if(slug.endsWith('leaf')&&w<h) {
     assert.ok(Math.min(...Y)>115,'Header overlap '+w+' '+slug+' '+Math.min(...Y))
     assert.ok(Math.max(...Y)<h-148,'Footer overlap '+w+' '+slug+' '+Math.max(...Y))
   }
   log.push([w,h,slug,Math.round(Math.min(...X)),Math.round(Math.max(...X)),Math.round(Math.min(...Y)),Math.round(Math.max(...Y)),detail.level,detail.index?.length/3||detail.data.length/21])
   world.evict(()=>{},150000000)
 }
}
console.log(JSON.stringify(log))
console.log(tested,'probes',fail.length,'failed, by slug',Object.fromEntries([...new Set(fail.map(f=>f[2]))].map(k=>[k,fail.filter(f=>f[2]===k).length])))
if(fail.length){console.log(JSON.stringify(fail.slice(0,8)));process.exitCode=1}
