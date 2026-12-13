// Common horizontal controls for the four gates, their return walls and
// the open edges of the Three Terraces. These are fits to public views
// and mapped outlines, not a measured timber survey. +Z points south.
export const gateAxis=78.38, gateHalf=11.58, gateEnd=10.92, rampLength=16.94,
  gateFloor=2.71, gateRun=5.64, middleZ=101.61, rearZ=-33.18
export const flanks=['中左门','中右门','后左门','后右门'].map((name,i)=>{
  const side=i%2?-1:1,rear=i>1
  return {id:63+i,sign:65+i,name,side,rear,x:side*gateAxis,z:rear?rearZ:middleZ}
})
// Stair starts (local x, z), not their midpoints. Each short stair
// descends a single tier. Numbers follow the outline order in stone.js.
export const sideFlights=[
 // tier, edge, axis x, axis z, clear width, run
 [2,1,33.3,121.49,3.38,4.23],
 [1,2,41.56,124.4,3.24,4.48],
 [1,3,59.1,110.14,3.82,4.36],
 [0,1,44.5,132.49,4.34,11.12]
]
export const centralFlight={z:30.72,width:6.58,run:24.81}
