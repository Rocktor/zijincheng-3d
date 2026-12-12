import {C,M,sides,clamp,rng,TAU,lerp,norm} from './geometry.js'
import {cityPortals,vault,cityCoping} from './city-gate.js'
import {fiveMouths,meridianCoping,meridianWing} from './meridian.js'
import {museumTablet} from './inscription.js'
import {hall,plaque} from './halls.js'
import {tower} from './tower.js'
import {towerDepths} from './tower-base.js'
import {rail,deck,stair} from './stone.js'
import {row,walk,partition} from './district.js'
const PI=Math.PI,wall=0xc64d35,cap=0x85817a
// City wall cross-section: 8.62 m at the foot, 6.66 m at the top, 9.9 m high.
function outerWall(g,w){
  const h=9.9,f=8.62/2,r=6.66/2,A=-w*.5,B=w*.5
  for(let u of sides){
    g.quad([A,h,u*r],[B,h,u*r],[B,0,u*f],[A,0,u*f],wall,M.plaster,[0,0,w/6,h/6],1,[0,.099,u*.995])
    g.box(0,0,u*(f-.32),w,1.08,.81,0xb7ab98,M.stone,2.44)
    g.box(0,1.05,u*(f-.32),w,.19,.85,C.shadow,M.marble,2.8)
    const t=u>0?1.03:.8
    g.box(0,h-.21,u*(r-.32),w,t+.21,.82,cap,M.wall,1.86)
    if(u>0){
      const count=Math.round(w/1.61)
      const gap=w/count
      for(let i=0;i<count;i++){
        const x=A+gap*(i+.5)
        g.box(x,h+t,r-.32,gap*.69,.31,.803,0x8c8882,M.wall,1.84)
        if(g.level)g.box(x,h+t+.3,r-.32,gap*.73,.084,.86,0xa4a097,M.stone,2.43)
      }
    }
  }
  g.box(0,h-.185,0,w,.168,6.66,0xa29889,M.pave,2.58)
}
export function walls(world){
  for(let i=0;i<4;i++){
    const d=i%2===0?476.19:372.19,side=i===0||i===3?1:-1
    const intervals=i===0?[[-349,-63],[63,349]]:i===2?[[-349,-25.8],[25.8,349]]:[[-452,side>0?320:323],[side>0?372:375,452]]
    for(let [a,b] of intervals){
      const parts=Math.ceil((b-a)/86)
      for(let j=0;j<parts;j++){
        const w=(b-a)/parts,u=a+(j+.5)*w
        const x=i%2===0?u:i===1?d:-d
        const z=i%2===1?u:i===0?d:-d
        world.add('紫禁城城垣',x,z,w*.54+12,28,g=>g.at(x,0,z,-i*PI/2,()=>outerWall(g,w+.002)),{detail:1})
      }
    }
  }
}
function bastion(g,w,d,h,openings=[],foot=1.2,full=true,city=0){
  const lod=g.level
  function part(a,b){
    const l=b-a,x=(a+b)/2
    if(l<.03)return
    g.box(x,0,0,l,h-.193,d,wall,M.plaster,5.6)
    g.box(x,0,0,l,foot*.73,d+.24,0xbdafa2,M.stone,3.78)
    g.box(x,foot*.73,0,l+.008,foot*.21,d+.54,0xccc1ae,M.marble,4.42)
    if(lod){
      g.box(x,foot*.94,0,l,.111,d+.23,0x993c2e,M.plaster,2.2)
      g.box(x,0,0,l,.26,d+.79,0x948679,M.stone,2.41)
    }
  }
  let t=-w/2
  for(let [x,width,H,open,turn] of openings){
    part(t,x-width/2)
    if(!turn)g.at(x,0,0,0,()=>vault(g,city,width,H,d,h-.193,open))
    t=x+width/2
  }
  part(t,w/2)
  g.box(0,h-.25,0,w+.205,.25,d+.26,cap,M.stone,2.33)
  if(!full)return
  if(city)return cityCoping(g,city,w,h,d)
  meridianCoping(g)
}
function ramp(g,x,z,rot,d,h,length){
  g.at(x,0,z,rot,()=>{
    for(let v of sides){
      g.tri([0,h,d*.5*v],[length,.04,d*.5*v],[0,0,d*.5*v],wall,M.plaster,[0,0,length/4,h/4,0,h/4],1,[0,0,v])
      const t=d*.5*v
      g.quad([0,h+.86,t],[length,.926,t],[length,.04,t],[0,h,t],cap,M.wall,[0,0,length/2,.48],1,[0,0,v])
      g.rod([0,h+.901,t],[length,.98,t],.173,0x918b82,M.stone,5)
    }
    g.quad([0,h,-d/2],[length,.04,-d/2],[length,.04,d/2],[0,h,d/2],0xb4a695,M.pave,[0,0,length/3,d/3],1,norm([h,length,0]))
  })
}
export function gates(world){
  walls(world)
  const z=468.5
  world.add('午门墩台',0,z,96,0,g=>g.at(0,0,z,0,()=>{
    bastion(g,126,27.2,12,fiveMouths,1.55)
    for(let v of sides){
      meridianWing(g,v)
      ramp(g,v*63,-8,v>0?0:PI,8.11,11.9,34)
      g.at(v*36.45,12,0,0,()=>row(g,13.65,12.41,8.35,{open:true,extended:1.84}))
    }
  }),{detail:2,range:.93})
  world.add('午门正楼',0,z,43,0,g=>g.at(0,12,z,0,()=>hall(g,{w:60.05,d:25,n:9,m:5,double:true,eave:9.87,height:25,edge:3.61,scale:1,
    rise:2.35,beasts:9,ornament:2.56,crownW:62.3,crownD:22.9,sign:0,portico:true})),{y:23})
  for(let v of sides){
    const x=v*51.63
    world.add('雁翅楼',x,510.4,39,0,g=>g.at(x,12,510.4,PI/2,()=>{
      row(g,62.03,16.49,11.75,{open:false,deep:true,bays:13})
    }),{y:18,range:.73})
    for(const Z of [468.45,550.2])world.add('午门方亭',x,Z,22,0,g=>g.at(x,12,Z,0,()=>{
      hall(g,{w:18.42,d:18.42,n:3,m:3,double:true,eave:8.78,height:21.08,scale:.796,rise:2.21,
        kind:'point',beasts:7,dist:3.74,edge:3,upperEdge:2.89,closedSides:false})
      for(let s of sides)if(g.level)g.box(0,12.49,s*5.62,10.96,.7,.28,C.white,M.caisson)
    }),{y:21,range:.68})
  }
  for(const [id,x,Z,yaw,name] of [[11,0,-468.37,PI,'神武门'],[12,364.03,349.08,-PI/2,'东华门'],[13,-363.81,346.51,PI/2,'西华门']]){
    const north=id===11
    world.add(name+'城台',x,Z,64,id,g=>g.at(x,0,Z,yaw,()=>{
      bastion(g,52,25.89,9.9,cityPortals,1.23,true,id)
      if(north)museumTablet(g)
      for(let v of sides)ramp(g,26*v,-9.2,v>0?0:PI,7.75,9.86,31.41)
    }),{range:.9})
    world.add(name+'城楼',x,Z,36,id,g=>g.at(x,9.9,Z,yaw,()=>{
      hall(g,{sign:id})
    }),{y:20})
  }
  for(const [id,x,Z,yaw] of [[24,362.31,466.41,-.7854],[25,-362.41,466.33,.7854],[26,-362.35,-466.35,2.3562],[27,362.29,-466.27,-2.3562]]){
    world.add('紫禁城角楼',x,Z,27,id,g=>g.at(x,0,Z,0,()=>{
      bastion(g,28.46,28.47,9.9,[],1.06,false)
      for(const [j,t] of towerDepths(id).entries())g.at(0,9.9,0,-j*PI/2,()=>{
        const outer=t===1.6
        if(outer){
          g.box(0,0,13.797,28.19,.724,.891,cap,M.wall,1.9)
          for(let i=-8;i<=8;i++)g.box(i*1.59,.72,13.797,1.06,.36,.883,cap,M.wall,2)
        }else{
          // Each inner face must leave a walk onto the adjoining wall.
          const sign=towerDepths(id)[(j+1)%4]===1.6?1:-1
          g.box(-sign*3.86,0,13.801,20.09,.69,.863,cap,M.wall,1.86)
          g.box(-sign*3.86,.687,13.801,20.17,.117,.938,0x958a7b,M.stone,1.967)
        }
      })
      g.at(0,9.9,0,0,()=>tower(g,id))
    }),{y:14.3})
  }
}
