import {groves} from './grove.js'
import {duanhong} from './duanhong.js'
import {annexes} from './annexes.js'
import {screen} from './screen.js'
import {eastGate} from './east.js'
import {addSpouts} from './dragon.js'
import {World} from './scene.js'
import {terrain} from './terrain.js'
import {lands} from './district.js'
import {gates} from './gates.js'
import {axis,morePalaces} from './central.js'
import {garden} from './garden.js'
export function build(data){
 const world=new World()
 terrain(world,data)
 duanhong(world)
 groves(world)
 gates(world)
 axis(world)
 addSpouts(world)
 morePalaces(world)
 annexes(world)
 screen(world)
 eastGate(world)
 garden(world)
 lands(world,data)
 return world
}
