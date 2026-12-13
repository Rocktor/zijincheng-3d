// Exact second-stage culling on the mesh bounds, after the cheap sphere
// test. Keep a small guard band for curved tiles and shadow filtering.
// Never reuse the direct camera frustum in a reflection or shadow pass.
export function viewTest(cam,mirror,region){
  const {vp,lens,aspect}=cam
  let {eye,a,b,c}=cam
  if(mirror!==undefined){
    const reflect=p=>[p[0],-p[1],p[2]]
    eye=[eye[0],2*mirror-eye[1],eye[2]]
    a=reflect(a);b=reflect(b);c=reflect(c)
  }
  const plane=(axis,dir,limit)=>{
    const x=dir*axis[0]+limit*c[0],y=dir*axis[1]+limit*c[1],z=dir*axis[2]+limit*c[2]
    return [x,y,z,x*eye[0]+y*eye[1]+z*eye[2]+.18*(Math.abs(x)+Math.abs(y)+Math.abs(z))]
  }
  const [left,bottom,right,top]=region||[0,0,1,1]
  const planes=[plane(a,1,(right-.499)*aspect/lens),plane(a,-1,(.501-left)*aspect/lens),
    plane(b,1,(vp+top-.999)/lens),plane(b,-1,(1.001-vp-bottom)/lens),plane(c,1,0)]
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
  if(mirror===undefined&&eye[2]<-30.9&&eye[2]>-55&&Math.abs(eye[0]-294.47)<22){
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

// Hide distant geometry before a mesh is built. A narrow shot of a door
// or a tablet can otherwise load several invisible courts behind it.
// A blocker is an inset of an actual opaque hall, never an open gate.
// Object spheres are conservatively clipped to the projected screen at
// the depth of that blocker. Keep all possible day and dusk sun casters.
export function concealment(cam,blocks){
 const {eye,c,a,b,vp,aspect,lens}=cam
 if(cam.span>88||cam.courtInterior||cam.lining||cam.wet)return
 const axis=Math.abs(c[0])>Math.abs(c[2])?0:2,side=2-axis
 const dir=c[axis]<0?1:-1
 let left=Infinity,right=-Infinity,top=-Infinity,base=Infinity
 for(const i of [-.51,.51])for(const j of [vp+.011,vp-1.011]){
   const d=k=>(a[k]*i*aspect+b[k]*j)/lens-c[k]
   const z=d(axis)*dir
   if(z<=.044)return
   const u=d(side)/z,v=d(1)/z
   left=Math.min(left,u);right=Math.max(right,u)
   top=Math.max(top,v);base=Math.min(base,v)
 }
 const X=eye[side],Y=eye[1],Z=eye[axis]
 const test=[]
 for(const slab of blocks){
   const [x,y,z,w,h,t]=slab
   const depth=(slab[axis]-Z)*dir-slab[axis+3]
   if(depth<.38||depth>61)continue
   const C=slab[side]-X,Q=slab[side+3]
   if(C-Q>=right*depth||C+Q<=left*depth||y+h-Y<=base*depth||y-h-Y>=top*depth)continue
   const A=(C-Q)/depth,B=(C+Q)/depth,D=(y-h-Y)/depth,E=(y+h-Y)/depth
   // A depth margin accounts for finite slope and penumbra. If a
   // blocker covers the whole viewport, no lateral test is necessary.
   test.push([depth+1.6,A>left?A:-Infinity,B<right?B:Infinity,D>base?D:-Infinity,E<top?E:Infinity])
 }
 if(!test.length)return
 const push=axis===0?(dir<0?2.92:0):(dir>0?1.387:0)
 return obj=>{
   const z=((axis===0?obj.x:obj.z)-Z)*dir
   const r=obj.r*1.151+1.611
   // Include shadows up to the lower stone course. These are maxima
   // of |sun axis| / sun height for both lighting directions.
   const y=Math.max(0,obj.y+r+1.6)
   const lo=z-r-y*push
   if(lo<=0)return false
   const hi=z+r+y*(axis===0?(dir>0?2.92:0):(dir<0?1.387:0))
   const u=(side===0?obj.x:obj.z)-X,v=obj.y-Y
   const leftEdge=u-r-(side===2?1.387*y:0),rightEdge=u+r+(side===0?2.92*y:0)
   const low=v-r-y,high=v+r
   const l=leftEdge/(leftEdge<0?lo:hi),t=rightEdge/(rightEdge<0?hi:lo)
   const b=low/(low<0?lo:hi),a=high/(high<0?hi:lo)
   for(const [m,A,B,D,E] of test)if(lo>m&&l>A&&t<B&&b>D&&a<E)return true
   return false
 }
}
