import {C,M,sides,clamp,rng,TAU,lerp,norm} from './geometry.js'
import {museumTablet} from './inscription.js'
import {hall,plaque} from './halls.js'
import {roof,finial} from './roof.js'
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
  g.box(0,h-.185,0,w,.185,6.66,0xa29889,M.pave,2.58)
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
// A recessed vault is set behind a square portal. Inside and outside are connected.
function portal(g,w,H,d,h,open=true,north=false){
  const z=d/2,r=w/2,lod=g.level,n=lod?16:6
  const y=H-r
  for(let i=0;i<n;i++){
    const P=(j,l)=>[r*Math.cos(PI*j/n),y+r*Math.sin(PI*j/n),l]
    const a=P(i,z-1.24),b=P(i+1,z-1.24),c=P(i+1,-z+1.24),e=P(i,-z+1.24)
    g.quad(a,b,c,e,0x9e8b76,M.wall,[0,0,.38,d/2.38],.57,[0,-1,0])
    for(let v of sides){
      const m=v>0?a:e,o=v>0?b:c
      g.quad([m[0],H,m[2]],[o[0],H,o[2]],o,m,0xd4c1a2,M.stone,[0,0,1,1],.65,[0,0,v])
    }
  }
  const sign=0xe09b32
  g.box(0,H,0,w,h-H,d,wall,M.plaster,5.42,true)
  g.box(0,.062,0,w,.061,d+.34,0xa7a098,M.pave,2.6)
  for(let v of sides){
    g.box(v*(r-.081),.09,0,.176,H-.05,d-.12,0x937b65,M.stone,2.46)
    if(north&&v===1)continue
    g.box(0,H-.26,v*(z+.08),w+.46,.34,.39,0xa97649,M.wood,2.2)
    g.box(0,H+.09,v*(z+.36),w+1.86,.24,.88,sign,M.tiles,1.4)
    g.box(0,H+.31,v*(z+.29),w+1.86,.132,.57,C.gold,M.ridge,1.4)
    if(lod)g.box(0,H-.32,v*(z+.21),w+.49,.095,.32,C.gold,M.wood,1.8)
  }
  for(let s of sides){
    g.at(open?s*(r-.267):s*r*.5,0,open?r*.5:0,open?-s*PI/2:0,()=>{
      g.box(0,.135,0,r-.06,H-.401,.274,C.white,M.gate)
      if(lod===2){
        for(let a=0;a<9;a++)for(let b=0;b<9;b++){
          const p=-(r-.06)/2+(r-.06)*(15+a*28.1)/256,V=.139+(H-.401)*(1-(15+b*28.1)/256)
          g.oval(p,V,.145,.059,.058,.05,0xe7ad50,M.bronze,5)
        }
        g.oval(-s*.32*r,2.25,.158,.24,.23,.132,0xbd8b44,M.bronze,11)
        const loop=[]
        for(let j=0;j<=18;j++)loop.push([-s*.32*r+.193*Math.sin(TAU*j/18),2.085+.232*Math.cos(TAU*j/18),.294])
        g.line(loop,.035,0xc49854,M.bronze,7)
      }
    })
  }
}
function bastion(g,w,d,h,openings=[],foot=1.2,full=true,north=false){
  const lod=g.level
  function part(a,b){
    const l=b-a,x=(a+b)/2
    if(l<.03)return
    g.box(x,0,0,l,h,d,wall,M.plaster,5.6)
    g.box(x,0,0,l,foot*.73,d+.24,0xbdafa2,M.stone,3.78)
    g.box(x,foot*.73,0,l+.008,foot*.21,d+.54,0xccc1ae,M.marble,4.42)
    if(lod){
      g.box(x,foot*.94,0,l,.111,d+.23,0x993c2e,M.plaster,2.2)
      g.box(x,0,0,l,.26,d+.79,0x948679,M.stone,2.41)
    }
  }
  let t=-w/2
  for(let [x,width,H,open] of openings){
    part(t,x-width/2)
    g.at(x,0,0,0,()=>portal(g,width,H,d,h,open,north));t=x+width/2
  }
  part(t,w/2)
  g.box(0,h-.25,0,w+.205,.25,d+.26,cap,M.stone,2.33)
  if(!full)return
  for(const s of sides){
    g.box(0,h,(-d*.5+.38)*s,w,.615,.885,cap,M.wall,2.3)
    const n=Math.round(w/1.57),dx=w/n
    for(let i=0;i<n;i++)g.box((i+.5-n*.5)*dx,h+.61,(-d*.5+.38)*s,dx*.63,.293,.87,cap,M.wall,2.43)
    if(lod)rail(g,[-w*.484,h+.1,(d*.5-1.14)*s],[w*.484,h+.1,(d*.5-1.14)*s],{s:.83})
  }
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
    bastion(g,126,27.2,12,[[-14.04,5.04,5.75,true],[0,5.57,6.49,true],[14.04,5.04,5.75,true]],1.55)
    for(let v of sides){
      g.at(v*51.63,0,53.51,v*PI/2,()=>{
        bastion(g,79.82,22.74,12,[[0,4.24,5.257,true]],1.56,false)
        for(let s of sides){
          g.box(0,12,s*11,79.8,.7,.75,cap,M.wall,1.86)
          if(g.level)for(let j=-24;j<=24;j++)g.box(j*1.61,12.7,s*11,1.08,.261,.76,cap,M.wall,2)
        }
      })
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
      bastion(g,52,25.89,9.9,[[-9.31,4.73,5.43,false],[0,5.31,6.02,true],[9.31,4.73,5.43,false]],1.23,true,north)
      if(north){
        museumTablet(g)
        // Planed timber lintels over the three rectangular northern entrances.
        for(const d of [-1,0,1]){
          const y=d?5.394:5.971,w=d?6.801:7.36
          g.box(9.31*d,y,13.382,w,.601,.147,0xe39140,M.wood,3.4,true)
          if(g.level===2)for(let i=0;i<=21;i++){
            const X=9.31*d+(i-10.5)*w/22
            for(const a of [.083,.516])g.oval(X,y+a,13.462,.019,.021,.017,0x7d5127,M.bronze,6)
          }
        }
      }
      for(let v of sides)ramp(g,26*v,-9.2,v>0?0:PI,7.75,9.86,31.41)
    }),{range:.9})
    world.add(name+'城楼',x,Z,36,id,g=>g.at(x,9.9,Z,yaw,()=>{
      hall(g,{w:north?38.3:34.77,d:north?16.33:16.5,n:7,m:north?3:5,sign:id,
        edge:3.05,double:true,height:north?21.1:19.41,scale:.845,rise:2.11,eave:north?8.77:7.94,
        upper:north?[31.46,11.39]:[28.04,11.59],crownW:north?38.54:34.88,crownD:17.93,beasts:7,ornament:2.05})
    }),{y:20})
  }
  for(const [id,x,Z,yaw] of [[24,362.31,466.41,-.7854],[25,-362.41,466.33,.7854],[26,-362.35,-466.35,2.3562],[27,362.29,-466.27,-2.3562]]){
    world.add('紫禁城角楼',x,Z,27,id,g=>g.at(x,0,Z,0,()=>{
      bastion(g,28.46,28.47,9.9,[],1.06,false)
      for(let j=0;j<4;j++)g.at(0,9.9,0,-j*PI/2,()=>{
        g.box(0,0,13.72,28.19,.66,.891,cap,M.wall,1.9)
        for(let i=-8;i<=8;i++)g.box(i*1.59,.66,13.72,1.06,.36,.89,cap,M.wall,2)
        if(g.level)rail(g,[-11.57,.132,11.57],[11.57,.132,11.57],{s:.84})
      })
      g.at(0,9.9,0,0,()=>tower(g))
    }),{y:14.3})
  }
}
// Four projecting wings and two interlocking hip-and-gable crowns beneath the finial.
function tower(g){
  g.box(0,0,0,22.36,.35,22.36,C.marble,M.marble,2.13)
  const core=8.73
  g.box(0,.35,0,core,13.04,core,C.white,M.door,3.21)
  for(let j=0;j<4;j++){
    g.at(0,0,0,-j*PI/2,()=>{
      g.at(0,.33,6.436,0,()=>row(g,10.55,7.54,7.49,{roofKind:'gable',bays:3,deep:true}))
      g.box(0,7.911,4.44,10.07,.83,.65,C.white,M.brocade,1.87)
      g.box(0,11.65,4.43,9.17,.74,.4,C.white,M.beam,2.1)
      g.at(6.25,.32,6.24,0,()=>{
        for(let a of sides)g.post(a*1.47,0,1.47,.156,4.56,C.post,M.wood,7)
        roof(g,{w:5.44,d:5.44,h:2.31,y:4.56,kind:'point',scale:.31,small:!g.level})
      })
    })
  }
  for(let i=0;i<2;i++)g.at(0,0,0,PI*.5*i,()=>{
    roof(g,{w:19.45,d:10.65,y:8.92+i*.012,h:2.98,kind:'gable',scale:.619,beasts:3,ornament:1.14})
    roof(g,{w:14.86,d:10.77,y:12.41+i*.016,h:3.74,kind:'gable',scale:.648,beasts:5,ornament:1.32})
  })
  finial(g,16.4,1.2/2.15)
}

