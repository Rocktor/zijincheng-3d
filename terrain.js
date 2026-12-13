import {C,M,TAU,sides,clamp,norm,rng,lerp} from './geometry.js'
import {cutPond,pond} from './library-plan.js'
import {rail} from './stone.js'
const PI=Math.PI
export const waterY=-1.04
// A shallow, paved deck over an arched stone barrel. Both faces are open below.
function arch(g,width,length,high,ornate){
  const l=g.level,N=ornate?(l?24:10):8,H=high?1.19:.68
  const deckZ=t=>length*(t-.5),top=t=>.123+Math.sin(t*PI)*H
  const hole=t=>waterY-.63+Math.sqrt(Math.max(0,1-((t-.5)/.27)**2))*(H+1.15)
  const point=(x,t,h=0)=>[x,top(t)+h,deckZ(t)]
  for(let i=0;i<N;i++){
    const t=i/N,u=(i+1)/N
    const a=point(-width/2,t),b=point(width/2,t),c=point(width/2,u),d=point(-width/2,u)
    const slope=norm([0,deckZ(u)-deckZ(t),top(t)-top(u)])
    g.quad(a,b,c,d,C.marble,M.marble,[0,t*length/3,width/3,u*length/3],1,slope)
    const U=t*length/1.82,V=u*length/1.82
    for(const dir of sides){
      const x=dir*width/2,A=point(x,t),B=point(x,u),C0=[x,hole(u),deckZ(u)],D=[x,hole(t),deckZ(t)]
      g.quad(A,B,C0,D,0xe0d5bc,M.stone,[U,0,V,1.23],.9,[dir,0,0])
      if(l){
        const P=[x+dir*.022,hole(u)+.29,deckZ(u)],Q=[x+dir*.022,hole(t)+.29,deckZ(t)]
        g.quad(Q,P,C0,D,0xbbb6ab,M.marble,[.06,0,.84,1],1,[dir,0,0])
        g.quad(point(x+.05*dir,t),point(x+.05*dir,u),point(x+.05*dir,u,-.214),point(x+.05*dir,t,-.214),C.marble,M.marble,[U,0,V,.5],1,[dir,0,0])
      }
    }
    g.quad([a[0],hole(t),a[2]],[b[0],hole(t),a[2]],[c[0],hole(u),c[2]],[d[0],hole(u),d[2]],0xb7af99,M.wall,[0,U,width/2,V],.66,[0,-1,0])
  }
  const n=ornate?Math.round(length/2.18):5
  for(const dir of sides){
    for(let j=0;j<n;j++){
      const x=(width/2-.21)*dir
      rail(g,point(x,j/n),point(x,(j+1)/n),{s:ornate?1.035:.87,gap:3.2,skip:j!==n-1})
    }
    if(ornate&&l){
      for(const edge of sides){
        const z=edge*length/2
        g.box(dir*(width/2-.22),.17,z,.66,.46,.65,C.marble,M.cloud)
        g.box(dir*(width/2-.22),.63,z,.42,.81,.41,C.marble,M.carving)
        g.oval(dir*(width/2-.22),1.565,z,.23,.254,.216,C.marble,M.rail,9)
      }
    }
  }
}
export function terrain(world,p){
  const base=cutPond(p.ground)
  const drives=p.roads.filter(([,id])=>id!==41444031&&id!==685378541)
  const site=world.add('宫城基址',0,0,835,-1,g=>{
    // The ground is perforated by actual river polygons, not painted water.
    g.plane(base,0,0xd7cfc3,M.pave,3.35)
    for(const [wood,tris] of p.gardens)g.plane(tris,.039,wood?0x75895c:0x92aa6c,M.grass,2.3)
    for(const [tris] of drives)g.plane(tris,.064,0xeee7d8,M.marble,3.65)
    for(const dir of sides){
      g.box(0,.088,dir*486,778,0,9.8,0xbeb6a6,M.pave,3.3)
      g.box(dir*383,.076,0,11.41,0,949,0xbeb7aa,M.pave,3.3)
    }
    // Water outside the wall is 52 m wide. Leave a land tongue at the Meridian Gate.
    g.box(0,waterY,0,897,0,1105,0x598485,M.water,12)
    g.box(0,-2.99,0,899,1.72,1107,0x4f514b,M.stone,6.4)
    g.box(0,-5.7,0,899.6,2.72,1107.63,0x3e3930,M.plaster,6.8)
    g.box(0,-5.7,0,900.4,.475,1108.4,0x957a48,M.bronze,4.3)
    for(let a of sides){
      g.box(a*447.68,waterY-.09,0,2.23,1.21,1105.2,0xaba391,M.stone,2.8)
      g.box(0,waterY-.13,a*551.73,896.9,1.26,2.24,0xb3a794,M.stone,2.82)
      g.box(a*396.55,waterY-.16,0,.64,1.36,1001.47,0xb4a897,M.stone,3.26)
      g.box(0,waterY-.12,a*500.57,793,.172-waterY,.64,0xb4a798,M.stone,3.26)
    }
    g.box(0,-1.33,538,176,1.367,75.95,0xcac1b1,M.pave,3.7)
    g.box(0,-1.23,-525.61,35.8,1.27,61.92,0xcbbfab,M.pave,3.85)
    for(let a of sides)g.box(a*422,-1.29,a>0?349.08:346.45,60,1.328,27.7,0xc9c2b4,M.pave,3.84)
  },{detail:0,cast:false,y:0})
  // Every visible ray to the buried river plane crosses a ground hole
  // first. Keep conservative boxes for these holes and the outer moat.
  // Unknown footprints retain the unrestricted reflection path.
  const ring=p.ground[0]?.[0]
  if(ring?.length>=4&&ring[0][0]===ring[1][0]&&ring[1][1]===ring[2][1]&&
     ring[2][0]===ring[3][0]&&ring[3][1]===ring[0][1]&&p.water?.length){
    const [x,z]=ring[0],[X,Z]=ring[2],dx=449,dz=553
    if(x<X&&z<Z){
      site.openings=[[-dx,0,-dz,x+.08,0,dz],[X-.08,0,-dz,dx,0,dz],
        [x,0,-dz,X,0,z+.08],[x,0,Z-.08,X,0,dz],
        [pond.x-pond.a-.2,0,pond.z-pond.b-.2,pond.x+pond.a+.2,0,pond.z+pond.b+.2]]
      for(const [poly] of p.water){
        const a=poly.map(t=>t[0]),b=poly.map(t=>t[1])
        site.openings.push([Math.min(...a)-.2,0,Math.min(...b)-.2,Math.max(...a)+.2,0,Math.max(...b)+.2])
      }
    }
  }
  // Stone edges, inner canals at the same water datum as the moat.
  for(let arr of p.bank){
    const X=arr.map(([x])=>x),Z=arr.map(([x,z])=>z)
    const x=(Math.max(...X)+Math.min(...X))/2,z=(Math.max(...Z)+Math.min(...Z))/2
    const main=Math.min(...X)<0&&Math.max(...X)>0
    world.add('内金水河',x,z,Math.hypot(Math.max(...X)-x,Math.max(...Z)-z)+5,main?1:-1,g=>{
      for(let i=1;i<arr.length;i++){
        const a=arr[i-1],b=arr[i]
        if(Math.hypot(a[0]-b[0],a[1]-b[1])<.09)continue
        g.wallSegment(...a,...b,w=>{
          g.box(0,-1.46,0,w+.08,1.58,.6,0xb7ae9c,M.stone,2.03)
          g.box(0,.107,0,w+.04,.142,.715,0xe1d9c7,M.marble,2.11)
        })
        const nearBridge=a[0]>-180&&a[0]<-128&&a[1]>312&&a[1]<334
        if(!main&&!nearBridge)continue
        let ranges=[[0,1]]
        for(const [cx,cz,w] of (a[0]<-180&&a[1]>347&&a[1]<373?[[-221.69,364,22.418]]:nearBridge?[[-154.155,318.331,8.644]]:spans)){
          const dx=b[0]-a[0]
          if(Math.abs(dx)<.005)continue
          let u=(cx-w/2+.12-a[0])/dx,v=(cx+w/2-.12-a[0])/dx
          if(u>v)[u,v]=[v,u]
          ranges=ranges.flatMap(([l,r])=>v<=l||u>=r?[[l,r]]:[[l,u],[v,r]].filter(([s,t])=>t-s>.001))
        }
        for(let [l,r] of ranges){
          const [X,Z]=lerp(a,b,l),[U,V]=lerp(a,b,r)
          if(Math.hypot(U-X,V-Z)>.23)
            rail(g,[X,.248,Z],[U,.248,V],{s:.8,gap:3,skip:1})
        }
      }
    },{detail:2,range:.7,y:0})
  }
  for(const [x,z,w,d,a,key] of p.bridges)if(key!==685378542)world.add('石桥',x,z,w+2,-1,g=>g.at(x,0,z,a-PI/2,()=>arch(g,d,w,false,false)),{detail:1})
  for(const [x,z,w,d,a] of spans)world.add('内金水桥',x,z,14,1,g=>g.at(x,0,z,a,()=>arch(g,w,d,x===0,true)),{y:1})
  world.add('中轴御道',0,47,535,-1,g=>{
    const path=(x,z,X,Z,w,unit=3.61,c=0xe8dfd1,m=M.marble)=>{
      g.wallSegment(x,z,X,Z,l=>{
        g.box(0,.058,0,l,.035,w,c,m,unit)
        for(let dir of sides)g.box(0,.061,dir*(w*.5-.069),l,.043,.144,0xdcd1ba,M.stone,1.93)
      })
    }
    for(let [a,b,w] of [[574,483,11.62],[454,411,9.61],[388,328,9.62],[280,177,10.55],[-80,-111,11.36],[-142,-192,9.43],[-319,-336,7.38],[-337,-417,4.2],[-427,-457,5.71]]){
      path(0,a,0,b,w,4.4)
    }
    for(let v of sides){
      for(let x of [14,30.41]){
        path(v*x,411.31,v*(x<17?14:50),454.81,x<17?6.7:5.6)
        path(v*x,389.41,v*(x<17?14:64),315.76,x<17?6.71:5.55)
      }
      for(let z of [176.9,272.66,348.86,-89.26])path(v*5.3,z,v*104.6,z,6.93,4.4,0xdad3c6)
      path(v*70,285,v*70,147,5.41,4.3,0xcec5b2)
      path(v*24.41,-338.5,v*24.41,-415,2.94,2.81,0xe6d6bf,M.pebble)
      path(v*2.1,-381,v*60.1,-381,3.38,3.58,0xd3bf9e,M.pebble)
    }
  },{detail:0,cast:false,y:.11})
}
export const spans=[[-30.38,398.96,6.9,21.83,.016],[-14.08,399.73,7.62,22.49,0],[0,399.77,7.87,22.92,0],[13.84,400.33,7.12,22.38,0],[30.33,399.23,6.87,20.75,-.01]]
