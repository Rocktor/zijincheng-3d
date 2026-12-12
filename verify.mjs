import {decodeLetters} from './tablet.js'
import {dragonView,positions as wallDragons,WX,WZ,wallAngle} from './screen.js'
import {fall,streams} from './rain.js'
import {hero,spouts,mouth,rainStops} from './dragon.js'
// Run with npm test. This suite does not access a network or an external browser.
import {strict as assert} from 'node:assert'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {build} from './model.js'
import {camera,raycast} from './scene.js'
import {entry,places,city,route,sourceLink} from './atlas.js'
import {axisData,framePlan,innerGrid} from './frames.js'
import {panorama,panoUrl,photographs} from './viewsources.js'
import {aim,views,subject,jumpTo,vessels,looks,registry,stabilize,roofStops,roofIndex,crest,rainStopIndex} from './shots.js'
import {M} from './geometry.js'
import {Pedestrian,landings} from './walk.js'
import {seatDimensions} from './seat.js'
import {TW,TH,tiles} from './domains.js'
import {mindAxes} from './mind.js'
import {natureAxes,porticoAxes,openings} from './nature.js'
import {gateRows,doorWidths,pegs,studs} from './nature-gate.js'
import {taihe,taiheGrid,taiheAxes} from './halls.js'
import {procession} from './figures.js'
import {floorH} from './stone.js'
import {spans} from './terrain.js'
import {exhibits,nearestExhibit} from './exhibits.js'
import {Raster} from './raster.js'
import {signs} from './materials.js'
import {installControls,Steering} from './controls.js'
const get=name=>readFileSync(name,'utf8')
const html=get('index.html'),letters=new Set(get('tools/characters.txt'))
// The first view must be a decodable indexed 3D model. Read every
// reference, not just the first triangle or the screenshot of one route.
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
{
 const packs=readdirSync('assets').filter(s=>/^entry-?\d+[a-z]?\.bin$/.test(s))
 const paths=new Set()
 let total=0
 for(const f of packs){
   const z=readFileSync('assets/'+f)
   assert.ok(z.length<=100*1024,'Opening pack size '+f+': '+z.length)
   const hash=createHash('sha256').update(z).digest('hex').slice(0,12)
   assert.ok(html.includes(hash),'Orphan or stale opening mesh '+f)
   const d=gunzipSync(z),n=d.readUInt32LE(16),m=d.readUInt32LE(20)
   const span=24+6*m,end=span+12*n
   assert.ok(n%3===0&&n>=3&&n<=2000000&&m>0&&m<=65536&&d.length>=end,f)
   assert.ok(d.readUInt16LE(12)>0&&[0,4,8].every(i=>Number.isFinite(d.readFloatLE(i))),f)
   let index=0,fresh=0
   for(let i=0;i<n;i++){
     const v=d[span+i]|d[span+i+n]<<8
     index=(index+((v>>>1)^-(v&1)))&65535
     if(index===fresh)fresh++
     if(index>=fresh||index>=m)throw Error('Invalid position reference '+f)
   }
   assert.equal(fresh,m,f)
   const ink=({'entry45.bin':63,'entry45c.bin':185,'entry45y.bin':186,'entry45f.bin':187})[f]
   if(ink){
     assert.ok(d.length>end+2048,'First frame text missing from '+f)
     assert.equal(d.readUInt16LE(14),ink,'Mismatched gate plaque '+f)
   }
   if(d.length>end)assert.equal(d.subarray(end+8,end+12).toString(),'WEBP',f)
   total+=n
   paths.add(f)
 }
 for(const p of [...places,city])assert.ok(paths.has('entry'+p.id+'.bin'),p.name)
 for(const id of ['3i','3d','3c','3f','21i','21h','38p','38l','2j','2k','19i','19u','19t','47j','47k','47w','47e','47v','45c','45y','45f','0n','11n','12n','13n'])assert.ok(paths.has('entry'+id+'.bin'),id)
 console.log('Verified opening scenes',packs.length,'vertices',total)
}
import {vatSection} from './vessels.js'
// Compare both piecewise-linear profiles including their endpoints.
// A mid-height protrusion used to leave a solid green band on iron vats.
for(let alloy=0;alloy<3;alloy++)for(let lod=1;lod<=3;lod++){
 const {profile,inside}=vatSection(alloy,lod)
 const up=inside.slice().reverse()
 for(let j=1;j<up.length;j++)assert.ok(up[j][0]>up[j-1][0],'interior should rise continuously')
 const radial=(p,y)=>{
   let i=1
   while(i<p.length&&p[i][0]<y)i++
   const [a,x]=p[i-1],[b,z]=p[i]
   return x+(z-x)*(y-a)/(b-a)
 }
 for(let [y] of [...profile,...inside]){
   if(y<up[0][0]||y>up.at(-1)[0])continue
   assert.ok(radial(profile,y)-radial(up,y)>.012,'breached cistern '+[alloy,lod,y])
 }
}
const book=readFileSync('assets/calligraphy.bin')
assert.equal(decodeLetters(book.buffer.slice(book.byteOffset,book.byteOffset+book.byteLength)),signs.filter(Boolean).length)
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
assert.equal(ids.length,new Set(ids).size,'Duplicate ids')
for(const a of [...get('interface.js').matchAll(/\$\('([^']+)'\)/g),...get('app.js').matchAll(/\$\('([^']+)'\)/g)])assert.ok(ids.includes(a[1]),a[1])
for(const link of html.matchAll(/(?:href|src)="\.\/([^"]+)"/g))assert.ok(existsSync(''+link[1].split('?')[0]))
for(const file of readdirSync('.').filter(s=>s.endsWith('.js'))){
  for(const link of get(''+file).matchAll(/from '\.\/(.*?)'/g))assert.ok(existsSync(''+link[1]),file)
}
for(const asset of ['ashlar','ashlar-n','flags','flags-n','brick','brick-n','plaster','plaster-n','sky','evening','post-study','post-relief','carved-seat','huangji','yangxin','yangxinmen','frame-yangxin','frame-yangxing','hall-preview']){
  const file=readFileSync('assets/'+asset+'.webp')
  assert.equal(file.subarray(8,12).toString(),'WEBP')
}
const photo=readFileSync('assets/shenwumen.jpg')
assert.equal(photo.readUInt16BE(),0xffd8)
assert.equal(photo.readUInt16BE(photo.length-2),0xffd9)
assert.equal(readFileSync('kai.ttf').readUInt32BE(),0x10000)
assert.match(get('OFL-kai.txt'),/OPEN FONT LICENSE/i)
assert.match(get('inscription.js'),/creativecommons\.org\/licenses\/by-sa\/2\.0/)

