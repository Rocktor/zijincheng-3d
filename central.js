import {axisData} from './frames.js'
import {C,M,TAU,sides,clamp,rng,lerp} from './geometry.js'
import {court} from './court.js'
import {roof,finial} from './roof.js'
import {hall,taihe,plaque,belt} from './halls.js'
import {rail,stair,deck,platforms} from './stone.js'
import {lion} from './guardians.js'
import {ding,vat,sunClock,paraphernalia} from './bronze.js'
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
      vat(g,v*25.71,4.26,12.35,true,.88)
    }
  })
}
function galleryGroup(world,v){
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
      height:12.632,beasts:7,ornament:1.93,kind:'hip',dist:2.68,scale:.743,square:true}))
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
      if(z<0)g.at(-v*24,8.131,0,0,()=>partition(g,30.68,2.951,1.2))
    }),{detail:1})
  }
}
function innerGate(g){
  for(let v of sides){
    g.at(v*22.07,0,-121.91,v*PI/4,()=>{
      g.box(0,.06,0,9.7,1.77,1.45,0x9c8b78,M.stone,3.92)
      g.box(0,1.8,0,9.7,5.14,1.2,C.wall,M.plaster,3.68)
      g.box(0,1.61,0,9.91,.26,1.61,0xf3ae35,M.ridge,1.2)
      g.box(0,2.07,0,8.89,4.42,1.32,C.jade,M.plaster,2.43)
      g.box(0,2.23,0,8.46,4.09,1.389,0xde7b33,M.wood,1.29)
      g.box(0,2.49,0,7.93,3.58,1.48,0xbd4930,M.plaster,3.35)
      for(let a of sides)for(let b of sides)g.box(a*3.46,3.83+b*1.35,0,.84,.88,1.54,C.white,M.caisson)
      g.box(0,3.22,0,2.14,2.1,1.547,C.white,M.caisson)
      roof(g,{w:10.19,d:2.22,h:.855,y:6.84,scale:.35,lift:.24,small:true})
    })
    lion(g,v*10.64,.076,-114.14,v,.711,true)
    vat(g,v*15.18,1.5,-120.6,true,.79)
    g.at(v*39.9,0,-131.26,0,()=>{
      deck(g,27.11,12.88,1.21,{stairs:5.62})
      g.at(0,1.21,0,0,()=>row(g,28.67,13.24,9.15,{roofKind:'gable',bays:5}))
    })
    g.at(v*77,0,-126.37,0,()=>partition(g,52.28,5.37,1.1))
  }
  g.at(0,0,-126.8,0,()=>deck(g,33.72,18.54,1.5,{stairs:13.71,run:4.5,center:4.1,rails:true,back:false,s:.925}))
}
function innerDais(g){
  // The raised stone path from Qianqingmen runs into the terrace of Qianqinggong.
  g.at(0,0,-164.41,0,()=>deck(g,9.69,56.84,1.5))
  g.at(0,0,-206.32,0,()=>{
    deck(g,56.58,28.96,1.5)
    for(const v of sides){
      stair(g,v*18.6,1.5,14.47,6.2,1.43,3.61)
      rail(g,[4.9*v,1.5,14.48],[15.42*v,1.5,14.48])
      rail(g,[21.63*v,1.5,14.48],[28.07*v,1.5,14.48])
      rail(g,[28.07*v,1.5,14.48],[28.07*v,1.5,-6.59])
      for(let j=0;j<4;j++)ding(g,(7.37+j*5.72)*v,1.5,12,.79)
    }
    sunClock(g,25.1,1.5,3.35)
  })
  g.at(0,0,-226.94,0,()=>deck(g,52.97,30.04,2.96,{stairs:15.19,run:5.65,center:3.88,rails:true,s:.93}))
  g.at(0,0,-264.12,0,()=>deck(g,21.68,45.3,2.96,{s:.9}))
  g.at(0,0,-296.06,0,()=>deck(g,51.71,25.22,2.96,{rails:true,s:.826,back:true,stairs:14.5,run:5.21}))
  for(let v of sides){
    for(let [z,Z] of [[-242,-254.7],[-273.14,-283.67]])rail(g,[10.64*v,2.96,z],[10.64*v,2.96,Z],{s:.79})
    stair(g,10.85*v,2.96,-264.06,8.31,2.883,5.89,{rot:-v*PI/2,rails:true,s:.83})
    for(let z of [-212.13,-240.4,-283.93,-308.54])vat(g,19.87*v,2.96,z,true,.86)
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
  attach(world,6,'乾清门',0,-126.8,1.5,0,{w:28.95,d:14.25,n:5,m:3,eave:7.01,height:14.5,sign:6,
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
