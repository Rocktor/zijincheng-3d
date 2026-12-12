import {burner,shrine,vacantBase,squareGuard,screenWalls,octagon} from './furnishings.js'
import {axisData} from './frames.js'
import {C,M,TAU,sides,clamp,rng,lerp} from './geometry.js'
import {court} from './court.js'
import {roof,finial} from './roof.js'
import {hall,taihe,plaque,belt} from './halls.js'
import {rail,stair,deck,platforms} from './stone.js'
import {lion} from './guardians.js'
import {ding,vat,sunClock,measure,turtle,crane,paraphernalia} from './bronze.js'
import {row,walk,partition,tree} from './district.js'
const PI=Math.PI
const gateS={w:16.71,d:7.48,scale:.559,dist:1.38,mode:'gate',portico:false,n:5,m:3,
  kind:'gable',eave:5.78,height:10.01,edge:1.86,ornament:.96,beasts:3,radius:.233}
function attach(world,id,name,x,z,y,rot,params,options={}){
  const r=Math.hypot(params.w*.57,params.d*.57,params.height*.54)+3.15
  world.add(name,x,z,r,id,g=>g.at(x,y,z,rot,()=>hall(g,params)),{y:y+params.height*.46,...options})
}
function outbuilding(world,id,name,x,z,w,d,rot,params={}){
  const b=params.step??1.28
  const h=Object.assign({w,d,eave:6.78,edge:2.02,kind:'gable',height:13.03,n:5,m:3,
    sign:id,scale:.663,ornament:1.28,beasts:5},params)
  world.add(name+'台阶',x,z,w,id,g=>g.at(x,0,z,rot,()=>{
    deck(g,w+3.48,d+3.54,b,{stairs:[20,21,22,23].includes(id)?0:Math.min(w*.5,9.28),center:w>24?2.21:0,
      back:params.mode==='gate',s:.84,rails:w>29.4&&![20,21,22,23].includes(id)})
  }),{range:.514})
  attach(world,id,name,x,z,b,rot,h,{range:.774})
}
function taihemen(g){
  g.at(0,0,303.8,0,()=>{
    deck(g,56.51,30.49,4.26,{stairs:19,rails:true,run:10.76,center:5.95,back:true,s:1.02})
    for(let v of sides){
      rail(g,[v*5.43,4.48,15.25],[v*5.43,.23,26.01],{s:.92})
      lion(g,v*26.98,.088,21.18,v,1)
      for(const z of [18.7,-18.44])ding(g,v*22.57,.08,z,1.31)
      vat(g,v*25.71,4.26,12.35,false,.88)
    }
  })
}
// The corner of Baohe meets a solid low wall rather than a through
// gallery. The position of its service door is fitted to the south view.
function baoBoundary(g,v){
 const A=24.62,B=53.91,D=33.31,F=-26.52,W=1.961
 g.at(0,8.13,F,0,()=>{
   for(const [a,b] of [[A,D-W/2],[D+W/2,B]]){
     g.box((a+b)*v/2,0,0,b-a,.448,.903,0xa89a8c,M.stone,1.542)
     g.box((a+b)*v/2,.448,0,b-a,3.216,.83,0xbc4835,M.plaster,2.56)
   }
   const x=D*v
   g.box(x,.047,0,W,2.368,.241,0x952c23,M.wood,1.109)
   g.box(x,2.396,0,W,1.273,.83,0xb74b3b,M.plaster,2.271)
   g.box(x,0,0,W+.14,.106,1.047,C.stone,M.marble)
   for(const side of sides){
     g.box(x+side*W/2,0,0,.139,2.38,.926,0x8f2622,M.wood)
     g.box(x,.103,side*.128,.027,2.26,.027,0x471a1b,M.wood)
     g.box(x,2.339,.511*side,W+.438,.196,.472,0x6a251a,M.wood)
     g.box(x,2.535,.626*side,W+.544,.06,.581,0x3b6455,M.enamel)
     if(g.level){
       for(let j=-2.5;j<=2.5;j++)g.rod([x+.327*j,2.42,.587*side],[x+.327*j,2.42,.799*side],.063,0x592319,M.wood,6)
       for(const k of sides){
         g.oval(x+k*.118,1.083,side*.139,.082,.093,.031,0xbc8b41,M.bronze,8)
         g.oval(x+k*.118,1.083,side*.177,.041,.047,.053,0x704f24,M.bronze,7)
       }
     }
   }
   g.box(v*(A+B)/2,3.64,0,B-A,.265,1.131,0x803126,M.wood)
   g.at(v*(A+B)/2,0,0,0,()=>roof(g,{w:B-A+.258,d:1.487,h:.499,y:3.916,scale:.303,small:true,lift:.027,kind:'straight'}))
 })
 const x=v*60.023
 g.box(x,0,F,12.448,5.993,1.17,0xad9f92,M.stone,2.34)
 g.at(x,5.993,F,0,()=>partition(g,12.597,4.206,1.06))
}
function galleryGroup(world,v){
  world.add('保和殿掖墙',45*v,-26.52,23.61,5,g=>baoBoundary(g,v),{y:9.14})
  const r=PI*.5*v,X=105*v,E=v>0
  const id=E?14:15
  const arr=[[398+8,456],[316,375],[232,289],[152.29,167.91],[112.52,133.68],
    [-19.8,92.76],[-72,-44.32],[-106.4,-97.4]]
  for(const [a,b] of arr){
    world.add('外朝廊庑',X,(a+b)/2,(b-a)*.55+16,-1,g=>g.at(X,.31,(a+b)/2,r,()=>{
      g.box(0,-.21,0,b-a,.21,11.12,0xb7ab93,M.stone,2.82)
      row(g,b-a,11.17,9.09,{deep:true,extended:.33})
    }),{detail:1,range:.45})
  }
  for(const z of [303.81,-33.17]){
    world.add('崇楼',X,z,21,-1,g=>g.at(X,0,z,r,()=>{
      deck(g,21,18.4,1.3)
      g.at(0,1.3,0,0,()=>hall(g,{w:17.52,d:15.32,n:5,m:3,scale:.69,edge:2.05,eave:11.72,kind:'point',height:19.64,beasts:5}))
      roof(g,{kind:'apron',w:22.4,d:19.35,h:1.56,y:7.26,topW:16.96,topD:14.73,scale:.7})
      g.box(0,6.42,0,18.09,.82,15.84,C.white,M.beam,3.65)
    }),{detail:1,range:.55})
  }
  const Z=E?199.91:198.5
  world.add(E?'体仁阁':'弘义阁',X,Z,39,id,g=>g.at(X,0,Z,r,()=>{
    deck(g,58.22,23.54,2.45,{rails:true,stairs:13.57,center:3.33,run:5.38})
    // Nine bays below, with a central boarded door and upright
    // mullions. Above the skirt roof is a seven-bay recessed gallery.
    const lower=[4.04,5.94,5.94,5.94,7.48,5.94,5.94,5.94,4.04],lz=8.945
    const zs=[5.515,6.86,5.515]
    belt(g,lower,zs,10.45,57.62,24.28,.793)
    g.box(0,2.45,0,51.21,5.219,17.62,0x743325,M.plaster,3.56)
    const b=-25.6
    let a=b
    for(const [j,w] of lower.entries()){
      const x=a+w/2,mat=j===4?M.wood:j&&j<8?M.jadeScreen:M.plaster
      g.box(x,2.51,lz,w,5.191,.327,j===4?0xb32f1d:mat===M.plaster?C.wall:0x758774,mat)
      g.box(a,2.45,lz,.391,5.33,.513,C.post,M.wood)
      if(g.level&&j&&j<8){
        if(j===4){
          for(let k=-1.5;k<=2;k++)g.rod([k,7.024,lz],[k,7.024,lz+.331],.126,0xaa3a29,M.wood,6)
          g.box(0,2.525,lz+.172,.047,4.418,.038,0x7d211c,M.wood)
          g.box(0,6.802,lz+.19,w,.235,.075,C.red,M.wood)
        }else{
          for(let k=1;k<28;k++)g.box(a+w*k/28,3.497,lz+.213,.062,3.789,.082,0xb04c31,M.wood)
          for(const y of [3.866,6.64,7.073])g.box(x,y,lz+.258,w,.072,.032,C.red,M.wood)
          g.box(x,2.446,lz+.036,w,1.058,.426,C.wall,M.plaster,2.6)
          g.box(x,3.49,lz+.084,w,.141,.44,0xbf4824,M.wood)
        }
      }
      a+=w
    }
    g.box(a,2.45,lz,.391,5.33,.513,C.post,M.wood)
    g.at(0,12.368,0,0,()=>hall(g,{w:51.2,d:17.89,n:9,m:3,edge:2.62,eave:5.89,
      height:E?12.632:11.432,beasts:7,ornament:1.93,kind:'hip',dist:2.68,scale:.743,square:true}))
    plaque(g,id,0,8.488,10.934,1.28,1.642,.084)
    roof(g,{w:57.62,d:24.28,kind:'apron',topW:50.66,topD:17.32,h:1.86,y:10.45,scale:.876,beasts:5})
    g.box(0,9.31,0,51.83,1.12,18.85,C.white,M.brocade,3.7)
    for(let a of sides){
      g.box(0,11.92,a*8.98,51.36,.61,1.04,0x953423,M.plaster)
      if(g.level)rail(g,[-25.5,12.52,a*9.19],[25.5,12.52,a*9.19],{s:.68})
      stair(g,v*a*21.41,2.45,11.83,5.33,2.37,5.31)
      vat(g,a*15.61,2.45,10.04)
    }
  }),{y:13,range:.885})
  outbuilding(world,E?28+5:34,E?'协和门':'熙和门',X,390.11,24.34,9.35,r,{...gateS,w:24.34,d:9.35,sign:E?28:29,n:5,m:2,eave:6.65,height:11.43,scale:.68,step:2.62})
  outbuilding(world,-1,E?'左翼门':'右翼门',X,143.15,13.39,6.11,r,{...gateS,w:13.39,d:6.11,n:3,step:.75})
  outbuilding(world,E?31:32,E?'景运门':'隆宗门',X,-84.36,21.49,9.56,r,{...gateS,w:21.49,d:9.56,n:5,step:1.33,height:12.78,eave:6.7,sign:E?26:27})
  outbuilding(world,E?29:30,E?'昭德门':'贞度门',64.6*v,303.8,21,9.68,0,{...gateS,w:21,d:9.68,n:3,eave:6.8,height:12.19,step:1.87,sign:E?24:25})
  world.add('太和门两翼',v*54,303.8,59,-1,g=>{
    walk(g,28*v,303.8,51.26*v,303.8,10.58,8.1,false)
    walk(g,78.12*v,303.8,96.26*v,303.8,10.58,8.1,false)
    walk(g,62.99*v,461.89,109.4*v,461.89,9.44,8.31,false)
  },{detail:1})
  for(let z of [101.34,-33.14]){
    world.add('东西门庑',77*v,z,41,-1,g=>g.at(v*77,0,z,0,()=>{
      deck(g,21.81,18.42,5.99,{rails:true,stairs:12.81,run:14.32,back:true,center:2.71})
      g.at(0,5.99,0,0,()=>hall(g,{...gateS,n:3,w:17.92,d:10.67,height:11.85,edge:2.08,eave:6.62,scale:.684}))
      for(let a of sides)g.at(a*10.91,0,0,0,()=>g.box(0,0,0,.447,6.19,17.95,0xb9ab99,M.stone,2.25))
      g.at(v*15.65,0,0,0,()=>partition(g,9.63,7.1,1.87))
    }),{detail:1})
  }
}
function innerGate(g){
  // The gilded pair stands on the pavement just beyond the lower
  // balusters, not on the raised platform. The stair has two internal rails.
  const y=.081
  for(let v of sides){
    screenWalls(g,v)
    lion(g,v*4.841,y,-110.613,v,.752,true)
    vat(g,v*16.426,y,-112.394,true,1,{code:'gate',angle:-.096*v})
    octagon(g,v*16.426,y,-112.394,2.076,false,6)
    g.at(v*39.9,0,-131.26,0,()=>{
      deck(g,27.11,12.88,1.21,{stairs:5.62})
      g.at(0,1.21,0,0,()=>row(g,28.67,13.24,9.15,{roofKind:'gable',bays:5}))
    })
    g.at(v*77,0,-126.37,0,()=>partition(g,52.28,5.37,1.1))
    // A low stone return links the end of the splayed wall to the outer court.
    g.at(v*51.126,0,-123.61,PI/2,()=>partition(g,6.417,5.57,1.08))
  }
  g.at(0,0,-126.8,0,()=>{
    deck(g,33.72,18.54,1.5)
    stair(g,0,1.5,9.27,18.574,1.422,4.184,{center:3.586,rails:true,s:.869,lanes:[-3.586,3.586],owner:6})
    for(const v of sides){
      rail(g,[v*9.287,1.5,9.279],[v*16.82,1.5,9.279],{s:.921,skip:true})
      rail(g,[v*16.82,1.5,9.279],[v*16.82,1.5,.924],{s:.921})
      rail(g,[v*16.82,1.5,-.862],[v*16.82,1.5,-9.213],{s:.921,skip:true})
      rail(g,[v*16.82,1.5,-9.213],[v*5.362,1.5,-9.213],{s:.921,skip:true})
    }
  })
}
function innerDais(g){
  // A single broad platform. Only its middle stair meets the raised
  // path. Two narrower stairs return all the way down to the courtyard.
  const h=2.96,F=-195.452,B=-241.96,T=-136.07,R=3.374,A=5.362,X=26.485
  g.at(0,0,(T+F)/2,0,()=>deck(g,A*2,T-F,1.5))
  g.at(0,0,(B+F)/2,0,()=>deck(g,X*2,F-B,h))
  // The longitudinal imperial line is smoother and paler than the
  // flanking brick courses. Keep the joins outside the stair risers.
  g.box(0,1.502,(F+R+T)/2,3.082,.009,T-F-R,C.stone,M.marble,1.42)
  g.box(0,h+.002,(F-215.411)/2,3.248,.009,F+215.411,C.stone,M.marble,1.496)
  stair(g,0,h,F,A*2,h-1.511,R,{center:3.411,rails:true,s:.863,step:.202,owner:7})
  g.at(0,0,-264.12,0,()=>deck(g,21.68,45.3,h,{s:.9}))
  g.at(0,0,-296.06,0,()=>deck(g,51.71,25.22,h,{rails:true,s:.826,back:true,stairs:14.5,run:5.21}))
  for(const v of sides){
    rail(g,[v*A,1.5,T],[v*A,1.5,F+R],{s:.887,skip:true})
    for(const [a,b] of [[A,8.381],[13.689,X-.018]])rail(g,[v*a,h,F],[v*b,h,F],{s:.91,skip:true})
    rail(g,[v*(X-.018),h,F],[v*(X-.018),h,B],{s:.91,skip:true})
    rail(g,[v*(X-.018),h,B],[v*10.65,h,B],{s:.91,skip:true})
    stair(g,v*11.035,h,F,5.308,h-.08,6.117,{rails:true,s:.898,step:.171,owner:7})
    for(const x of [6.836,15.347])burner(g,x*v,h,F-1.313)
    // On the aerial view these four vessels are below the high parapet,
    // two on either side of the raised approach. They are not incense burners.
    for(const [x,z] of [[11.785,-185.616],[18.323,-185.539]]){
      vat(g,v*x,.083,z,true,1,{id:7,code:'court',angle:-v*.113})
      octagon(g,v*x,.083,z,1.773,true,7)
    }
    vacantBase(g,v*5.264,h,-202.926)
    // Each group is generated on approach. The wide view keeps the
    // distinctive form of the birds and of the two metal pavilions.
    const cast=(name,x,z,y,r,fn)=>{
      g.piece(name,x*v,h+y,z,r,0,m=>fn(m,0,-y,0,v),r*.702,1.36,7)
    }
    cast('铜鹤',19.675,-198.043,1.763,2.4,crane)
    cast('铜龟',20.283,-206.183,1.276,2.136,turtle)
    squareGuard(g,v*19.675,h,-198.043,2.749,2.486,true,7)
    squareGuard(g,v*20.283,h,-206.183,2.733,3.145,true,7)
    shrine(g,v*24.572,h,-206.567)
    if(v>0)cast('日晷',24.628,-197.337,1.419,1.939,sunClock)
    else cast('嘉量',24.628,-197.337,1.163,1.75,measure)
    for(let [z,Z] of [[-242,-254.7],[-273.14,-283.67]])rail(g,[10.64*v,h,z],[10.64*v,h,Z],{s:.79})
    stair(g,10.85*v,h,-264.06,8.31,2.883,5.89,{rot:-v*PI/2,rails:true,s:.83})
  }
}
function sideWalks(world,v){
  const x=v*53.03,rot=v*PI/2
  for(let [a,b] of [[-151.51,-134.57],[-224.18,-169.11],[-254.42,-237.1],[-294.15,-273.09],[-330,-304.41]]){
    world.add('内廷廊庑',x,(a+b)/2,(b-a)/2+12,-1,g=>g.at(x,0,(a+b)/2,rot,()=>{
      row(g,b-a,10.76,7.86,{deep:true})
    }),{detail:1})
  }
  for(let Z of [-159.81,-264.03]){
    outbuilding(world,-1,'内廷宫门',x,Z,14.4,8.25,rot,{...gateS,w:14.4,d:8.25,step:.956,n:3})
  }
  for(let [z,depth,w] of [[-231.68,13.55,20.82],[-299.18,11.52,20.91]]){
    world.add('东西配殿',40.03*v,z,19,-1,g=>g.at(40.03*v,0,z,0,()=>{
      deck(g,w,depth,1.39,{stairs:6.69})
      g.at(0,1.39,0,0,()=>row(g,w+1.24,depth+.84,10.88,{bays:5,roofKind:'gable'}))
    }),{detail:1})
  }
  world.add('宫墙与连廊',v*41,-284,79,-1,g=>{
    for(let [a,b,z] of [[-190,-133,42.56],[-328,-238,48.22]])walk(g,v*z,a,v*z,b,5.8,5.67,true)
    for(let z of [-181.41,-279.56,-329.96])walk(g,v*(z===-181.41?25.45:11),z,v*49.5,z,6.3,6.25,true)
  },{detail:1})
}
export function axis(world){
  world.add('太和门台基与铜狮',0,303.8,46,2,taihemen,{y:3})
  attach(world,2,'太和门',0,303.8,4.26,0,{w:48.27,d:21.11,eave:8.84,n:9,m:4,scale:.864,edge:3.29,rise:2.21,mode:'gate',
    upper:[40.11,12.95],crownW:46.36,crownD:19.94,kind:'gable',double:true,beasts:7,ornament:1.89,height:20.61,sign:2})
  world.add('三台',0,48,158,3,platforms,{range:.87,y:5})
  world.add('丹陛陈设',0,101,126,3,paraphernalia,{range:.77,y:10})
  attach(world,3,'太和殿',0,89.52,8.13,0,taihe)
  world.add('太和殿内',0,89.52,30.4,3,g=>g.at(0,8.46,89.52,0,()=>court(g)),{y:12.36})
  attach(world,4,'中和殿',0,25.18,8.13,0,{...axisData[4],sign:4,kind:'point',beasts:7})
  attach(world,5,'保和殿',0,-33.48,8.13,0,{...axisData[5],sign:5,kind:'gable',double:true,beasts:9,ornament:2.41})
  for(const v of sides)galleryGroup(world,v)
  world.add('乾清门影壁',0,-126.8,89,6,innerGate,{range:.75})
  attach(world,6,'乾清门',0,-126.8,1.5,0,{w:28.95,d:14.25,n:[5.128,5.836,7.022,5.836,5.128],m:3,eave:7.48,height:14.5,sign:6,
    scale:.74,dist:2.54,kind:'gable',mode:'gate',fullGates:true,edge:3.28,ornament:1.85,beasts:7})
  world.add('内廷连台',0,-228,104,7,innerDais,{range:.66,y:5})
  attach(world,7,'乾清宫',0,-226.94,2.96,0,{...axisData[7],sign:7,double:true,rise:2.03,beasts:9,ornament:2.3})
  attach(world,8,'交泰殿',0,-264.06,2.96,0,{...axisData[8],sign:8,kind:'point',beasts:7})
  attach(world,9,'坤宁宫',0,-296.06,2.96,0,{...axisData[9],height:19.14,sign:9,double:true,mode:'kunning',rise:2.29,beasts:7,ornament:2.05})
  for(const v of sides)sideWalks(world,v)

}
function wenyuan(world){
  const x=186.54,z=223.82,green=0x315d44,dark=0x394e51
  world.add('文渊阁',x,z,26,18,g=>g.at(x,0,z,0,()=>{
    deck(g,39.3,17.65,1.4,{stairs:4.71,s:.81})
    const w=35.9,d=12.54
    g.box(0,1.4,-.82,w,13.79,d-2.56,0x60594a,M.wall,2.3)
    for(const y of [1.42,8.63]){
      for(let i=0;i<6;i++){
        const a=w*(i/6-.5),b=a+w/6
        for(let dir of sides){
          const t=dir>0?4.23:-5.89
          g.quad([a,y+4.71,t],[b,y+4.71,t],[b,y,t],[a,y,t],0xb0c8ad,M.jadeScreen,[0,0,1,1],1,[0,0,dir])
          if(g.level)g.box((a+b)*.5,y+4.76,t,b-a,.93,.59,C.white,M.beam)
        }
        if(y>6){
          g.box((a+b)*.5,y+.12,6.51,b-a,.178,.26,green,M.wood)
          g.box((a+b)*.5,y+.98,6.51,b-a,.141,.24,green,M.wood)
          for(let j=0;j<9;j++)g.box(a+j*(b-a)/9,y+.15,6.51,.085,.81,.13,green,M.wood)
        }
      }
      for(let i=0;i<7;i++){
        let X=w*(i/6-.5)
        for(let dir of sides){
          g.post(X,y,dir*6.36,.26,6.27,green,M.wood,g.level?10:5)
          g.box(X,y+4.51,dir*6.49,.55,1.47,.93,C.white,M.brocade)
        }
      }
      for(let dir of sides){
        let Z=dir*6.39
        g.box(0,y+4.77,Z,w,.21,.59,green,M.wood)
        g.quad([-w*.5,y+6.48,Z],[w*.5,y+6.48,Z],[w*.5,y+4.96,Z],[-w*.5,y+4.96,Z],C.white,M.beam,[0,0,6,1],1,[0,0,dir])
        g.box(0,y+6.37,dir*6,w,.25,3.76,green,M.wood,2,true)
      }
    }
    for(let dir of sides){
      const x=dir*(w/2+.185)
      g.box(x,1.4,0,.716,13.64,13.08,0x858179,M.wall,1.78)
      g.tri([x+.36*dir,15,-6.52],[x+.36*dir,19.07,0],[x+.36*dir,15,6.52],0x7e7971,M.wall,[0,2,3,0,6,2],1,[dir,0,0])
      for(let side of sides)g.rod([x,14.96,side*8.5],[x,19.21,0],.33,green,M.enamel,7)
      g.quad([-18.84,8.71,dir*4.72],[18.84,8.71,dir*4.72],[18.84,7.11,dir*8.56],[-18.84,7.11,dir*8.56],dark,M.tiles,[0,0,24,2.4],1,[0,.921,.39*dir])
      g.box(0,6.98,dir*8.42,38,.25,.42,green,M.enamel)
      g.box(0,14.82,dir*8.39,38.62,.24,.44,green,M.enamel)
    }
    g.box(0,8.37,0,37.87,.25,13.83,green,M.wood)
    roof(g,{w:38.62,d:16.79,y:15.11,h:4,scale:.73,lift:0,kind:'straight',colour:dark})
    g.box(0,19.42,0,38.69,.38,.52,green,M.enamel)
    plaque(g,18,0,13.52,7.83,1.09,1.78)
  }),{y:10})
}
function ceremonialTerrace(world,id,x,z,width,depth,h){
  world.add('月台',x,z,width*.69,id,g=>g.at(x,0,z,0,()=>{
    const t=depth/2
    deck(g,width,depth,h)
    for(let dir of sides){
      rail(g,[dir*width*.5,h,t],[dir*width*.5,h,-t])
      rail(g,[dir*4.41,h,t],[dir*(width*.5-3.67),h,t])
      if(id===20||id===21)for(let a of [6.56,11.13])ding(g,a*dir,h,t-1.66,.85)
      if(id===20||id===21)stair(g,(width*.5-2.036)*dir,h,t,3.21,h-.05,3.91,{rails:true,s:.83})
    }
    if(id===21||id===23)sunClock(g,width*.39,h,0)
    stair(g,0,h,t,8.81,h-.05,4.04,{rails:true,s:.88,center:2.91})
  }))
}
export function morePalaces(world){
  for(let [id,name,x,z,w,d] of [[16,'武英殿',-220.43,272.99,30.51,14.31],[17,'文华殿',186.51,277.05,30.08,13.96]]){
    outbuilding(world,id,name,x,z+14.32,w,d,0,{kind:'gable',n:5,m:3,eave:7.21,height:15.64,beasts:7,ornament:1.84,step:2.01})
    outbuilding(world,id,'后殿',x,z-15.13,w-1.3,d-.67,0,{kind:'gable',sign:-1,step:1.45})
    world.add('穿廊',x,z,16,id,g=>g.at(x,0,z,PI/2,()=>row(g,13.87,8.7,7.21,{open:true})),{detail:1})
  }
  wenyuan(world)
  for(let [id,name,x,z,w,d] of [[20,'慈宁宫',-223.36,-117.01,37.21,20.13],[21,'皇极殿',292.45,-195,43.88,21.11],
    [22,'宁寿宫',293.77,-226.33,42.17,14.45],[23,'奉先殿',181.96,-161.74,46.41,24.41]]){
    outbuilding(world,id,name,x,z,w,d,0,{n:id===20||id===22?7:9,m:id===22?3:id===23?4:5,double:id!==22,rise:1.87,
      eave:7.47,edge:2.32,kind:id===20||id===22?'gable':'hip',height:id===22?15.25:19.32,beasts:7,ornament:2.24,step:1.93})
    if(id!==22)ceremonialTerrace(world,id,x,z+d*.5+7.51,id===23?40:w*.881,12,1.93)
  }
  world.add('宁寿宫连台',293,-211.87,28,22,g=>deckAt(g,293,-211.87,42.04,11.13,1.91))
  outbuilding(world,23,'奉先殿后殿',182.14,-191.72,46.62,14.04,0,{n:9,m:2,kind:'hip',height:15.19,step:1.93,sign:-1})
  world.add('奉先殿穿堂',182.11,-179.17,18,23,g=>g.at(182.11,0,-179.17,PI/2,()=>{
    deck(g,12,19,1.91)
    g.at(0,1.91,0,0,()=>row(g,12.7,18.95,11.47))
  }))
}
function deckAt(g,x,z,w,d,h){g.at(x,0,z,0,()=>deck(g,w,d,h))}