const data=JSON.parse(get('plan.json'))
assert.match(data.source,/OpenStreetMap/)
assert.ok(data.halls.length>800&&data.water.length&&data.ground.length)
assert.equal(spans.length,5)
assert.equal(taiheGrid.x.length,11)
assert.equal(taiheGrid.z.length,5)
assert.deepEqual(mindAxes.filter((_,i)=>i%3===0),[-18,-6,6,18])
assert.deepEqual(mindAxes.slice(1).map((x,i)=>x-mindAxes[i]),[3,6,3,3,6,3,3,6,3])
assert.deepEqual(natureAxes.filter((_,i)=>i%3===0),[-14.94,-4.918,4.918,14.94])
assert.deepEqual(porticoAxes.slice(1),natureAxes.slice(3,7))
assert.equal(porticoAxes.length,5)
assert.ok(porticoAxes[0]<-8&&porticoAxes.at(-1)<5)
assert.deepEqual(openings.filter(Boolean),[2,4,2])
assert.ok(Math.abs(gateRows.reduce((a,b)=>a+b)-19.85)<1e-6)
assert.deepEqual(doorWidths.map(u=>u>0),[false,true,true,true,false])
assert.equal(pegs,4)
assert.equal(studs,9)
assert.equal(seatDimensions.height,1.725)
assert.equal(seatDimensions.width,1.585)
assert.equal(seatDimensions.seat,.49)
assert.equal(seatDimensions.foot,.30)
for(const [name,[x,y,w,h]] of Object.entries(tiles)){
 assert.ok(x>0&&y>0&&x+w<TW&&y+h<TH,'Texture coordinates for '+name)
 for(const [other,[i,j,s,t]] of Object.entries(tiles))if(other!==name)
   assert.ok(x+w<i||i+s<x||y+h<j||j+t<y,name+' overlaps '+other)
}
for(const axis of ['x','z']){
  const X=taiheAxes[axis]
  assert.ok(X.every((x,j)=>Math.abs(x+X.at(-1-j))<1e-6))
}
assert.ok(Math.abs(taihe.w-60.11)+Math.abs(taihe.d-33.33)<1e-8)
assert.ok(Math.abs(taihe.height+3*floorH-35.05)<1e-9)
import {nailGrid} from './city-gate.js'
import {feet11,post11} from './north-grid.js'
import {fiveMouths} from './meridian.js'
import {northGarden} from './shunzhen.js'
assert.equal(fiveMouths.length,5)
assert.equal(fiveMouths.filter(r=>r[4]).length,2)
assert.equal(northGarden.gates.length,3)
assert.equal(northGarden.lamps.length,4)
assert.equal(northGarden.portals.length,3)
for(const [id,count,face,side] of [[11,20,'WDDDW','P'],[12,24,'WWDWW','WPW'],[13,24,'WWDWW','WPW']]){
 const {n,m}=axisData[id],f=framePlan(id,n,m)
 assert.equal(f.ring,true)
 assert.equal(f.front,face)
 assert.equal(f.sides,side)
 assert.equal(f.posts.filter(p=>p.role==='eave').length,count)
 assert.equal(f.posts.filter(p=>p.role==='eave'&&Math.abs(p.x-f.W/2)<1e-5).length,side.length+3)
 assert.equal(f.ix.length,6)
 assert.equal(f.iz.length,side.length+1)
 assert.equal(new Set(f.posts.map(p=>[p.x.toFixed(3),p.z.toFixed(3)].join('/'))).size,f.posts.length)
}
assert.notDeepEqual(axisData[12].n,axisData[13].n)
assert.notDeepEqual(axisData[12].m,axisData[13].m)
for(const id of [0,'yemen',11,12,13]){
 const nx=id===12||id==='yemen'?8:9
 const pts=nailGrid(id,2.282,5.392)
 assert.equal(pts.length,9*nx)
 assert.equal(new Set(pts.map(a=>a[0])).size,nx)
 assert.equal(new Set(pts.map(a=>a[1])).size,9)
 assert.equal(new Set(pts.map(a=>a.join(','))).size,pts.length)
}
// Independently check four base rows. The south row is local z < 0.
// The measured faces have different lengths, even on a symmetric roof.
const measured11=(row,f)=>{
 const P=Array.from({length:row.length+1},(_,i)=>f(i))
 for(let [i,d] of row.entries())assert.ok(Math.abs(P[i+1]-P[i]-d)<1e-7)
}
measured11([2.85,6.50,6.65,9.74,6.63,6.49,2.88],i=>-post11(7-i,0).x)
measured11(feet11.north,i=>-post11(7-i,3).x)
measured11([2.82,12.25,2.89],j=>post11(7,j).z)
measured11(feet11.east,j=>post11(0,j).z)
for(const slug of ['plaque','chengguang','yanhe','jifu']){
 const stop=jumpTo(45,slug),q=subject(45,stop)
 assert.equal(q.kind,'plaque')
 assert.equal(q.slug,slug)
 assert.equal(q.a.i,({plaque:31,chengguang:51,yanhe:52,jifu:53})[slug])
}
for(const [id,outer,omit] of [[4,20,0],[5,10,6],[7,10,2],[8,0,0],[9,10,0]]){
 const plan=framePlan(id,axisData[id].n,axisData[id].m),inside=innerGrid(plan)
 assert.equal(plan.posts.filter(p=>p.role==='eave').length,outer,'Eave columns '+id)
 assert.equal(inside.filter(p=>p.reduced&&p.front).length,omit,'Front reduction '+id)
 assert.ok(!inside.some(p=>p.reduced&&!p.front))
 if(id===4){
   assert.equal(plan.front.length,3)
   assert.ok(plan.ring&&plan.posts.filter(p=>p.z===plan.D/2&&p.role==='eave').length===6)
 }
 if(id===5)assert.ok(!plan.ring&&plan.sides==='solid')
}
const notes=get('survey.html')
assert.equal(notes.split('<article id="').length-1,places.length)
for(const {slug} of places)assert.ok(notes.includes('<article id="'+slug+'"'))
assert.ok(get('CREDITS.html').includes('id="huangji"'))
for(const [name,r] of Object.entries(panorama)){
 assert.ok(notes.includes(panoUrl(name).replaceAll('&','&amp;')),name)
 assert.match(r,/^\d+ \d+ \d+ \d+$/)
 assert.ok(panoUrl(name).endsWith(r.split(' ')[3]))
}
for(const id of vessels){
 assert.ok(registry.some(a=>a.kind==='vessel'&&a.id===id))
 for(const k of ['vat','rim'])assert.equal(subject(id,jumpTo(id,k)).slug,k)
}
for(const [id,slug,,c,ref] of looks){
 assert.ok(panoUrl(ref)||photographs[ref]?.startsWith('https://commons.wikimedia.org/wiki/File:'),ref)
 assert.equal(c.length,9)
 assert.equal(subject(id,jumpTo(id,slug)).slug,slug)
}
assert.equal(route.length,12)
assert.equal(places.length,51)
assert.equal(procession.length,11)
for(const [i,u] of wallDragons.entries()){
  const p=(h,d)=>[WX+u*Math.cos(wallAngle)-d*Math.sin(wallAngle),h,WZ+u*Math.sin(wallAngle)+d*Math.cos(wallAngle)]
  assert.equal(dragonView(p(2.8,.28)),2+i)
  assert.equal(dragonView(p(2.8,-.28)),-1)
  assert.equal(dragonView(p(.62,.44)),-1)
}
assert.equal(new Set(roofStops).size,45)
assert.equal(new Set(rainStops).size,21)
for(const id of rainStops)assert.ok(rainStopIndex(id)>0&&spouts.some(p=>p.id===id),entry(id).name)
const closeUps={
 '3/14':'檐角走兽','3/15':'垂兽','3/16':'正脊大吻','3/17':'勾头与滴水','3/19':'套兽',
 '3/21':'云龙御路石','3/22':'云龙御路石','3/23':'金漆宝座','3/24':'沥粉贴金云龙柱',
 '3/25':'金漆宝座','3/26':'蟠龙藻井','5/5':'九龙大石雕','5/6':'九龙大石雕',
 '11/2':'故宫博物院题字','10/4':'连理柏','36/2':'垂莲柱','35/0':'琉璃蟠龙'
}
assert.equal(exhibits.length,6)
assert.ok(hero&&spouts.length>700)
for(const p of spouts){
  const a=fall(p),b=fall(p,false)
  assert.deepEqual(a.at(0),mouth(p))
  assert.ok(a.width>b.width && a.speed>b.speed)
  assert.ok(Math.abs(a.at(a.end)[1]-a.ground)<1e-8)
  assert.ok(a.ground>=p.tier*floorH)
}
assert.equal(new Set(places.map(p=>p.slug)).size,places.length)
for(const [i,p] of places.entries()){
  assert.equal(p.id,i)
  assert.equal(entry(i),p)
  assert.ok(p.story.length>12)
  assert.match(sourceLink(p),/https:\/\/www\.dpm\.org\.cn\/explore\/building\/\d+\.html/)
  if(i>0&&i<12)assert.ok(route[i-1].z>p.z)
}
const world=build(data)
import {towerDepths,towerPlan,sets12} from './tower-base.js'
// Test actual winding, corners, bearings and heights. A rotated copy
// without the change of handedness fails two long-arm checks here.
for(const id of [24,25,26,27]){
 const t=entry(id),d=towerDepths(id)
 assert.deepEqual(d,[t.z,t.x,-t.z,-t.x].map(v=>v>0?1.6:3.98))
 const posts=towerPlan(id)
 assert.equal(new Set(posts.map(a=>a.join('/'))).size,20)
 for(const tier of [0,1,2]){
   const r=towerPlan(id,[1.865,1.103,1.014][tier],tier===2)
   let projecting=0,valleys=0
   for(let j=0;j<r.length;j++){
     const [x,z]=r[j],[u,v]=r[(j+1)%r.length],[a,b]=r[(j+2)%r.length]
     const turn=(u-x)*(b-v)-(v-z)*(a-u)
     assert.ok(Math.abs(turn)>.01)
     turn<0?projecting++:valleys++
   }
   assert.deepEqual([projecting,valleys],tier===2?[4,0]:[12,8])
 }
 for(let j=0;j<4;j++){
   const [a,b,c]=posts.slice(5*j,5*j+3)
   assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-1.565)<.0001)
   assert.ok(Math.abs(Math.hypot(c[0]-b[0],c[1]-b[1])-d[j])<.0001)
   assert.equal(sets12(d[j],5*j+2,0),6)
   assert.equal(sets12(d[j],5*j+2,1),4)
   assert.equal(sets12(d[j],5*j+1,0),d[j]>3?4:1)
 }
 const obj=world.items.find(o=>o.id===id&&o.name==='紫禁城角楼')
 for(let l=0;l<=3;l++)assert.ok(world.mesh(obj,l).bounds.every(Number.isFinite),'non-finite tower surface '+[id,l])
 const m=world.mesh(obj,1),p=m.data
 assert.ok(Math.abs(m.bounds[4]-27.50)<.001,'corner tower finial')
 assert.equal(m.markers.length,4,'rider and three beasts')
 const bases=[],r=9.9+1.22+.106
 for(let i=0;i<p.length;i+=7)if(Math.abs(p[i+1]-r)<.00001)bases.push([p[i]-t.x,p[i+2]-t.z])
 for(const [x,z] of posts){
   const hit=bases.filter(([u,v])=>Math.abs(Math.hypot(u-x,v-z)-.24)<.00005)
   assert.equal(hit.length,30,'base of turret post '+[id,x,z])
 }
}

