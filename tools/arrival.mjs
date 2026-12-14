// Make small first-frame meshes from the real model. The regular renderer
// remains the source of truth. There is no separate set of column schedules.
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {execFileSync as run} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'

const home=fileURLToPath(new URL('.',import.meta.url))
if(exists('dist/app.js'))process.chdir('dist')
const source=f=>import(pathToFileURL(process.cwd()+'/'+f))
const {build}=await source('model.js'),{views,rainView}=await source('shots.js'),{places,city}=await source('atlas.js')
const {Mesh,M,C}=await source('geometry.js'),{layer}=await source('tablet.js')
// Make sculpture details from the same signed-distance cast used in the
// full view. Decode here at build time. Only the compressed silhouette is
// in an opening packet and neither full model is a start-up dependency.
const {decodeCast}=await source('garden-cast.js')
for(const key of ['xiezhi','chengguang']){
  const bytes=gunzipSync(read('assets/'+key+'.bin'))
  decodeCast(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),key)
}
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
// The tiny interior opening also carries the true inlaid strokes.
const screenInk=(await source('brush.js')).readForms(Uint8Array.from(read('assets/yangxin-ink.bin')).buffer)
function silhouette(o,detail,showStuds=false){
  const g=new Mesh(+detail)
  g.openingInk=true
  if(o.name==='养心殿 · 陈设')g.screenInk=screenInk
  g.openingStuds=showStuds
  // Distant profiles retain their stepped and scalloped outlines. Bound
  // circumferential tessellation, especially for the repeated bronze pieces.
  // A single bronze tripod fills the foreground at the garden threshold.
  const tripod=o.name==='天一门'||o.name==='天一门青铜香炉'
  g.lathe=(x,y,z,profile,col,mat,count,ratio,k)=>Mesh.prototype.lathe.call(g,x,y,z,profile,col,mat,
    tripod&&mat===M.bronze?22:min(6,count||6),ratio,k)
  g.oval=(x,y,z,a,b,c,col,mat,count,...rest)=>Mesh.prototype.oval.call(g,x,y,z,a,b,c,col,mat,min(5,count||5),...rest)
  g.rod=(a,b,r,col,mat,count,...rest)=>Mesh.prototype.rod.call(g,a,b,r,col,mat,min(4,count||4),...rest)
  o.make(g,g.level)
  return {data:g.finish(),pieces:g.pieces.map(p=>({...p,cache:[]}))}
}
const skin=read('assets/swatch.webp'),sky=read('assets/horizon.webp')
const towers=world.items.filter(o=>o.id>=0&&!o.spout)
const outer=world.items.filter(o=>o.name==='宫城基址'||o.name==='中轴御道')
const {serviceHeight,serviceFootprint}=await source('district.js')
const hallRows=plan.halls.filter(serviceFootprint).map(([x,z,w,d,r,h,,,key])=>[x,z,w,d,r,serviceHeight(key,h)])
function section(data,front){
  const result=new Float32Array(data.length),bytes=new Uint8Array(result.buffer),src=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  let len=0
  for(let i=0;i<data.length;i+=21)if((max(data[i+2],data[i+9],data[i+16])>117)===front){
    bytes.set(src.subarray(i*4,i*4+84),len*4);len+=21
  }
  return result.subarray(0,len)
}
// Preserve the four terrace gates on first paint as well. The generic
// outbuilding silhouette has neither a central opening nor a ramp. Reuse
// the actual footprint, sloping surfaces and screen, reducing only roof
// sampling and background timber on the build machine.
function courtContext(id,items){
  if(![3,4,5,63,64,65,66].includes(id))return
  const side=id>5?(id%2?1:-1):0
  const g=new Mesh(0)
  g.distantCourt=true
  for(const o of world.items){
    if(o.spout||o.id===id||side&&o.x*side<0)continue
    const gates=o.id>=63&&o.id<=66
    const ledge=o.name==='三台'&&side
    const corner=o.name==='保和殿掖墙'
    const surround=/^保和殿[东西]庑|^[东西]北崇楼|^[左右]翼门|^[东西]甬道/.test(o.name)
    const hall=[3,4,5].includes(o.id)&&o.name===places[o.id].name
    if(gates||ledge||corner||surround||hall)o.make(g,0)
  }
  items.push(g.finish())
}
function surroundings(id,x,z,items){
  courtContext(id,items)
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
    if([3,4,5,63,64,65,66].includes(id)&&[3,4,5,63,64,65,66].includes(a.id))continue
    if(a.id===id||id===1&&a.id===2||[1,10,28,35].includes(a.id)||!remote&&hypot(a.x-x,a.z-z)>256)continue
    const host=towers.find(o=>o.id===a.id&&(/城楼|正楼|角楼/.test(o.name)||o.name===a.name))
    if(!host)continue
    const q=meshes(host),r=q.bounds,angle=a.yaw
    // Both northern room walks begin under the adjoining pavilion. Keep
    // the actual open bridge and columns instead of the distant silhouette.
    if(id===43&&a.id===49||id===51&&a.id===50){
      items.push(pavilionLayer(q.data,m=>m!==M.caisson))
      for(const p of world.mesh(host,1).pieces)if(/天花|藻井/.test(p.name))items.push(world.mesh(p,0).data)
      continue
    }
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
const inlays=JSON.parse(read(home+'inlays.json'))
function openingUV(chart,mat,u,v){
  if(!chart)return artUV(mat,u,v)
  if(chart==='guard')return mat===M.chased?[268*u,193*v]:undefined
  if(chart==='gate'){
    if(mat===M.chased)return [400*u,288*v]
    if(mat===layer(41))return [1+154*u,306+185*v]
    return
  }
  if(chart==='taihe'||chart==='zhonghe'||chart==='baohe'){
    if(chart==='zhonghe'){
      if(mat===M.zhongheRug)return [7+203*u,295+203*v]
      if(mat===M.zhonghePaper)return [220+148*u,295+152*v]
      if(mat===M.zhongheLight)return [220+148*u,456+46*v]
    }
    const code=chart==='taihe'?4:chart==='zhonghe'?0:2
    if(mat===M.legend+code||mat===M.legend+code+1)return [387+(mat-M.legend-code)*63+57*u,6+500*v]
    if(chart==='taihe'){
      const q=artUV(mat,u,v)
      if(q)return [q[0]*382/512,q[1]]
    }else if(mat===layer(chart==='zhonghe'?38:39))return [4+375*u,4+137*v]
    else if(mat===M.chased)return [6+364*u,146+364*v]
    return
  }
  if(chart==='qian'){
    if(mat===M.chased)return [127+256*u,156+256*v]
    if(mat===M.powder)return [126+260*u,99+50*v]
    if(mat===layer(37))return [128+256*u,6+87*v]
    if(mat>=M.scrolls&&mat<M.scrolls+4)
      return [[4,451,65,390][mat-M.scrolls]+57*u,6+500*v]
    return
  }
  if(chart==='west'){
    if(mat===M.chased)return [400*u,400*v]
    if(mat===layer(42))return [1+330*u,407+98*v]
    return
  }
  if(chart==='east'){
    if(mat===M.chased)return [400*u,400*v]
    if(mat===layer(43))return [1+330*u,407+98*v]
    if(mat===M.powder){
      const a=1-Math.abs(((u+1)*3)%2-1)
      return [320.2+75.5*a,4+390*v]
    }
    return
  }
  if(mat===M.powder){
    const {low,high,top,bottom}=inlays[chart]
    const t=v<low?top*v/low:v>high?bottom+(512-bottom)*(v-high)/(1-high):top+(bottom-top)*(v-low)/(high-low)
    return [1+382*u,max(1,min(511,t))]
  }
  const uv=artUV(mat,u,v)
  if(uv)return [389+uv[0]*120/512,4+uv[1]*120/512]
}
function encode(arrays,focus,far,card,inside,precision,chart,skylight=false){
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
        if(packed[t+13]===M.mirrorOrb)packed[t+13]=M.enamelware
        if(packed[t+13]===M.wainscot)packed.set([48,94,78,M.plain],t+10)
        if(packed[t+13]===M.chased){packed.set(l[i+3]>.649&&l[i+4]>.471&&l[i+4]<.711?[181,61,33,M.plain]:[169,95,48,M.plain],t+10)}
        if(packed[t+13]===M.powder){packed.set([188,124,64,M.plain],t+10)}
        if(card===M.powder){
          const uv=openingUV(chart,raw[i*4+23],l[i+3],l[i+4])
          if(uv){
            // Eight subpixels keep portrait atlas coordinates stable.
            dst.setInt16(t+6,round(uv[0]*8),true)
            dst.setInt16(t+8,round(uv[1]*8),true)
            packed.set([255,255,255,M.powder],t+10)
          }
        }
        const a=i*4+24,nx=(raw[a]-127)/126,ny=(raw[a+1]-127)/126,nz=(raw[a+2]-127)/126
        const diffuse=max(0,-.52*nx+.53*ny+.67*nz)
        const light=inside?.808+ny*.133:.631+.107*ny+.348*Math.sqrt(diffuse)
        packed[t+14]=round(255*max(0,ny))
        packed[t+15]=min(255,round(raw[a+3]*light))
        if(chart==='zhonghe'){
          const m=raw[a-1]
          if(m===M.zhonghePaper||m===M.zhongheLight)packed[t+15]=m===M.zhonghePaper?225:186
          if(m===M.zhongheRug)packed[t+15]=181
        }
        // In these two upper drums the real renderer adds light from
        // twelve windows. Bake its indirect component into the preview.
        if(skylight){
          const m=packed[t+13]
          if(m===M.window){
            packed.set([251,236,212,M.plain,0,224],t+10)
          }else{
            const gain=m===M.bronze?1.67:m===M.wood?1.31:1.53
            packed[t+15]=min(255,round(raw[a+3]*light*gain))
          }
        }
        n++
      }
    }
  }
  // Mesh position indices are independent of UV seams and facet normals.
  // Keep vertices in first-use order, channel streams compact, and the 16-bit
  // prediction reversible even at a jump from one edge of the city to the other.
  const position=new Map(),diff=new Uint16Array(n*3),refs=new Uint16Array(n)
  const zz=v=>((v<<1)^(v<<16>>31))&65535
  let X=0,Y=0,Z=0,index=0
  for(let j=0;j<n;j++){
    const a=j*16,x=dst.getInt16(a,true),y=dst.getInt16(a+2,true),z=dst.getInt16(a+4,true)
    const key=x+65536*y+4294967296*z
    let i=position.get(key)
    if(i===undefined){
      i=position.size
      if(i>=65536)throw Error('Entry position limit exceeded')
      position.set(key,i)
      diff[i*3]=zz(x-X);diff[i*3+1]=zz(y-Y);diff[i*3+2]=zz(z-Z)
      X=x;Y=y;Z=z
    }
    refs[j]=zz(i-index);index=i
  }
  const countP=position.size,stream=Buffer.allocUnsafe(24+countP*6+n*12)
  stream.writeFloatLE(x);stream.writeFloatLE(y,4);stream.writeFloatLE(z,8)
  stream.writeUInt16LE(step,12);stream.writeUInt16LE(card==='wall'?255:card||0,14)
  stream.writeUInt32LE(n,16);stream.writeUInt32LE(countP,20)
  let out=24
  for(let k=0;k<3;k++)for(let bit=0;bit<=8;bit+=8)for(let i=0;i<countP;i++)stream[out++]=diff[i*3+k]>>bit
  for(let bit=0;bit<=8;bit+=8)for(let i=0;i<n;i++)stream[out++]=refs[i]>>bit
  for(let k=6;k<16;k++)for(let i=0;i<n;i++)stream[out++]=packed[i*16+k]
  if(out!==stream.length)throw Error('Entry stream size')
  const artwork=chart?Buffer.from(inlays[chart].image,'base64'):card===M.powder?read('assets/hall-preview.webp'):card&&paint[card]?Buffer.from(paint[card],'base64'):Buffer.alloc(0)
  return {stream,artwork,inside,mode:predict(stream,n,countP)}
}
let total=0
// A bevel can touch the same point many times. Store a bit only when
// its quantized value did not change. The stream has its original length,
// leaving the indexed position prefix and byte offsets unchanged.
function predict(stream,n,m){
  if(n<3.5*m)return 0
  const start=24+m*6
  let mode=0
  for(const channel of [10,11]){
    const original=stream.subarray(start+channel*n,start+(channel+1)*n)
    const flags=Buffer.alloc(n),prev=new Uint8Array(m)
    let ref=0,j=Math.ceil(n/8)
    for(let i=0;i<n;i++){
      const v=stream[start+i]|stream[start+i+n]<<8
      ref=(ref+((v>>>1)^-(v&1)))&65535
      if(prev[ref]===original[i])continue
      flags[i>>>3]|=1<<(i&7)
      flags[j++]=prev[ref]=original[i]
    }
    if(j>n||gzipSync(flags).length>=gzipSync(original).length-80)continue
    mode|=channel===10?1:2
    original.set(flags)
  }
  return mode
}
const pending=Object.create(null),separate=[]
const palettes=JSON.parse(read(home+'palettes.json','utf8'))
const colors=palettes.sha===sha(skin)?palettes.bank.map(([keys,b,kind])=>{
  const image=Buffer.from(b,'base64')
  return [new Set(keys),image,kind,!kind&&palettes.entrySheets?.[sha(image)]]
}):[]
function save(id,part){pending[id]=part}
function publish(id,part,cameras){
  const {stream,artwork,mode,inside}=part
  const detail=Buffer.from(JSON.stringify(roundAll(cameras)))
  const n=stream.readUInt32LE(16),m=stream.readUInt32LE(20),o=24+6*m+9*n
  const used=new Set(stream.subarray(o,o+n))
  const garden=[...used].some(m=>m>=M.parkGold&&m<=M.parkJoint||m>=M.springFeng)
  // A reduced ordinary sheet is tied to this exact entrance and mask.
  // Custom palettes keep their priority. Never substitute an interior.
  const mask=[...used].sort((a,b)=>a-b).join()
  const color=colors.find(([keys,,kind,scope])=>(!scope||!inside&&scope[id]===mask)&&(!kind||id==='44'&&kind==='tianyi'||id==='4i'&&kind==='zhonghe')&&[...used].every(k=>keys.has(k)))?.[1]||skin
  const footer=Buffer.alloc(13)
  footer.writeUInt32LE(artwork.length,0)
  footer.writeUInt32LE(detail.length,4)
  footer[8]=mode
  const horizon=inside&&artwork.length?Buffer.alloc(0):sky
  function compress(palette){
    footer.writeUInt32LE(palette.length,9)
    return gzipSync(Buffer.concat([stream,artwork,horizon,palette,detail,footer]),{level:9})
  }
  const shrink=()=>{
    const owners=Object.keys(cameras).filter(k=>cameras[k][2])
    if(!owners.length)return false
    const owner=owners.sort((a,b)=>cameras[b][2].length-cameras[a][2].length)[0]
    const row=cameras[owner],limit=gzipSync(row[2],{level:9}).length
    if(!walker.start(+owner))throw Error('Ground disappeared '+owner)
    const smaller=segmentFor(walker,Math.floor(limit*.8))
    if(!smaller)throw Error('Reduce entry artwork or ground segment '+id)
    row[2]=smaller
    return true
  }
  let data
  if(garden){
    const bridge=id==='43'?'b':id==='51'?'c':''
    const prefix=bridge&&colors.some(([keys,,kind])=>kind===bridge+'40_70'&&[...used].every(k=>keys.has(k)))?bridge:id.startsWith('49')?'w':id.startsWith('50')?'e':id.startsWith('52')?'s':id.startsWith('53')?'q':'a'
    const limit=id.length===2?40:id.endsWith('g')?128:64
    const order=prefix==='a'?[...colors].sort((a,b)=>a[1].length-b[1].length):colors
    for(const [keys,palette,kind] of order){
      if(!kind?.startsWith(prefix)||+kind.split('_')[0].slice(1)>limit||![...used].every(k=>keys.has(k)))continue
      data=compress(palette)
      if(process.argv.includes('--stats'))console.log('candidate',id,kind,data.length)
      if(data.length<=100*1024)break
      if(shrink())return publish(id,part,cameras)
    }
    if(!data||data.length>100*1024)throw Error('Refresh pavilion paint '+id+' '+[...used]+' '+data?.length)
  }else data=compress(color)
  if(data.length>100*1024&&shrink())return publish(id,part,cameras)
  // A later revision can introduce a new material. Use the complete
  // original sheet in parallel if it would put this mesh over budget.
  if(data.length>100*1024){separate.push(id);data=compress(Buffer.alloc(0))}
  if(data.length>100*1024)throw Error('Entry budget exceeded: '+id+' '+data.length)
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
// Clip large floor and wall triangles on the four sides of a
// close-up. Rejecting a whole triangle with one far vertex made a hole
// at a threshold. Keep the raw packed byte fields out of arithmetic.
function cropSetting(data,focus,radius){
  const src=nearCenter(data,focus,radius)
  const out=new Float32Array(src.length*5),bits=new Uint32Array(out.buffer)
  const raw=new Uint32Array(src.buffer,src.byteOffset,src.length)
  let n=0
  const vertex=p=>{
    for(let k=0;k<5;k++)out[n+k]=p[k]
    bits[n+5]=raw[p[5]+5];bits[n+6]=raw[p[5]+6]
    n+=7
  }
  const plane=(ring,axis,side)=>{
    const boundary=focus[axis]+side*radius
    const r=[]
    for(let i=0;i<ring.length;i++){
      const u=ring[i],v=ring[(i+1)%ring.length]
      const a=side*(u[axis]-boundary),b=side*(v[axis]-boundary)
      if(a<=0)r.push(u)
      if(a*b<0){
        const t=a/(a-b),z=[]
        for(let k=0;k<5;k++)z.push(u[k]+(v[k]-u[k])*t)
        z.push(t<.5?u[5]:v[5]);r.push(z)
      }
    }
    return r
  }
  for(let j=0;j<src.length;j+=21){
    let ring=[j,j+7,j+14].map(p=>[src[p],src[p+1],src[p+2],src[p+3],src[p+4],p])
    for(const axis of [0,2])for(const side of [-1,1])ring=plane(ring,axis,side)
    for(let k=2;k<ring.length;k++){
      vertex(ring[0]);vertex(ring[k-1]);vertex(ring[k])
    }
  }
  return out.subarray(0,n)
}
// Spatially cluster the original castings only for entry. Farther from
// the target, use larger cells. Compact vertex streams are critical to
// retaining the eyes, mane, and split hooves in the small entry meshes.
function casting(part,near){
  const origin=[part.x,part.y,part.z],s=(part.auspice||part.guardian)?.s||1
  const src=silhouette(part,near||part.guardian||part.gardenCast?1:0).data
  const raw=new Uint8Array(src.buffer),out=new Float32Array(src.length),dst=new Uint8Array(out.buffer)
  const grid=new Map(),points=[]
  for(let j=0;j<src.length;j+=7){
    const p=(src[j]-origin[0])/s,q=(src[j+1]-origin[1])/s,r=(src[j+2]-origin[2])/s
    // On this pair the brow, eyes and the near paw are much finer
    // than the large curled haunches and terraced base. Split only
    // the initial proxy. Preserve the original geometry after arrival.
    const study=near&&part.guardian?.style==='mind'
    const h=part.gardenCast?(near?(part.auspice?(q>-.113?.036:.054):(q>.046?.04:.052)):.135):study?(q>.654?.051:.084):near?q>.654?.034:.057:.11
    const k=round(p/h)+256*round(q/h)+65536*round(r/h)+(near&&q>(part.gardenCast?(part.auspice?-.113:.046):.654)?1<<25:0)
    let cell=grid.get(k)
    if(!cell)grid.set(k,cell=[0,0,0,0,k])
    cell[0]+=src[j];cell[1]+=src[j+1];cell[2]+=src[j+2];cell[3]++
    points.push(cell)
  }
  let n=0
  const seen=new Set()
  for(let i=0;i<points.length;i+=3){
    let a=points[i][4],b=points[i+1][4],c=points[i+2][4]
    if(a===b||a===c||b===c)continue
    const key=[a,b,c].sort((a,b)=>a-b).join(':')
    if(seen.has(key))continue
    seen.add(key)
    for(let k=i;k<i+3;k++){
      const p=points[k]
      for(let j=0;j<3;j++)out[n+j]=p[j]/p[3]
      const t=k*28+20
      dst.set(raw.subarray(t,t+8),n*4+20)
      const mat=raw[t+3]
      if(mat===M.chased||mat===M.guardBand||mat===M.guardSilk||mat===M.flowerBall||mat===M.sunflower){
        out[n+3]=src[k*7+3];out[n+4]=src[k*7+4]
      }else dst[4*n+23]=M.plain
      for(let j=24;j<28;j++)dst[4*n+j]=min(255,round(dst[4*n+j]/14)*14)
      n+=7
    }
  }
  return out.subarray(0,n)
}
function statues(id,rows,members,ids,known){
  const scopes=[['j',['lion','face','cub']],['k',['male','ball']],['l',['bronze','fire','claw','profile','beard']],['y',['westbeast']],['o',['kneeling','trunk']],['g',['westcast','saddle']]]
  for(const [suffix,names] of scopes){
    if(!ids[names[0]])continue
    const focus=rows[ids[names[0]]].slice(1,4),ambient=[]
    let hero,reach=Infinity
    for(const o of members){
      const g=meshes(o)
      for(const p of g.pieces){
        if(!p.guardian&&!p.auspice&&!p.gardenCast)continue
        const d=hypot(p.x-focus[0],p.z-focus[2])
        if(d<reach){hero=p;reach=d}
      }
      if(id===45&&o.leaves)continue
      ambient.push(nearCenter(g.data,focus,id===47?5.4:id===45?6.45:id===44?6.5:13.5))
    }
    if(!hero||reach>2.65)throw Error('Incomplete entry casting '+id+' '+names[0])
    const g=new Mesh()
    g.box(focus[0],.014,focus[2],116,0,116,0xd7cfc3,M.pave,3.35)
    ambient.push(g.finish())
    save(id+suffix,encode([casting(hero,true),...ambient],focus,false,id===47?M.powder:0,false,384,id===47?'guard':null))
    for(const slug of names)if(ids[slug])known[ids[slug]]=suffix
  }
}
// The main hall and the portico have separate ceilings. Reuse the
// actual downward-facing pieces with the full pattern and original UVs.
// Keep their window frames and the square-to-octagonal transition hollow.
function pavilionLayer(data,keep){
  const src=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
  const output=new Uint8Array(data.byteLength)
  let n=0
  for(let i=0;i<data.length;i+=21){
    if(!keep(src[4*i+23],data[i],data[i+1],data[i+2]))continue
    output.set(src.subarray(i*4,i*4+84),n);n+=84
  }
  return new Float32Array(output.buffer,0,n/4)
}
function pavilion(id,rows,ids,known){
  const shell=towers.find(p=>p.id===id),g=world.mesh(shell,1)
  const part=name=>g.pieces.find(p=>p.name===name)
  const grid=world.mesh(part(id===50?'百花天花':'金龙天花'),1).data
  const dragon=part('双龙戏珠藻井')
  const porch=world.mesh(part('抱厦天花'),1).data
  const body=pavilionLayer(meshes(shell).data,(m,x,y,z)=>m!==M.caisson&&y>.80&&y<5.4)
  const focus=k=>rows[ids[k]].slice(1,4)
  const emit=(name,suffix,sets)=>{
    save(id+suffix,encode(sets,focus(name),false,0,false,768))
    known[ids[name]]=suffix
  }
  // The north facade remains visible below the pavilion when looking up.
  const north=meshes(towers.find(p=>p.id===(id===49?43:51))).data
  emit('ceiling','c',[grid,world.mesh(dragon,1).data,porch,body,north])
  emit('well','w',[grid,world.mesh(dragon,2).data,porch,body])
  emit('grid','g',[grid,world.mesh(dragon,0).data,porch,body])
  const front=focus('fret')
  const trim=pavilionLayer(g.data,(m,x,y,z)=>y>1.33&&y<6.89&&z>front[2]-5)
  const panels=g.pieces.filter(p=>p.name==='檐下华板'&&p.z>front[2]-4.71)
  const behind=pavilionLayer(meshes(shell).data,(m,x,y,z)=>m!==M.caisson&&(y<=1.33||z<front[2]-5))
  const floor=new Mesh()
  floor.box(shell.x,-.05,shell.z,58,0,58,0xd7cfc3,M.pave,3.35)
  const carved=panels.map(p=>{
    const dx=Math.abs(p.x-front[0]),near=p.z>front[2]-1
    return world.mesh(p,near&&dx<1.83?2:dx<2.72?1:0).data
  })
  emit('fret','f',[trim,porch,north,behind,floor.finish(),...carved])
}
function springCeiling(id,rows,ids,known){
  const o=towers.find(p=>p.id===id),scene=world.mesh(o,0)
  const dragon=scene.pieces.find(p=>p.name==='双凤天花与蟠龙')
  // One pack covers the four nested close-ups. Hold all bas-relief
  // vertices in one local frame, including the projecting silver pearl.
  const drum=pavilionLayer(scene.data,(m,x,y,z)=>
    y>3.65&&y<8.822&&Math.hypot(x-o.x,z-o.z)<6.633&&
      ![M.tiles,M.ridge,M.enamel,M.roll,M.tortoise,M.springDoor,M.springLace,M.marble,M.stone].includes(m))
  // Keep the narrow muntins from the first detailed tier. Select only
  // wood within the plane of each of the twelve real window openings.
  const bars=pavilionLayer(world.mesh(o,1).data,(m,x,y,z)=>{
    if(m!==M.wood||y<6.63||y>7.27)return false
    const X=x-o.x,Z=z-o.z,t=round(Math.atan2(X,Z)*6/PI)*PI/6
    return abs(X*sin(t)+Z*cos(t)-3.89)<.024&&abs(X*cos(t)-Z*sin(t))<.49
  })
  const base=rows[ids.ceiling].slice(1,4)
  save(id+'c',encode([drum,bars,world.mesh(dragon,0).data],base,false,0,false,1024,null,true))
  for(let k of ['ceiling','twin','well','pearl'])known[ids[k]]='c'
}
// Compress the eaves only at build time. Merge nearby samples per animal,
// retaining the individual outlines and original face winding.
// The high-resolution view restores smaller details when ready.
function openingSculpture(data,spacing){
  const grid=new Map(),corners=[]
  for(let j=0;j<data.length;j+=7){
    const key=[0,1,2].map(k=>round(data[j+k]/spacing)).join(',')
    let cell=grid.get(key)
    if(!cell)grid.set(key,cell={id:grid.size,p:[0,0,0],n:0})
    for(let k=0;k<3;k++)cell.p[k]+=data[j+k]
    cell.n++
    corners.push(cell)
  }
  for(const v of grid.values())v.p=v.p.map(a=>a/v.n)
  const out=new Float32Array(data.length),dst=new Uint32Array(out.buffer)
  const src=new Uint32Array(data.buffer,data.byteOffset,data.length),seen=new Set()
  let n=0
  for(let i=0;i<corners.length;i+=3){
    const ids=[corners[i].id,corners[i+1].id,corners[i+2].id].sort((a,b)=>a-b)
    if(ids[0]===ids[1]||ids[1]===ids[2])continue
    const key=ids.join(',')
    if(seen.has(key))continue
    seen.add(key)
    for(let j=i;j<i+3;j++){
      out.set(corners[j].p,n)
      // Glazed clay is tinted in the mesh. No atlas coordinates needed.
      dst[n+5]=src[7*j+5]
      dst[n+6]=src[7*j+6]
      n+=7
    }
  }
  return out.subarray(0,n)
}
function taiheRidge(rows,members,known){
  const hall=members.find(o=>o.name==='太和殿'),main=world.mesh(hall,1),upper=world.mesh(hall,2)
  const focus=rows[3].slice(1,4)
  const corner=upper.pieces.filter(p=>p.y>focus[1]-2.5&&p.x<focus[0]+5.9&&p.z>focus[2]-5.9)
  const figures=corner.filter(p=>p.name==='檐角走兽')
  if(figures.length!==11)throw Error('Taihe roof figures missing')
  const platform=members.find(o=>o.name==='三台')
  const sets=[pavilionLayer(main.data,(m,x,y,z)=>y>21&&x<0&&z>78)]
  if(platform)sets.push(world.mesh(platform,0).data)
  for(const p of corner){
    if(p.name==='檐角走兽')sets.push(openingSculpture(world.mesh(p,1).data,.056))
    if(p.name==='垂兽'||p.name==='套兽')sets.push(openingSculpture(world.mesh(p,1).data,.071))
    if(p.name==='飞椽与檐椽'||p.name==='勾头与滴水')sets.push(world.mesh(p,0).data)
  }
  save('3h',encode(sets,focus,false,0,false,256))
  for(const i of [3,14,15,19])known[i]='h'
}
function subjects(id,rows,members,ids){
  const known={}
  if(id===44&&ids.cypress){
    const focus=rows[ids.cypress].slice(1,4)
    const pine=towers.find(o=>o.annexWood)
    const p=meshes(pine),yard=world.items.find(o=>o.name==='天一门御路')
    const gate=towers.find(o=>o.id===44&&o.name==='天一门'),entry=meshes(gate)
    if(ids.goutou){
      // Shoot the actual row, cropping away the detail outside the
      // initial view. Preserve the raised caps even on the first paint.
      const upper=world.mesh(gate,2),center=rows[ids.goutou].slice(1,4)
      const tiles=[]
      tiles.push(pavilionLayer(upper.data,(m,x,y,z)=>y>6.272&&abs(x)<1.654&&z>-374.13))
      for(const p of upper.pieces){
        if(p.tablet?.i===32){tiles.push(world.mesh(p,0).data);continue}
        if(abs(p.x)<1.286&&p.z>-372.757&&(p.firedRun||p.name==='绿琉璃仿木椽'))tiles.push(world.mesh(p,p.firedRun?1:0).data)
      }
      save(id+'o',encode(tiles,center,false,layer(32),false,1536))
      known[ids.goutou]='o'
    }
    const sets=[p.data,nearCenter(meshes(yard).data,focus,9.214)]
    for(const a of entry.pieces)if(a.name==='天一门青铜香炉')sets.push(silhouette(a,0).data)
    save(id+'d',encode(sets,focus,false,0,false,384))
    for(const key of ['cypress','treebed','interlace'])known[ids[key]]='d'
  }
  if((id===49||id===50)&&ids.ceiling)pavilion(id,rows,ids,known)
  if((id===52||id===53)&&ids.ceiling)springCeiling(id,rows,ids,known)
  if(id===34){
    // The bridge and old trees lie outside the gate's first view. Their
    // direct links start with cropped geometry of their own at the same pose.
    for(const [suffix,slugs,r] of [['k',['bridge','willow'],14.81],['m',['lionpost','raised','lotuspost','bloom'],3.366],['o',['sophora','road'],19.74]]){
      const f=rows[ids[slugs[0]]].slice(1,4),sets=[]
      for(const plot of outer)sets.push(cropSetting(meshes(plot).data,f,r*1.863))
      for(const plot of members){
        if(hypot(plot.x-f[0],plot.z-f[2])>plot.r+r)continue
        const mesh=meshes(plot)
        sets.push(cropSetting(mesh.data,f,r))
        for(const p of mesh.pieces){
          const d=hypot(p.x-f[0],p.z-f[2])
          if(d>r+.1)continue
          if(suffix==='m'&&d<2.1&&p.name==='桥柱石狮')sets.push(silhouette(p,1).data)
          else sets.push(silhouette(p,0).data)
        }
      }
      save(id+suffix,encode(sets,f,false,0,false,suffix==='m'?768:384))
      for(const slug of slugs)known[ids[slug]]=suffix
    }
  }
  if(id===20&&ids.backgate)known[ids.backgate]='@38'
  if(id===0||id>=11&&id<=13){
    const idx=ids[id===0?'yemen':'nails'],focus=rows[idx].slice(1,4)
    const parts=[]
    for(const o of members){
      const mesh=silhouette(o,false,true)
      parts.push(cropSetting(mesh.data,focus,15.914))
    }
    for(const o of outer)parts.push(cropSetting(meshes(o).data,focus,33))
    save(id+'n',encode(parts,focus,false,0,false,512))
    known[idx]='n'
    if(id===0)known[ids.turn]='n'
  }
  if(id===45||id===17){
    // Secondary buildings in the same courtyard carry their own inscriptions.
    // Give direct links the correct gilt lettering on the first frame.
    for(const [suffix,slug] of id===17?[['b','benren'],['j','jiyi']]:[['c','chengguang'],['y','yanhe'],['f','jifu']]){
      const idx=ids[slug],row=rows[idx],focus=row.slice(1,4)
      const idBoard=row[10].a.i,ink=layer(idBoard)
      const parts=[]
      for(const o of outer)parts.push(cropSetting(meshes(o).data,focus,30))
      let found=false
      for(const o of members){
        const mesh=meshes(o)
        parts.push(cropSetting(mesh.data,focus,14.577))
        for(const part of mesh.pieces)if(part.tablet?.i===idBoard){
          parts.push(meshes(part).data)
          found=true
        }
      }
      if(!found||!paint[ink])throw Error('Missing inscription '+slug)
      save(id+suffix,encode(parts,focus,false,ink,false,512))
      known[idx]=suffix
    }
  }
  statues(id,rows,members,ids,known)
  if(id===47&&ids.fold)known[ids.fold]=known[ids.male]
  if(id===3)taiheRidge(rows,members,known)
  if(id===3)Object.assign(known,{24:'d',[ids.eastgold]:'d',[ids.scales]:'c',[ids.talon]:'c',[ids.plinth]:'f'})
  const variants=[
    ['a',['tripod','smokewindow','leg','ear','pedestal','chasing'],/^天一门青铜香炉$/],
    ['m',['clouds','feather'],/^云鹤琉璃影壁$/],
    ['x',['stonebase'],/^天一门八方石座$/],
    ['v',['vat','bail','rim'],/^(鎏金)?(铜缸|铁缸)$/],
    ['w',['blooms'],/养心门九花/],
    ['e',['lamp'],/^(养心门)?方灯$/],
    id===10?['q',['censer'],/^古铜方香炉$/]:['q',['incense'],/^双檐铜香炉$/],
    ['t',['smoke'],/云纹铜香炉/],
    ['u',['dial'],/立式日晷|养性殿日晷/],
    ['b',['burner'],/鎏金香炉/],
    ['s',['shrine'],/鎏金铜亭/],
    ['r',['stone'],/御路石/],
    ['p',['phoenix'],/龙凤御路石/],
    ['h',['socket'],/六方须弥座/],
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
      const active=/天一门|影壁|内廷连台|丹陛陈设|台阶|前阶|铜狮/.test(o.name)
      const g=active?world.mesh(o,1):meshes(o)
      if(o.name!=='丹陛陈设')ambient.push(nearCenter(id===44?meshes(o).data:g.data,focus,id===44?5.53:active?9:14))
      for(const a of g.pieces){
        if(pattern.test(a.name))candidates.push(a)
        else if(dist(a)<6&&/围栏|白石栏|白石矮栏|团花|铁缸|铜缸|铜亭|香炉|御路石|养心门九花|养心门花鸟|养心门方灯/.test(a.name))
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
    save(pack,encode([feature.data,...ambient],focus,false,id===47?M.powder:0,false,384,id===47?'gate':null))
    for(const key of names)if(ids[key])known[ids[key]]=suffix
  }
  return known
}
for(const p of landmarks){
  const id=p.id,list=views(id),keys={},ids=Object.create(null)
  const indoorViews=[]
  let card=0,inside=null
  const row=v=>v?.slice(1,10)
  const scene=list[0],f=id===-1?[0,0,0]:scene.slice(1,4)
  const [x,y,z]=f
  const pieces=[]
  // From the bridge the real Taihe Gate frames the entire view.
  const members=towers.filter(o=>!o.annexWood&&o.id===id&&(id!==28||hypot(x-o.x,z-o.z)<175)||id===1&&o.id===2
    ||(id===4||id===5)&&o.name==='三台'||(id===8||id===9)&&o.name==='内廷连台')
  for(const o of members){
    if(id===34&&o.z<339)continue
    const detail=o.name==='丹陛陈设'||o.name==='天一门'||o.name==='三台'&&id===3
    const mesh=detail||id===10?silhouette(o,detail&&id!==44,id===44):meshes(o)
    if(o.name==='三台'&&id===3){
      // The south approach keeps the real stair count and balusters.
      // Retain the complete, lighter northern plinth for orbiting.
      pieces.push(section(mesh.data,true),section(meshes(o).data,false))
    }else if((id===49||id===50)&&o.id===id){
      pieces.push(pavilionLayer(mesh.data,m=>m!==M.caisson))
      for(const p of world.mesh(o,1).pieces)if(/天花|藻井/.test(p.name))pieces.push(world.mesh(p,0).data)
    }else pieces.push(mesh.data)
    for(const part of mesh.pieces){
      if(part.tablet&&!part.tablet.inside&&(part.tablet.i<51||part.tablet.i>=56))card=layer(part.tablet.i)
      if(part.name==='双凤天花与蟠龙')continue
      if(part.auspice||part.gardenCast){pieces.push(casting(part,false));continue}
      if(part.tablet||part.guardian||part.vessel||/天一门青铜香炉|獬豸护栏|门钉与包叶|铜门钹|题字|养心门九花|养心门花鸟|养心门方灯|云纹铜香炉|立式日晷|养性殿日晷|琉璃蟠龙|透雕栏板|团花|鎏金香炉|鎏金铜亭|矮栏|八方白石栏|铜缸铁围栏/.test(part.name)||mesh.pieces.length<8&&!/御路|石雕/.test(part.name))
        pieces.push(meshes(part).data)
    }
  }
  for(const o of outer)if(o.name==='中轴御道'||[0,1,11,12,13,24,25,26,27,28,-1].includes(id))pieces.push(meshes(o).data)
  const g=new Mesh()
  if(id!==1&&id!==-1&&id!==0&&id!==11&&id!==12&&id!==13&&id!==28&&!(id>=24&&id<=27))g.box(x,-.05,z,485,0,485,0xd7cfc3,M.pave,3.35)
  if(id===18){
    // The entrance preview has a flat stand-in ground. Keep the stone
    // bridge and pond legible there too, before the terrain cut is ready.
    g.box(186.51,-.022,243.11,36.516,0,9.812,0x7b9361,M.water,9)
  }
  pieces.push(g.finish())
  surroundings(id,x,z,pieces)
  if(id===44)pieces.push(nearCenter(meshes(world.items.find(o=>o.name==='天一门御路')).data,f,16.29))
  if(id===35)card='wall'
  save(id,encode(pieces,f,id===-1||[0,1,11,12,13,28,24,25,26,27].includes(id),id===47?M.powder:card,false,0,id===47?'gate':null))
  for(const [i,v] of list.entries()){
    if(!i)continue
    const slug=id===3&&i===23?'inside':v[10]?.slug
    if(v[10]?.a?.inside||slug==='motto'||slug==='inside'||slug==='room'||id===3&&i>=23&&i<=26){
      indoorViews.push(i);inside ||= v
    }
    if(slug||id===35||
       id===3&&[1,2,3,4,14,15,19,21,22,23,24,25,26].includes(i)||[0,1,2,4,5,7,8,9,11].includes(id)&&i===1||id===44&&i===1||slug==='lion'){
      keys[i]=row(v)
      if(slug)ids[slug]=i
    }
  }
  if(inside){
    const list=[],posts=[],close=[]
    let ink=0
    for(const o of members.filter(o=>o.id===id)){
      const mesh=world.mesh(o,1)
      if(o.name==='太和殿内')list.push(mesh.data)
      for(const part of mesh.pieces){
        if(part.tablet?.inside)ink=layer(part.tablet.i)
        if(id===3&&part.name==='沥粉贴金云龙柱'){
          posts.push(silhouette(part,0).data)
          close.push(silhouette(part,1).data)
          continue
        }
        if(part.tablet?.inside||part.hall||/御座|宝座|陈设|明间天花|贴金柱|八角藻井|云龙柱|建极绥猷|蓝地珐琅器|仙鹤与海水|盘龙香亭|甪端香熏|宝象与嵌饰|蟠龙藻井/.test(part.name))list.push(silhouette(part,0).data)
      }
    }
    if(list.length)save(id+'i',encode([...list,...posts],inside.slice(1,4),false,[3,4,5,7,19,21].includes(id)?M.powder:ink,true,0,id===3?'taihe':id===4?'zhonghe':id===5?'baohe':id===7?'qian':id===19?'west':id===21?'east':null))
    if(id===3)for(const [suffix,chart] of [['d','head'],['c','hand'],['f','base']]){
      save(id+suffix,encode([...list,...close],inside.slice(1,4),false,M.powder,true,0,chart))
    }
  }
  const rain=list.map((_,i)=>i).filter(framing=>rainView({place:id,framing}))
  manifest[p.slug]=[id,p.name,row(scene),keys,ids,subjects(id,list,members,ids),indoorViews,rain]
}
const picks={},routes={}
for(const [slug,[id,name,base,views,links,variants,indoor,rain]] of Object.entries(manifest)){
  const names=id===17?{[links.benren]:'本仁殿',[links.jiyi]:'集义殿'}:id===45?{[links.chengguang]:'承光门',[links.yanhe]:'延和门',[links.jifu]:'集福门'}:undefined
  // Garden visitors enter just in front of Tianyi Gate. Its arch, tablet
  // and bronze incense burner occupy the foreground, even on a phone.
  if(id===10)variants.walk='@44'
  picks[slug]=[id,links,variants,indoor,name]
  if(names)picks[slug].push(names)
  if(rain.length)picks[slug][6]=rain
  for(const [pack,source] of Object.entries(pending)){
    if(parseInt(pack,10)!==id)continue
    ;(routes[pack]??={})[id]=[base,{}]
  }
  if(variants.walk)(routes[variants.walk.slice(1)]??={})[id]=[base,{}]
  for(const [index,view] of Object.entries(views)){
    const v=variants[index]||''
    const pack=v[0]==='@'?v.slice(1):id+(v||(indoor.includes(+index)&&pending[id+'i']?'i':''))
    const camera=((routes[pack]??={})[id]??=[base,{}])
    camera[1][index]=view
  }
}
// A floor hint identifies a storey, not the surface of the actual tread.
// Use the walking resolver against the same triangles as the main camera.
// Adding a landing here does not add a request or a second preview mesh.
const walk=await source('walk.js'),walker=new walk.Pedestrian(world)
const admitted=walk.walkIds&&new Set(walk.walkIds)
const hasLanding=walk.walkable??(id=>admitted?admitted.has(id):walk.landings?.[id]!=null)
const {cellSize}=await source('steps.js')
const ground={}
// Keep collision coordinates exact through roundAll by using an embedded
// JSON string. The browser expands it only on a walking link. Filter by
// geometry bounds, with a margin for shoulders, the next riser and head.
function segment({map,x,y,z},rx,rz){
  const range=2.5,shapes=[],tiles=[],seen=new Map()
  const within=t=>t.minX<=x+rx+.30&&t.maxX>=x-rx-.30&&t.minZ<=z+rz+.30&&t.maxZ>=z-rz-.30
  const index=t=>{
    const {minX,maxX,minZ,maxZ,bottom,top,line,a,b,h,A,B,C,D,m,n}=t
    const row=[minX,maxX,minZ,maxZ,...(line?[bottom,top,line]:[a,b,h,A,B,C,D,m,n])]
    const key=JSON.stringify(row)
    if(!seen.has(key)){seen.set(key,shapes.length);shapes.push(row)}
    return seen.get(key)
  }
  for(let i=Math.floor((x-rx)/cellSize);i<=Math.floor((x+rx)/cellSize);i++){
    for(let j=Math.floor((z-rz)/cellSize);j<=Math.floor((z+rz)/cellSize);j++){
      const {floors,walls}=map.get(i*cellSize+.5,j*cellSize+.5)
      const f=floors.filter(t=>within(t)&&Math.min(t.h,t.h+t.m,t.h+t.n)<=y+range+.5&&Math.max(t.h,t.h+t.m,t.h+t.n)>=y-range-.5)
      const w=walls.filter(t=>within(t)&&t.top>=y-range-.5&&t.bottom<=y+range+2.5)
      tiles.push([i*2048+j,f.map(index),w.map(index)])
    }
  }
  return JSON.stringify([rx,rz,range,shapes,tiles])
}
// In a narrow arcade an elongated area along the line of sight lets
// visitors advance while retaining the actual posts on both sides.
function segmentFor(actor,limit=5200){
  const side=Math.abs(sin(actor.yaw))>.71
  const options=[20,16,12,10,8,7,6,5,4,3,[2,8],[1.5,8],[2,6],[1.5,6],[1.25,6],2.5,[2,4],[1.5,4],[1.25,4],2,1.5,1,.75,.5]
  for(const candidate of options){
    const [a,b]=Array.isArray(candidate)?candidate:[candidate,candidate]
    const data=side?segment(actor,b,a):segment(actor,a,b)
    if(gzipSync(data,{level:9}).length<=limit)return data
  }
}
for(const {id,slug} of places)if(hasLanding(id)){
  if(!walker.start(id))throw Error('Unsupported ground at #'+slug+'/walk')
  const row=ground[id]=[walker.x,walker.displayY,walker.z,walker.yaw,walker.pitch]
  const pack=picks[slug][2].walk?.slice(1)??id
  const patch=segmentFor(walker)
  if(!patch)throw Error('Cannot fit a safe ground segment for '+slug)
  routes[pack][id][2]=patch
  if(!row.every(Number.isFinite))throw Error('Invalid walking pose at #'+slug+'/walk')
}
if(!Object.keys(ground).length)throw Error('No supported walking entrances')
for(const [pack,part] of Object.entries(pending))publish(pack,part,routes[pack])
const loader=read(home+'begin.mjs','utf8').replace('__ROUTING__',JSON.stringify({routes:picks,hashes,separate,skin:sha(skin)}))
const {rasterKernel}=await import('./raster-kernel.mjs')
const script=read(home+'first.mjs','utf8').replace('__CPU_RASTER__',rasterKernel()).replace('__LANDINGS__',JSON.stringify(ground)).replace('__PRELUDE__',sha(read('assets/prelude.bin'))).replace('__FOLIO__',sha(read('assets/folio.bin'))).replace('__PAINT__',sha(read('assets/paint.js'))).replace('__WORKER_SHA__',createHash('sha256').update(read('assets/paint.js')).digest('hex'))
const args=['--yes','esbuild@0.25.12','--format=iife','--target=es2020','--minify','--charset=utf8','--log-level=warning']
const packed=run(process.platform==='win32'?'npx.cmd':'npx',[...args,'--bundle'],{input:script,encoding:'utf8',maxBuffer:2048000})
const early=run(process.platform==='win32'?'npx.cmd':'npx',args,{input:loader,encoding:'utf8'}).trim()
const embed=packed.trim()
const retry=run(process.platform==='win32'?'npx.cmd':'npx',args,{input:read(home+'startup.mjs','utf8'),encoding:'utf8'}).trim()
const page=read('index.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+retry+'</script>')
const html=page.replace(/<!-- fast-open -->[\s\S]*?<!-- fast-close -->/,()=>read(home+'arrival.html','utf8').trim().replace('__ROUTE__',()=>early).replace('__BOOT__',()=>embed))
write('index.html',html)
console.log('First view packs:',Object.keys(hashes).length,'combined',round(total/1024),'KiB. Requests use a single pack.')
