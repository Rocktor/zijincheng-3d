import {spring} from './pavilion.js'
import {C,M,TAU,sides,rng,norm,cross,sub,lerp} from './geometry.js'
import {hall} from './halls.js'
import {roof,finial} from './roof.js'
import {joinedCypress} from './arbor.js'
import {tree,partition,row} from './district.js'
import {deck,rail} from './stone.js'
import {ding} from './bronze.js'
function rocks(g,x,z,r,seed,h){
  const rand=rng(seed)
  for(let i=0;i<(g.level?78:26);i++){
    const a=i*2.4,d=rand()**.53,R=r*(.196+rand()*.177),H=(1-d*d*.84)*h*(.47+.43*rand()),u=x+Math.cos(a)*d*r,v=z+Math.sin(a)*d*r*.82
    const c=[0x906e56,0x8f7963,0xb09a7a,0xaa8965,0x817061][Math.floor(rand()*5)]
    g.lathe(u,0,v,[[0,R],[H*.56,R*1.12],[H*.81,.76*R],[H,.5*R],[H*1.06,0]],c,M.stone,5,.7+rand()*.48)
  }
}
export function garden(world){
  world.add('连理柏',0,-383.39,9.4,10,g=>g.at(0,0,-383.39,0,()=>joinedCypress(g)),{leaves:true,y:5.627})
  world.add('御花园',0,-381,85,10,g=>{
    for(const v of sides){
      g.at(v*13.71,0,-396.42,TAU/4,()=>partition(g,36.01,3.88))
      for(let z of [-378.47,-414.81])g.at(8.33*v,0,z,0,()=>partition(g,10.79,3.8))
      g.at(18.71*v,0,-390.92,0,()=>partition(g,9.33,3.9))
      g.at(17.32*v,0,-356.84,0,()=>rocks(g,0,0,5.1,217+v,2.8))
      g.at(v*41.46,0,-350.94,0,()=>rocks(g,0,0,4.26,87+v,3.62))
      for(let i=0;i<3;i++)tree(g,v*(8.6+i*.49),-353.3-8.84*i,3.06,596+i*31+(v+1),true)
    }
    for(const [z,w,d,h,sign] of [[-375.13,8.51,4.11,6.66,-1],[-417.36,9.94,3.7,6.52,-1],[-425.63,13.71,6.85,8.74,31]]){
      g.at(0,0,z,0,()=>{
        hall(g,{w,d,eave:h*.62,height:h,edge:1.2,scale:.449,n:3,m:1,portico:false,mode:'gate',beasts:3,kind:'gable',sign})
      })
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
  for(let [x,z] of [[52.41,-381.44],[-54.93,-381.67]])world.add(x>0?'万春亭':'千秋亭',x,z,17,10,g=>g.at(x,0,z,0,()=>spring(g,x>0)))
  world.add('堆秀山与御景亭',29.25,-420.65,21,10,g=>{
    rocks(g,29.25,-418.5,9.87,649,10.84)
    g.at(29.25,8.31,-420.65,0,()=>{
      deck(g,8.8,8.8,.83,{rails:true,s:.622})
      g.at(0,.83,0,0,()=>hall(g,{w:5.55,d:5.55,n:1,m:1,mode:'open',kind:'point',edge:1.51,height:9.22,eave:4.74,scale:.51,beasts:3}))
    })
  })
}