// Check the stone column bases in the actual drawn meshes at both levels.
for(const lod of [1,2]){
 const obj=world.items.find(a=>a.name==='神武门城楼')
 const p=world.mesh(obj,lod).data,h=9.9+axisData[11].plinth+.02*.3325*1.15
 const feet=new Set()
 for(let i=0;i<p.length;i+=7)if(Math.abs(p[i+1]-h)<.00002)feet.add(p[i]+','+p[i+2])
 const pts=[...feet].map(s=>s.split(',').map(Number)),n=lod===1?9:20
 assert.equal(pts.length,n*20)
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   if(i&&i<7&&j&&j<3)continue
   const {x,z}=post11(i,j)
   const ring=pts.filter(([a,b])=>Math.hypot(a+x,b+468.37+z)<.61)
   assert.equal(ring.length,n,'column base '+[i,j])
   for(const [a,b] of ring)assert.ok(Math.abs(Math.hypot(a+x,b+468.37+z)-1.53*.3325)<.0001)
 }
}

const checked=new WeakSet()
const fn=v=>Number.isFinite(v)
function validMesh(m){
  if(checked.has(m))return
  const p=m.data,b=new Uint8Array(p.buffer,p.byteOffset,p.byteLength)
  assert.equal(p.length%21,0,m.geo.name)
  assert.ok(m.bounds.every(fn),m.geo.name)
  // Last two 32-bit words hold bytes, not floating point values.
  for(let i=0;i<p.length;i+=7){
    if(!fn(p[i])||!fn(p[i+1])||!fn(p[i+2])||!fn(p[i+3])||!fn(p[i+4])||b[i*4+23]>M.last)
      throw Error('Invalid vertex in '+m.geo.name+' at word '+i)
  }
  checked.add(m)
}
let cases=0,peak=0,evicted=0,markers=false
function recycle(){world.evict(()=>{evicted++},92000000)}
for(const p of [city,...places]){
  const choices=views(p.id)
  for(let j=0;j<choices.length;j++)for(const [w,h] of [[1364,936],[390,844],[568,320]]){
    const s=aim(p.id,j,w,h,world),c=camera(s,w,h)
    const context=[p.name,j,w,h].join('/')
    assert.ok(c.eye.every(fn)&&c.eye[1]>.7,context)
    const [x,y,d]=c.project(s.x,s.y,s.z)
    assert.ok(Math.abs(x-c.cx)+Math.abs(y-c.cy)+Math.abs(d-c.dist)<1e-6,context)
    if((p.id===0||p.id===3)&&j===1)assert.ok(Math.abs(c.eye[1]-1.65)<.00001)
    if(p.id===-1&&j<2){
      for(let X of [-448,448])for(let Z of [-552,573]){
        const [a,b]=c.project(X,0,Z)
        assert.ok(a>0&&b>0&&a<w&&b<h,context+' overview extent')
      }
    }
    const v=world.visible(c)
    assert.ok(v.length,context)
    for(let m of v)validMesh(m)
    const hit=raycast(c,v,c.cx,c.cy)
    if(choices[j][10]?.kind==='plaque')assert.ok(hit.part.startsWith('匾额 · '),context+' '+hit.part)
    if([0,11,12,13,45].includes(p.id)&&j===roofIndex(p.id))assert.equal(hit.part,'檐角走兽',context)
    const spot=choices[j][10]
    if(spot?.slug==='turn'||spot?.slug==='yemen')assert.ok(hit.distance>c.dist*.69,context+' wall in front of camera')
    if(spot?.kind==='plaque'){
      const a=spot.a,failed=[]
      for(const u of [-.422,0,.422])for(const vSign of [-.432,0,.432]){
        if(!u&&!vSign)continue
        const r=a.w*u,h=a.h*vSign,s=h*Math.sin(a.angle)
        const [X,Y,Z]=c.project(a.x+r*Math.cos(a.yaw)+s*Math.sin(a.yaw),a.y+h*Math.cos(a.angle),a.z-r*Math.sin(a.yaw)+s*Math.cos(a.yaw))
        const probe=raycast(c,v,X,Y)
        if(!probe.part.startsWith('匾额 · ')||X<0||X>=c.w||Y<0||Y>=c.h||Math.abs(Z-probe.distance)>a.h*.165)failed.push([u,vSign,probe.part,Math.round((probe.distance-Z)*100)/100])
      }
      assert.deepEqual(failed,[],context+' inscription obscured')
    }
    if(spot?.kind==='vessel')assert.match(hit.part,/铜缸|铁缸/,context+' '+hit.part)
    if(spot?.slug==='vat')assert.ok(hit.distance>c.dist*.5,context+' vessel camera clipped')
    if(p.id===20&&j===1)assert.equal(hit.part,'慈宁宫',context)
    if(spot?.kind==='study'){
      const q={phoenix:'龙凤御路石',fire:'铜鎏金麒麟',paper:'慈宁宫',backgate:'慈宁门',stone:'云龙御路石',flower:'琉璃团花',screen:'琉璃团花',shrine:'鎏金铜亭',burner:'鎏金香炉',
        posts:'沥粉贴金云龙柱',plinth:'沥粉贴金云龙柱',scales:'沥粉贴金云龙柱',eastgold:'沥粉贴金云龙柱',talon:'沥粉贴金云龙柱',
        crane:'仙鹤与海水山石',runner:'宝座前陈设',votive:'蓝地珐琅器与曲腿高几',chair:'金漆宝座',
        elephant:'宝象与嵌饰高几',luduan:'甪端香熏与方几',tower:'盘龙香亭',dais:'金漆宝座'}[spot.slug]
      if(q)assert.equal(hit.part,q,context)
      const north={
        19:{smoke:'云纹铜香炉',dial:'立式日晷',poem:'养心殿 · 陈设',cases:'养心殿 · 陈设',stand:'养心殿 · 陈设',lattice:'养心殿'},
        39:{hood:'养性殿',sash:'养性殿',dial:'养性殿日晷',pines:'东侧白皮松'},
        47:{blooms:'养心门九花',lamp:'养心门方灯'},
        48:{doors:'养性门',studs:'养性门',return:'养性门'}
      }[p.id]?.[spot.slug]
      if(north)assert.equal(hit.part,north,context)
    }
    if(p.id===3&&spot?.slug==='posts'){
      const columns=v.filter(m=>m.geo.name==='沥粉贴金云龙柱')
      assert.equal(columns.length,6,context+' all shafts in frustum')
      for(const {geo:o} of columns){
        const x=o.x,z=o.z
        assert.ok(Math.abs(Math.abs(o.x)-taiheAxes.x[6])<1e-5)
        assert.ok(taiheAxes.z.slice(1,4).some(t=>Math.abs(z-89.52-t)<1e-5))
        // The rear couplets conceal the centres of two columns. At
        // least one exposed section of the correct shaft must be visible.
        assert.ok([13.17,16,9.32,17.73,15.63].some(Y=>[0,.299,-.291,.392,-.398].some(offset=>{
          const [a,b,d]=c.project(x+c.a[0]*offset,Y,z+c.a[2]*offset)
          if(d<0||a<0||b<0||a>=w||b>=h)return false
          const pick=raycast(c,v,a,b)
          return pick.part===o.name&&Math.hypot(pick.point[0]-x,pick.point[2]-z)<.527
        })),context+' occlusion '+x+','+z)
      }
    }
    if(p.id===3&&j===23){
      assert.equal(v.filter(m=>m.geo.name==='蓝地珐琅器与曲腿高几').length,4,context)
      assert.equal(v.filter(m=>m.geo.name==='仙鹤与海水山石').length,2,context)
      for(const name of ['宝象与嵌饰高几','甪端香熏与方几','盘龙香亭'])assert.equal(v.filter(m=>m.geo.name===name).length,2,context+' '+name)
      assert.ok(v.every(m=>m.geo.id===3)&&c.courtInterior,context)
    }

    const focus=closeUps[p.id+'/'+j]
    if(focus)assert.equal(hit.part,focus,context)
    if(roofStops.includes(p.id)&&j===roofIndex(p.id)){
      const marks=crest(world,p.id).marks
      // Yangxinmen has a rider followed by one beast on the short hip.
      if(p.id===47)assert.equal(marks.length,2,context)
      else assert.ok(marks.length>=4&&marks.length<=11,context)
      for(const a of marks){
        const [x,y,z]=c.project(...a)
        assert.ok(x>0&&x<w&&y>0&&y<h&&z>0,context+' procession bounds')
      }
    }
    if(rainStops.includes(p.id)&&j===rainStopIndex(p.id)){
      assert.equal(hit.part,'排水螭首',context)
      assert.ok(hit.distance>c.dist*.56,context+' spout camera clipped')
      const ribbon=streams(c,v,true)
      assert.ok(ribbon.data.length>0&&ribbon.data.length%21===0,context+' stream')
    }
    const shared=['三大殿','后三宫','广场','横街','回望','桥上','甬路','门洞']
    if(p.id===3&&j>=11&&j<=13){
      const wet=streams(c,v,true)
      assert.ok(wet.data.length>0&&wet.data.length%21===0)
      for(let k=0;k<wet.data.length;k+=7)assert.ok(Number.isFinite(wet.data[k]+wet.data[k+1]+wet.data[k+2]))
      if(j===11)assert.equal(hit.part,'排水螭首',context)
    }
    // The court gates stand open. The centre ray goes into the garden,
    // and the beam over that same opening must still belong to Shunzhen.
    const opening=p.id===45&&['passage','flank'].includes(spot?.slug)
    if(opening){
      const port=spot.slug==='passage'
      const [X,Y]=c.project(...(port?[-.24,3.86,-418.689]:[13.41,3.19,-422.84]))
      assert.equal(raycast(c,v,X,Y).part,'承光门与两翼',context+' lintel')
      assert.equal(hit.part,port?'钦安殿':'堆秀山与御景亭',context+' open door')
      assert.ok(hit.distance>c.dist*1.5)
    }
    const expectedOwner=opening?10:p.id===20&&spot?.slug==='backgate'?38:p.id
    if(p.id>=0&&!shared.includes(choices[j][0]))assert.equal(hit.id,expectedOwner,context+' '+hit.part)
    if(p.id===3&&j===3){
      const a=v.find(m=>m.geo.name==='太和殿')
      assert.equal(a.markers.length,procession.length)
      assert.equal(a.level,3,context)
      for(let P of a.markers){
        const [x,y,z]=c.project(...P)
        assert.ok(x>0&&x<w&&y>0&&y<h&&z>0)
      }
      markers=true
    }
    if(p.id===3&&j>=5&&j<=10){
      assert.equal(hit.part,j===10?'鎏金铜缸':'丹陛陈设',context)
      assert.equal(nearestExhibit(hit.point),j,context)
    }
    peak=Math.max(peak,v.reduce((n,m)=>n+m.data.length/21,0))
    recycle();cases++
  }
}
assert.ok(markers&&evicted>0)
console.log('Model and camera checks:',cases,'views across 3 screen sizes,',peak,'peak triangles.')
// A pause in a gesture must never change the set of drawn meshes or their detail.
for(const [id,j] of [[3,0],[3,3],[1,2],[0,0],[-1,0],[3,22],[3,24],[11,2],[5,5],[35,6],[36,2],[10,4],[7,roofIndex(7)]]){
  for(const sw of [false,true]){
    const cam=camera(aim(id,j,390,844,world),390,844)
    const levels=active=>world.visible(cam,active,sw).map(m=>[m.geo.key,m.level])
    assert.deepEqual(levels(true),levels(false))
    recycle()
  }
}
assert.ok(stabilize({x:999,y:-1,z:999,yaw:0,pitch:-2,span:0,lens:.6}).span>=1.75)
const walker=new Pedestrian(world)
// Test both directions of the hidden openings in addition to the
// default axis walk. Each of the two doors should stop the visitor.
{
 const place=(x,z,yaw=0)=>Object.assign(walker,{x,z,yaw,metres:0,y:.04})
 for(const [x] of fiveMouths){
   place(x,449)
   walker.step(0,-41.242)
   assert.ok(Math.abs(walker.z-490.242)<.001,'north mouth '+x)
   if(Math.abs(x)<20)continue
   const v=Math.sign(x)
   walker.step(-v*15,0)
   assert.ok(v*walker.x>41.80&&v*walker.x<42.06)
   place(v*32,490.242)
   walker.step(v*21,0)
   assert.ok(v*walker.x>40.8&&v*walker.x<41.10)
   place(v*32,522.01)
   walker.step(v*33,0)
   assert.ok(v*walker.x<40.3,'former hole in wing')
 }
 for(const id of [11,12,13])for(const dx of [-9.31,0,9.31]){
   const {x,z,yaw}=entry(id),u=Math.cos(yaw),v=Math.sin(yaw)
   place(x+u*dx+v*19,z-v*dx+u*19,yaw)
   walker.step(0,38)
   assert.ok(dx?walker.metres>6.7&&walker.metres<7:Math.abs(walker.metres-38)<1e-6,'portal '+[id,dx])
 }
 place(-.24,-412)
 walker.step(0,22)
 assert.ok(walker.z< -429&&walker.z> -430)
 place(-18.94,-422.921)
 walker.step(37,0)
 assert.ok(walker.x>17.99,'lateral gates open in the photographed view')
}

