// Make small first-frame meshes from the real model. The regular renderer
// remains the source of truth. There is no separate set of column schedules.
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {execFileSync as run} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'

const home=fileURLToPath(new URL('.',import.meta.url))
if(exists('dist/app.js'))process.chdir('dist')
const source=f=>import(pathToFileURL(process.cwd()+'/'+f))
const {build}=await source('model.js'),{views}=await source('shots.js'),{places,city}=await source('atlas.js')
const {Mesh,M,C}=await source('geometry.js'),{layer}=await source('tablet.js')
const plan=JSON.parse(read('plan.json')),world=build(plan),paint=JSON.parse(read(home+'swatches.json'))
const {abs,sin,cos,hypot,round,min,max,PI}=Math
const roundAll=(a,n=10000)=>JSON.parse(JSON.stringify(a,(_,v)=>typeof v==='number'?round(v*n)/n:v))
const sha=data=>createHash('sha256').update(data).digest('hex').slice(0,12)
const manifest={},assets={},landmarks=[...places,city],hashes={}
const {wallAngle}=await source('screen.js')
function meshes(o){
  const mesh=world.mesh(o,0)
  if(o.name==='琉璃蟠龙'&&paint.height&&!mesh.displaced){
    // Node has no image decoder. Restore the true level-0 displacement
    // sampled from glazeTile(), including returned edges of the relief.
    const data=mesh.data,raw=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
    const panel=raw[23]-M.screen,heights=Buffer.from(paint.height[panel],'base64')
    if(heights.length*7!==data.length)throw Error('Refresh tools/swatches.py for the new wall detail.')
    for(let i=0;i<data.length;i+=7){
      const z=(data[i]-o.x)*-sin(wallAngle)+(data[i+2]-o.z)*cos(wallAngle)
      const move=(heights[i/7]-20)/1000-z
      data[i]-=sin(wallAngle)*move;data[i+2]+=cos(wallAngle)*move
    }
    mesh.displaced=true
  }
  return mesh
}
function silhouette(o,detail){
  const g=new Mesh(+detail)
  // Distant profiles retain their stepped and scalloped outlines. Bound
  // circumferential tessellation, especially for the repeated bronze pieces.
  g.lathe=(x,y,z,profile,col,mat,count,ratio,k)=>Mesh.prototype.lathe.call(g,x,y,z,profile,col,mat,min(6,count||6),ratio,k)
  g.oval=(x,y,z,a,b,c,col,mat,count,...rest)=>Mesh.prototype.oval.call(g,x,y,z,a,b,c,col,mat,min(5,count||5),...rest)
  g.rod=(a,b,r,col,mat,count,...rest)=>Mesh.prototype.rod.call(g,a,b,r,col,mat,min(4,count||4),...rest)
  o.make(g,g.level)
  return {data:g.finish(),pieces:g.pieces.map(p=>({...p,cache:[]}))}
}
const skin=read('assets/swatch.webp'),sky=read('assets/horizon.webp')
const towers=world.items.filter(o=>o.id>=0&&!o.spout)
const outer=world.items.filter(o=>o.name==='宫城基址'||o.name==='中轴御道')
const {serviceHeight}=await source('district.js')
const hallRows=plan.halls.map(([x,z,w,d,r,h,,,key])=>[x,z,w,d,r,serviceHeight(key,h)])
function section(data,front){
  const result=new Float32Array(data.length),bytes=new Uint8Array(result.buffer),src=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  let len=0
  for(let i=0;i<data.length;i+=21)if((max(data[i+2],data[i+9],data[i+16])>117)===front){
    bytes.set(src.subarray(i*4,i*4+84),len*4);len+=21
  }
  return result.subarray(0,len)
}
function surroundings(id,x,z,items){
  // Keep open plazas open. Only use the actual outbuildings from plan.json.
  const g=new Mesh(),remote=id===-1
  for(const [a,b,w,d,r,h] of hallRows){
    if(!remote&&(abs(a-x)>132||abs(b-z)>142))continue
    if(w*d<(remote?60:48))continue
    g.at(a,0,b,r,()=>{
      const T=h*.672,F=d/2,H=w/2
      g.box(0,0,0,w*.94,T,d*.85,C.wall,M.plaster,3)
      for(const s of [-1,1])g.quad([-H,h,0],[H,h,0],[H,T,F*s],[-H,T,F*s],C.tile,M.tiles,[0,0,round(w/2),d/4],.88,[0,.862,s*.51])
    })
  }
  for(const a of places){
    if(a.id===id||[1,10,28,35].includes(a.id)||!remote&&hypot(a.x-x,a.z-z)>256)continue
    const host=towers.find(o=>o.id===a.id&&(/城楼|正楼|角楼/.test(o.name)||o.name===a.name))
    if(!host)continue
    const q=meshes(host),r=q.bounds,angle=a.yaw
    const l=q.data,u=new Uint8Array(l.buffer)
    let W=0,D=0,H=0,Y=1e5
    for(let i=0;i<l.length;i+=7){
      if(u[i*4+23]!==M.tiles)continue
      const dx=l[i]-host.x,dz=l[i+2]-host.z
      W=max(W,abs(dx*cos(angle)-dz*sin(angle)));D=max(D,abs(dx*sin(angle)+dz*cos(angle)))
      H=max(H,l[i+1]);Y=min(Y,l[i+1])
    }
    if(!(W>0&&D>0&&Y<H))continue
    g.at(host.x,0,host.z,-angle,()=>{
      const L=max(.001,W-D)
      g.box(0,0,0,W*1.77,Y-.91,D*1.64,C.wall,M.plaster,3)
      g.box(0,Y-.92,0,W*1.83,.92,D*1.75,C.indigo,M.plain)
      for(const s of [-1,1]){
        g.quad([-L,H,0],[L,H,0],[W,Y,D*s],[-W,Y,D*s],C.tile,M.tiles,[0,0,round(W),D/2],1,[0,.78,.62*s])
        g.tri([s*L,H,0],[s*W,Y,D],[s*W,Y,-D],C.tile,M.tiles,[.5*D,0,0,D/2,D,D/2],1,[.62*s,.78,0])
      }
    })
  }
  if(remote){
    // Geometrically simplify the long city walls but retain all four openings.
    for(const o of towers.filter(o=>o.id===28)){
      const q=meshes(o).data
      let x0=1e5,x1=-1e5,z0=1e5,z1=-1e5
      for(let i=0;i<q.length;i+=7){x0=min(x0,q[i]);x1=max(x1,q[i]);z0=min(z0,q[i+2]);z1=max(z1,q[i+2])}
      g.box((x1+x0)/2,0,(z1+z0)/2,x1-x0,9.6,z1-z0,C.wall,M.plaster,3)
    }
  }
  items.push(g.finish())
}
// Position, UV, material, baked AO and RGB are kept as separate streams.
// Gzip benefits from locality, so triangles from repeated bays are cheap.
const {tiles:domains,TW,TH}=await source('domains.js')
// local picture rect in the embedded 512px atlas. The interior is the
// only first-frame pack where the post and board share one sampler.
const marks=[['runner',198,119,139,148],['centre',343,119,164,148],['vault',198,272,226,234],['coffer',430,275,78,79],['rail',431,359,75,39]]
function artUV(material,u,v){
  if(material===M.powder)return [4+184*u,4+504*v]
  if(material===layer(36))return [202+302*u,4+106*v]
  if(material!==M.chased)return
  for(const [k,x,y,w,h] of marks){
    const [a,b,c,d]=domains[k]
    if(u*TW>a&&u*TW<a+c&&v*TH>b&&v*TH<b+d)return [x+3+(w-6)*(u*TW-a)/c,y+3+(h-6)*(v*TH-b)/d]
  }
}
function encode(arrays,focus,far,card,inside,precision){
  const [x,y,z]=focus,step=precision||(far?32:inside?384:128)
  const count=arrays.reduce((n,l)=>n+l.length/7,0)
  const packed=new Uint8Array(count*16),dst=new DataView(packed.buffer)
  let n=0
  for(const l of arrays){
    const raw=new Uint8Array(l.buffer,l.byteOffset,l.byteLength)
    for(let v=0;v<l.length;v+=21){
      if(!far){
        const keep=min(255,32760/step)
        if([v,v+7,v+14].some(i=>abs(l[i]-x)>keep||abs(l[i+2]-z)>keep||abs(l[i+1]-y)>keep))continue
      }
      for(let i=v;i<v+21;i+=7){
        const t=n*16
        dst.setInt16(t,round((l[i]-x)*step),true)
        dst.setInt16(t+2,round((l[i+1]-y)*step),true)
        dst.setInt16(t+4,round((l[i+2]-z)*step),true)
        dst.setInt16(t+6,round(l[i+3]*128),true)
        dst.setInt16(t+8,round(l[i+4]*128),true)
        packed.set(raw.subarray(i*4+20,i*4+24),t+10)
        if(packed[t+13]>=M.chintz)packed[t+13]=packed[t+13]===M.throneMat?M.imperialMat:M.enamelware
        if(packed[t+13]===M.wainscot)packed.set([48,94,78,M.plain],t+10)
        if(packed[t+13]===M.chased){packed.set(l[i+3]>.649&&l[i+4]>.471&&l[i+4]<.711?[181,61,33,M.plain]:[169,95,48,M.plain],t+10)}
        if(packed[t+13]===M.powder){packed.set([188,124,64,M.plain],t+10)}
        if(card===M.powder){
          const uv=artUV(raw[i*4+23],l[i+3],l[i+4])
          if(uv){
            // A 512px atlas divided by the fixed-point UV unit 128.
            dst.setInt16(t+6,round(uv[0]/4),true)
            dst.setInt16(t+8,round(uv[1]/4),true)
            packed.set([255,255,255,M.powder],t+10)
          }
        }
        const a=i*4+24,nx=(raw[a]-127)/126,ny=(raw[a+1]-127)/126,nz=(raw[a+2]-127)/126
        const diffuse=max(0,-.52*nx+.53*ny+.67*nz)
        const light=inside?.808+ny*.133:.631+.107*ny+.348*Math.sqrt(diffuse)
        packed[t+14]=round(255*max(0,ny))
        packed[t+15]=min(255,round(raw[a+3]*light))
        n++
      }
    }
  }
  for(let k=0;k<10;k+=2)for(let j=n-1;j>0;j--){
    const offset=16*j+k
    const d=dst.getInt16(offset,true)-dst.getInt16(offset-16,true)
    dst.setInt16(offset,d,true)
  }
  const stream=Buffer.allocUnsafe(20+n*16)
  stream.writeFloatLE(x);stream.writeFloatLE(y,4);stream.writeFloatLE(z,8)
  stream.writeUInt16LE(step,12);stream.writeUInt16LE(card==='wall'?255:card||0,14)
  stream.writeUInt32LE(n,16)
  for(let k=0;k<16;k++)for(let i=0;i<n;i++)stream[20+k*n+i]=packed[i*16+k]
  const artwork=card===M.powder?read('assets/hall-preview.webp'):card&&paint[card]?Buffer.from(paint[card],'base64'):Buffer.alloc(0)
  return gzipSync(Buffer.concat([stream,artwork]),{level:9})
}
let total=0
function save(id,data){
  const name='assets/entry'+id+'.bin'
  if(!exists(name)||!data.equals(read(name)))write(name,data)
  hashes[id]=sha(data)
  total+=data.length
  if(process.argv.includes('--stats'))console.log(name,data.length)
}
// Independent packs for the small subjects whose identifying parts disappear
// in a distant mesh. The target coordinates and URL aliases come from shots.js.
function nearCenter(data,focus,radius){
  const dst=new Float32Array(data.length)
  const bytes=new Uint8Array(dst.buffer),raw=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  let n=0
  for(let j=0;j<data.length;j+=21){
    if((min(data[j],data[j+7],data[j+14])-focus[0]>radius)||
       (max(data[j],data[j+7],data[j+14])-focus[0]<-radius)||
       (min(data[j+2],data[j+9],data[j+16])-focus[2]>radius)||
       (max(data[j+2],data[j+9],data[j+16])-focus[2]<-radius))continue
    bytes.set(raw.subarray(j*4,j*4+84),n*4);n+=21
  }
  return dst.subarray(0,n)
}
function subjects(id,rows,members,ids){
  const known={}
  const variants=[
    ['v',['vat','bail','rim'],/^(鎏金)?(铜缸|铁缸)$/],
    ['b',['burner'],/鎏金香炉/],
    ['s',['shrine'],/鎏金铜亭/],
    ['r',['stone'],/御路石/],
    ['f',['screen','flower'],/琉璃团花/]
  ]
  for(const [suffix,names,pattern] of variants){
    const num=ids[names[0]]
    if(!num)continue
    const row=rows[num],focus=row.slice(1,4)
    const dist=p=>hypot(p.x-focus[0],p.y-focus[1],p.z-focus[2])
    const hosts=[...members]
    if(id===5)hosts.push(...towers.filter(o=>o.name==='丹陛陈设'))
    const candidates=[],ambient=[]
    for(const o of hosts){
      const active=/影壁|内廷连台|丹陛陈设|台阶|铜狮/.test(o.name)
      const g=active?world.mesh(o,1):meshes(o)
      if(o.name!=='丹陛陈设')ambient.push(nearCenter(g.data,focus,active?9:14))
      for(const a of g.pieces){
        if(pattern.test(a.name))candidates.push(a)
        else if(dist(a)<6&&/围栏|白石栏|团花|铁缸|铜缸|铜亭|香炉|御路石/.test(a.name))
          ambient.push(silhouette(a,0).data)
      }
    }
    const hero=candidates.sort((a,b)=>dist(a)-dist(b))[0]
    if(!hero||dist(hero)>2.6)throw Error('Missing linked subject '+id+' '+names[0])
    const g=new Mesh()
    g.box(focus[0],.014,focus[2],116,0,116,0xd7cfc3,M.pave,3.35)
    ambient.push(g.finish())
    for(const a of candidates.slice(1))if(dist(a)<8)ambient.push(silhouette(a,0).data)
    const feature=silhouette(hero,1)
    const pack=id+suffix
    save(pack,encode([feature.data,...ambient],focus,false,0,false,384))
    for(const key of names)if(ids[key])known[ids[key]]=suffix
  }
  return known
}
for(const p of landmarks){
  const id=p.id,list=views(id),keys={},ids=Object.create(null)
  let card=0,inside=null
  const row=v=>v?.slice(1,10)
  const scene=list[0],f=id===-1?[0,0,0]:scene.slice(1,4)
  const [x,y,z]=f
  const pieces=[]
  const members=towers.filter(o=>o.id===id&&(id!==28||hypot(x-o.x,z-o.z)<175)
    ||(id===4||id===5)&&o.name==='三台'||(id===8||id===9)&&o.name==='内廷连台')
  for(const o of members){
    const detail=o.name==='丹陛陈设'||o.name==='三台'&&id===3
    const mesh=detail||id===10?silhouette(o,detail):meshes(o)
    if(o.name==='三台'&&id===3){
      // The south approach keeps the real stair count and balusters.
      // Retain the complete, lighter northern plinth for orbiting.
      pieces.push(section(mesh.data,true),section(meshes(o).data,false))
    }else pieces.push(mesh.data)
    for(const part of mesh.pieces){
      if(part.tablet&&!part.tablet.inside)card=layer(part.tablet.i)
      if(part.tablet||part.guardian||part.vessel||part.auspice||/题字|琉璃蟠龙|透雕栏板|团花|鎏金香炉|鎏金铜亭|矮栏|八方白石栏|铜缸铁围栏/.test(part.name)||mesh.pieces.length<8&&!/御路|石雕/.test(part.name))
        pieces.push(meshes(part).data)
    }
  }
  for(const o of outer)if(o.name==='中轴御道'||[0,1,11,12,13,24,25,26,27,28,-1].includes(id))pieces.push(meshes(o).data)
  const g=new Mesh()
  if(id!==1&&id!==-1&&id!==0&&id!==11&&id!==12&&id!==13&&id!==28&&!(id>=24&&id<=27))g.box(x,-.05,z,485,0,485,0xd7cfc3,M.pave,3.35)
  pieces.push(g.finish())
  surroundings(id,x,z,pieces)
  if(id===35)card='wall'
  save(id,encode(pieces,f,id===-1||[0,1,11,12,13,28,24,25,26,27].includes(id),card))
  for(const [i,v] of list.entries()){
    if(!i)continue
    const slug=id===3&&i===23?'inside':v[10]?.slug
    if(slug==='motto'||slug==='inside'||slug==='room'||id===3&&i===23)inside ||= v
    if(slug||id===35||
       id===3&&[1,2,4,21,22,23,24,25,26].includes(i)||[0,1,2,4,5,7,8,9,11].includes(id)&&i===1||slug==='lion'){
      keys[i]=row(v)
      if(slug)ids[slug]=i
    }
  }
  if(inside){
    const list=[],motto=ids.motto
    let ink=0
    for(const o of members.filter(o=>o.id===id)){
      const mesh=world.mesh(o,1)
      if(o.name==='太和殿内')list.push(mesh.data)
      for(const part of mesh.pieces){
        if(part.tablet?.inside)ink=layer(part.tablet.i)
        if(part.tablet?.inside||part.hall||/御座|宝座|陈设|明间天花|云龙柱|建极绥猷|蓝地珐琅器|仙鹤与海水|盘龙香亭|甪端香熏|宝象与嵌饰|蟠龙藻井/.test(part.name))list.push(silhouette(part,0).data)
      }
    }
    if(list.length)save(id+'i',encode(list,inside.slice(1,4),false,id===3?M.powder:ink,true))
  }
  manifest[p.slug]=[id,p.name,row(scene),keys,ids,subjects(id,list,members,ids)]
}
const metadata=roundAll({routes:manifest,hashes,skin:sha(skin),sky:sha(sky)})
const script=read(home+'first.mjs','utf8').replace('__CONTENT__',JSON.stringify(metadata))
const args=['--yes','esbuild@0.25.12','--format=iife','--target=es2020','--minify','--charset=utf8','--log-level=warning']
const packed=run(process.platform==='win32'?'npx.cmd':'npx',args,{input:script,encoding:'utf8',maxBuffer:2048000})
const embedded=[skin,sky].map(x=>x.toString('base64'))
const embed=packed.trim()+'</script>\n<script>window.palaceImages?.('+JSON.stringify(embedded)+')'
const html=read('index.html','utf8').replace(/<!-- fast-open -->[\s\S]*?<!-- fast-close -->/,()=>read(home+'arrival.html','utf8').trim().replace('__BOOT__',()=>embed))
write('index.html',html)
console.log('First view packs:',Object.keys(hashes).length,'combined',round(total/1024),'KiB. Requests use a single pack.')
