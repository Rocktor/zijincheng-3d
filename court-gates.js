import {C,M,TAU,sides,norm,lerp} from './geometry.js'
import {hall,plaque,hexi} from './halls.js'
import {partition} from './district.js'
import {roof} from './roof.js'
import {flanks,gateAxis,gateFloor as H,gateHalf as W,gateEnd as D,
  gateRun as R,rampLength as L,rearZ,middleZ} from './court-plan.js'

const red=0x9d2c21,shadow=0x4e231c,lead=0x716f69,ash=0x938f84,tan=0xd6caae,
      yellow=0xe4ac55,white=0xf9f0df,half=Math.PI/2,gold=0xf0cc82
// Short, pierced parapets. Their openings follow the incline while the
// carved uprights remain vertical. The last tenon belongs to the next run.
function fret(g,a,b,n,last=false){
  const rise=b[1]-a[1]
  g.wallSegment(a[0],a[2],b[0],b[2],w=>{
    const pt=(t,h,z)=>[(t-.5)*w,a[1]+rise*t+h,z]
    function band(h,u,r,col,mat){
      for(const v of sides)g.quad(pt(0,u,r*v),pt(1,u,r*v),pt(1,h,r*v),pt(0,h,r*v),col,mat,[0,0,n,1],1,[0,0,v])
      g.quad(pt(0,u,-r),pt(1,u,-r),pt(1,u,r),pt(0,u,r),col,M.marble,[0,0,n,.26],1,norm([-rise,w,0]))
      if(g.level&&h>.4)g.quad(pt(0,h,-r),pt(1,h,-r),pt(1,h,r),pt(0,h,r),col,M.marble,[0,0,n,.26],.73,[0,-1,0])
    }
    if(!g.level){band(.04,.731,.089,C.stone,M.marble);return}
    band(-.011,.108,.172,white,M.marble)
    band(.104,.418,.075,0xe4d9c3,M.marble)
    band(.408,.475,.092,white,M.marble)
    band(.744,.863,.123,white,M.marble)
    for(let i=0;i<=n;i++){
      if(i<n){
        const [x,y]=pt((i+.5)/n,0,0)
        g.box(x,y+.451,0,.152,.33,.136,white,M.marble)
        g.box(x,y+.67,0,.322,.096,.177,white,M.marble)
        if(g.level>1)for(const j of [-.295,0,.295]){
          const p=pt((i+.5+j)/n,.703,0)
          for(const v of sides)g.rod(p,[p[0]+v*.119,p[1]-.067,0],.078,C.stone,M.marble,7,.043)
        }
      }
      if(i===n&&!last)break
      const [x,y]=pt(i/n,0,0)
      g.box(x,y-.036,0,.256,.993,.256,C.stone,M.marble)
      g.box(x,y+.934,0,.306,.077,.306,white,M.marble)
      g.lathe(x,y+1.008,0,[[0,.121],[.069,.086],[.106,.143],[.19,.16],[.294,.121],[.421,0]],white,M.marble,g.level===2?14:7)
      if(g.level===2)for(let k=0;k<8;k++){
        const u=k*Math.PI/4,c=Math.cos(u),s=Math.sin(u)
        g.rod([x+.137*c,y+1.153,.137*s],[x+.108*c,y+1.306,.108*s],.029,white,M.marble,5,.009)
      }
    }
  })
}
// A brick ramp with a strip of pale paving. The stone kerb has its own
// cheek and a returning cap, even where the handrail stops.
function slope(g,y,length,w,laned=0,rails=false){
  const drop=y-.077,up=norm([0,length,drop])
  const strip=(a,b,h,col,mat,unit)=>{
    g.quad([a,h,0],[b,h,0],[b,h-drop,length],[a,h-drop,length],col,mat,
      [0,0,(b-a)/unit,length/unit],1,up)
  }
  if(!laned)strip(-w,w,0,0xb5b2ae,M.pave,2.83)
  else{
    const a=w-(rails?1.446:1.25)
    strip(-w*laned,a*laned,0,0x999993,M.pave,2.441)
    strip(a*laned,w*laned,0,0xdad0bc,M.stone,6.43)
  }
  const r=rails?.256:.167
  for(const v of sides){
    const x=v*w,e=x+r*v
    g.tri([e,-.103,0],[e,-y,0],[e,-drop-.103,length],lead,M.wall,[0,.036,0,y/1.92,length/1.92,y/1.92],1,[v,0,0])
    strip(x-v*r,e,.043,tan,M.marble,2.38)
    for(const q of sides){
      const X=x+r*q
      g.quad([X,.043,0],[X,.043-drop,length],[X,-.152-drop,length],[X,-.152,0],tan,M.marble,[0,0,length/2.1,.11],1,[q,0,0])
    }
    if(rails)fret(g,[x,.044,0],[x,.044-drop,length],8,true)
  }
}
function base(g,p){
  g.box(0,0,0,2*W,H-.258,2*D,0xa29f96,M.wall,2.237)
  g.box(0,H-.258,0,2*W+.096,.197,2*D+.132,tan,M.stone,2.773)
  g.box(0,H-.061,0,2*W,.061,2*D,0xc7c1b1,M.pave,2.64)
  for(const v of sides)g.at(0,H,v*D,v<0?Math.PI:0,()=>{
    slope(g,H,L,R,p.rear?-p.side*v:1,true)
    for(const t of sides){
      const a=t*R,b=t*(W-.149),k=W-R,x=t*(R+W)/2
      fret(g,[b,0,-.074],[a,0,-.074],3)
      fret(g,[b,0,-(t*v===p.side?D-4.9:D-.601)],[b,0,-.074],t*v===p.side?3:5)
      if(g.level){
        g.box(x,-H+.023,.061,k,.23,.144,ash,M.stone,1.973)
        g.box(x,-.391,.062,k,.152,.137,white,M.marble,2.4)
        g.box(b,-H,.033,.823,H-.351,.131,0xb7af9e,M.stone,2.025)
      }
    }
  })
}
// Side lights and narrower end bays have rhomboid grilles. The broad
// squared light opens from the centre. Only 后右门 has a light east pane
// in the selected panorama. The backing here describes that one view.
function light(g,x,y,z,w,h,centre,paper){
  const close=g.level===2
  // The near mesh replaces the gridded surface. Painting that grid as
  // well as drawing the bars would generate moire at tiny camera moves.
  if(close){
    g.box(x,y,z,w,h,.053,paper?0xfff9df:0x382824,paper?M.plaster:M.wood,1.227)
    const l=x-w/2+.053,b=y+.057,W=w-.106,H=h-.114
    if(centre){
      for(let j=1;j<12;j++)g.box(l+j*W/12,b,z+.052,.026,H,.047,0x923329,M.wood)
      for(let j=1;j<17;j++)g.box(x,b+j*H/17,z+.046,W,.022,.037,0x942e22,M.wood)
    }else{
      // The narrow sidelights have diagonal muntins, never a second
      // square pattern. Clip their ends to the inside of the stile.
      const step=.181
      for(const s of sides)for(let j=1;j*step<W+H;j++){
        const t=j*step,a=Math.max(0,t-H),k=Math.min(t,W)
        const p=u=>[l+(s===1?u:W-u),b+t-u,z+(s>0?.059:.049)]
        if(k-a>.031)g.rod(p(a),p(k),.015,red,M.wood,4)
      }
    }
  }else{
    const m=paper?M.paperGrid:centre?M.fangyan:M.lattice
    g.box(x,y,z,w,h,.065,centre||paper?C.white:0xe4a588,m,centre?1.43:1.363)
  }
  if(!g.level)return
  for(const v of sides){
    g.box(x+v*(w/2-.043),y,z+.071,.091,h,.128,red,M.wood,1.38)
    g.box(x,y+(h-.092)*(v+1)/2,z+.078,w,.092,.116,red,M.wood,1.33)
    if(close){
      const col=centre?0xedc368:0xd6994b
      g.box(x+v*(w/2-.078),y+.066,z+.138,.014,h-.132,.016,col,M.bronze)
      g.box(x,y+h/2+v*(h/2-.079),z+.141,w-.138,.014,.016,col,M.bronze)
    }
  }
}
function gateScreen(g,p,{X,Z,H:b,r},post){
  const front=Z.at(-1),back=Z[0],z=Z[2],halfDoor=1.941,postX=X[3]
  // The outer portico is one complete five-bay row. There is only
  // one opening, bounded by two massive red jambs behind that row.
  for(const t of [front,back]){
    for(const x of X)post(g,x,t,.006,b+.165,r,g.level,red)
    if(g.level){
      for(let j=0;j<5;j++){
        if(j===2)continue
        const w=X[j+1]-X[j],x=X[j]+w/2
        g.box(x,b-.441,t,w,.413,.35,C.white,M.beam)
        if(g.level===2&&t>0)hexi(g,x,b-.457,t+.183,w-.32,.407,.447)
      }
    }
  }
  const d=Z[2]-Z[1]
  for(const v of sides){
    const span=X.at(-1)-halfDoor,mid=halfDoor+span/2,tip=X.at(-1)
    g.box(v*mid,0,0,span,.564,d+.146,ash,M.wall,1.674)
    g.box(v*mid,.561,0,span,b-.351,d,0xb23f2f,M.plaster,2.15)
    g.box(v*mid,.586,-z,span,b-.687,.176,0xb48064,M.plaster,1.758)
    for(const t of [-z,z])for(const x of [postX,X[4],tip])post(g,x*v,t,0,b+.1,r*.938,g.level,red)
    g.box((halfDoor+.098)*v,.026,0,.21,b,d+.109,0x8d271f,M.wood)
    g.box((halfDoor+.106)*v,.026,z+.011,.271,b,.214,red,M.wood)
    g.box(v*2.475,.046,z+.062,.867,b-.069,.306,0x8b271c,M.wood,1.772)
    for(const j of [3,4]){
      const w=X[j+1]-X[j]-.224,x=v*(X[j]+X[j+1])/2
      g.box(x,.026,z+.142,w,.493,.315,ash,M.wall,1.517)
      g.box(x,.497,z+.18,w,.234,.319,red,M.wood,1.726)
      if(j===4)light(g,x,.724,z+.152,w,2.613,false,false)
      else{
        const a=2.338,k=(w-a)/2
        light(g,x,.724,z+.152,a,2.613,true,p.id===66&&v>0)
        for(const t of sides)light(g,x+t*(a+k)/2,.724,z+.144,k,2.613,false,p.id===66&&v>0)
      }
      g.box(x,3.343,z+.166,w,.216,.287,red,M.wood)
      g.box(x,3.552,z+.117,w,b-3.551,.217,0x912822,M.wood)
      if(g.level)for(const t of [3.349,3.527])g.box(x,t,z+.31,w,.022,.027,0xd5a058,M.bronze)
    }
    if(g.level){
      g.box(v*mid,3.56,z+.276,span,.177,.146,0x93321c,M.wood,1.737)
      for(const y of [.118,4.326])g.box(v*(postX+halfDoor)*.5,y,z+.189,postX-halfDoor-.132,.047,.072,yellow,M.bronze)
    }
    // Open leaves fold back against the reveals. The leaves of the
    // two rear portals are shown closed as at the recorded viewpoints.
    g.at(v*halfDoor,0,.152,p.rear?0:v*half,()=>{
      const w=halfDoor-.016,x=-v*(w*.5+.011),h=4.051
      g.box(x,.092,0,w,h,.123,red,M.wood,.937)
      if(!g.level)return
      for(const t of sides){
        g.box(x+t*w*.468,.117,.076,.071,h-.034,.088,0x9a2e20,M.wood,.914)
        g.box(x,.129+(t+1)*(h-.133)*.5,.075,w,.092,.066,0x8d2a20,M.wood)
      }
      for(let j=0;j<9;j++)for(let i=0;i<9;i++){
        const X=x+(j-4)*.193,Y=2.136+(i-4)*.423
        if(g.level===2)g.oval(X,Y,.075,.058,.058,.059,0xeec168,M.bronze,7)
        else g.quad([X-.052,Y+.052,.089],[X+.052,Y+.052,.089],[X+.052,Y-.052,.089],[X-.052,Y-.052,.089],gold,M.bronze)
      }
      const q=x-.614*v
      g.oval(q,1.899,.083,.143,.133,.069,0xc38d3f,M.bronze,9)
      g.oval(q,1.88,.162,.057,.061,.077,yellow,M.bronze,7)
      if(g.level===2)g.line(Array.from({length:19},(_,i)=>[q+.108*Math.cos(i*TAU/18),1.753+.119*Math.sin(i*TAU/18),.208]),.017,yellow,M.bronze,7)
    })
  }
  g.box(0,.003,0,halfDoor*2,.078,.336,0xcdbea3,M.stone)
  g.box(0,4.126,0,halfDoor*2,Math.max(1.85,b-4.074),d+.218,0x761d15,M.wood,1.389,true)
  g.box(0,4.108,z+.117,postX*2-.074,.264,.355,red,M.wood,1.52,true)
  if(g.level){
    for(const v of sides){
      for(const y of [.175,.78,.917,3.88,4.006,4.875]){
        g.box(v*2.464,y,z+.284,.723,.018,.017,0xebbd6b,M.bronze)
      }
      for(const t of [2.115,2.81])for(const [bottom,top] of [[.175,.78],[.917,3.88],[4.006,4.893]]){
        g.box(v*t,bottom,z+.284,.017,top-bottom,.017,0xebbd6b,M.bronze)
      }
      g.box(v*1.492,4.808,z+.171,1.596,.022,.046,0xc88136,M.bronze)
    }
    for(const y of [4.332,4.116,4.398])g.box(0,y,z+.299,postX*2-.073,.014,.02,gold,M.bronze)
    for(const x of [-1.496,-.495,.495,1.496]){
      g.rod([x,4.239,z+.27],[x,4.239,z+.422],.147,red,M.wood,6)
      g.rod([x,4.239,z+.418],[x,4.239,z+.429],.131,yellow,M.bronze,6,.122)
      g.rod([x,4.239,z+.43],[x,4.239,z+.433],.122,shadow,M.wood,6,.001)
    }
    for(let j=-1;j<=1;j++)g.box(0,b-.002,j*2.682,5.845,.278,.272,C.white,M.beam,0,true)
    for(const v of sides)g.box(v*.197,5.631,z+.424,.054,.49,.071,0x563d24,M.bronze)
    if(p.id===65)for(const t of [-1,1]){
      g.box(-5.387+t*.514,0,4.78,.104,.42,.357,0x4e2a1f,M.wood)
      if(t===1)g.box(-5.387,.396,4.78,1.451,.102,.449,0x743922,M.wood)
    }
  }
  plaque(g,p.sign,0,5.226,z+.59,.968,1.214,.068)
}

