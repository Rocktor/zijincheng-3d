// Exact second-stage culling on the mesh bounds, after the cheap sphere
// test. Keep a small guard band for curved tiles and shadow filtering.
// Do not use the camera frustum for shadow or reflection passes.
export function viewTest(cam){
  const {eye,a,b,c,vp,lens,aspect}=cam
  const plane=(axis,dir,limit)=>{
    const x=dir*axis[0]+limit*c[0],y=dir*axis[1]+limit*c[1],z=dir*axis[2]+limit*c[2]
    return [x,y,z,x*eye[0]+y*eye[1]+z*eye[2]+.18*(Math.abs(x)+Math.abs(y)+Math.abs(z))]
  }
  const planes=[plane(a,1,.501*aspect/lens),plane(a,-1,.501*aspect/lens),
    plane(b,1,(vp+.001)/lens),plane(b,-1,(1.001-vp)/lens),plane(c,1,0)]
  function intersects(q){
    for(let i=0;i<5;i++){
      const [x,y,z,d]=planes[i]
      if(q[x>0?0:3]*x+q[y>0?1:4]*y+q[z>0?2:5]*z>d)return false
    }
    return true
  }
  // If every corner ray crosses the solid core of the screen, no geometry
  // wholly behind it is visible. Test the actual rays, not a camera ID.
  // A freely orbited, panned or zoomed view can always leave the occluder.
  if(eye[2]<-30.9&&eye[2]>-55&&Math.abs(eye[0]-294.47)<22){
    const atWall=(p,q)=>{
      const x=p*a[0]+q*b[0]-c[0],y=p*a[1]+q*b[1]-c[1],z=p*a[2]+q*b[2]-c[2]
      if(z<=.003)return false
      const d=(-30.5-eye[2])/z
      return Math.abs(eye[0]+x*d-294.47)<14.57&&eye[1]+y*d>.023&&eye[1]+y*d<4.41
    }
    const l=.502*aspect/lens,u=(vp+.002)/lens,v=(vp-1.002)/lens
    if(atWall(l,u)&&atWall(-l,u)&&atWall(l,v)&&atWall(-l,v))
      return q=>q[2]<-30.3&&intersects(q)
  }
  return intersects
}
export function shadowTest(rect,sun){
  const x=-sun[0]/sun[1],z=-sun[2]/sun[1],r=rect[2]*.51+.42
  const a=rect[0]-r,b=rect[0]+r,c=rect[1]-r,d=rect[1]+r
  return q=>q[0]+x*q[x>0?1:4]<b&&q[3]+x*q[x>0?4:1]>a&&
    q[2]+z*q[z>0?1:4]<d&&q[5]+z*q[z>0?4:1]>c
}
