import {vertexBase} from './indexed.js'
import {cellSize as size,Footing,Stride} from './steps.js'
import {M,clamp,TAU} from './geometry.js'

// Ground locations, floor hints and gaze directions, one for each stop on the axis or in a side court.
// Floor elevations come from the scene triangles. A hint selects the correct storey.
export const landings=[
  [0,554,0,0,-.185],
  [0,422.8,0,0,-.049],
  [-3.1,357.9,0,-.056,-.188],
  [-8.6,210,0,-.07,-.124],
  [0,55,8.13,0,-.253],
  [0,-.58,8.13,0,-.276],
  [-.61,-94.2,0,-.02,-.201],
  [0,-151.4,1.5,0,-.138],
  [0,-243.78,2.96,0,-.277],
  [5.82,-277.65,2.96,.218,-.344],
  [-2.765,-359.783,0,-.18,-.137],
  [0,-534.1,0,Math.PI,-.18],
  [433.15,349.08,0,1.5708,-0.17],
  [-433.014,346.51,0,-1.5708,-0.17],
  [59.384,199.91,0,-1.5708,-0.187],
  [-60.33,198.5,0,1.5708,-0.18],
  [-220.77,319.297,0,-0.011,-0.166],
  [186.514,322.36,0,0,-0.163],
  [186.48,253.523,0,0,-0.216],
  [-109.35,-168.485,0,-0.019,-0.165],
  [-223.417,-85.223,0,0,-0.176],
  [292.694,-151.431,0,0.003,-0.188],
  [292.622,-207.501,1.93,0,-0.218],
  [181.985,-129.05,0,0,-0.184],
  [331.65,431.29,0,-2.424,-0.22],
  [-329.48,432.27,0,2.369,-0.22],
  [-328.46,-430.32,0,0.757,-0.22],
  [319.2,-455.98,0,-1.336,-0.337],
  [-166,449.125,0,3.141592653589793,-0.223],
  [64.611,331.311,0,0,-0.165],
  [-64.607,331.239,0,0,-0.165],
  [75.82,-84.374,0,-1.5708,-0.15],
  [-75.724,-84.393,0,1.5708,-0.158],
  [73.625,390.103,0,-1.5708,-0.169],
  [-73.519,390.111,0,1.5708,-0.172],
  [292.08,-49.748,0,-3.107,-0.044],
  [292.67,-42.412,0,0,-0.121],
  [292.65,-91.29,0,0,-0.144],
  [-223.44,-48.72,0,0,-0.233],
  [292.645,-272.481,0,0,-0.183],
  [-151.015,-276.37,0,0,-0.255],
  [-221.69,372.621,0,0,-0.145],
  [186.49,362.196,0,0,-0.159],
  [-53.815,-408.772,0.923,0,-0.058],
  [.094,-364.68,0,.009,-.192],
  [-0.53,-446.77,0,3.141592653589793,-0.137],
  [0,-350.625,0,3.141592653589793,-0.178],
  [-109.172,-150.408,0,0,-0.12],
  [292.578,-243.812,0,0,-0.137],
  [-53.814,-393.152,0,0,-0.179],
  [53.269,-392.784,0,0,-0.188],
  [53.27,-408.721,0.964,0.081,-0.068],
  [52.41,-366.216,0,0,-0.261],
  [-54.93,-366.682,0,0,-0.251],
  [29.24,-399.51,0,0,-0.336],
  [-65.154,-412.797,0,0.023,-0.111],
  [-29.761,-383.436,0,3.141592653589793,-0.126],
  [-29.272,-406.29,0,0,-0.287],
  [41.91,-361.18,0,-1.931,-0.155],
  [-44.638,-354.484,0,1.5708,-0.151],
  [65.013,-412.265,0,0,-0.116],
  [45.122,-362.21,0,-.562,-.181],
  [-36.463,-366.312,0,.119,-.155],
  [78.38,138.73,0,0,-.153],[-78.38,138.73,0,0,-.153],
  [78.38,3.91,0,0,-.156],[-78.38,3.91,0,0,-.156],
  [-95.4,-223.2,0,0,-.2]
]
export const walkable=id=>Number.isInteger(id)&&!!landings[id]
// In a side court, keep next / previous on the same itinerary, so a walk
// from the garden does not jump across the city to the Meridian Gate.
export const walks=[[...Array(12).keys()],[12,27,26,13,25,28,24],[29,14,63,65,31,32,66,64,15,30],
  [33,42,17,18,23,34,41,16],[38,20,47,19,67,40],[35,36,37,21,22,48,39],
  [46,44,56,62,59,53,49,43,55,57,45,54,60,51,50,52,61,58]]
