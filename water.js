// A river reflection can only contribute at pixels of material 14.
// Project *possible* water in the current camera, including every ground
// opening, fountain and fish pool. This is conservative even behind walls
// or in an opaque courtyard. Never use a previous frame's visibility.
import {viewTest} from './visibility.js'

const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]
const tests=[v=>v[2]-.004,v=>v[0],v=>v[2]-v[0],v=>v[1],v=>v[2]-v[1]]
function clip(loop,t){
  const out=[]
  let a=loop[loop.length-1],u=t(a)
  for(const b of loop){
    const v=t(b)
    if((u<0)!==(v<0)){
      const k=u/(u-v)
      out.push([a[0]+k*(b[0]-a[0]),a[1]+k*(b[1]-a[1]),a[2]+k*(b[2]-a[2])])
    }
    if(v>=0)out.push(b)
    a=b;u=v
  }
  return out
}
export function waterWindows(cam,visible,w,h){
  const {eye,a,b,c,lens,aspect,vp}=cam
  // Close to the ground the eye can be inside the near clip margin.
  // An out-of-town camera may see the underside. Keep both unrestricted.
  if(eye[1]<Math.max(.42,cam.dist*.00425*4*(1+aspect/lens))||
     Math.abs(eye[0])>448||Math.abs(eye[2])>552)return
  const screen=viewTest(cam),out=[]
  // Include the water shader's maximum wave offset, its clamp at
  // the screen edges, and two bilinear-filter texels in each direction.
  const padX=.012+2/w,padY=.023+2/h
  function add(q){
    if(!screen(q))return
    const flat=q[1]===q[4],points=[]
    for(let i=0;i<(flat?4:8);i++){
      const x=q[i&1?3:0]-eye[0],y=q[i&4?4:1]-eye[1],z=q[i&2?5:2]-eye[2]
      const d=-x*c[0]-y*c[1]-z*c[2]
      points.push([d*.5+(a[0]*x+a[2]*z)*lens/aspect,d*(1-vp)+(x*b[0]+y*b[1]+z*b[2])*lens,d])
    }
    let l=1,r=0,bottom=1,top=0
    for(let i=0;i<(flat?1:6);i++){
      let loop=faces[i].map(k=>points[k])
      for(const t of tests){
        loop=clip(loop,t)
        if(!loop.length)break
      }
      for(const [x,y,d] of loop){
        l=Math.min(l,x/d);r=Math.max(r,x/d);bottom=Math.min(bottom,y/d);top=Math.max(top,y/d)
      }
    }
    if(l>r||bottom>top)return
    l=Math.max(0,l-padX);r=Math.min(1,r+padX)
    bottom=Math.max(0,bottom-padY);top=Math.min(1,top+padY)
    if(!out.some(t=>t[0]<=l&&t[1]<=bottom&&t[2]>=r&&t[3]>=top))out.push([l,bottom,r,top])
  }
  for(const m of visible){
    if(!m.water)continue
    if(m.geo.openings){for(const q of m.geo.openings)add(q)}
    else add(m.water)
  }
  return out
}
export function reflectedTest(cam,level,windows){
  if(!windows)return viewTest(cam,level)
  const filters=windows.map(q=>viewTest(cam,level,q))
  if(filters.length===1)return filters[0]
  return box=>{
    for(const keep of filters)if(keep(box))return true
    return false
  }
}
