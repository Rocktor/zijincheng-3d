// Identical stepping, floor selection and wall radius from the first
// interactive frame through the full site. No additional texture requests.
import {clamp} from './geometry.js'
export const cellSize=12
const radius=.245
const distance=(x,z,a,b,u,v)=>{
  const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1)
  return (x-a-t*u)**2+(z-b-t*v)**2
}

export class Footing{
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
export class Stride{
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
}

// An exact, bounded section of the current model. The source map has
// per-cell item order, so the cache preserves those lists without merging
// triangles from neighbouring cells. Never infer a floor beyond the cache.
export function localWalker(origin,encoded){
  const [x,y,z,yaw]=origin
  const [rx,rz,range,rows,tiles]=JSON.parse(encoded)
  const shapes=rows.map(([minX,maxX,minZ,maxZ,a,b,h,A,B,C,D,m,n])=>A==null?
    {minX,maxX,minZ,maxZ,bottom:a,top:b,line:h}:{minX,maxX,minZ,maxZ,a,b,h,A,B,C,D,m,n})
  const cells=new Map(tiles.map(([key,f,w])=>[key,{floors:f.map(i=>shapes[i]),walls:w.map(i=>shapes[i])}]))
  const map=new Footing()
  map.get=(u,v)=>cells.get(Math.floor(u/cellSize)*2048+Math.floor(v/cellSize))||{floors:[],walls:[]}
  const stepper=Object.assign(new Stride(),{x,y,z,yaw,metres:0,displayY:y,rx,rz})
  stepper.map={support(u,v,h){
    if(Math.abs(x-u)>rx||Math.abs(z-v)>rz)return
    const next=map.support(u,v,h)
    if(next!==undefined&&Math.abs(next-y)<=range)return next
  }}
  if(stepper.map.support(x,z,y)!==y)throw Error('入口地面不同步')
  return stepper
}
