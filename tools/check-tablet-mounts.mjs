import {studyFront} from '../yangxingzhai.js'
// Run from the project root with node tools/check-tablet-mounts.mjs
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {build} from '../model.js'
import {camera,raycast} from '../scene.js'
import {boards,views,aim} from '../shots.js'
import {signs,decodeLetters} from '../tablet.js'
import {mounts} from '../tablet-mounts.js'
const plan=JSON.parse(readFileSync('plan.json','utf8'))
const book=readFileSync('assets/calligraphy.bin')
decodeLetters(book.buffer.slice(book.byteOffset,book.byteOffset+book.byteLength))
const world=build(plan),failed=[]
const {sin,cos,min,max}=Math
const list=boards.filter(a=>mounts[a.i]&&(!process.argv[2]||process.argv.slice(2).includes(String(a.i))))
const project=(c,a,u,v)=>c.project(a.x+a.w*u*cos(a.yaw)+a.h*v*sin(a.angle)*sin(a.yaw),
  a.y+a.h*v*cos(a.angle),a.z-a.w*u*sin(a.yaw)+a.h*v*sin(a.angle)*cos(a.yaw))
// Keep the published inspection table consistent with the actual model.
const rows=new Map(readFileSync('docs/tablet-mounts.md','utf8').split('\n')
 .filter(line=>/^\|\d+ /.test(line)).map(line=>{
    const [,caption,dimensions,y]=line.split('|')
    return [parseInt(caption),[caption,...dimensions.split(' × ').map(Number),Number(y)]]
 }))
if(!process.argv[2]){
 assert.equal(list.length,37)
 assert.equal(rows.size,list.length)
}
let probes=0,checkFrame=0,framePoints=0
for(const a of list){
 const {id,i}=a,shot=views(id).findIndex(row=>row[10]?.a?.i===i&&row[10]?.kind==='plaque')
 assert.ok(shot>0,signs[i])
 const label=i+' '+signs[i]
 const [title,width,height,centre]=rows.get(i)
 assert.equal(title,label)
 for(const [inTable,inScene] of [[width,a.w],[height,a.h],[centre,a.y]]){
    assert.ok(Math.abs(inTable-inScene)<.00051,label+' disagrees with the published table')
 }
 if(i===64){
    const {axes,level,eave}=studyFront
    const mid=axes.length/2,bay=axes[mid]-axes[mid-1]
    assert.equal(axes.length-1,5,'養性齋 central gallery')
    assert.ok(a.y-a.h*mounts[i].drop>level+2&&a.y+a.h*mounts[i].rise<eave,'養性齋 hangs under the upper eaves')
    assert.ok(a.w/bay>.25&&a.w/bay<.285,'養性齋 width relative to centre bay')
 }
 if(i===53){
    assert.ok(Math.abs(a.w/(2.336*.251)-.83)<.05,'集福門 width relative to centre studs')
    assert.ok(Math.abs(a.y-(3.053+.232)-.482)<.09,'集福門 location above centre studs')
 }
 let err=[],frame=[],normal=[]
 for(const [w,h] of [[1364,936],[390,844],[568,320]]){
   const c=camera(aim(id,shot,w,h,world),w,h),v=world.visible(c)
   const t=v.find(o=>o.geo.tablet?.i===i)
   assert.ok(t,label+' missing')
   for(const u of [-.477,-.24,0,.24,.477])for(const z of [-.477,-.24,0,.24,.477]){
     const [x,y,d]=project(c,a,u,z),hit=raycast(c,v,x,y)
     if(hit.part!=='匾额 · '+signs[i]||Math.abs(hit.distance-d)>a.h*.12)err.push([w,u,z,hit.part])
     probes++
   }
   let L=1,T=1,B=0,R=0
   const p=t.data
   for(let j=0;j<p.length;j+=7){
     const [x,y]=c.project(p[j],p[j+1],p[j+2])
     L=min(L,x/w);T=min(T,y/h);B=max(B,y/h);R=max(R,x/w)
   }
   if(min(L,T,1-R,1-B)<.037)err.push(['crop',w,L,T,R,B])
   const host=t.geo.host.geo
   // Compare the first-frame mesh with the registry used by the live view.
   const entry=world.mesh(host,0).pieces.find(p=>p.tablet?.i===i)
   for(const key of ['x','y','z'])assert.ok(Math.abs(entry[key]-a[key])<.00001,label+' '+key)
   for(const key of ['w','h','yaw','angle'])assert.ok(Math.abs(entry.tablet[key]-a[key])<.00001,label+' '+key)
   checkFrame++
   if(w===1364){
     // Test the extremities of the projecting frame against all OTHER
     // geometry, using the actual vertices rather than a rectangular proxy.
     const others=v.filter(o=>o!==t),rim=new Map()
     for(let j=0;j<p.length;j+=7){
       const [x,y,d]=c.project(p[j],p[j+1],p[j+2])
       const dx=x-c.cx,dy=y-c.cy
       const key=Math.round(Math.atan2(dy,dx)*24/Math.PI)
       const r=dx*dx+dy*dy
       if((rim.get(key)?.[3]||0)<r)rim.set(key,[x,y,d,r])
     }
     let n=0,obstructions=new Set()
     for(const [x,y,d] of rim.values()){
       const test=raycast(c,others,x,y)
       if(test.distance+.012<d){n++;obstructions.add(test.part)}
     }
     framePoints+=rim.size
     frame=[n,rim.size,...obstructions]
   }
   world.evict(()=>{},75000000)
 }
 const c=camera(aim(id,0,1280,880,world),1280,880),v=world.visible(c)
 for(const z of [-.42,0,.42]){
   const [x,y,d]=project(c,a,0,z),hit=raycast(c,v,x,y)
   normal.push(x>0&&x<c.w&&y>0&&y<c.h?hit.part==='匾额 · '+signs[i]?'√':hit.part:'outside')
 }
 // Secondary gates and flanking halls do not face the main view of
 // the courtyard.
 if(![51,52,53,54,55].includes(i)&&normal.some(v=>v!=='√'))err.push(['default',normal])
 if(err.length||frame[0])failed.push([label,err.length,frame])
 console.log(label,'normal',normal.join('/'),'field',err.length,'frame',frame,err.slice(0,3))
 world.evict(()=>{},75000000)
}
console.log({probes,checkFrame,framePoints,failed})
assert.deepEqual(failed,[])

