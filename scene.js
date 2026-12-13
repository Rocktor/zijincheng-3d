import {pack,unpack,vertexBase,releaseElements} from './indexed.js'
import * as registry from './anchors.js'
import {concealment} from './visibility.js'
const {anchors,blocks=[]}=registry
const interiors=anchors.filter(a=>a.kind==='hall')
// The six faces of the inner lining are all opaque. Projected size of
// furniture is independent of any tour route. Only use the interior set
// when the eye is strictly inside, keeping margin for door sills and steps.
function roomContaining(x,y,z){
 for(const a of interiors){
   if(Math.abs(x-a.x)>=a.sw*.5-.537||Math.abs(z-a.z)>=a.sd*.5-.537)continue
   const floor=a.y-3.793*a.S
   if(y>floor+.084&&y<floor+7.423*a.S)return a
 }
}
import {Mesh,clamp,M} from './geometry.js'
// The camera target and the view height at its plane are expressed in metres.
// A short focal length gives a true perspective close-up. The overhead view uses a long lens.
export function camera(s,w,h){
  const {x,y,z,yaw,pitch,span,lens,vp}=s
  const C=Math.cos(yaw),S=Math.sin(yaw),P=Math.cos(pitch),Q=Math.sin(pitch)
  const dist=lens*span, focal=lens*h
  const a=[C,0,-S],b=[-S*Q,P,-C*Q],c=[S*P,Q,C*P]
  const eye=[x+c[0]*dist,y+c[1]*dist,z+c[2]*dist]
  const cx=w/2,cy=h*vp
  function project(X,Y,Z){
    X-=x;Y-=y;Z-=z
    const distance=dist-X*c[0]-Y*c[1]-Z*c[2]
    return [cx+focal*(X*a[0]+Z*a[2])/distance,cy-focal*(X*b[0]+Y*b[1]+Z*b[2])/distance,distance]
  }
  function intersects(obj,padding=1.08){
    const X=obj.x-x,Y=obj.y-y,Z=obj.z-z,r=obj.r
    const d=dist-X*c[0]-Y*c[1]-Z*c[2]
    if(d+r<.2)return false
    const f=Math.max(0,d+r)/focal*padding
    const u=X*a[0]+Z*a[2],v=X*b[0]+Y*b[1]+Z*b[2]
    return Math.abs(u)<cx*f+r&&v<cy*f+r&&-v<(h-cy)*f+r
  }
  // The inside lining is closed, including paper-backed door leaves.
  // Test the eye, never the selected route or the camera target. Outside
  // this small inset volume keep the normal exterior and its casters.
  const courtInterior=Math.abs(eye[0])<24.55&&Math.abs(eye[2]-89.52)<12.04&&eye[1]>8.521&&eye[1]<19.011
  // Tall columns have slender profiles. A sphere as wide as their height
  // would rebuild hidden carving behind the camera on every close-up.
  const planes=courtInterior?[
    a.map((v,i)=>v+c[i]*cx/focal),a.map((v,i)=>-v+c[i]*cx/focal),
    b.map((v,i)=>v+c[i]*cy/focal),b.map((v,i)=>-v+c[i]*(h-cy)/focal)
  ]:null
  function containsBox(p,reflected=false){
    const dx=p.x-eye[0],dy=(reflected?16.96-p.y:p.y)-eye[1],dz=p.z-eye[2]
    const [hx,hy,hz]=p.half
    for(const [u,v,w] of planes)
      if(dx*u+dy*v+dz*w>Math.abs(u)*hx+Math.abs(v)*hy+Math.abs(w)*hz+.17)return false
    return true
  }
  const lining=courtInterior?null:roomContaining(...eye)
  return {...s,w,h,lining,courtInterior,containsBox,aspect:w/h,a,b,c,dist,focal,eye,cx,cy,project,intersects}
}
// The ceiling is opaque above each square bay. Only isolate the upper
// chamber if *all* corner rays enter it. The choice depends on the camera
// volume, including free movement, and never on the state of a gesture.
function chamber(camera){
  const {eye,a,b,c,aspect,vp,lens}=camera
  const E=eye[0]>0,dx=eye[0]-(E?52.41:-54.93),dz=eye[2]+(E?381.44:381.67)
  if(eye[1]<.958||eye[1]>7.38||Math.abs(dx)>3.13||Math.abs(dz)>3.13||c[1]>-.687)return
  if(eye[1]>4.003&&Math.hypot(dx,dz)>2.866)return
  const rise=Math.max(.2,4.362-eye[1])
  for(const u of [-.504,.504])for(const v of [vp+.01,vp-1.01]){
    const m=-c[1]+(a[1]*u*aspect+b[1]*v)/lens
    if(m<=.089)return
    const t=rise/m
    const x=dx+t*((a[0]*u*aspect+b[0]*v)/lens-c[0])
    const z=dz+t*((a[2]*u*aspect+b[2]*v)/lens-c[2])
    if(Math.max(Math.abs(x),Math.abs(z))>4.314)return
  }
  return E?52:53
}
export class World{
  constructor(){
    this.items=[];this.loaded=new Set();this.serial=0;this.bytes=0;this.frame=0
    this.staging=this.frameScratch=null
    this.buildingFrame=false
  }
  add(name,x,z,r,id,maker,options={}){
    const obj={name,x,z,r,id,make:maker,y:options.y??9,detail:options.detail??2,range:options.range??1,
      cast:options.cast??true,leaves:options.leaves??(name==="御花园"||name==="古树"),distant:!!options.distant,cache:[],key:this.serial++,last:0}
    this.items.push(obj)
    return obj
  }
  mesh(obj,level){
    if(!obj.cache[level]){
      // A tray of small roof ornaments otherwise allocates a 252kB
      // scratch array for each piece. A builder borrows the staging
      // array exclusively. Clear the slot before any nested build.
      const scratch=this.staging,large=this.frameScratch
      this.frameScratch=this.staging=null
      // Only remember a triangle count, never the previous vertex data.
      // An ornament's immediate host survives eviction of its level.
      const owner=obj.host?.geo||obj
      const hint=this.buildingFrame?owner.scratchSizes?.[level]?.get(obj.name)||0:0
      const available=large||scratch
      const reuse=(available?.length||0)>=hint*21?available:null
      const m=new Mesh(Math.min(level,2),hint||384,reuse)
      m.macro=level===3
      m.roomOnly=level===4
      obj.make(m,m.level)
      // The software coverage pass uses consecutive triangle-list IDs.
      const compact=this.indexed?pack(m):null
      const data=compact?compact.data:m.finish()
      // finish() returned a private, exact-size copy. Any retained
      // closure captures the completed mesh, never the next writer.
      this.staging=m.data.byteLength<=2097152?m.data:scratch
      if(this.buildingFrame&&m.data.byteLength>2097152){
        this.frameScratch=m.data
        if(m.n*4>2097152){
          const sizes=owner.scratchSizes??=[]
          const byName=sizes[level]??=new Map()
          // ensure() allows for a full quad even before a final triangle.
          byName.set(obj.name,m.n/21+2)
        }
      }
      m.data=data;m.words=new Uint32Array(data.buffer,0,data.length);m.bytes=new Uint8Array(data.buffer,0,data.byteLength)
      const mesh={data,index:compact?.index,level,casting:m.casting,inkReady:m.inkReady,blocks:m.blocks,drips:m.drips,markers:m.markers,geo:obj,stamp:this.frame,bounds:null,buffer:null}
      mesh.bounds=bounds(data,mesh)
      mesh.pieces=m.pieces.map(p=>({...p,id:p.owner??obj.id,cast:obj.cast,cache:[],key:this.serial++,host:mesh}))
      this.loaded.add(mesh)
      obj.cache[level]=mesh;this.bytes+=data.byteLength+(mesh.index?.byteLength||0)
    }
    const mesh=obj.cache[level]
    mesh.stamp=this.frame
    return mesh
  }
  // Raster fallback expects triangle lists even after a WebGL context loss.
  restoreTriangles(){
    this.indexed=false
    this.cancelHill?.()
    for(const m of this.loaded){
      // The GL context is gone. Drop shared ownership without issuing
      // GL commands, even if an async loader still holds the renderer.
      if(m.shared)releaseElements(m)
      m.buffer=m.vao=m.elements=m.extraVaos=m.partialBounds=null
      if(!m.index)continue
      this.bytes-=m.data.byteLength+(m.index?.byteLength||0)
      m.data=unpack(m.data,m.index)
      m.index=null
      this.bytes+=m.data.byteLength
    }
  }
  visible(cam,_legacyMotion=false,software=false){
    // Reuse a large staging array only inside this synchronous build.
    // The exact-size output of each mesh owns its storage. Drop the
    // temporary reference on return, including exceptions. Async warmup
    // never holds a multi-megabyte scratch array across animation frames.
    const outer=this.frameScratch,building=this.buildingFrame
    this.frameScratch=null
    this.buildingFrame=!!this.indexed&&!software
    try{return this.prepare(cam,software,false).next().value}
    finally{this.frameScratch=outer;this.buildingFrame=building}
  }
  async prewarm(cam,software=false){
    const jobs=this.prepare(cam,software,true)
    let deadline=performance.now()+11
    while(!jobs.next().done){
      if(performance.now()<deadline)continue
      await new Promise(resolve=>requestAnimationFrame(resolve))
      deadline=performance.now()+11
    }
  }
  *prepare(cam,software,partial){
    this.frame++
    this.portraitGate=cam.place===44&&!cam.walking&&Math.hypot(cam.x,cam.z+370)<26&&cam.aspect<.81&&cam.span*cam.aspect<=21&&cam.span<46
    const [X,Y,Z]=cam.eye,view=[],ceiling=chamber(cam)
    const lining=cam.lining,hidden=cam.allCourts?null:concealment(cam,blocks)
    for(const obj of this.items){
      if(ceiling&&obj.id!==ceiling)continue
      if(lining&&(obj.id!==lining.id||Math.abs(obj.x-lining.x)+Math.abs(obj.z-lining.z)>.097||obj.spout||obj.name.endsWith('台阶')))continue
      // The interior lining has its own opaque, inward-facing door backs.
      // Drawing it in the yard used to hide the exterior doors and sashes.
      // Choose the shell from the eye, even during orbit, walk and zoom.
      if((obj.name==='太和殿内')!==!!cam.courtInterior)continue
      if(!cam.intersects(obj)||hidden&&hidden(obj)||obj.distant&&(cam.span>288||cam.pitch>.56))continue
      const dist=Math.hypot(obj.x-X,obj.y-Y,obj.z-Z),d=Math.max(6,dist-obj.r*.44)
      if(!obj.distant&&cam.span<215&&d>925)continue
      if(obj.spout){
        const px=cam.focal/Math.max(.4,dist)
        if(px<3.1||dist>135)continue
        const detail=dist<9.6&&px>75?3:dist<27&&px>20?2:px>12?1:0
        if(partial&&!obj.cache[detail])yield
        view.push(this.mesh(obj,detail));continue
      }
      // Keep the centrepiece model crisp on phones. Secondary roofs
      // still reduce detail with projected size to bound GPU memory.
      const pp=cam.focal/d*obj.range*(software?1:clamp(870/cam.h,1,1.88))
      const near=Math.hypot(obj.x-cam.x,obj.z-cam.z)
      let level=pp>12&&near<obj.r+36?2:pp>3.2&&near<obj.r+132?1:0
      const foreground=cam.place===obj.id&&near<=obj.r+15&&obj.r<75&&obj.id>=0
      // Don't boost the entire garden's stone and timber to the close
      // model when a courtyard is only a few pixels per metre. Keep the
      // foreground cypress silhouette and all near models unchanged.
      const inGarden=obj.z< -346&&obj.z> -445&&Math.abs(obj.x)<105
      if(!software&&foreground&&cam.span<216&&pp>3.12&&(!inGarden||obj.leaves||cam.span<72||pp>11))level=2
      if(cam.walking&&Math.hypot(obj.x-X,obj.z-Z)<obj.r+15&&pp>12)level=2
      if(cam.span<42&&near<obj.r+10&&pp>10)level=2
      if(cam.span<26&&Math.abs(cam.y-obj.y)>cam.span*1.2&&obj.r>95)level=1
      if(cam.span>530)level=0
      if(obj.footprints&&level>0){
        let closest=1e20
        for(let i=0;i<obj.footprints.length;i++){
          const q=obj.footprints[i]
          const x=Math.max(0,Math.abs(X-q[0])-q[2]),z=Math.max(0,Math.abs(Z-q[1])-q[3])
          closest=Math.min(closest,x*x+z*z)
        }
        // Broad city blocks may share a bucket but not the same proximity.
        // At long range retain the correct silhouette and the beam pattern.
        const meters=Math.max(0,Y-obj.y*2)
        const range=Math.sqrt(closest+meters*meters)
        const metersInView=range/cam.lens
        if(metersInView>110||range>155)level=0
        else if(metersInView>28||range>52)level=Math.min(1,level)
      }
      // A carved water bowl is less than two metres across. Estimate
      // its size from the actual camera rather than the full hill's size.
      if(obj.waterwork){
        const diameter=cam.focal*1.631/Math.max(.525,dist)
        level=diameter>195?2:diameter>75?1:0
      }
      if(!foreground&&(!cam.walking||inGarden)&&near>13&&obj.id>=0&&obj.r<85&&cam.span<120){
        // A smaller object behind the target can still show its main
        // roof and wall colours without loading every crest and tassel.
        const depth=(X-obj.x)*cam.c[0]+(Y-obj.y)*cam.c[1]+(Z-obj.z)*cam.c[2]
        const far=depth-cam.dist
        const width=dist/cam.lens
        if(far>10&&width>17&&dist>obj.r*.74)level=Math.min(1,level)
        if(far>26&&width>49&&dist>obj.r*1.134)level=0
      }
      if(software){
        const roofView=cam.place===3&&obj.id===3&&(cam.framing===3||cam.framing>=14)
        level=roofView&&obj.name==='太和殿'?2:Math.min(level,1)
      }
      level=cam.courtInterior||lining?Math.max(1,Math.min(level,obj.detail)):Math.min(level,obj.detail)
      // A portrait frame can show the same narrow doorway as a close
      // landscape view even while the vertical field exceeds 28 metres.
      // Keep the high-detail gate and its tree group across that range.
      if(level===2&&!cam.walking&&(this.portraitGate||Math.min(cam.span,cam.span*cam.aspect*1.38)<=21&&cam.span<28)&&near<obj.r*1.22&&obj.id>=0&&(obj.name!=='丹陛陈设'||cam.framing>=5)&&!['三台','内廷连台','午门墩台','内金水河','内金水桥'].includes(obj.name))level=3
      if(lining)level=4
      if(partial&&!obj.cache[level])yield
      const entry=this.mesh(obj,level)
      if(!lining&&entry.data.length)view.push(entry)
      // Enclosed light fittings never cast outside the paper-backed
      // doors. The small overlap keeps transitions near a door stable.
      const dRoom=Math.hypot(X-obj.x,Z-obj.z)
      for(const p of entry.pieces){
        if(ceiling&&p.name!=='双凤天花与蟠龙')continue
        if(p.name==='双凤天花与蟠龙'&&(dRoom>18||dRoom>4.85&&Y>7.601))continue
        if(hidden&&hidden(p))continue
        if(!lining&&p.inner&&(dRoom>obj.r+1||Math.abs(X-obj.x)>p.inner.sw*.5+.152||Math.abs(Z-obj.z)>p.inner.sd*.5+.152||Y>p.inner.head+p.y+1.5))continue
        if(lining&&!(p.hall||p.tablet?.inside||p.name.includes(" · 御座")||p.name.includes(" · 陈设")||p.post||p.enclosed))continue
        let reflected=false
        if(p.half&&cam.courtInterior){
          if(!cam.containsBox(p)){
            if(cam.pitch+.51/cam.lens<=0||!cam.containsBox(p,true))continue
            reflected=true
          }
        }else if(p.snowOnly&&!cam.snow||!cam.intersects(p,1.18))continue
        if(p.reliefNormal&&!reflected&&p.reliefNormal[0]*(X-p.x)+p.reliefNormal[1]*(Z-p.z)<-.015)continue
        const depth=Math.max(.2,Math.hypot(p.x-X,p.y-Y,p.z-Z)-p.r*.42)
        const px=cam.focal*p.scale/depth
        if(px<p.drop)continue
        const detail=reflected?0:p.name==='金漆宝座'?(px>235?3:px>101?2:px>28?1:0):
          p.name==='明间天花'?(px>175?2:px>22?1:0):p.name==='蟠龙藻井'?(px>211?3:px>108?2:px>26?1:0):
          p.name==='琉璃蟠龙'?(px>209?3:px>82?2:px>27?1:0):p.guardian?(px>289?3:px>106?2:px>40?1:0):px>201?3:px>64?2:px>22?1:0
        if(partial&&!p.cache[detail])yield
        view.push(this.mesh(p,software&&!((p.gardenCast&&px>415||p.finial&&px>217)&&!cam.walking)?Math.min(2,detail):detail))
      }
    }
    for(const mesh of view){
      const g=mesh.geo
      mesh.sortDistance=g.cast?Math.hypot(g.x-X,g.y-Y,g.z-Z)-g.r*.33:5000
    }
    return view.sort((a,b)=>a.sortDistance-b.sortDistance||a.geo.key-b.geo.key)
  }
  releaseBuffers(m,gl){
    if(gl&&m.buffer){gl.deleteBuffer(m.buffer);gl.deleteVertexArray(m.vao)}
    if(gl&&m.extraVaos)for(const vao of m.extraVaos)gl.deleteVertexArray(vao)
    releaseElements(m,gl)
    m.buffer=m.vao=m.elements=m.extraVaos=null
  }
  evict(cleanup,limit){
    if(this.bytes<limit)return
    const old=[...this.loaded].filter(m=>m.stamp<this.frame)
    // A turn can briefly hide a high-cost censer or cypress behind
    // the gate. Prefer these to cheap stale meshes for at most 45 frames,
    // within the same cache budget and only in this close portrait view.
    const age=m=>m.stamp+(this.portraitGate&&m.level===3&&(m.index?.length||m.data.length/7)>300000?45:0)
    old.sort((a,b)=>age(a)-age(b)||b.level-a.level)
    for(const m of old){
      const free=t=>{
        if(!this.loaded.delete(t))return
        for(const p of t.pieces)for(const child of p.cache)if(child)free(child)
        cleanup(t);this.bytes-=t.data.byteLength+(t.index?.byteLength||0);t.geo.cache[t.level]=null
      }
      free(m)
      if(this.bytes<limit*.93)break
    }
  }
}
function bounds(p,mesh){
  const raw=new Uint8Array(p.buffer,p.byteOffset,p.byteLength)
  let water
  let a=1e8,b=1e8,c=1e8,A=-1e8,B=-1e8,C=-1e8
  for(let t=0;t<p.length;t+=7){
    const x=p[t],y=p[t+1],z=p[t+2]
    if(raw[t*4+23]===M.water){
      if(!water)water=[x,y,z,x,y,z]
      else{
        water[0]=Math.min(water[0],x);water[1]=Math.min(water[1],y);water[2]=Math.min(water[2],z)
        water[3]=Math.max(water[3],x);water[4]=Math.max(water[4],y);water[5]=Math.max(water[5],z)
      }
    }
    a=Math.min(x,a);b=Math.min(y,b);c=Math.min(z,c)
    A=Math.max(x,A);B=Math.max(y,B);C=Math.max(z,C)
  }
  if(water)mesh.water=water
  return [a,b,c,A,B,C]
}
export function raycast(cam,view,x,y){
  const {a,b,c,eye,focal,cx,cy}=cam
  const dir=c.map((v,i)=>-v+a[i]*(x-cx)/focal+b[i]*(cy-y)/focal)
  let first=Infinity,id=-1,part='',detailKey
  // Ray against mesh AABBs first, then Möller–Trumbore against candidate triangles.
  const [u,v,w]=dir,[X,Y,Z]=eye
  for(const mesh of view){
    const q=mesh.bounds
    let t0=0,t1=first
    for(let i=0;i<3;i++){
      const inv=1/(dir[i]||1e-12),a=(q[i]-eye[i])*inv,b=(q[i+3]-eye[i])*inv
      t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b))
    }
    if(t0>t1)continue
    const p=mesh.data,index=mesh.index,length=index?index.length:p.length/7
    const bytes=mesh.geo.leaves?new Uint8Array(p.buffer,p.byteOffset,p.byteLength):null
    for(let f=0;f<length;f+=3){
      const base=vertexBase(index,f),t=(index?base+index[f]:f)*7
      // Cutout leaf cards contain mostly empty space. Pick trunks or objects behind them.
      if(bytes&&(bytes[t*4+23]===65||bytes[t*4+23]===66||bytes[t*4+23]===194))continue
      const B=index?(base+index[f+1])*7:t+7,C=index?(base+index[f+2])*7:t+14
      const x=p[t],y=p[t+1],z=p[t+2],l=p[B]-x,m=p[B+1]-y,n=p[B+2]-z
      const i=p[C]-x,j=p[C+1]-y,k=p[C+2]-z
      const r=v*k-w*j,s=w*i-u*k,o=u*j-v*i,D=l*r+m*s+n*o
      if(Math.abs(D)<1e-9)continue
      const H=X-x,J=Y-y,K=Z-z,U=(H*r+J*s+K*o)/D
      if(U<0||U>1)continue
      const a=J*n-K*m,b=K*l-H*n,c=H*m-J*l,V=(u*a+v*b+w*c)/D
      if(V<0||U+V>1)continue
      const distance=(i*a+j*b+k*c)/D
      if(distance>0.18&&distance<first){id=mesh.geo.id;first=distance;part=mesh.geo.name;detailKey=mesh.geo.detailKey}
    }
  }
  return {id,part,detailKey,distance:first,point:dir.map((v,i)=>eye[i]+first*v)}
}
