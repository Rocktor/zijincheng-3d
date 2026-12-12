// Shenwumen. DPM Journal 2013/1, pp. 27–29, tables 1–2, fig. 3.
// The front in the plan is SOUTH. Local +Z faces out (north), +X west.
// In each row below, measurements run west to east, then south to north.
export const feet11={
 south:[2.850,6.500,6.650,9.740,6.630,6.490,2.880],
 north:[2.840,6.495,6.650,9.770,6.620,6.505,2.830],
 west:[2.820,12.250,2.890],east:[2.840,12.285,2.840]
}
// Column heads are averages from table 2. They cannot be substituted
// for foot measurements. The roof plates above use this regular network.
export const head11={
 n:[2.858,6.520,6.650,9.492,6.650,6.520,2.858],
 m:[2.858,12.020,2.858]
}
function centred(row){
 let x=-row.reduce((a,b)=>a+b,0)/2
 return [x,...row.map(d=>x+=d)]
}
const a=centred(feet11.south).reverse().map(x=>-x)
const b=centred(feet11.north).reverse().map(x=>-x)
const c=centred(feet11.east),d=centred(feet11.west)
const u=centred(head11.n),v=centred(head11.m)
const mix=(a,b,t)=>a+(b-a)*t
// Interpolate the inner column bases between the measured outside rows.
// The common origin is the centre of the footprint, not a geodetic point.
export function post11(i,j){
 const x=mix(a[i],b[i],(v[j]-v[0])/(v.at(-1)-v[0]))
 const z=mix(c[j],d[j],(u[i]-u[0])/(u.at(-1)-u[0]))
 const col=Math.min(i,7-i)
 return {x,z,topX:u[i],topZ:v[j],height:[6.230,6.220,6.200,6.180][col]}
}
export function shenPost(g,x,z,role,y,detail,post,col){
 const i=u.findIndex(k=>Math.abs(x-k)<.001)
 const j=v.findIndex(k=>Math.abs(z-k)<.001)
 if(i<0||j<0)throw Error('Shenwu column not on plan')
 const p=post11(i,j),from=g.n
 const r=role==='eave'?.3325:.375
 post(g,x,z,y,p.height,r,detail,col)
 // Use the actual measured offset at the stone base and blend the
 // inclination up the timber only. Works in plan and in the full scene.
 const [X,Y,Z,C,S]=g.tr,dx=p.x-x,dz=p.z-z
 for(let k=from;k<g.n;k+=7){
   const t=Math.max(0,Math.min(1,(p.height-(g.data[k+1]-Y-y))/(p.height-r*.73)))
   g.data[k]+=(C*dx-S*dz)*t
   g.data[k+2]+=(S*dx+C*dz)*t
 }
}