// The hall and reading views must use the same inlaid tablet. A lamp
// on the centreline would mask 六 in one of the historical arrangements.
if(!process.argv[2]||process.argv.slice(2).includes('48')){
 const a=boards.find(t=>t.i===48)
 assert.ok(a&&a.id===40)
 let field=0,contour=0,highest=0
 for(const slug of ['inside','motto']){
   const idx=views(a.id).findIndex(row=>row[10]?.slug===slug)
   assert.ok(idx>0)
   for(const [w,h] of [[1364,936],[390,844],[568,320],[640,480]]){
     const c=camera(aim(a.id,idx,w,h,world),w,h),v=world.visible(c)
     const t=v.find(o=>o.geo.tablet?.i===a.i)
     assert.ok(t,'长春宫 missing tablet')
     const triangles=v.filter(o=>o.geo.id===40).reduce((n,o)=>n+o.data.length/21,0)
     highest=Math.max(highest,triangles)
     const [cx,cy]=project(c,a,0,0)
     assert.ok(Math.abs(cx-w/2)<w*.02,'长春宫 tablet not on the central axis')
     for(const u of [-.473,-.22,0,.22,.473])for(const v0 of [-.478,-.244,0,.244,.478]){
       const [x,y,d]=project(c,a,u,v0),hit=raycast(c,v,x,y)
       assert.equal(hit.part,'匾额 · 德洽六宮',[slug,w,u,v0,hit.part].join(' '))
       assert.ok(Math.abs(hit.distance-d)<a.h*.12)
       field++
     }
     const rim=new Map(),p=t.data,rest=v.filter(o=>o!==t)
     for(let j=0;j<p.length;j+=7){
       const [x,y,d]=c.project(p[j],p[j+1],p[j+2])
       assert.ok(x>0&&x<w&&y>0&&y<h,slug+' cropped at '+w)
       const dx=x-cx,dy=y-cy,key=Math.round(Math.atan2(dy,dx)*24/Math.PI)
       const r=dx*dx+dy*dy
       if(r>(rim.get(key)?.[3]||0))rim.set(key,[x,y,d,r])
     }
     assert.ok(rim.size>42)
     for(const [x,y,d] of rim.values()){
       const test=raycast(c,rest,x,y)
       assert.ok(test.distance+.012>=d,slug+' covered by '+test.part+' at '+w)
       contour++
     }
     world.evict(()=>{},75000000)
   }
 }
 console.log('长春宫', {field,contour,highest})
}
