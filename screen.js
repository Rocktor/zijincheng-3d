import {C,M,TAU,sides,clamp,norm} from './geometry.js'
import {sculpt} from './ceramic.js'
import {roof} from './roof.js'
import {resource} from './resource.js'

// The screen looks north, across the court towards Huangjimen. Local +X
// points to the right of an observer facing the wall. The decorative band,
// five courses of relief and supporting stone are dimensioned separately.
export const WX=294.47,WZ=-30.5,wallAngle=Math.PI-.00518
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
export function band(g,w,y,z,h,depth,count,colour=green,dragonPanel=false){
  g.box(0,y,z,w,h,depth,colour,glaze)
  const step=w/count,f=z+depth*.5
  for(let v of sides)g.box(0,y+h*(.48+v*.451),f,w,.027,.051,gold,glaze)
  if(!g.level)return
  for(let j=0;j<count;j++){
    const x=(j+.5)*step-w*.5
    g.box(x-step*.486,y+.01,f+.002,.012,h-.018,.016,0x295443,glaze)
    if(dragonPanel){
      g.quad([x-step*.411,y+h*.806,f+.018],[x+step*.411,y+h*.806,f+.018],[x+step*.411,y+h*.193,f+.018],[x-step*.411,y+h*.193,f+.018],0xffeda7,M.hexiPanel,[0,0,1,1],1,[0,0,1])
    }else{
      const X=[-.441,0,.441,0,-.441],Y=[.5,.17,.5,.83,.5]
      for(let i=0;i<4;i++)g.rod([x+X[i]*step,y+h*Y[i],f+.009],[x+X[i+1]*step,y+h*Y[i+1],f+.009],.014,gold,glaze,5)
      g.oval(x,y+h*.5,f+.016,step*.132,h*.201,.022,0xffc362,glaze,6)
    }
  }
}
export function porcelain(g,w,y,z,k,count){
  const S=w/count
  for(let j=0;j<=count;j++){
    const x=(j/count-.5)*w
    g.box(x,y,z,.213*k,.145*k,.237*k,green,glaze)
    if(!g.level)continue
    for(const v of sides){
      g.rod([x,y+.071*k,z+.102*k],[x+.236*k*v,y+.23*k,z+.134*k],.055*k,0x258061,glaze,6)
      g.box(x+.188*k*v,y+.201*k,z+.123*k,.143*k,.098*k,.133*k,green,glaze)
    }
    g.box(x,y+.178*k,z+.122*k,Math.min(S,.57*k),.078*k,.15*k,0x2e926b,glaze)
    g.rod([x,y+.123*k,z],[x,y+.261*k,z+.367*k],.069*k,green,glaze,6,.056*k)
    g.box(x,y+.278*k,z+.307*k,.16*k,.096*k,.187*k,0x349570,glaze)
    g.box(x,y+.363*k,z+.228*k,.311*k,.089*k,.124*k,teal,glaze)
    g.oval(x,y+.209*k,z+.23*k,.039*k,.039*k,.059*k,gold,glaze,5)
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
  if(l){
    for(let j=0;j<114;j++){
      const x=(j-56.5)*.257
      g.oval(x,.659,.446,.119,.089,.074,0xcfc6b8,M.marble,7)
      if(l>1){
        g.oval(x,.636,.488,.069,.061,.039,0xe4dac8,M.marble,7)
        g.oval(x,.271,.412,.116,.057,.042,0xcfc6b8,M.marble,7)
        g.box(x,.976,.368,.252,.086,.031,j%3===1?0xc38c48:0xb37737,glaze)
        g.box(x,T-.003,.35,.252,.088,.033,j%3===1?0xbc8047:0xb17635,glaze)
      }
    }
    g.quad([-14.48,.511,.39],[14.48,.511,.39],[14.48,.342,.39],[-14.48,.342,.39],0xd5caba,M.carving,[0,0,64,1])
  }
  // Raised borders of the glazed frieze. Nine groups of five tiles below
  // the corbel sets. Deep green square-cut ends rather than brass buttons.
  band(g,29.36,T+.076,.303,.345,.051,54,0x427364)
  band(g,29.35,T+.498,.243,.378,.061,45,green,true)
  porcelain(g,29.35,T+.502,.301,.918,45)
  g.box(0,lower-.003,.235,width+.06,height+.008,.073,0x416572,glaze)
  for(let i=0;i<9;i++){
    // Only the visible sections need detailed geometry. Keeping separate
    // panels permits camera culling without touching another panel's LOD.
    g.piece('琉璃蟠龙',positions[i],face,.278,2.136,0,(m,k)=>glazeTile(m,i,k),2.04,0)
  }
  roof(g,{w:30.18,d:1.59,y:T+1.017,h:.457,scale:.481,lift:.163,ornament:0,beasts:0})
  if(l)for(let i=-4;i<=4;i++){
    // Low-relief paired arabesques on both faces of the ridge.
    g.piece('正脊龙纹',i*3.079,T+1.639,0,1.614,0,(m,k)=>{
      const {sweep,thread,bead}=sculpt(m,1,k)
      for(let v of sides){
        const strip=(x,y,r)=>[x*v,y,v*.092,r]
        const o=strip(0,0,.025)
        bead(...o.slice(0,3),.041,.044,.026,ochre,7)
        for(let a of sides){
          const q=(x,y,r)=>strip(x*a,y,r)
          sweep([q(.231,.019,.037),q(.354,.053,.045),q(.548,-.044,.041),q(.729,-.009,.041),q(.951,.057,.032),q(1.136,.023,.03),q(1.273,-.044,.021),q(1.42,.008,.005)],ochre,5,3)
          bead(...q(.174,.019,0).slice(0,3),.081,.055,.036,0xffda7b,7)
          for(let z of [.31,.664,.946])thread([q(z,.022,.014),q(z+.067,.067,.021),q(z+.211,.069,.002)],.018,0xffda7b)
          thread([q(.11,-.012,.013),q(.228,-.049,.019),q(.317,-.088,.004)],.021,0xffda7b)
        }
      }
    },.284,18)
  }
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
