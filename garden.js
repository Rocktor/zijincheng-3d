import {spring} from './pavilion.js'
import {C,M,TAU,sides,rng,norm,cross,sub,lerp} from './geometry.js'
import {hall,belt,plaque} from './halls.js'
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
  pair(world)
  world.add('连理柏',0,-383.39,9.4,10,g=>g.at(0,0,-383.39,0,()=>joinedCypress(g)),{leaves:true,y:5.627})
  world.add('御花园',0,-381,85,10,g=>{
    for(const v of sides){
      g.at(v*13.71,0,-396.42,TAU/4,()=>partition(g,36.01,3.88))
      g.at(11.318*v,0,-376.494,0,()=>partition(g,4.842,3.8))
      g.at(10.912*v,0,-414.81,0,()=>partition(g,6.11,3.8))
      g.at(18.71*v,0,-390.92,0,()=>partition(g,9.33,3.9))
      g.at(17.32*v,0,-356.84,0,()=>rocks(g,0,0,5.1,217+v,2.8))
      g.at(v*41.46,0,-350.94,0,()=>rocks(g,0,0,4.26,87+v,3.62))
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
  for(let [x,z] of [[52.41,-381.44],[-54.93,-381.67]])world.add(x>0?'万春亭':'千秋亭',x,z,17,10,g=>g.at(x,0,z,0,()=>spring(g,x>0)))
  world.add('堆秀山与御景亭',29.25,-420.65,21,10,g=>{
    rocks(g,29.25,-418.5,9.87,649,10.84)
    g.at(29.25,8.31,-420.65,0,()=>{
      deck(g,8.8,8.8,.83,{rails:true,s:.622})
      g.at(0,.83,0,0,()=>hall(g,{w:5.55,d:5.55,n:1,m:1,mode:'open',kind:'point',edge:1.51,height:9.22,eave:4.74,scale:.51,beasts:3}))
    })
  })
}

// Juanpeng: carries the green glazed field over the rounded crown of
// the projecting bay. A double border of yellow tile follows each gable.
function canopy(g){
 const S=.434,H=5.443,D=2.639,W=4.084,N=g.level?40:12,rows=g.level?32:12
 const edge=t=>H+.804*t*t+.528*(.996-Math.sqrt((1-t*t)+.013))+.139*t
 const crown=(t,x)=>[x,edge(t)-Math.pow(t,9)*.05+Math.pow(Math.abs(x/W),5)*.234*(1-t)**2,D*(1-t)]
 for(const a of sides){
   const p=(t,u)=>{let q=crown(t,u);q[2]*=a;return q}
   for(let j=0;j<N;j++){
     const t=j/N,T=(j+1)/N
     const at=(v,u,e=0)=>[u,p(v,u)[1]+e,a*D*(1-v)]
     for(let k=0;k<rows;k++){
       const x=-W+2*W*k/rows,X=x+2*W/rows
       const f=(t,u)=>[u/(W*2)*5.125,t*2.121]
       const colour=t<.18||Math.abs((x+X)*.5)>W-.58?C.tile:0x418d66
       const A=p(t,x),B=p(t,X),G=p(T,X),L=p(T,x)
       const up=norm(cross(sub(B,A),sub(L,A))).map(x=>x*a)
       g.quad(A,B,G,L,colour,M.tiles,[...f(t,x),...f(t,X),...f(T,X),...f(T,x)],1,up)
       if(g.level&&k>0){
         const v=at(t,x,.042),V=at(T,x,.042),l=.064
         for(let u of sides)g.quad(at(t,x+l*u,-.008),v,V,at(T,x+l*u,-.008),colour,M.roll,[0,1-t,.564,1-T],1,norm([u*.55,up[1],up[2]]))
       }
       if(!j){
         g.quad(A,B,at(t,X,-.12),at(t,x,-.12),C.tile,M.ridge,[0,0,1,1],1,[0,0,a])
         g.quad(at(t,x,-.12),at(t,X,-.12),at(t,X,-.239),at(t,x,-.239),0x963529,M.wood,undefined,.94,[0,0,a])
         if(g.level){
           const pos=u=>[u,at(0,u)[1]-.05,a*D]
           g.rod(pos(x),[x,pos(x)[1],a*(D+.065)],.076,C.tile,M.enamel,10)
           g.oval(x,pos(x)[1],a*(D+.07),.045,.045,.015,0xfbd27b,M.enamel,6)
           g.rod(at(t,x,-.265),at(.406,x,-.516),.053,0x23624e,M.wood,6)
         }
       }
     }
     for(const u of sides){
       const x=W*u,col=j<4?0xd28f41:0xe9a94b
       g.rod(at(t,x,.068),at(T,x,.068),.106,col,M.enamel,g.level?8:5)
       g.quad(at(t,x),at(T,x),at(T,x,-.395),at(t,x,-.395),0xc5372a,M.wood,undefined,.946,[u,0,0])
       g.quad(at(t,x,-.395),at(T,x,-.395),at(T,x*.763,-.31),at(t,x*.763,-.31),0x573022,M.wood,undefined,.722,[0,-1,0])
       const base=U=>[x*.811,5.168,a*(1-U)*D]
       g.quad(at(t,x*.811,-.282),at(T,x*.811,-.282),base(T),base(t),0x57302b,M.plank,[.5+t*.5,0,.5+T*.5,1],.764,[u,0,0])
     }
   }
 }
}

// Paired bridge pavilions in the north of the Imperial Garden. The stone
// barrel spans the fish pool; leave the north and south approaches open.
function pond(g,east){
 const PI=Math.PI,W=3.932,D=4.204,H=.894,R=2.584
 const X=east?9.62:8.851
 g.box(0,.089,0,2*X,0,7.73,0x437268,M.water,4.038)
 const n=g.level?28:8
 for(let v of sides){
   g.box(v*(X+.137),.03,0,.331,.376,8.27,0xb1a18e,M.marble,1.25)
   g.box(0,.02,3.999*v,X*2,.357,.31,0xcbb8a4,M.marble,1.188)
   for(let t of sides){
     g.box(v*(X+W)*.5,.34,3.982*t,X-W,.135,.43,C.stone,M.marble,1.18)
     if(g.level)rail(g,[v*W,.421,4*t],[v*X,.421,4*t],{s:.658})
   }
   g.box(0,.015,v*(D+R)/2,2*W,H-.024,D-R,0xd0bfa9,M.stone,2.21)
   g.box(0,H-.016,v*D,2*W,.151,.269,C.marble,M.marble,1.69)
   g.box(0,.095,v*(D+.487),3.42,.241,.234,C.stone,M.stone,2.252)
   g.box(0,.096,v*(D+.233),3.42,.524,.448,C.stone,M.stone,2.236)
   g.box(0,.274,v*D,3.42,.545,.309,C.stone,M.stone,2.24)
   rail(g,[v*W,H,D],[v*W,H,-D],{s:.748})
   for(let t of sides)rail(g,[v*W,H,t*D],[1.786*v,H,t*D],{s:.745})
 }
 const course=(i,t=0)=>[.049+(.637+t)*Math.sin(i*PI/n),-(R+t)*Math.cos(i*PI/n)]
 for(let j=0;j<n;j++){
   const a=course(j),b=course(j+1)
   g.quad([-W,...a],[W,...a],[W,...b],[-W,...b],0xa69b88,M.stone,[0,0,2.9,.15],.598,[0,-1,0])
   for(let v of sides){
     const x=v*W,out=v*(W+.016)
     g.quad([x,...a],[x,...b],[x,H,b[1]],[x,H,a[1]],C.stone,M.marble,[0,0,.142,.364],.962,[v,0,0])
     if(g.level)g.quad([out,...a],[out,...b],[out,...course(j+1,.137)],[out,...course(j,.137)],j%2?0xd3bfa3:0xdeceb9,M.marble,[0,0,.16,.21],1,[v,0,0])
   }
 }
 g.box(0,H,0,2*W+.13,.105,2*D+.1,C.stone,M.marble,1.778)
 // Three equal openings in plan, with square posts, perimeter panels,
 // an octagonal recessed ceiling and a glazed pointed roof.
 const tile=0x418d66,s=.527
 g.at(0,H+.106,0,0,()=>{
    for(let j=0;j<4;j++){
      g.at(0,0,0,j*PI/2,()=>{
        for(let i=0;i<3;i++){
          const x=-3.353+2.337*i
          g.box(x-.152,0,3.501,.359,.226,.375,C.stone,M.marble)
          g.box(x-.15,.204,3.501,.316,3.801,.317,0xac2e20,M.wood)
          g.box(x+1.015,3.09,3.542,2.224,.544,.124,0xc7a277,M.jadeScreen)
          if(g.level)for(let t of [-1,1]){
            g.rod([x+1.012+1.03*t,2.478,3.508],[x+1.012+.475*t,3.11,3.502],.052,0x953f29,M.wood,6)
          }
        }
      })
    }
    belt(g,[2.334,2.334,2.334],[2.334,2.334,2.334],5.363,9.12,9.12,.471)
    g.box(0,4.521,0,7.461,.29,7.462,C.white,M.caisson,1.267,true)
    if(g.level){
      for(let i=0;i<4;i++){
        const r=2.607-.377*i,y=4.113+.082*i
        for(let j=0;j<8;j++){
          const q=k=>[r*Math.sin(k*PI/4+.393),y,r*Math.cos(k*PI/4+.393)]
          g.rod(q(j),q(j+1),.105,0x246d65,M.brocade,8)
          g.rod(q(j).map((u,k)=>k===1?u-.073:u),q(j+1).map((u,k)=>k===1?u-.073:u),.037,C.gold,M.enamel,6)
        }
      }
      g.box(0,4.376,0,2.044,.112,2.044,C.white,M.caisson,0,true)
    }
    roof(g,{kind:'point',w:9.12,d:9.12,y:5.363,h:2.998,scale:s,colour:tile,beasts:3,lift:.556})
 })
 g.at(0,0,6.814,0,()=>{
   deck(g,7.182,4.743,.727,{stairs:3.78,s:.576})
   for(let v of sides){
     for(let z of [-1.318,1.691]){
       g.box(v*3.121,.727,z,.307,3.452,.322,C.post,M.wood)
       g.box(v*3.121,.734,z,.444,.224,.463,C.marble,M.marble)
     }
   }
   belt(g,[6.232],[3.459],5.443,7.727,5.278,.381)
   canopy(g)
   plaque(g,east?47:46,0,4.257,2.441,.66,1.02,.164)
 })
}
export function pair(world){
 for(const [id,x,z] of [[49,-53.82,-410.58],[50,53.27,-410.194]]){
   world.add(id===49?'澄瑞亭':'浮碧亭',x,z,15.94,id,g=>g.at(x,0,z,0,()=>pond(g,id===50)),{y:4.66,range:.672})
 }
}
