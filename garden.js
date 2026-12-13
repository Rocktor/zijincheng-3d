import {qinanHall} from './qinan.js'
import {qinanStone} from './qinan-stone.js'
import {qinanYard} from './qinan-yard.js'
import {gardenWells} from './garden-wells.js'
import {pair} from './bridge-pavilions.js'
import {hill} from './garden-hill.js'
import {libraryPair} from './garden-rooms.js'
import {gardenSides,smallRocks} from './garden-sides.js'
import {spring} from './pavilion.js'
import {sides} from './geometry.js'
import {plantTianyi,splitCypress,forkPath} from './tianyi-garden.js'
export function garden(world){
  pair(world)
  hill(world)
  plantTianyi(world)
  gardenWells(world)
  libraryPair(world)
  gardenSides(world)
  world.add('人字柏',0,-383.39,12.649,10,g=>g.at(0,0,-383.39,0,()=>splitCypress(g)),{leaves:true,y:6.084,range:.452})
  world.add('人字柏甬路',0,-383.39,3.986,-1,g=>g.at(0,0,-383.39,0,()=>forkPath(g)),{cast:false,y:.12,range:.51})
  world.add('御花园',0,-381,85,10,g=>{
    for(const v of sides){
      g.at(17.32*v,0,-356.84,0,()=>smallRocks(g,217+v,0,0,6.941,4.514,2.528))
      g.at(v*41.46,0,-350.94,0,()=>smallRocks(g,87+v,0,0,5.612,3.764,2.971))
    }
  },{range:.39,detail:1})
  qinanHall(world)
  qinanStone(world)
  qinanYard(world)
  for(let [x,z] of [[52.41,-381.44],[-54.93,-381.67]])world.add(x>0?'万春亭':'千秋亭',x,z,17,x>0?52:53,g=>g.at(x,0,z,0,()=>spring(g,x>0)))
}