assert.equal(landings.length,route.length)
for(const p of route){
  assert.ok(walker.start(p.id),p.name)
  for(const [w,h] of [[1364,936],[390,844],[568,320]]){
    const cam=camera(walker.state(w,h),w,h)
    assert.ok(Math.abs(cam.eye[1]-walker.y-1.65)<.00001)
    assert.ok(Math.abs(cam.eye[0]-walker.x)<.00001&&Math.abs(cam.eye[2]-walker.z)<.00001)
    const meshes=world.visible(cam)
    assert.ok(meshes.some(m=>m.geo.id===p.id),p.name)
    recycle()
  }
  assert.ok(walker.step(0,1),p.name)
}
walker.start(0)
walker.step(0,154.2)
assert.ok(Math.abs(walker.z-399.8)<.001&&walker.y>1.26&&walker.y<1.35,'on the central bridge')
walker.step(0,110)
assert.ok(walker.z>298&&walker.z<301&&walker.y>4.2,'blocked by closed central gate')
walker.start(1)
walker.step(0,23);walker.step(10,0)
assert.ok(walker.x>2.5&&walker.x<3.9,'stays inside the bridge rail')
walker.start(3)
walker.step(0,75)
assert.ok(Math.abs(walker.y-8.13)<.001,'climbs three terraces')
walker.step(0,100)
assert.ok(walker.z>100&&walker.z<108,'stops at the hall door')
console.log('Walk tests passed for all 12 starts, ground elevation, steps, walls, gates and bridge rails.')
// Exercise the rasterizer directly with a synthetic neutral surface palette.
globalThis.devicePixelRatio=1
let pixelData
const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},
  getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:image=>{pixelData=image.data}}
