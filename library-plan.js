// Local frame used for the pavilion threshold, the fish pond and the
// bridge. The centre of the five wide bays is the door axis. The narrow
// stair bay to the west shifts the centre of the roof 1.05 m to the west.
export const library={x:186.51,z:223.82,spans:[2.1,5.632,5.604,8.028,5.604,5.632],
 deck:1.542,depth:14.48,offset:-1.05,lower:7.13,upper:14.046,crown:18.637}
export const pond={x:library.x,z:243.11,a:18.261,b:4.914,step:2.14}
const {x,z,a,b}=pond
const sides=[[0,x-a,1],[0,x+a,-1],[1,z-b,1],[1,z+b,-1]]
// Clip a convex polygon against all four shores. Keep the outer
// fragments. This removes only the triangles physically over the pond,
// including paths that used to span the old surface of the courtyard.
export function cutPond(rings){
 let result=[]
 for(const [v,I] of rings){
   let points=v.slice(),faces=[]
   for(let j=0;j<I.length;j+=3){
     const A=v[I[j]],B=v[I[j+1]],C=v[I[j+2]]
     if(sides.some(([u,h,k])=>(A[u]-h)*k<=0&&(B[u]-h)*k<=0&&(C[u]-h)*k<=0)){
       faces.push(I[j],I[j+1],I[j+2]);continue
     }
     let poly=[A,B,C]
     for(const [u,h,k] of sides){
       if(poly.length<3)break
       const inside=[],outside=[]
       let p=poly.at(-1),d=(p[u]-h)*k
       for(const t of poly){
         const e=(t[u]-h)*k
         if(e*d<0){
           const r=d/(d-e)
           const q=[p[0]+r*(t[0]-p[0]),p[1]+r*(t[1]-p[1])]
           q[u]=h;inside.push(q);outside.push(q)
         }
         if(e>=0)inside.push(t)
         if(e<=0)outside.push(t)
         p=t;d=e
       }
       if(outside.length>=3){
         const n=points.length
         points.push(...outside)
         for(let s=2;s<outside.length;s++)faces.push(n,n+s-1,n+s)
       }
       poly=inside
     }
   }
   if(faces.length)result.push([points,faces])
 }
 return result
}
