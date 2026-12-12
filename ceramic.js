import {M,TAU,norm,add,sub,cross,mul} from './geometry.js'
// Model a piece of fired clay along a curved centre line. Each section specifies
// centre xyz, breadth in the profile and optional breadth across the piece.
// Parallel transport keeps the profile on a swept horn or lock of hair continuous.
export const amber=0xe9a645,honey=0xf7ba56,sunlit=0xffce70,clay=0xd48c35,groove=0x945124,cavity=0x573120
const sample=(a,b,c,d,t)=>b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(3*(v-c[i])+d[i]-a[i]))))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function sculpt(g,s,l,material=M.enamel){
  const fine=l>=2,ultra=l>=3
  const point=a=>mul(a,s)
  function sweep(rows,col=amber,n=ultra?14:fine?10:6,steps=fine?2:1,axis=[0,0,1],occlusion=1){
    const pts=[]
    rows=rows.map(([x,y,z,r,t=r])=>[x,y,z,r,t])
    for(let i=0;i<rows.length-1;i++){
      pts.push(rows[i])
      for(let j=1;j<steps;j++)pts.push(sample(rows[i-1]||rows[i],rows[i],rows[i+1],rows[i+2]||rows[i+1],j/steps))
    }
    pts.push(rows.at(-1))
    let u=axis
    const sections=pts.map((p,i)=>{
      const forward=norm(sub(pts[i+1]||p,pts[i-1]||p))
      if(Math.abs(dot(u,forward))>.984)u=Math.abs(forward[1])>.85?[1,0,0]:[0,1,0]
      const v=norm(cross(u,forward));u=norm(cross(forward,v))
      const start=point(p)
      const ring=[]
      for(let j=0;j<n;j++){
        const a=j*TAU/n
        ring.push(add(start,add(mul(v,Math.cos(a)*Math.max(.00008,p[3])*s),mul(u,Math.sin(a)*Math.max(.00008,p[4])*s))))
      }
      return ring
    })
    let last,prev
    for(let i=0;i<pts.length;i++){
      const a=sections[i],b=sections[i+1]||a,c=sections[i-1]||a
      const ns=a.map((p,j)=>{
        let dir=norm(cross(sub(a[(j+1)%n],a[(j+n-1)%n]),sub(b[j],c[j])))
        if(dot(dir,sub(p,point(pts[i])))<0)dir=mul(dir,-1)
        return dir
      })
      if(i)for(let j=0;j<n;j++){
        const k=(j+1)%n
        g.quad(last[j],last[k],a[k],a[j],col,material,[j/n,(i-1)/pts.length,(j+1)/n,i/pts.length],occlusion,[prev[j],prev[k],ns[k],ns[j]])
      }
      last=a;prev=ns
    }
  }
  function bead(x,y,z,rx,ry,rz,col=amber,n=ultra?10:fine?8:5,k=1){g.oval(x*s,y*s,z*s,rx*s,ry*s,rz*s,col,material,n,k)}
  function thread(points,r=.006,col=honey,ends=.22,n=ultra?6:4,step=ultra?2:1){
    sweep(points.map(([x,y,z,w],i)=>[x,y,z,w??(i===0||i===points.length-1?r*ends:r)]),col,n,step)
  }
  function scroll(x,y,z,r,v,w=.006,col=honey,angle=0,sign=1){
    const path=[],steps=ultra?19:fine?12:8
    for(let i=0;i<=steps;i++){
      const f=i/steps,a=angle+f*sign*TAU*1.23
      path.push([x+Math.cos(a)*r*(1-.91*f),y+Math.sin(a)*r*(1-.91*f),v*(z+r*f*.14)])
    }
    thread(path,w,col,.48,ultra?6:4,1)
  }
  return {sweep,bead,thread,scroll,fine,ultra}
}
