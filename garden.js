import {C,M,TAU,sides,rng,norm,cross,sub,lerp} from './geometry.js'
import {hall} from './halls.js'
import {roof,finial} from './roof.js'
import {tree,partition,row} from './district.js'
import {deck,rail} from './stone.js'
import {ding} from './bronze.js'
function spring(g){
  // Cross-shaped lower pavilions under a circular crown.
  deck(g,14.44,14.44,.96,{stairs:4.8,run:1.85,back:true,rails:true,s:.8})
  for(let i=0;i<4;i++)g.at(0,.96,0,TAU*i/4,()=>{
    g.at(0,0,5.21,0,()=>{
      g.box(0,.04,-.71,5.94,4.45,3.05,C.red,M.wood)
      g.box(0,.05,.85,5.88,3.3,.24,C.white,M.door)
      g.box(0,3.28,.77,6.12,1.07,.49,C.white,M.beam)
      for(let a of sides){
        g.post(a*2.86,0,.92,.179,4.87,C.post,M.wood,9)
        g.post(a*2.86,0,.92,.256,.34,C.marble,M.marble,9)
      }
      roof(g,{w:8.32,d:5.78,y:4.56,h:2.28,kind:'gable',beasts:3,scale:.48,ornament:.91})
    })
  })
  g.post(0,1.02,0,4.85,5.42,C.red,M.wood,24)
  g.post(0,6.4,0,5.59,1.06,C.white,M.brocade,24)
  const N=g.level===2?72:g.level?40:18
  const point=(i,t)=>{
    const a=TAU*i/N,r=7.11*(1-t)
    return [r*Math.sin(a),7.53+4.53*(t*.52+t*t*.48),r*Math.cos(a)]
  }
  for(let i=0;i<N;i++){
    let steps=g.level?7:3
    for(let j=0;j<steps;j++){
      const u=j/steps,v=(j+1)/steps,A=point(i,v),B=point(i+1,v),D=point(i,u),E=point(i+1,u)
      const n=norm(cross(sub(D,A),sub(E,D)))
      g.quad(A,B,E,D,i%9===1?0x4f8473:C.tile,M.tiles,[i*25/N,4.5*(1-v),(i+1)*25/N,4.5*(1-u)],1,n)
      if(i%Math.round(N/8)===0)g.rod(A,D,.126,0xeaa33d,M.ridge,6)
    }
    const a=point(i,0),b=point(i+1,0)
    g.rod(a,b,.14,C.gold,M.ridge,5)
  }
  finial(g,12.03,.75)
}
function rocks(g,x,z,r,seed,h){
  const rand=rng(seed)
  for(let i=0;i<(g.level?78:26);i++){
    const a=i*2.4,d=rand()**.53,R=r*(.196+rand()*.177),H=(1-d*d*.84)*h*(.47+.43*rand()),u=x+Math.cos(a)*d*r,v=z+Math.sin(a)*d*r*.82
    const c=[0x906e56,0x8f7963,0xb09a7a,0xaa8965,0x817061][Math.floor(rand()*5)]
    g.lathe(u,0,v,[[0,R],[H*.56,R*1.12],[H*.81,.76*R],[H,.5*R],[H*1.06,0]],c,M.stone,5,.7+rand()*.48)
  }
}
export function garden(world){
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
  for(let [x,z] of [[52.41,-381.44],[-54.93,-381.67]])world.add(x>0?'万春亭':'千秋亭',x,z,17,10,g=>g.at(x,0,z,0,()=>spring(g)))
  world.add('堆秀山与御景亭',29.25,-420.65,21,10,g=>{
    rocks(g,29.25,-418.5,9.87,649,10.84)
    g.at(29.25,8.31,-420.65,0,()=>{
      deck(g,8.8,8.8,.83,{rails:true,s:.622})
      g.at(0,.83,0,0,()=>hall(g,{w:5.55,d:5.55,n:1,m:1,mode:'open',kind:'point',edge:1.51,height:9.22,eave:4.74,scale:.51,beasts:3}))
    })
  })
}

