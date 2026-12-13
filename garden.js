import {pair} from './bridge-pavilions.js'
import {hill} from './garden-hill.js'
import {libraryPair} from './garden-rooms.js'
import {gardenSides,smallRocks} from './garden-sides.js'
import {spring} from './pavilion.js'
import {C,M,TAU,sides,rng,norm,cross,sub,lerp} from './geometry.js'
import {hall,belt,plaque} from './halls.js'
import {roof,finial} from './roof.js'
import {joinedCypress} from './arbor.js'
import {tree,partition,row} from './district.js'
import {deck,rail} from './stone.js'
import {ding} from './bronze.js'
export function garden(world){
  pair(world)
  hill(world)
  libraryPair(world)
  gardenSides(world)
  world.add('连理柏',0,-383.39,9.4,10,g=>g.at(0,0,-383.39,0,()=>joinedCypress(g)),{leaves:true,y:5.627})
  world.add('御花园',0,-381,85,10,g=>{
    for(const v of sides){
      g.at(v*13.71,0,-396.42,TAU/4,()=>partition(g,36.01,3.88))
      g.at(11.318*v,0,-376.494,0,()=>partition(g,4.842,3.8))
      g.at(10.912*v,0,-414.81,0,()=>partition(g,6.11,3.8))
      g.at(18.71*v,0,-390.92,0,()=>partition(g,9.33,3.9))
      g.at(17.32*v,0,-356.84,0,()=>smallRocks(g,217+v,0,0,6.941,4.514,2.528))
      g.at(v*41.46,0,-350.94,0,()=>smallRocks(g,87+v,0,0,5.612,3.764,2.971))
      for(let i=0;i<3;i++)tree(g,v*(8.6+i*.49),-353.3-8.84*i,3.06,596+i*31+(v+1),true)
    }
  },{range:.39,detail:1})
  world.add('钦安殿',0,-402.9,23,10,g=>{
    g.at(0,0,-401.18,0,()=>deck(g,24.45,19.45,1.75,{stairs:7.94,run:3.56,rails:true,s:.882,center:2.39}))
    g.at(0,1.75,-402.9,0,()=>{
      hall(g,{w:20.04,d:10.11,n:5,m:3,eave:6.22,edge:1.83,height:13.47,kind:'flat',double:true,
        upper:[16.65,7.64],scale:.617,rise:1.456,beasts:5,sign:10,topW:13.48,topD:3.54})
      for(let v of sides)ding(g,7.18*v,0,9.34,.827)
    })
  })
  for(let [x,z] of [[52.41,-381.44],[-54.93,-381.67]])world.add(x>0?'万春亭':'千秋亭',x,z,17,x>0?52:53,g=>g.at(x,0,z,0,()=>spring(g,x>0)))
}
