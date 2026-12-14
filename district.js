import {tree} from './arbor.js'
export {tree}
import {C,M,clamp,rng,sides,TAU,lerp} from './geometry.js'
import {eaveRun,bank} from './eaves.js'
import {roof,finial} from './roof.js'
import {rail} from './stone.js'
import {hall} from './halls.js'
const PI=Math.PI
const newFootprints=new Set([40631817,42424140,42424151,42424136,42424182,40795238,40795239,40795246,40795247,42424137,42424162,42424173,685500200,40605842,687866541,40585915,40478701,41657453,40542455,40542456,685500211,40605609,685500173,685500174,43525086,40593738,40593739,40593741,40593742,40593743,40593744,40592357,40593737,40629278,40631798,40542454,40478705,40795237,42509102,40629260,40795241,40795243,42393617,42393622])

// The opening mesh and runtime must apply identical exclusions. Otherwise
// an old survey shell can close a doorway or obscure a relocated pavilion.
export function serviceFootprint([x,z,,,,,,,key]){
  if(key===41661998||newFootprints.has(key))return false
  return !(Math.abs(x-182)<20&&z>-199&&z<-130||Math.abs(x+113.73)<2&&Math.abs(z+177.99)<2)
}

// Street walls and covered walks. +Z is the inhabited face.
export function partition(g,w,h=3.8,depth=.69,{tile=C.tile,paint=C.wall,wallMat=M.plaster}={}){
  g.box(0,0,0,w,h,depth,paint,wallMat,2.15)
  const b=h*.135
  if(g.level){
    g.box(0,0,0,w+.021,b,depth+.17,0x928e83,M.stone,1.66)
    g.box(0,b,0,w+.028,.09,depth+.21,0xbab4a7,M.stone,1.92)
    g.box(0,h-.18,0,w+.01,.15,depth+.24,0x934531,M.plaster,2.25)
  }
  const H=depth*.39,L=w/2+.11,D=depth*.5+.245
  for(let a of sides){
    const l=[-L,h,a*D],r=[L,h,a*D]
    g.quad([-L,h+H,0],[L,h+H,0],r,l,tile,M.tiles,[0,0,w/1.25,.57],1,[0,.78,a*.624])
    if(g.level)g.quad(l,r,[L,h-.15,D*a],[-L,h-.15,D*a],tile,M.ridge,[0,0,w,1],1,[0,0,a])
    if(g.level===2&&depth>.92){
      const k=Math.max(2,Math.round(w/.214)),step=w/k,scale=step/.267
      const tips=Array.from({length:k},(_,i)=>[a*((i+.5)*step-w*.5),h,a*D])
      const rot=a<0?Math.PI:0
      bank(g,tips,rot,scale,step)
      for(let i=0;i<tips.length;i+=7)eaveRun(g,tips.slice(i,i+7),rot,scale,step)
      for(const p of tips)g.rod([p[0],h+H+.018,0],[p[0],h+.018,a*D],.067*scale,tile,M.roll,6)
    }
    g.tri([-a*L,h,-D],[-a*L,h+H,0],[-a*L,h,D],paint,M.plaster,undefined,1,[-a,0,0])
  }
  if(g.level)g.box(0,h+H-.08,0,w,.22,.22,tile,M.ridge,1.6)
}
export function row(g,w,d=8.6,h=8.5,{roofKind='straight',open=false,bays,colour=C.tile,deep=false,extended=0}={}){
  // The footprint includes eaves. Use narrower posts, actual open bays and bracket bands nearby.
  const s=clamp(d/9,.35,1.19),b=clamp(h*.059,.15,.69)
  const gap=Math.min(d*.126,1.58),R=h*.34,Y=h-R
  const width=roofKind==='straight'?w-.3:w-gap*2,D=d-gap*2
  const N=bays||Math.max(1,Math.round(width/4.18)),step=width/N
  const far=g.level===0
  const eave=Y-1.06*s,og=open||deep,inside=D*(og?.51:.82)
  if(!far)g.box(0,0,0,width+.17,b,D+.56,0xcec4b3,M.stone,2.7)
  if(open){
    g.box(0,b,-D*.4,width,eave-b+.18,D*.15,C.wall,M.plaster,3)
  }else{
    const z=(inside-D)*.5
    g.box(0,far?0:b,z,width,eave-(far?0:b)+.32,inside,C.wall,M.plaster,2.61)
    const height=eave-b
    if(N>=2){
      for(let t of (far?[1]:sides)){
        let q=z+t*(inside/2+.019)
        const floor=b+height*.22
        g.quad([-width/2,eave,q],[width/2,eave,q],[width/2,floor,q],[-width/2,floor,q],C.white,M.door,
          [0,0,N,1],.98,[0,0,t])
      }
    }
  }
  g.box(0,eave,0,width+.05,Y-eave+.03,D+.14,0x19584e,M.wood,3.9)
  if(!far||open){
    for(let i=0;i<=N;i++){
      const x=-width/2+i*step
      if(far)g.box(x,b,D/2,s*.28,eave-b,s*.29,C.post,M.wood)
      else{
        g.post(x,b,D/2,s*.17,eave-b+.19,C.post,M.wood,7)
        g.post(x,b,D/2,s*.245,.16*s,C.marble,M.marble,7)
        if(g.level===2)g.box(x,eave+.19*s,D/2+.15*s,.45*s,.41*s,.38*s,C.white,M.brocade)
      }
    }
    const q=D/2+.18*s
    for(let dir of sides)g.quad([-width/2,Y-.27*s,dir*q],[width/2,Y-.27*s,dir*q],[width/2,eave,dir*q],[-width/2,eave,dir*q],
      C.white,M.beam,[0,0,N,1],1,[0,0,dir])
  }
  if(roofKind==='straight'){
    for(const u of sides)g.tri([u*width/2,Y,-D/2],[u*width/2,h,0],[u*width/2,Y,D/2],0x827c73,M.wall,[0,1,1,0,2,1],1,[u,0,0])
  }
  roof(g,{w:w+extended,d,y:Y,h:R,kind:roofKind,small:far,colour,scale:s*.735,ornament:w>13&&roofKind!=='straight'?1.13*s:0,lift:roofKind==='straight'?0:.78*s})
}
export function walk(g,x,z,X,Z,d=8.6,h=8,open=true,bays){
  g.wallSegment(x,z,X,Z,w=>row(g,w,d,h,{open,bays,extended:.05}))
}
// Compare the silhouette behind the screen wall from Huangjimen. The
// former footprint defaults made the low service roofs two storeys tall.
// Estimated from the view. Do not treat as a surveyed ridge elevation.
export const serviceHeight=(id,h)=>[40592360,40592361,40592362,40592363].includes(id)?7.24:[40591186,40591187,40591188].includes(id)?6.32:h
function smallHall(g,arr){
  const [x,z,w,d,a,ht,code,name,key]=arr
  const W=w+.26,D=d+.45,h=clamp(serviceHeight(key,ht),2.7,29),v=code===3?0x596669:C.tile
  const kind=code===1?'hip':code===2?'point':code===4?'gable':'straight'
  g.at(x,0,z,a,()=>{
    if(g.level&&w>8.5&&d>4.21){
      if(code===4&&w>14&&d>8.1&&g.level===2){
        hall(g,{w:w*.8,d:d*.75,eave:h*.61,height:h,scale:clamp(d/18,.45,.8),dist:1.55,
          edge:1.25,kind:kind,roofD:D,roofW:W,n:Math.min(9,Math.max(3,Math.round(w/8)*2-1)),m:3,
          mode:name.endsWith('门')?'gate':'',ornate:false,ornament:1.07})
      }else row(g,W,D,h,{roofKind:kind,colour:v,deep:code===4})
      return
    }
    const wallW=w*(kind==='straight'?.975:.858),wallD=d*.79
    const R=h*(code===2?.45:.345),Y=h-R
    const matte=(key%9===3||code===3)?0x84776b:(key%15===1?0x95402c:C.wall)
    g.box(0,-.06,0,wallW,Y+.12,wallD,matte,M.plaster,2.45)
    // At long range keep the dark band of the eaves, the stone sill and both
    // inhabited faces. This also keeps the reverse view from a corner tower readable.
    if(w>5.1&&d>2.6){
      const bays=Math.max(1,Math.round(w/4.1)),L=wallW*.5
      for(const t of sides){
        const z=(wallD*.5+.015)*t
        const strip=(top,bottom,col,mat,repeat=1,k=.94)=>{
          g.quad([-L,top,z],[L,top,z],[L,bottom,z],[-L,bottom,z],col,mat,[0,0,repeat,1],k,[0,0,t])
        }
        strip(Y+.05,Y*.856,C.white,M.beam,bays,.8)
        strip(Y*.856,Y*.244,C.white,(t===1||code===4)?M.door:M.window,bays,.86)
        strip(Y*.131,.01,0xc5baaa,M.stone,bays)
      }
      if(kind==='straight')for(const t of sides){
        const X=t*(L+.009),Z=wallD/2
        g.quad([X,Y,-Z],[X,Y,Z],[X,.015,Z],[X,.015,-Z],code===3?0x92897e:0x9d7766,M.wall,[0,0,d*.37,h*.235],.91,[t,0,0])
      }
    }
    roof(g,{w:W,d:D,y:Y,h:R,kind,small:true,colour:v,lift:kind==='straight'?0:.42,scale:clamp(d/16,.23,.71)})
  })
}
// Build a woody skeleton, then place intersecting sprays with rounded vertex normals.
// The paired silhouettes catch light from above and move with the branches, not the camera.
const tones=[0x467142,0x688649,0x445f3b,0x61813f,0x6c8944,0x759044,0x2d5d48,0x4a6f3b]
function clump(g,x,y,z,r,h,col,a,count,pine,shade){
  const mat=pine?M.needles:M.foliage
  for(let i=0;i<count;i++){
    let t=a+i*2.41,u=Math.cos(t),v=Math.sin(t)
    let f=i%4===3?.91:i%3===1?-.5:.19
    let W=r*(i%4===3?1.01:1.08),H=h*(1-Math.abs(f)*.65)
    const X=u*W,Z=v*W,px=-v*W*f,pz=u*W*f
    const nx=u*.761,nz=v*.761
    const col1=[-nx*.47,.927,-nz*.47],col2=[nx*.47,.927,nz*.47]
    const col3=[nx,.646,nz],col4=[-nx,.646,-nz]
    g.quad([x-X+px,y+H,z-Z+pz],[x+X+px,y+H,z+Z+pz],
      [x+X-px,y-H,z+Z-pz],[x-X-px,y-H,z-Z-pz],
      col,mat,[0,0,1,1],[shade*1.13,shade*1.13,shade*.68,shade*.68],[col1,col2,col3,col4])
  }
}
export function lands(world,p){
  // A narrow band of vegetation conceals the model edge from street level.
  // This is visual context, not a reconstruction outside the palace.
  for(let side=0;side<4;side++)for(let block=0;block<8;block++){
    const h=side%2===0,offset=(block-3.5)*160,sign=side<2?-1:1
    const x=h?offset:sign*537,z=h?sign*643:offset
    world.add('远景树带',x,z,159,-1,g=>{
      const random=rng(83553+side*945+block*133)
      g.box(x,-.36,z,h?162:181,.36,h?183:162,0x8d9770,M.grass,7)
      for(let i=0;i<51;i++){
        const a=random()*160-80,b=random()*93-45
        const X=x+(h?a:b),Z=z+(h?b:a)
        if(h?Math.abs(X)<10:Math.abs(Z-347)<10)continue
        const R=3.7+random()*5.11
        const c=tones[Math.floor(random()*tones.length)]
        clump(g,X,R*.93,Z,R*1.34,R*1.71,c,i*1.47,3,false,1)
      }
    },{cast:false,detail:0,distant:true})
  }
  // Numeric geometry groups make frustum culling and lazy LOD practical on phones.
  const buckets=new Map()
  const add=(x,z,kind,arr)=>{
    const size=kind==='trees'?54:kind==='walls'?61:42
    const X=Math.floor(x/size),Z=Math.floor(z/size),id=kind+'/'+X+'/'+Z
    if(!buckets.has(id))buckets.set(id,{kind,x:(X+.5)*size,z:(Z+.5)*size,arr:[]})
    buckets.get(id).arr.push(arr)
  }
  for(const h of p.halls){
    const [x,z]=h
    // Skip abstract footprints replaced by bespoke side-halls and open platforms.
    if(!serviceFootprint(h))continue
    add(x,z,'halls',h)
  }
  // The survey outline follows both edges of the Huangjimen wing walls.
  // The thick three-dimensional wings replace those edges in this span.
  function edge(x,z,X,Z,h,w){
    const wall=(x,z,X,Z)=>{if(Math.hypot(X-x,Z-z)>2)add((x+X)/2,(z+Z)/2,'walls',[x,z,X,Z,h,w])}
    if(Math.abs(z+61.67)>2.02||Math.abs(Z+61.67)>2.02)return wall(x,z,X,Z)
    if(x>X){[x,X]=[X,x];[z,Z]=[Z,z]}
    const a=252.502,b=332.739
    if(X<=a||x>=b)return wall(x,z,X,Z)
    const slope=(Z-z)/(X-x||1)
    if(x<a)wall(x,z,a,z+(a-x)*slope)
    if(X>b)wall(b,Z-(X-b)*slope,X,Z)
  }
  for(const [x,z,X,Z,h,id] of p.walls)if(id!==41661995&&id!==42393620&&id!==42393624)edge(x,z,X,Z,h,.69)
  for(const [loop,key] of p.enclosures){
    // North garden. Keep only the segments beyond the new continuous wall.
    if(key>=685600255&&key<=685600260)continue
    if(key===639122654||[43525076,42623338,639165633,639165634,639165635,639165636,685428153,685428154,685500202,685500203,685500204].includes(key))continue
    for(let i=0;i<loop.length;i++){
      const [x,z]=loop[i],[X,Z]=loop[(i+1)%loop.length]
      if(key===639122655||key===639122657){
        const s=key===639122655?1:-1,b=-.505+s*29.96
        const a=s*(x-b),c=s*(X-b)
        if(a<0&&c<0)continue
        const k=(Z-z)/(X-x||1)
        edge(a<0?b:x,a<0?z+(b-x)*k:z,c<0?b:X,c<0?Z+(b-X)*k:Z,6.884,.776)
      }else edge(x,z,X,Z,3.88,.53)
    }
  }
  for(const [i,[x,z,r]] of p.trees.entries()){
    // The centre of the courtyard is paved, with no hedges or trunks
    // in front of the step ends or at the two flanking screen walls.
    if(z<-59&&z>-66&&Math.abs(x+223.44)<27.86)continue
    if(z>-125.73&&z<-26&&Math.abs(x-292.76)<22.45)continue
    // Plant the individual ancient locusts, willows and two approaches in grove.js.
    if(x>-183&&x<-123&&z>204&&z<331)continue
    if(z>327&&z<389&&Math.abs(x+160.4+.121*(z-331.2))<13.2)continue
    if(z>382.3&&z<398.28&&Math.abs(x)>122&&Math.abs(x)<171.6)continue
    if(Math.abs(x-212.9)<.2&&z>234&&z<235)continue
    if(z>301&&z<329&&Math.abs(x-186.51)<19.5)continue
    if(z>345&&z<384&&Math.abs(x-186.48)<6.85)continue
    if(z>351&&z<374&&Math.abs(x+221.69)<12)continue
    // Some points from the coarse tree survey fall in garden buildings
    // or in the middle of a bridge, an archway or a flight of steps.
    // Retain the perimeter trees, and the older trunks lining the paths.
    if(z< -339.6&&z> -426.2&&Math.abs(x)<68.235){
      const X=Math.abs(x)
      if(X>14.5&&X<22.1&&z> -396.2&&z< -387.1||x>18.342&&x<20.7&&z< -403.12&&z> -405.47)continue
      if(z< -395.7&&X>41.128&&z> -425.31)continue
      if(x>16.8&&x<41.82&&z< -405.4)continue
      if(x>21&&x<34.85&&z< -393.417)continue
      if(x< -20&&x> -40&&z< -412.417)continue
      if(x< -26.94&&x> -35&&z< -401.1)continue
      if(x< -25.07&&x> -34.788&&z> -384.44&&z< -368)continue
      if(z> -367.107&&X>36.6&&z< -341.7)continue
      if(z> -392&&z< -370&&X>44.21&&X<63.562)continue
      if(z> -380&&X<14.3)continue
      // Hedge and trunk positions are approximate. Scale these crowns to
      // fit the narrow gaps without reducing the size of the potted pines.
      add(x,z,'trees',[x,z,r*.834,1521+i,true])
      continue
    }
    add(x,z,'trees',[x,z,r,1521+i])
  }
  for(const {kind,x,z,arr} of buckets.values()){
    // Use the group of actual footprints, not the radius of a whole map
    // cell. The nearest facade controls detail, including during walking.
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity,high=0
    const rects=arr.map(([X,Z,w,d,a,H])=>{
      let rx,rz
      if(kind==='walls'){
        rx=Math.abs(w-X)*.5+1.1;rz=Math.abs(d-Z)*.5+1.1;X=(X+w)*.5;Z=(Z+d)*.5
        high=Math.max(high,a+1.4)
      }else if(kind==='trees'){
        rx=rz=w*1.72;high=Math.max(high,w*5.5+4)
      }else{
        const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a))
        rx=(c*w+s*d)*.5+2;rz=(s*w+c*d)*.5+2;high=Math.max(high,H+4)
      }
      left=Math.min(left,X-rx);right=Math.max(right,X+rx);top=Math.min(top,Z-rz);bottom=Math.max(bottom,Z+rz)
      return [X,Z,rx,rz]
    })
    const X=(left+right)*.5,Z=(top+bottom)*.5
    const rad=Math.hypot(right-X,bottom-Z,high*.5)+2
    const group=world.add(kind==='walls'?'宫墙':kind==='trees'?'古树':'宫苑',X,Z,rad,-1,(g,lod)=>{
      if(kind==='trees')for(const a of arr)tree(g,...a)
      else if(kind==='halls')for(const a of arr)smallHall(g,a)
      else for(const [x,z,X,Z,h,d] of arr)g.wallSegment(x,z,X,Z,w=>partition(g,w,Math.min(h,8),d))
    },{y:high/2,range:kind==='trees'?.215:kind==='halls'?.308:.27,detail:kind==='walls'?1:2})
    group.footprints=rects
  }
}
