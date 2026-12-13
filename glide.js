// One drag model for the lightweight entrance and the main 3D camera.
// Right, up and backward span an orthonormal frame in world space.
// A gesture retains the same physical point, including in an oblique view.
const {sin,cos,atan2,hypot,max,min,PI}=Math
export const clamp=(x,a,b)=>min(b,max(a,x))
export const pair=(one,two=one)=>{
 const dx=two[0]-one[0],dy=two[1]-one[1]
 return [(one[0]+two[0])/2,(one[1]+two[1])/2,hypot(dx,dy),atan2(dy,dx)]
}
export const angleDelta=(a,b)=>atan2(sin(b-a),cos(b-a))
// The eye stays just inside each opaque lining. These six limits come from
// scene.camera's interior tests with 0.11 metres of near-plane clearance.
// Keeping only the intervals lets the compact viewer use exactly the same
// floor, ceiling and wall limits without fetching the anchor registry.
export const rooms={
  3:[-24.44,24.44,8.64,18.9,77.6,101.44],
  4:[-7.65,7.65,9.34,15.96,17.53,32.83],
  5:[-20.52,20.52,8.99,16.23,-40.5,-26.46],
  7:[-17.97,17.97,3.44,9.99,-234.15,-219.73],
  8:[-6.64,6.64,3.44,9.92,-270.7,-257.42],
  19:[-126.53,-91.83,1.67,6.67,-193.92,-183.22],
  21:[274.02,311.22,2.39,8.69,-201.64,-188.36],
  40:[-158.57,-143.71,1.39,6.61,-294.55,-287.31]
}
export function confine(s,id){
 const room=rooms[id]
 if(!room)return false
 s.pitch=clamp(s.pitch,-1.535,PI*.499994)
 const d=s.lens*s.span,t=d*cos(s.pitch)
 let clipped=false
 function limit(axis,offset,i){
   const value=s[axis]+offset
   const diff=clamp(value,room[i],room[i+1])-value
   if(diff){s[axis]+=diff;clipped=true}
 }
 limit('x',t*sin(s.yaw),0)
 limit('y',d*sin(s.pitch),2)
 limit('z',t*cos(s.yaw),4)
 return clipped
}
// Keyboard displacements are expressed in fractions of the visible height.
export function slide(s,right,up){
 const a=cos(s.yaw),b=sin(s.yaw),m=cos(s.pitch),n=sin(s.pitch)
 s.x+=s.span*(a*right-b*n*up)
 s.y+=s.span*m*up
 s.z-=s.span*(b*right+a*n*up)
 s.dof=0
}
function frame(s,w,h,x,y){
 const a=cos(s.yaw),b=sin(s.yaw),m=cos(s.pitch),n=sin(s.pitch)
 const d=s.span*s.lens,fx=(x-w/2)/(s.lens*h),fy=(h*s.vp-y)/(s.lens*h)
 const u=b*m,v=a*m
 return {d,u,v,n,X:s.x+d*u,Y:s.y+d*n,Z:s.z+d*v,
   rx:fx*a-fy*b*n-u,ry:fy*m-n,rz:-fx*b-fy*a*n-v}
}
// Seed once, on the first real motion. Avoid exact mesh tests on every
// pointermove, especially for a high-resolution relief or carved inscription.
export function grab(s,w,h,x,y,distance,inside=false){
 const c=frame(s,w,h,x,y)
 const surface=distance>max(.135,c.d*.046)&&distance<c.d*3.75
 const onMap=!inside&&s.pitch>.547&&c.ry<-.212
 let d=surface?distance:c.d
 if(!surface&&onMap)d=clamp((c.Y-s.y)/-c.ry,c.d*.32,c.d*2.41)
 const X=c.X+c.rx*d,Y=c.Y+c.ry*d,Z=c.Z+c.rz*d
 return {X,Y,Z,d,onMap}
}
// Given an anchor and a new pixel, reconstruct the eye, then the target.
// At street level translate in the picture plane. On the plan keep the
// eye at a fixed elevation while dragging a horizontal ground surface.
export function track(s,grip,w,h,x,y,factor=1,twist=0,lo=.33,hi=5350,room=0){
 const {X,Y,Z}=grip
 const before=s.y+(s.lens*s.span)*sin(s.pitch)
 // A panorama can start wider than the zoom-out bound. A pure drag or
 // twist must not crop it, and zooming in must still be possible.
 let k=clamp(factor,min(1,max(lo/s.span,.125/grip.d)),max(1,hi/s.span))
 if(k!==1&&rooms[room]){
   // A wheel zoom moves along one ray. Stop the *scale* when the eye
   // meets a wall, leaving no overshoot to undo on the reverse gesture.
   const r=rooms[room],p=frame(s,w,h,x,y)
   const cap=(eye,point,i)=>{
     const v=eye-point
     if(v>0)k=clamp(k,min(1,(r[i]-point)/v),max(1,(r[i+1]-point)/v))
     if(v<0)k=clamp(k,min(1,(r[i+1]-point)/v),max(1,(r[i]-point)/v))
   }
   cap(p.X,X,0);cap(p.Y,Y,2);cap(p.Z,Z,4)
 }
 const span=s.span*=k
 if(twist)s.yaw=(s.yaw+twist)%(2*PI)
 if(!room&&span>164&&factor>1)s.pitch=max(s.pitch,.004+clamp((span-168)/880,0,.81))
 const c=frame(s,w,h,x,y)
 let d=grip.d*k
 if(grip.onMap){
   // Avoid a singularity when a finger moves through the horizon.
   if(c.ry<-.146)d=clamp((before-Y)*k/-c.ry,d*.785,d*1.22)
   else grip.onMap=false
 }
 s.x=X-d*c.rx-c.d*c.u
 s.y=Y-d*c.ry-c.d*c.n
 s.z=Z-d*c.rz-c.d*c.v
 grip.d=d
 s.dof=0
}

