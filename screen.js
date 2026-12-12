import {C,M,TAU,sides,clamp,norm} from './geometry.js'
import {sculpt} from './ceramic.js'
import {roof} from './roof.js'
import {band,porcelain,crown,screenRail,sumeru} from './glazed.js'
export {band,porcelain}
import {resource} from './resource.js'

// The screen looks north, across the court towards Huangjimen. Local +X
// points to the right of an observer facing the wall. The decorative band,
// five courses of relief and supporting stone are dimensioned separately.
export const WX=292.78,WZ=-30.5,wallAngle=Math.PI-.00518
const width=28.59,height=2.536,lower=1.064,face=lower+height*.5
const size=256
const teal=0x377d76,green=0x337159,glaze=M.enamel,gold=0xe8a447,ochre=0xb57433
const edges=[-14.295,-10.941,-7.845,-4.693,-1.519,1.52,4.692,7.841,10.94,14.295]
export const positions=edges.slice(1).map((a,i)=>(a+edges[i])*.5)
export function dragonView(point){
  const [x,y,z]=point,dx=x-WX,dz=z-WZ
  const s=Math.sin(wallAngle),c=Math.cos(wallAngle)
  const u=dx*c+dz*s,w=dz*c-dx*s
  if(y<lower-.016||y>lower+height+.016||w<.18||Math.abs(u)>width/2)return -1
  return 2+Math.max(0,edges.findLastIndex(t=>t<=u&&t<width/2))
}
// The small surface pack holds the colour pyramid base and depth. A
// separate, sharper colour atlas is requested only at close range. The
// picking, shadows, outline and occlusion all use the displaced geometry.
let elevations
export async function ceramicRelief(){
  const blob=await resource('./assets/jiulong-lod.webp',r=>r.blob())
  const img=new Image()
  img.src=URL.createObjectURL(blob)
  try{
    await img.decode()
    if(img.naturalWidth!==size*3||img.naturalHeight!==size*3)throw Error('九龙壁材质尺寸异常')
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size*3
    const c=canvas.getContext('2d',{willReadFrequently:true})
    c.drawImage(img,0,0)
    const data=[],heights=[]
    for(let i=0;i<9;i++){
      const {data:rgba}=c.getImageData(i%3*size,Math.floor(i/3)*size,size,size)
      const d=new Uint8Array(size*size)
      for(let p=0;p<d.length;p++){
        d[p]=Math.max(0,rgba[p*4+3]-96)
        rgba[p*4+3]=255
      }
      heights.push(d)
      data.push(rgba)
    }
    elevations=heights
    return data
  }finally{URL.revokeObjectURL(img.src)}
}
export const hasDepth=()=>!!elevations
export function glazeTile(g,i,l){
  const w=edges[i+1]-edges[i],d=elevations?.[i],n=[10,25,52,120][l]
  const h=(u,v)=>{
    if(!d)return .01
    const x=clamp(u*256-.5,0,254.999),y=clamp(v*256-.5,0,254.999)
    const j=(y|0)*256+(x|0),a=x%1,b=y%1
    const val=((d[j]*(1-a)+d[j+1]*a)*(1-b)+(d[j+256]*(1-a)+d[j+257]*a)*b)*(.20/159)
    const t=clamp(Math.min(u,1-u)*50,0,1)
    return .01+(val-.01)*t
  }
  const mat=M.screen+i
  const nodes=[]
  // Smoothed normals retain small folds on medium meshes. Colour UVs
  // leave six gutter pixels on each side of the high-resolution atlas.
  const t=6/896,delta=l>=2?.0047:.43/n
  for(let j=0;j<=n;j++){
    const v=j/n,row=[]
    for(let x=0;x<=n;x++){
      const u=x/n,z=h(u,v)
      const dx=(h(u-delta,v)-h(u+delta,v))/(2*delta*w)
      const dy=(h(u,v+delta)-h(u,v-delta))/(2*delta*height)
      const normal=norm([dx*.87,dy*.87,1])
      const ao=.981+.039*Math.min(1,z*10)
      row.push([[(u-.5)*w,(.5-v)*height,z],normal,t+u*(1-2*t),t+v*(1-2*t),ao])
    }
    nodes.push(row)
    if(!j)continue
    const top=nodes[j-1]
    for(let x=1;x<=n;x++){
      const a=top[x-1],b=top[x],c=row[x],d=row[x-1]
      g.quad(a[0],b[0],c[0],d[0],C.white,mat,[a[2],a[3],c[2],c[3]],
        [a[4],b[4],c[4],d[4]],[a[1],b[1],c[1],d[1]])
    }
  }
  // Return the edge to the backing under the ochre edging tiles.
  for(const [j,s] of [[0,1],[n,-1]])for(let x=1;x<=n;x++){
    const a=nodes[j][x-1][0],b=nodes[j][x][0]
    g.quad(a,b,[b[0],b[1],-.017],[a[0],a[1],-.017],s===1?0x448089:0x4a735f,0)
  }
}
function panel(g,l){
  const T=lower+height
  g.box(0,0,0,29.4,T+.926,.45,0x9d4930,M.plaster,2.94)
  // Sumeru pedestal with stepped plinth, fillets, recessed waist and
  // lotus heads under a rounded cap. The ochre tile sits on this cap.
  for(const [y,h,d,col,mat] of [
    [0,.115,1.147,0x9c988b,M.marble],[.106,.082,1.068,0xddd3be,M.marble],
    [.18,.076,.93,0xd9ceb6,M.marble],[.239,.092,.822,0xcac1b3,M.marble],
    [.319,.233,.771,0xb0a693,M.marble],[.535,.058,.85,0xd6cebc,M.marble],
    [.586,.145,.88,0xd5cab3,M.marble],[.725,.067,.978,0xded4c3,M.marble],
    [.791,.098,1.092,0xe3dac9,M.marble],[.886,.091,.933,0xe1d9c9,M.marble],
    [.971,.103,.743,ochre,glaze],[T-.008,.098,.713,ochre,glaze],
    [T+.08,.348,.615,0x306654,glaze],[T+.425,.077,.726,teal,glaze],
    [T+.858,.104,.907,green,glaze],[T+.957,.058,1.037,teal,glaze]]){
      g.box(0,y,0,29.45,h,d,col,mat,2.3)
  }
  for(const v of sides){
    g.box(v*14.49,lower-.064,.218,.388,height+.14,.236,0xb07936,glaze)
    g.rod([14.31*v,lower-.032,.317],[14.31*v,T+.037,.317],.043,0xc9843d,glaze,9)
    g.rod([14.617*v,lower-.032,.292],[14.617*v,T+.037,.292],.092,ochre,glaze,10)
    for(let i=1;i<10;i++)g.box(14.469*v,lower+i*height/10,.344,.387,.008,.064,0x654e3b,glaze)
  }
  if(l)sumeru(g,T)
  screenRail(g)
  // Raised borders of the glazed frieze. Nine groups of five tiles below
  // the corbel sets. Deep green square-cut ends rather than brass buttons.
  band(g,29.36,T+.076,.303,.345,.051,54,0x427364)
  band(g,29.35,T+.498,.256,.378,.061,45,green,true)
  porcelain(g,29.35,T+.502,.301,.992,45)
  g.box(0,lower-.003,.235,width+.06,height+.008,.073,0x416572,glaze)
  for(let i=0;i<9;i++){
    // Only the visible sections need detailed geometry. Keeping separate
    // panels permits camera culling without touching another panel's LOD.
    g.piece('琉璃蟠龙',positions[i],face,.278,2.136,0,(m,k)=>glazeTile(m,i,k),2.04,0)
  }
  roof(g,{w:30.18,d:1.59,y:T+1.017,h:.457,scale:.481,lift:.163,ornament:0,beasts:0})
  if(l)crown(g,T)
  // The hips here carry running dragons in place of a procession.
  if(l)for(const v of sides)g.piece('行龙',v*14.561,T+1.441,0,.915,v<0?Math.PI:0,(m,k)=>{
    const {sweep:f,thread:T,bead:B}=sculpt(m,1,k)
    f([[-.693,.321,0,.047],[-.376,.3,0,.136],[-.108,.507,0,.112],[.045,.476,0,.12],[.141,.283,0,.097],[.304,.268,0,.049]],green)
    B(.232,.321,0,.126,.086,.083,teal)
    for(let s of sides){
      T([[-.211,.423,.078*s],[-.128,.586,.09*s],[.02,.628,.06*s],[.18,.56,.093*s]],.023,gold)
      f([[-.017,.427,0,.076],[.192,.263,.197*s,.049],[.416,.101,.422*s,.064],[.523,-.03,.57*s,.023]],green)
    }
  },.94,8)
}
export function screen(world){
  world.add('九龙壁',WX,WZ,15.88,35,(g,l)=>g.at(WX,0,WZ,wallAngle,()=>panel(g,l)),{y:2.64})
}
