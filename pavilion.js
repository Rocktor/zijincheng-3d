import {C,M,TAU,sides,norm,cross,sub,add,lerp,mix} from './geometry.js'
import {arm,panes,drum,heart,summerBeam} from './spring-well.js'
import {plaque} from './tablet.js'
import {guardian,eaveRun,bank} from './eaves.js'
import {figure} from './figures.js'
import {bracketSet,rafterBay} from './joinery.js'
import {deck,rail,stair} from './stone.js'
const gold=0xffc763,earth=0xc28635,azure=0x245269,green=0x326962,bronzed=0x73726a
// Wanchun and Qianqiu: a projecting arm on each face of the square room.
// Build the skirt as a continuous piecewise surface to keep its ridges
// clear of the upper storey and its round, yellow-glazed conical roof.
function lower(g,face,i,A,B){
  const l=g.level,front=i===2
  const dx=B[0]-A[0],dz=B[1]-A[1],W=Math.hypot(dx,dz),rad=Math.atan2(dz,dx)
  const a=(A[0]+B[0])*.5,b=(A[1]+B[1])*.5
  g.at(a,0,b,rad,()=>{
    if(front)arm(g,W)
    else panes(g,W)
    const N=front?4:2,s=W/N
    g.post(-W/2,.068,.029,.18,2.911,C.red,M.wood,l?15:6)
    g.post(-W/2,0,.029,.232,.098,C.marble,M.marble,10)
    summerBeam(g,0,2.908,0,W+.018,.313,.523,0xc2bda7)
    g.box(0,3.222,0,W+.119,.105,.592,0xada894,M.hexiBand)
    // The stepped bracket arms bear against a continuous collar.
    // Close the plenum behind them before filling the soffit.
    g.box(0,3.289,0,W+.076,.691,.243,0x4b3221,M.wood,.817,true)
    g.box(0,3.616,.218,W+.147,.17,.443,0x9b8371,M.hexiBand)
    g.box(0,3.783,.198,W+.25,.119,.515,0x8b9686,M.hexiPanel)
    if(l)for(let j=0;j<N;j++){
      const x=-W/2+j*s
      if(l>1)bracketSet(g,x,.17,3.269,s*.825,.433,.741,false,j===0)
      else{
        g.box(x,3.28,.24,.17,.341,.543,green,M.wood)
        g.box(x,3.524,.32,s*.695,.132,.237,C.white,M.hexiBand)
      }
    }

  })
  const count=l>1?Math.max(6,Math.ceil(W/.214)):l?6:2
  const span=l>1?6:3
  function edge(t,h){
    const x=mix(A[0],B[0],t),z=mix(A[1],B[1],t),d=Math.hypot(x,z)
    const k=mix(1.227,3.79/d,h)
    const curl=((i===0||i===2||i===3)?.626:.164)*(1.-t)**4+((i===1||i===2||i===4)?.626:.164)*t**4
    return [x*k,3.811+1.751*(.532*h+.468*h*h)+curl*(1-h)**2,z*k]
  }
  const tips=[]
  for(let j=0;j<count;j++){
    const t=j/count,u=(j+1)/count
    for(let k=0;k<span;k++){
      const V=k/span,U=(k+1)/span
      const a=edge(t,U),b=edge(u,U),c=edge(u,V),d=edge(t,V)
      const N=norm(cross(sub(d,a),sub(c,d)))
      g.quad(a,b,c,d,C.tile,M.tiles,[t*count/8,1-U,u*count/8,1-V],1,N)
      if(l&&k>0&&k<(l>1?4:2)){
        const Y=p=>add(p,[0,-.191,0])
        g.quad(Y(d),Y(c),Y(b),Y(a),0x764d35,M.wood,[t*count/5,.021,u*count/5,.994],.889,[0,-1,0])
      }
      if(k===0){
        const r=add(d,[0,-.197,0]),s=add(c,[0,-.197,0])
        g.quad(d,c,s,r,0x864337,M.wood)
        g.quad(r,s,add(b,[0,-.19,0]),add(a,[0,-.19,0]),C.white,M.hexiBand,[0,0,1,1],.69,[0,-1,0])
        if(l)tips.push(edge(t+.5/count,0))
        if(l>1)rafterBay(g,d,c,a,b,rad,.579,1)
      }
      if(j===0){
        g.rod(d,a,.104,gold,M.enamel,7)
        if(l)g.rod(add(d,[0,.076,0]),add(a,[0,.076,0]),.057,C.tile,M.enamel,6)
      }
    }
  }
  if(l){
    eaveRun(g,tips,rad,.629,W*1.236/count)
    bank(g,tips,rad,.629,W*1.236/count)
    if(i===0||i===2||i===3){
      const p=edge(0,0),q=edge(0,.5),a=Math.atan2(q[2]-p[2],q[0]-p[0])
      if(l>1){
        for(let j=0;j<4;j++)figure(g,add(edge(0,.058+.073*j),[0,.131,0]),a,.478,j,.091)
        const e=edge(0,.409)
        g.piece('垂兽',...e,.68,a,(m,d)=>guardian(m,.497,d),.541,5)
      }
    }
  }
}
function jewel(g,y=11.27){
  const n=g.level?24:9
  const plate=(rows,c,m=M.gold)=>g.lathe(0,y,0,rows,c,m,n)
  plate([[0,.48],[.129,.612],[.193,.58],[.251,.509],[.345,.301]],gold)
  plate([[.324,.311],[.395,.416],[.531,.492],[.731,.466],[.842,.373],[.958,.231],[1.012,.256]],0x275565,M.bronze)
  plate([[.344,.378],[.386,.42],[.419,.424]],earth)
  plate([[.915,.281],[.967,.283],[1.017,.36],[1.051,.321],[1.139,.204],[1.198,.256]],gold)
  plate([[1.178,.261],[1.276,.479],[1.344,.526],[1.453,.463],[1.555,.211],[1.615,.142]],0x44575b,M.bronze)
  plate([[1.584,.175],[1.712,.13],[1.811,.072],[1.866,0]],gold)
  if(!g.level)return
  for(let i=0;i<16;i++){
    const angle=i*TAU/16
    g.at(0,y,0,angle,()=>{
      g.oval(0,.207,.493,.088,.119,.116,leafColor(i),M.gold,7)
      g.oval(0,.633,.472,.048,.066,.047,gold,M.gold,7)
      g.rod([0,1.241,.482],[0,1.398,.563],.044,0x31585b,M.bronze,7,.027)
      g.oval(0,1.426,.557,.055,.065,.05,gold,M.gold,7)
      g.line([[0,.486,.498],[.058,.537,.495],[0,.731,.484],[-.062,.778,.449],[0,.853,.378]],.014,gold,M.gold,5)
    })
  }
}
const leafColor=i=>i%2?0xffdb87:0xe49838
function crown(g,E){
  const l=g.level,D=12,r=3.902
  drum(g,E)
  g.piece('双凤天花与蟠龙',0,7.57,0,2.039,0,(m,d)=>heart(m,d,E),1.817,3)
  for(let i=0;i<D;i++)g.at(0,0,0,i*TAU/D,()=>{
    const L=2*r*Math.tan(Math.PI/D)
    g.box(0,6.745,r+.042,L+.071,.4,.321,0x763125,M.wood,.8,true)
    g.box(0,7.092,r+.197,L+.232,.182,.684,0xbb9786,M.hexiBand)
    if(l){
      for(let v of sides){
        if(l>1)bracketSet(g,v*L*.25,r,6.781,L*.482,.571,.93,true,v>0)
        else g.box(v*L*.25,6.79,r+.143,.134,.533,.782,0x31534a,M.wood)
      }
    }
  })
  const N=l===2?144:l?64:24,steps=l>1?12:l?7:4
  const pos=(i,t)=>{
    const a=TAU*i/N,R=5.435*(1-.929*t)
    return [R*Math.sin(a),7.474+3.867*(.383*t+.617*t*t),R*Math.cos(a)]
  }
  for(let i=0;i<N;i++){
    for(let j=0;j<steps;j++){
      const t=j/steps,u=(j+1)/steps
      const A=pos(i,u),B=pos(i+1,u),C1=pos(i+1,t),D=pos(i,t)
      const normal=norm(cross(sub(D,A),sub(C1,D)))
      g.quad(A,B,C1,D,C.tile,M.tiles,[i*18/N,2.91*(1-u),(i+1)*18/N,2.91*(1-t)],1,normal)
      if(l>1&&j<10){
        g.rod(pos(i+.5,t),pos(i+.5,u),.053*(1-t*.71),0xfdb344,M.roll,5,.053*(1-u*.71))
      }
    }
    const a=pos(i,0),b=pos(i+1,0)
    const c=add(b,[0,-.155,0]),d=add(a,[0,-.155,0])
    const e=add(pos(i,.246),[0,-.659,0]),f=add(pos(i+1,.246),[0,-.659,0])
    g.quad(a,b,c,d,0x783320,M.wood)
    g.quad(d,c,f,e,C.white,M.hexiBand,[0,0,.483,1],.787,[0,-1,0])
    if(l>1){
      const theta=-TAU*(i+.5)/N
      rafterBay(g,a,b,e,f,theta,.586,1)
      if(i%4===0){
        const set=[.5,1.5,2.5,3.5].map(k=>pos(i+k,0)),angle=-TAU*(i+2)/N
        eaveRun(g,set,angle,.632,.237)
        bank(g,[...set,pos(i+4.5,0)],angle,.632,.237)
      }
    }else g.rod(a,b,.088,gold,M.ridge,6)
  }
  jewel(g)
}
export function spring(g,isEast){
  g.box(0,0,0,11.73,.96,11.73,C.stone,M.marble,2.48)
  const points=[[-4.49,4.49],[-2.095,4.49],[-2.095,6.352],[2.095,6.352],[2.095,4.49],[4.49,4.49]]
  for(let q=0;q<4;q++)g.at(0,0,0,q*TAU/4,()=>{
    g.box(0,.006,6.53,6.581,.953,1.337,C.marble,M.marble,1.597)
    stair(g,0,.96,7.192,3.516,.876,1.533,{rails:true,s:.676})
    for(let v of sides){
      rail(g,[v*1.791,.96,7.192],[v*3.191,.96,7.192],{s:.656})
      rail(g,[v*3.191,.96,7.192],[v*3.191,.96,5.763],{s:.656,skip:1})
      rail(g,[v*3.191,.96,5.763],[v*5.763,.96,5.763],{s:.656,skip:1})
    }
    g.at(0,.96,0,0,()=>{
      g.at(0,0,4.49,0,()=>arm(g,4.19,true))
      for(let i=0;i<5;i++)lower(g,isEast?0:1,i,points[i],points[i+1])
    })
  })
  g.at(0,.96,0,0,()=>crown(g,isEast))
  plaque(g,isEast?57:58,0,isEast?7.454:7.433,isEast?5.113:5.126)
}