const palette=Array(M.last+1).fill(new Uint8Array(256*256*4).fill(255))
const fallback=new Raster({getContext:()=>ctx},palette)
for(let id of [-1,0,1,3,10,11]){
  const c=camera(aim(id,0,304,226),304,226)
  const v=world.visible(c,false,true)
  fallback.render(world,c,v,false)
  const settled=pixelData.slice()
  fallback.render(world,c,world.visible(c,true,true),true)
  assert.deepEqual(pixelData,settled,'Drag/release changed software pixels')
  assert.ok(pixelData.some((v,i)=>v>0&&i%4<3),entry(id).name)
  if(id>=0)assert.equal(raycast(c,v,c.cx,c.cy).id,id,'software '+entry(id).name)
}
// Input unit test. A second pointer may zoom or pan but must not trigger a tap.
const listeners=new Map()
let rotation=0,zoom=1,pan=0,clicks=0
const canvas={addEventListener:(name,callback)=>listeners.set(name,callback),setPointerCapture(){}}
globalThis.document={addEventListener(){}}
installControls(canvas,{pause(){},live:()=>true,rotate:dx=>rotation+=dx,pan:dx=>pan+=dx,
  zoom:f=>zoom*=f,pick:()=>clicks++})
const input=(name,id,x,y)=>listeners.get('pointer'+name)({button:0,pointerId:id,clientX:x,clientY:y,preventDefault(){}})
input('down',1,100,100);input('move',1,120,104);input('down',2,220,100);input('move',2,245,101)
input('up',2,245,101);input('up',1,120,104)
assert.equal(rotation,20);assert.ok(zoom<.9&&pan>10);assert.equal(clicks,0)
input('down',1,99,101);input('up',1,99,101)
input('down',1,100,101);input('up',1,100,101)
assert.equal(clicks,1)
console.log('Software depth rasterization, selection, rotation, pinch, pan and double-tap passed.')
// Integrate at several refresh rates. The first tick, maximum yaw per
// frame, diagonal movement, and the release tail are bounded independently.
function drive(hz,diagonal=false){
  const c=new Steering(),total=[0,0,0,0],angle=[],move=[]
  const s=diagonal?3.1/Math.sqrt(2):3.1
  c.set(0,diagonal?s:0,s,1.18,0)
  for(let i=1;i<=hz*2;i++){
    const a=c.read(1000*i/hz)
    if(i===hz)c.set(1000,0,0,0,0)
    total[0]+=a.x;total[1]+=a.z;total[2]+=a.yaw;total[3]+=a.pitch
    move.push(Math.hypot(a.x,a.z));angle.push(a.yaw)
    if(i>hz*1.25)assert.equal(a.active,false)
  }
  assert.ok(Math.max(...angle)<=1.18/hz+.00001)
  assert.ok(move[0]<3.1/hz*.39)
  assert.ok(angle.slice(0,hz).every(a=>a>0))
  assert.ok(move.slice(hz).reduce((a,b)=>a+b)<.085)
  return [Math.hypot(total[0],total[1]),total[2]]
}
const reference=drive(60)
for(const hz of [20,30,45,60,90,120,144]){
  for(const diag of [true,false]){
    const list=drive(hz,diag)
    assert.ok(Math.abs(list[0]-reference[0])<.00023)
    assert.ok(Math.abs(list[1]-reference[1])<.00018)
  }
}
const tap=new Steering()
tap.set(3,0,3.1,1.18,0);tap.set(12,0,0,0,0)
const firstTap=tap.read(16.66)
assert.ok(firstTap.z>0&&firstTap.z<.02&&firstTap.yaw<.01)
tap.set(70,0,6.5,-1.18,0)
const lost=tap.read(1500)
assert.ok(Math.abs(lost.yaw)<.08&&lost.z<.441)
tap.clear();assert.equal(tap.read(1540).active,false)
console.log('Continuous movement passed at 20, 30, 45, 60, 90, 120 and 144 Hz.')
