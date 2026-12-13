import {M,clamp,TAU} from './geometry.js'

// Ground locations, floor hints and gaze directions, one for each of the twelve stops.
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
  [0,-364,0,0,-.127],
  [0,-534.1,0,Math.PI,-.18]
]
const floorMats=new Set([M.stone,M.marble,M.floor,M.wall,M.pave,M.stair,M.cloud,M.carving,M.grass,M.pebble])
const size=12,radius=.245
const distance=(x,z,a,b,u,v)=>{
  const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1)
  return (x-a-t*u)**2+(z-b-t*v)**2
}
// Make a small collision grid on demand using stable, low-detail geometry.
// This deliberately excludes leaves, shadows, decoration and the water planes.
// A cell stores numbers only. It never keeps GPU resources alive.
class Floors{
  constructor(world){this.world=world;this.tiles=new Map()}
  get(x,z){
    const a=Math.floor(x/size),b=Math.floor(z/size),key=a*2048+b
    if(this.tiles.has(key))return this.tiles.get(key)
    const X=a*size-1,Z=b*size-1,R=X+size+2,F=Z+size+2
    const floors=[],walls=[]
    for(const obj of this.world.items){
      if(obj.spout||obj.distant||obj.x+obj.r<X||obj.x-obj.r>R||obj.z+obj.r<Z||obj.z-obj.r>F)continue
      const mesh=this.world.mesh(obj,0),[x0,y0,z0,x1,y1,z1]=mesh.bounds
      if(x1<X||x0>R||z1<Z||z0>F||y1<-.05||y0>14)continue
      const p=mesh.data,bytes=new Uint8Array(p.buffer,p.byteOffset,p.byteLength)
      for(let i=0;i<p.length;i+=21){
        const t=bytes[i*4+23]
        if(t===M.water||t===M.needles||t===M.foliage||t===M.willow||t===M.leaf)continue
        const a=p[i],b=p[i+2],c=p[i+7],d=p[i+9],u=p[i+14],v=p[i+16]
        const minX=Math.min(a,c,u),maxX=Math.max(a,c,u),minZ=Math.min(b,d,v),maxZ=Math.max(b,d,v)
        if(maxX<X||minX>R||maxZ<Z||minZ>F)continue
        const h=p[i+1],k=p[i+8],l=p[i+15],bottom=Math.min(h,k,l),top=Math.max(h,k,l)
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
  support(x,z,y){
    const {floors,walls}=this.get(x,z)
    let level=-Infinity
    for(const f of floors){
      if(x<f.minX||x>f.maxX||z<f.minZ||z>f.maxZ)continue
      const u=(x-f.a)*f.D-(z-f.b)*f.C,v=(z-f.b)*f.A-(x-f.a)*f.B
      if(u<-.00001||v<-.00001||u+v>1.00001)continue
      const Y=f.h+u*f.m+v*f.n
      if(Y<=y+.385&&Y>level)level=Y
    }
    if(level<y-.411||level<-.02)return
    for(const w of walls){
      if(w.top<level+.40||w.bottom>level+1.84||x<w.minX-radius||x>w.maxX+radius||z<w.minZ-radius||z>w.maxZ+radius)continue
      if(distance(x,z,...w.line)<radius*radius)return
    }
    return level
  }
}
export class Pedestrian{
  constructor(world){this.map=new Floors(world);this.active=false}
  start(id){
    const [x,z,h,yaw,pitch]=landings[id]
    const y=this.map.support(x,z,h)
    if(y===undefined)return false
    Object.assign(this,{id,x,y,z,yaw,pitch,displayY:y,active:true,scale:1,metres:0})
    return true
  }
  step(right,forward,smooth=false){
    const u=Math.cos(this.yaw),v=Math.sin(this.yaw)
    const n=Math.max(1,Math.ceil(Math.hypot(right,forward)/.116))
    const X=(u*right-v*forward)/n,Z=(-v*right-u*forward)/n
    const tryAt=(dx,dz)=>{
      if(Math.abs(dx)+Math.abs(dz)<1e-10)return false
      const x=this.x+dx,z=this.z+dz
      const y=this.map.support(x,z,this.y)
      if(y===undefined)return false
      this.metres+=Math.hypot(dx,dz)
      Object.assign(this,{x,y,z})
      return true
    }
    const from=this.metres
    for(let k=0;k<n;k++)if(!tryAt(X,Z)&&!tryAt(X,0)&&!tryAt(0,Z))break
    if(!smooth)this.displayY=this.y
    return this.metres>from
  }
  // Collision uses the true tread. Only the height of the eye eases over a riser.
  settle(dt){
    const amount=-Math.expm1(-Math.min(.067,dt)/.068)
    this.displayY+=(this.y-this.displayY)*amount
    if(Math.abs(this.y-this.displayY)<.001)this.displayY=this.y
    return this.displayY!==this.y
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