// Boundary behind the three southern terraces. The stepped coping is
// deliberately stopped below the side eaves, without a ramp to the gate.
function returns(g,p){
  const v=p.side,F=p.z
  const part=(a,b,y,h,d)=>{
    const length=b-a
    g.at(v*(a+b)/2,y,F,0,()=>{
      partition(g,length,h,d,{paint:0xb74132})
      g.box(0,h-.182,0,length,.109,d+.307,0x37674b,M.wood,1.732)
    })
  }
  if(!p.rear)part(26.274,53.9,8.13,4.046,1.096)
  part(53.9,59.153,5.42,5.388,1.073)
  part(59.153,gateAxis-9.832,H,6.312,1.056)
  // Three cross bays, with red doors on the south face and a blind
  // wall on the courtyard return. The outer end enters the long range.
  g.at(v*94.53,0,F,0,()=>{
    g.box(0,0,0,9.14,2.467,10.231,0x99958d,M.wall,2.017)
    g.box(0,2.467,0,9.23,.249,10.304,0xd9ccbb,M.stone,2.43)
    g.at(0,2.716,0,0,()=>{
      const w=13.227
      g.box(0,0,0,w,4.231,6.05,red,M.plaster,2.09)
      for(let j=-1;j<=1;j++){
        const x=j*w/3
        g.box(x,.049,3.062,w/3-.112,3.468,.102,C.white,M.door)
        g.box(x,3.498,3.112,w/3,.668,.292,C.white,M.beam)
      }
      for(let j=-1.5;j<=1.5;j++)g.post(j*w/3,0,3.281,.153,4.27,C.post,M.wood,g.level?8:4)
      roof(g,{w:w+.146,d:9.541,h:2.153,y:4.183,kind:'straight',lift:0,scale:.497,small:!g.level})
    })
    for(const k of sides)fret(g,[-4.56,2.717,k*4.987],[4.532,2.717,k*4.987],4,true)
  })
}
function archBay(g,x,h){
  const r=1.078,cy=h-r-.404,z=3.11
  g.at(x,0,z,half,()=>{
    for(const v of sides)g.box(v*1.681,0,0,1.206,h,.304,red,M.plaster,1.88)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12
      const ax=Math.cos(a)*r,ay=cy+Math.sin(a)*r,bx=Math.cos(b)*r,by=cy+Math.sin(b)*r
      for(const k of sides)g.quad([ax,h,k*.152],[bx,h,k*.152],[bx,by,k*.152],[ax,ay,k*.152],red,M.plaster,undefined,.98,[0,0,k])
      g.quad([ax,ay,-.152],[bx,by,-.152],[bx,by,.152],[ax,ay,.152],red,M.wood,undefined,.817,[0,-1,0])
    }
  })
}
// Positions of the five inclines were fitted independently of the gate
// stairs. The two courts share a sill, but not an empty through gallery.
function row(g,v,start,end,ramps){
  const len=end-start,w=len+.151,y=1.671,n=Math.max(2,Math.round(len/4.13)),k=len/n
  g.at(v*106.828,0,(start+end)/2,v*half,()=>{
    g.box(0,.031,0,w,y-.214,15.786,0x8f867c,M.wall,2.039)
    g.box(0,y-.183,0,w,.183,15.966,tan,M.stone,2.032)
    g.box(0,y,-2.945,w,4.392,7.859,0xa82e23,M.plaster,2.462)
    if(g.distantCourt){
      g.box(0,y,1.063,w,4.331,.203,0x88271a,M.wood,1.86)
      g.box(0,y+4.078,5.98,w,.866,.861,C.white,M.beam,3.97)
      roof(g,{w,d:15.957,h:3.384,y:y+4.987,kind:'straight',scale:.671,small:true,lift:0})
      return
    }
    for(let j=0;j<n;j++){
      const x=(j+.5)*k-len/2
      g.box(x,y+.055,1.023,k-.029,3.975,.114,0xd6b093,M.door)
      if(g.level&&j%5===2)g.at(0,y,0,0,()=>archBay(g,x-k/2,4.267))
    }
    for(let j=0;j<=n;j++){
      const x=k*j-len/2
      g.post(x,y,6.062,.176,4.809,C.post,M.wood,g.level?8:4)
      if(g.level){
        g.post(x,y,6.062,.262,.17,white,M.marble,7)
        g.box(x,y+4.233,4.032,.354,.531,6.67,0x27746b,M.wood,1.768,true)
      }
    }
    g.box(0,y+4.377,0,w,.659,12.756,0x294d43,M.wood,2.339,true)
    g.quad([-len/2,y+5.028,6.399],[len/2,y+5.028,6.399],[len/2,y+4.277,6.399],[-len/2,y+4.277,6.399],C.white,M.beam,[0,0,n,1],1,[0,0,1])
    roof(g,{w,d:15.957,h:3.384,y:y+4.987,kind:'straight',scale:.671,small:!g.level,lift:0})
    for(const [i,at] of ramps.entries()){
      const x=v*(at-(start+end)/2)
      g.at(x,y,7.983,0,()=>slope(g,y,v>0?8.51:5.715,i===2?3.776:2.166))
    }
  })
}
function tower(g,v){
  // Rotate the gable end towards the courtyard. The yellow apron ties
  // into the roof of the covered wing rather than ending in a pyramid.
  g.at(v*107.139,0,rearZ,0,()=>{
    g.box(0,.024,0,17.428,2.458,19.117,ash,M.wall,2.33)
    g.box(0,2.482,0,17.561,.228,19.248,tan,M.stone,1.95)
    g.at(0,H,0,0,()=>hall(g,{w:14.773,d:15.221,n:3,m:3,upper:[11.455,10.813],
      eave:7.13,height:16.669,rise:2.045,kind:'gable',double:true,beasts:5,
      scale:.678,edge:2.438,ornament:1.41,crownW:16.325,crownD:15.217,portico:false,
      decoratedGable:true}))
  })
}
function wingDoor(g,v){
  const z=142.699,y=1.671
  g.at(v*108.775,0,z,v*half,()=>{
    g.box(0,0,0,29.67,y-.199,19.883,ash,M.wall,2.43)
    g.box(0,y-.199,0,29.731,.199,19.916,tan,M.stone,2.614)
    for(const t of sides)g.at(0,y,t*9.958,t<0?Math.PI:0,()=>slope(g,y,t>0?12.07:9.884,7.354))
    g.at(0,y,0,0,()=>hall(g,{w:25.222,d:10.275,n:[4.287,5.281,6.086,5.281,4.287],m:3,
      scale:.637,edge:2.642,mode:'gate',kind:'gable',eave:6.753,height:12.176,
      beasts:5,ornament:1.074,fullGates:true,portico:false,plinth:.016,decoratedGable:true}))
  })
}
export function gateCourt(world,v){
  for(const p of flanks.filter(q=>q.side===v)){
    const {x,z,id,name}=p
    world.add(name+' · 砖坡与栏板',x,z,30.96,id,g=>g.at(x,0,z,0,()=>base(g,p)),{y:1.474,range:.657})
    world.add(name,x,z,17.814,id,g=>g.at(x,H,z,0,()=>hall(g,{
      w:19.84,d:11.62,n:[2.021,4.891,6.016,4.891,2.021],m:[2.664,6.292,2.664],
      screen:(g,grid,post)=>gateScreen(g,p,grid,post),
      radius:.246,eave:7.527,height:12.08,scale:.481,kind:'gable',beasts:5,lift:.819,
      ornament:1.224,roofW:26.486,roofD:17.665,decoratedGable:true
    })),{y:8.723,range:.967})
    world.add(name+' · 掖墙与横庑',63.55*v,z,38.413,id,g=>returns(g,p),{y:7.844,range:.639})
  }
  const east=v>0,side=east?'东':'西'
  world.add(side+'甬道',v*gateAxis,34.211,40.247,-1,g=>{
    const a=rearZ+D+L,b=middleZ-D-L
    g.box(v*gateAxis,.072,(a+b)/2,11.556,0,b-a,0xe1dcd2,M.pave,2.721)
    g.box(v*64.638,.069,30.72,39.028,0,6.461,0xccc6b9,M.pave,2.544)
  },{cast:false,detail:0})
  for(const [a,b,ramps] of [[-23.983,33.519,[1.286,19.742]],[33.519,87.13,[37.981,57.344,78.572]],[87.13,128.172,[]]])
    world.add('保和殿'+side+'庑',106.8*v,(a+b)/2,(b-a)*.531+9,-1,g=>row(g,v,a,b,ramps),{y:5.3,detail:1,range:.56})
  world.add(side+'北崇楼',107.139*v,rearZ,17.174,-1,g=>tower(g,v),{y:10.58,range:.53,detail:1})
  world.add(east?'左翼门':'右翼门',108.775*v,142.699,28.134,-1,g=>wingDoor(g,v),{y:6.482,range:.524,detail:1})
}