export function nextWalk(id,by){
  const s=walks.find(stops=>stops.includes(id))
  return s?s[(s.indexOf(id)+by+s.length)%s.length]:0
}
const floorMats=new Set([M.stone,M.marble,M.floor,M.wall,M.pave,M.stair,M.cloud,M.carving,M.grass,M.pebble])
// Make a small collision grid on demand using stable, low-detail geometry.
// This deliberately excludes leaves, shadows, decoration and the water planes.
// A cell stores numbers only. It never keeps GPU resources alive.
class Floors extends Footing{
  constructor(world){super();this.world=world;this.tiles=new Map()}
  get(x,z){
    const a=Math.floor(x/size),b=Math.floor(z/size),key=a*2048+b
    if(this.tiles.has(key))return this.tiles.get(key)
    const X=a*size-1,Z=b*size-1,R=X+size+2,F=Z+size+2
    const floors=[],walls=[]
    for(const obj of this.world.items){
      if(obj.spout||obj.distant||obj.x+obj.r<X||obj.x-obj.r>R||obj.z+obj.r<Z||obj.z-obj.r>F)continue
      const mesh=this.world.mesh(obj,0),[x0,y0,z0,x1,y1,z1]=mesh.bounds
      if(x1<X||x0>R||z1<Z||z0>F||y1<-.05||y0>14)continue
      if(obj.courtBarriers)for(const p of mesh.pieces){
        // Modelled separately for streaming, but their footprints are
        // solid even before the heavy bronze or its ornament is loaded.
        const stove=p.name==='天一门青铜香炉',guard=p.name==='獬豸护栏'
        if(!stove&&!guard&&p.name!=='天一门八方石座')continue
        const edge=guard?[[.98,1.225],[-.98,1.225],[-.98,-1.225],[.98,-1.225]]:
          Array.from({length:stove?16:8},(_,j)=>{
            const a=stove?j*TAU/16:(j+.5)*TAU/8,r=stove?.708:.764
            return [Math.sin(a)*r,Math.cos(a)*r]
          })
        edge.forEach(([x,z],j)=>{
           let [u,v]=edge[(j+1)%edge.length]
           walls.push({minX:p.x+Math.min(x,u),maxX:p.x+Math.max(x,u),
             minZ:p.z+Math.min(z,v),maxZ:p.z+Math.max(z,v),bottom:0,top:stove?4.1:1.012,
             line:[p.x+x,p.z+z,u-x,v-z]})
        })
      }
      const p=mesh.data,bytes=new Uint8Array(p.buffer,p.byteOffset,p.byteLength)
      const index=mesh.index,count=index?index.length:p.length/7
      for(let j=0;j<count;j+=3){
        const base=vertexBase(index,j),i=(index?base+index[j]:j)*7
        const t=bytes[i*4+23]
        if(t===M.water||t===M.needles||t===M.foliage||t===M.willow||t===M.leaf)continue
        const second=index?(base+index[j+1])*7:i+7,third=index?(base+index[j+2])*7:i+14
        const a=p[i],b=p[i+2],c=p[second],d=p[second+2],u=p[third],v=p[third+2]
        const minX=Math.min(a,c,u),maxX=Math.max(a,c,u),minZ=Math.min(b,d,v),maxZ=Math.max(b,d,v)
        if(maxX<X||minX>R||maxZ<Z||minZ>F)continue
        const h=p[i+1],k=p[second+1],l=p[third+1],bottom=Math.min(h,k,l),top=Math.max(h,k,l)
        if(bottom>14||top<-.05)continue
        const A=c-a,B=d-b,C=u-a,D=v-b,det=A*D-B*C
        const m=k-h,n=l-h,up=det*det,side=(B*n-D*m)**2+(A*n-C*m)**2
        if(up>side*.57&&up>1e-12&&floorMats.has(t)){
          floors.push({minX,maxX,minZ,maxZ,a,b,h,A:A/det,B:B/det,C:C/det,D:D/det,m,n})
        }else if(up<side*.34&&top>.31){
          const legs=[[a,b,A,B],[a,b,C,D],[c,d,u-c,v-d]]
          const len=([,,x,z])=>x*x+z*z
          let L=legs[0]
          for(let j=1;j<3;j++)if(len(legs[j])>len(L))L=legs[j]
          if(len(L)>.00001)walls.push({minX,maxX,minZ,maxZ,bottom,top,line:L})
        }
      }
    }
    if(this.tiles.size>=40)this.tiles.delete(this.tiles.keys().next().value)
    const block={floors,walls}
    this.tiles.set(key,block)
    return block
  }
}
export class Pedestrian extends Stride{
  constructor(world){super();this.map=new Floors(world);this.active=false}
  start(id){
    if(!walkable(id))return false
    const [x,z,h,yaw,pitch]=landings[id]
    const y=this.map.support(x,z,h)
    if(y===undefined)return false
    Object.assign(this,{id,x,y,z,yaw,pitch,displayY:y,active:true,scale:1,metres:0})
    return true
  }
  turn(dx,dy){
    this.yaw=(this.yaw-dx)%TAU
    this.pitch=clamp(this.pitch+dy,-1.21,1.10)
  }
  zoom(f){this.scale=clamp(this.scale/f,.83,2.5)}
  state(w,h){
    const ar=w/h,yaw=this.yaw,pitch=this.pitch
    const lens=(ar<.81?.549:Math.max(.697,ar*.504))*this.scale
    const dist=26,fwd=dist*Math.cos(pitch)
    const x=this.x-fwd*Math.sin(yaw),z=this.z-fwd*Math.cos(yaw),y=this.displayY+1.65-dist*Math.sin(pitch)
    return {x,y,z,yaw,pitch,span:dist/lens,lens,vp:.48,dof:0,walking:true,place:this.id}
  }
}
