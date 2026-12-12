import {bracketSet} from './joinery.js'
import {C,M,TAU,sides,clamp,lerp} from './geometry.js'
import {roof} from './roof.js'

// Clear bay spans in Qing chi, transcribed from the historic framing record.
// The conversion (0.32 m/chi) is a modelling assumption, separate from the published height.
export const taiheGrid={
  x:[11.1,17.3,17.3,17.3,17.3,26.35,17.3,17.3,17.3,17.3,11.1].map(n=>n*.32),
  z:[11.1,23.27,34.85,23.27,11.1].map(n=>n*.32)
}
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
function spans(width,n){
  if(Array.isArray(n))return n
  const a=Array.from({length:n},(_,i)=>n===1?1:i===(n-1)/2?1.3:n>=5&&(i===0||i===n-1)?.82:1)
  const f=width/sum(a)
  return a.map(s=>s*f)
}
function lines(widths){
  const start=-sum(widths)*.5,ret=[start]
  for(const w of widths)ret.push(ret.at(-1)+w)
  return ret
}
// A tilted inscribed board with an irregular carved scarlet surround.
export function plaque(g,num,x,y,z,w,h,tilt=.1){
  const q=(X,Y,d=0)=>[x+X*w,y+Y*h,z+tilt*Y*h+d*w]
  const a=q(-.5,.5),b=q(.5,.5),c=q(.5,-.5),d=q(-.5,-.5)
  const N=[0,-tilt,1]
  g.box(x,y-h*.51,z-h*tilt*.59-w*.13,w*1.03,h*1.02,w*.22,C.deep,M.wood)
  g.quad(a,b,c,d,C.white,M.sign+num,[0,0,1,1],1.1,N)
  if(num===32||!g.level)return
  const radius=w*.009
  const curve=[[0,.625],[.13,.64],[.23,.61],[.27,.58],[.3,.61],[.34,.59],[.345,.555],[.39,.565],[.42,.63],[.51,.67],[.675,.695],[.78,.68],[.805,.635],[.755,.605],[.54,.583],[.635,.53],[.65,.47],[.635,.42],[.59,.407],[.578,.43],[.62,.45],[.62,.47],[.58,.49],[.558,.445],[.58,.392],[.68,.36],[.72,.29],[.72,.24],[.692,.21],[.74,.185],[.735,.131],[.765,.1],[.772,0]]
  for(const u of sides)for(const v of sides){
    const outer=curve.map(([X,Y])=>q(u*X,v*Y,.055))
    const center=q(.47*u,.47*v,-.09)
    for(let i=1;i<outer.length;i++){
      const A=outer[i-1],B=outer[i]
      g.tri(center,A,B,0xe62915,0,undefined,1.02,N)
      if(g.level===2){
        const r=p=>[p[0],p[1],p[2]-.10*w]
        g.quad(A,B,r(B),r(A),C.red,M.wood)
      }
    }
    // The picture aperture covers the centre fan.
    g.tri(center,q(0,v*.625,.055),q(0,v*.49,-.08),C.rouge,0,undefined,1,N)
    g.tri(center,outer.at(-1),q(u*.49,0,-.08),C.rouge,0,undefined,1,N)
    if(g.level===2)g.line(outer,radius,0xffc55f,0,5)
  }
  g.line([a,b,c,d,a].map(p=>[p[0],p[1],p[2]+.025*w]),radius*1.7,C.light,0,6)
  for(let u of sides)for(let v of sides){
    const o=q(.5*u,.5*v)
    g.rod(o,q(.65*u,.64*v,.08),radius*1.4,C.gold,M.wood,6)
    g.rod(q(.63*u,.39*v,-.02),[x+u*w*.79,y+v*h*.28,z-w*1.5],radius*1.2,C.red,M.wood,5)
  }
}
function post(g,x,z,y,h,r,detail,paint=C.post){
  if(!detail){g.box(x,y,z,r*1.75,h,r*1.75,paint,M.wood);return}
  const f=r*1.15,n=detail===2?14:8
  g.lathe(x,y,z,[[.02,1.53],[.21,1.53],[.24,1.43],[.3,1.26],[.48,1.19],[.56,1.4],[.64,1.23],[.65,0]].map(([Y,R])=>[Y*f,R*r]),C.marble,M.marble,n)
  g.lathe(x,y+.56*f,z,[[0,1.01*r],[.2*h,1.024*r],[.65*h,.988*r],[h-.56*f,.925*r]],paint,M.wood,n)
  if(detail===2){
    g.post(x,y+.65*f,z,r*1.04,.08,0x773228,M.wood,n)
    g.post(x,y+h-.26*f,z,r*.99,.21*f,0xc88a45,M.bronze,n)
  }
}
function hexi(g,x,y,z,W,H,s){
  const N=[0,0,1]
  const strip=(u,v,a,b,m,U=0,V=1,depth=0,occl=1)=>g.quad(
    [x+W*u,y+H*b,z+depth],[x+W*v,y+H*b,z+depth],
    [x+W*v,y+H*a,z+depth],[x+W*u,y+H*a,z+depth],
    C.white,m,[U,0,V,1],occl,N)
  for(const d of sides){
    const half=(l,r,a,b,m)=>d<0?strip(-r,-l,a,b,m):strip(l,r,a,b,m,1,0)
    half(0,.245,.02,.986,M.hexiPanel)
    half(.245,.412,.02,.986,M.hexiFlank)
    half(.412,.5,.02,.986,M.hexiPost)
  }
  const count=Math.max(2,Math.round(W/1.31/s))
  strip(-.5,.5,-.203,.009,M.hexiBand,0,count,.012*s)
  g.box(x,y-.208*H,z,W,.017*s,.069*s,0xc99857,M.wood,0,true)
  g.box(x,y,z,W,.012*s,.046*s,0xefbd6b,M.wood,0,true)
  g.box(x,y+H*.979,z,W,.029*s,.059*s,0xe8b761,M.wood,0,true)
}
function face(g,widths,z,yTop,edge,s,upper,extra=false){
  const grid=lines(widths),w=sum(widths),depth=z+edge,detail=g.level
  const totalH=upper?3.34*s:3.55*s,b0=yTop-totalH
  const cap=yTop-.78*s,arm=b0+(upper?1.07:1.22)*s
  const z1=z+.18*s
  const straight=(span,Y,H,Z,D,col,mat)=>g.box(0,Y,Z,span,H,D,col,mat,0,true)
  if(!detail){
    g.quad([-w/2,cap,z1],[w/2,cap,z1],[w/2,b0,z1],[-w/2,b0,z1],C.white,M.beam,[0,0,widths.length,1],.91,[0,0,1])
    return b0
  }
  straight(w+.51*s,b0-.12*s,.22*s,z,.61*s,C.white,M.beam)
  straight(w+.7*s,b0+.24*s,.13*s,z,.81*s,C.gold,M.wood)
  straight(w+.87*s,arm-.1*s,.18*s,z,.91*s,0x38a19d,M.wood)
  g.box(0,cap-.237*s,z+edge*.67,w+edge*.54,.285*s,.46*s,C.white,M.brocade,1.98*s,true)
  for(let v of sides){
    const A=[v*w*.495,arm+.18*s,z],B=[v*(w*.5+edge*.25),cap-.095*s,z+edge*.68],
        D=[v*(w*.5+edge*.818),cap+.89*s,z+edge*.818]
    g.rod(A,B,s*.218,C.green,M.brocade,6,s*.15)
    g.rod(B,D,s*.204,C.green,M.beam,6,s*.151)
    g.rod(A,D,s*.198,C.indigo,M.brocade,6,s*.12)
  }
  g.box(0,cap-.4*s,z,w+edge*.2,.44*s,.43*s,C.white,M.scroll,2.06*s,true)
  for(let i=0;i<widths.length;i++){
    const u=widths[i],x=(grid[i]+grid[i+1])*.5
    const Z=z+.27*s
    g.box(x,b0,Z-.3*s,u,arm-b0-.07*s,.56*s,C.white,M.beam,0,true)
    const hh=arm-b0-.33*s
    g.box(x,b0-.05*s,Z-.338*s,u,.34*s,.578*s,C.white,M.brocade,0,true)
    hexi(g,x,b0+.185*s,Z+.176*s,u,hh,s)
    g.box(x,arm-.025*s,z-.38*s,u,cap-arm+.03*s,.4*s,0x95412d,M.wood,1.37,true,.86)
    g.box(grid[i],b0-.14*s,z+.29*s,.64*s,arm-b0,.27*s,C.white,M.hexiPost,0,true)
    if(i===widths.length-1)g.box(grid[i+1],b0-.14*s,z+.29*s,.64*s,arm-b0,.27*s,C.white,M.hexiPost,0,true)
    if(detail===2){
      const headlevel=cap-.245*s,zz=z+edge*.67+.242*s
      hexi(g,x,headlevel,zz,u,.276*s,s)
      const seal=grid[i]
      g.box(seal,headlevel-.153*s,zz,.488*s,.524*s,.277*s,C.white,M.hexiPost,0,true,.97)
      g.box(seal,headlevel-.169*s,zz,.503*s,.027*s,.289*s,0xf6be5e,M.wood,0,true)
    }
    // Short decorative braces between the column head and the lower beam.
    if(!upper)for(let dir of sides){
      const X=grid[i+(dir<0?1:0)]
      g.tri([X,b0-.86*s,z1],[X+dir*1.45*s,b0-.11*s,z1],[X,b0-.11*s,z1],
        C.white,M.brocade,[0,1,1,0,0,0],1,[0,0,1])
      g.rod([X,b0-.92*s,z1],[X+dir*1.49*s,b0-.1*s,z1],.042*s,0xf2b05d,M.wood,5)
    }
    const count=Math.max(1,Math.round(u/((detail===2?1.35:2.1)*s)))
    for(let j=0;j<count;j++){
      const X=grid[i]+u*j/count
      const W=Math.min(u/count,1.51*s),H=cap-arm-.05*s
      if(detail===2)bracketSet(g,X,z,arm+.02*s,W,H,edge*.719,upper,j===0)
      else for(let i=0;i<3;i++){
        const y=arm+H*i/3,tip=edge*.228*(i+1)
        g.box(X,y,z+.5*tip,W*.21,H*.188,tip,C.green,M.wood,0,true)
        g.box(X,y+H*.128,z+tip*.92,W*(.613+i*.146),H*.203,W*.22,C.white,M.brocade,0,true)
      }
    }
  }
  return b0
}
function belt(g,xx,zz,yTop,ew,ed,s,upper=false,ornate=true){
  const w=sum(xx),d=sum(zz),cap=yTop-.73*s
  let b0
  for(let side=0;side<4;side++){
    const even=side%2===0,over=(even?ed-d:ew-w)/2
    g.at(0,0,0,-side*Math.PI/2,()=>{
      b0=face(g,even?xx:zz,(even?d:w)*.5,yTop,over,s,upper,ornate&&side===0)
    })
  }
  const W=w+(ew-w)*.44,D=d+(ed-d)*.44
  g.quad([-W/2,cap,-D/2],[W/2,cap,-D/2],[W/2,cap,D/2],[-W/2,cap,D/2],C.white,M.caisson,[0,0,W/1.42,D/1.42],.85,[0,-1,0])
  g.box(0,cap+.025,0,w,.77*s,d,C.green,M.plaster,2)
  return b0
}
// A separate screen for the two great ceremonial gates. The door leaves
// sit behind the front columns. Their angles describe one possible opening.
function threshold(g,xx,D,y,h,r,sign){
  const grid=lines(xx),taihe=sign===2
  const z=taihe?-D*.23:-D*.5+.14,mid=(xx.length-1)/2,s=h/5
  const top=y+h,lintel=top-.58*s
  const horizontal=(x,Y,Z,W,H,col,mat)=>g.box(x,Y,Z,W,H,.31*s,col,mat,0,true)
  for(let i=0;i<xx.length;i++){
    const delta=i-mid,w=xx[i],x=grid[i]+w/2,L=w-r*1.26
    if(Math.abs(delta)>1){
      // A sill and a framed, deeply inset window at the ends of the open portico.
      const outer=i===0||i===xx.length-1
      const Z=outer?D*.477:z
      const sill=y+h*.269
      const screen=(Z,back)=>{
        const wall=taihe?0xaa4228:0x84807b
        g.box(x,y,Z,w,sill-y,.49*s,wall,taihe?M.plaster:M.stone,1.95)
        g.box(x,sill,Z,w,top-sill,.19*s,C.white,taihe?M.lattice:M.window,0,false,.846)
        if(!g.level)return
        horizontal(x,sill-.18*s,Z,w,.21*s,C.red,M.wood)
        horizontal(x,top-.29*s,Z,w,.33*s,C.red,M.wood)
        const a=back?-1:1
        for(let k=0;k<=4;k++)g.box(x+(k/4-.5)*L,sill,Z+.127*s*a,.109*s,top-sill,.13*s,C.post,M.wood)
        for(let k of [.13,.71,.88])g.box(x,sill+(top-sill)*k,Z+.154*s*a,L,.071*s,.13*s,C.red,M.wood)
        if(!taihe&&g.level===2)for(let k=1;k<21;k++)
          g.box(x+(k/21-.5)*L,sill,Z+.099*s*a,.039*s,top-sill,.057*s,0xbb492b,M.wood)
      }
      screen(Z,false)
      if(outer){
        screen(-D*.476,true)
        const A=delta>0?1:-1
        for(const X of [x+A*w*.48,x-A*w*.5])g.box(X,y,0,.33*s,h,D*.94,C.wall,M.plaster,2.97)
        g.box(x,y,0,w-.04,h-.23,D*.89,0x411d14)
      }
      continue
    }
    horizontal(x,lintel,z,w,top-lintel,C.white,M.beam)
    horizontal(x,lintel-.093*s,z,w,.113*s,C.red,M.wood)
    for(const v of sides){
      const X=x+v*L*.5,open=delta!==0,ang=open?1.45*v:0
      const W=L*.498,H=lintel-y-.164*s
      g.box(X,y,z,.188*s,h,.425*s,C.post,M.wood)
      g.at(X,y+.058*s,z,ang,()=>{
        const center=-v*W*.5,face=.094*s
        g.box(center,0,0,W,H,.183*s,C.white,g.macro?M.studded:M.gate)
        if(!g.level)return
        for(const f of sides){
          g.box(center,.034*s,face*f,W,.193*s,.045*s,0x995033,M.bronze)
          g.box(-v*(W-.042*s),0,face*f,.072*s,H,.065*s,C.red,M.wood)
        }
        if(g.macro)for(let k=0;k<9;k++)for(let j=0;j<9;j++)
          g.oval(-v*W*(k+.5)/9,(j+.5)*H/9,face,.057*s,.057*s,.058*s,C.gold,M.bronze,6)
        if(g.level===2){
          const u=-v*W*.857,Y=H*.437
          g.oval(u,Y,face,.154*s,.179*s,.067*s,C.gold,M.bronze,9)
          const ring=Array.from({length:13},(_,j)=>[u+Math.sin(j*TAU/12)*.117*s,Y+(.117*Math.cos(j*TAU/12)-.144)*s,face+.082*s])
          g.line(ring,.019*s,C.gold,M.bronze,6)
        }
      })
    }
  }
  if(g.level){
    // Continuous purlin, painted struts and panelled ceiling in the vestibule.
    for(const z0 of [-.31,0,.31]){
      g.box(0,top-.09*s,z0*D,sum(xx),.39*s,.53*s,C.white,M.beam,3.14,true)
    }
    g.box(0,top+.33*s,0,sum(xx),.14*s,D,C.white,M.caisson,1.85,true,.78)
  }
}
function doors(g,xx,z,y,h,r,mode,back=false){
  const grid=lines(xx),w=sum(xx),detail=g.level
  if(!detail&&!mode){
    g.quad([-w/2,y+h,z],[w/2,y+h,z],[w/2,y,z],[-w/2,y,z],C.white,M.door,[0,0,xx.length,1],.91,[0,0,1]);return
  }
  for(let i=0;i<xx.length;i++){
    const X=grid[i],x=X+xx[i]*.5,L=xx[i]-.05,gap=Math.abs(i-(xx.length-1)/2)
    const gate=mode==='gate',kunning=mode==='kunning'
    if(gate&&gap<1.51)continue
    if(mode==='throne'&&!gap&&!back){
      g.box(x,y+h*.826,z-.089,L,h*.174,.28,C.white,M.lattice)
      g.box(x,y+h*.825,z,L,.106,.368,C.red,M.wood)
      g.box(x,y,z,L,.125,.502,C.deep,M.wood)
      for(const v of sides)for(let i=0;i<2;i++){
        g.at(x+v*(L*.5-.631-i*.155),y+.119,z-.97,v*(Math.PI*.5-.132-i*.08),()=>{
          g.box(0,0,0,L*.215,h*.81,.114,C.white,M.door)
          for(let dir of sides)g.box(L*.103*dir,0,.063,.081,h*.81,.079,0xac381e,M.wood)
          g.box(0,h*.31,.071,L*.214,.08,.06,0xeb9f3b,M.gold)
          g.oval(v*L*.074,h*.304,.103,.076,.082,.055,0xffda71,M.gold,8)
        })
      }
      continue
    }
    const window=kunning?i!==Math.floor(xx.length/2)+1:gap>2.1
    const floor=window?h*.235:.12
    if(gate){
      g.box(x,y,z,L,h,.58,C.wall,M.plaster,1.8);continue
    }
    if(window)g.box(x,y,z,L,floor,.52,0xbd4933,M.wall,1.85)
    const base=y+floor
    g.box(x,base,z-.15,L,h*.83-floor,.34,C.white,kunning?(window?M.window:M.studded):M.door,0,false,1.05)
    g.box(x,y+h*.83,z-.12,L,h*.17,.3,C.white,M.lattice)
    if(!detail)continue
    
    g.box(x,y,z,L,.18,.39,C.dark,M.wood)
    g.box(x,y+h*.826,z,L,.122,.25,C.rouge,M.wood)
    g.box(x,y+h*.94,z,L,h*.06,.36,C.red,M.wood)
    if(detail===2){
      for(let j=0;j<4;j++){
        const X=grid[i]+L*(j+.5)/4+.025
        const Z=z+.085
        g.box(X-L*.12,base,Z,.076,h-floor,.104,C.rouge,M.wood)
        g.box(X,base+(h*.83-floor)*.38,Z,L*.25,.09,.112,0xc34a28,M.wood)
        if(!window){
          const u=X+(j%2?-1:1)*L*.077,H=base+(h*.83-floor)*.38
          g.oval(u,H,Z+.055,.067,.077,.059,0xffcc65,M.bronze,6)
          g.box(X,base+.13,Z,L*.24,.055,.125,C.rouge,M.wood)
        }
      }
    }
  }
}
// The body, the roof apron and the crown can be tuned separately for each monument.
export function hall(g,opt){
  const {w,d,n=5,m=3,eave=7.2,double=false,kind='hip',sign=-1,scale:s=1,beasts=0,ornament=0,
    edge=2.55*s,dist=2.68*s,rise=2.7*s,mode='',col=C.post,tile=C.tile,front=true,
    ornate=true,plinth=.28,portico=true,upperEdge=edge*.89,roofW=w+edge*2,roofD=d+edge*2,
    height=eave+(double?rise+3.33*s:0)+d*.31+1.22*s,radius=.365*s,closedSides=true}=opt
  const xx=spans(w,n),zz=spans(d,m),W=sum(xx),D=sum(zz),X=lines(xx),Z=lines(zz)
  const innerX=portico&&xx.length>3&&!opt.fullGates?xx.slice(1,-1):xx.map(t=>t*clamp((W-2*dist)/W,.5,1))
  const innerZ=portico&&zz.length>3?zz.slice(1,-1):zz.map(t=>t*clamp((D-2*dist)/D,.5,1))
  const iw=portico?sum(innerX):W,id=portico?sum(innerZ):D
  const lod=g.level
  g.box(0,0,0,W+2.15*s,plinth,D+2.15*s,C.stone,M.marble,2.1)
  const b0=belt(g,xx,zz,eave,roofW,roofD,s,false,ornate)
  const h=b0-plinth
  const ceremonial=mode==='gate'&&(sign===2||sign===6)
  if(ceremonial)threshold(g,xx,D,plinth,h+.14,radius,sign)
  if(mode!=='open'&&!ceremonial){
    if(mode!=='gate'&&(sign!==3||!lod))g.box(0,plinth,0,iw-.25,h+.15,id-.59,0x68231e,M.plaster,3)
    for(const side of sides){
      g.at(0,0,0,side===1?0:Math.PI,()=>doors(g,portico?innerX:xx,id*.5,plinth,h+.14,radius,sign===3&&lod?'throne':mode,side<0))
      if(closedSides)g.box(side*(iw*.5-.21),plinth,0,.44,h+.38,id+.35,C.wall,M.plaster,2.7)
      else g.at(0,0,0,-side*Math.PI/2,()=>doors(g,portico?innerZ:zz,iw*.5,plinth,h,radius,''))
    }
    if(mode==='gate'){
      if(portico&&W>iw+.2)for(let side of sides){
        const width=(W-iw)/2
        g.box(side*(W+iw)/4,plinth,0,width+.12,h+.08,.65,C.wall,M.plaster,2.55)
      }
      const xs=lines(portico?innerX:xx)
      for(const x of xs){
        if(Math.abs(x)>W*.46-.5)continue
        post(g,x,0,plinth,h+.22,radius,lod,col)
        if(lod)g.box(x,b0-.19,0,.42*s,.52*s,id,C.white,M.brocade,1.8,true)
      }
    }
  }
  for(let zi=0;zi<Z.length;zi++)for(let xi=0;xi<X.length;xi++){
    const outer=xi===0||xi===xx.length||zi===0||zi===zz.length
    if(!outer&&!lod)continue
    if(!outer&&mode==='open'&&xi!==1&&xi!==xx.length-1)continue
    if(!outer&&mode==='gate'&&!ceremonial&&Math.abs(Z[zi])<.55)continue
    const x=X[xi],z=Z[zi]
    if(sign===3&&!outer){
      if(Math.abs(x)<4.3&&Math.abs(z)<5.9)continue
      if(Math.abs(z)<5.9){post(g,x,z,plinth,6.842,.472,1,col);continue}
    }
    post(g,x,z,plinth,h+.29,radius,outer?lod:Math.min(lod,1),col)
  }
  let Y=eave,w2=roofW,d2=roofD
  if(double){
    const upper=opt.upper||[iw,id]
    const [uw,ud]=upper
    w2=opt.crownW||uw+upperEdge*2;d2=opt.crownD||ud+upperEdge*2
    roof(g,{w:roofW,d:roofD,y:eave,h:rise,kind:'apron',topW:uw-.33,topD:ud-.33,
      scale:s,colour:tile,beasts:opt.below??beasts,lift:opt.lift})
    const y=eave+rise
    Y=y+3.34*s
    const ix=innerX.map(t=>t*uw/sum(innerX)),iz=innerZ.map(t=>t*ud/sum(innerZ))
    belt(g,ix,iz,Y,w2,d2,s,true,ornate)
    g.box(0,y-.24*s,0,uw-.2,2.65*s,ud-.2,C.white,M.brocade,1.7)
    if(sign>=0&&front)plaque(g,sign,0,y+1.37*s,ud/2+(d2-ud)*.38,1.52*s,2.04*s,.23)
  }else if(sign>=0&&front)plaque(g,sign,0,eave-2.42*s,D/2+edge*.66,1.39*s,2.26*s,.12)
  const extra=kind==='point'?2.15*s:kind==='flat'?.27:.82*s
  roof(g,{w:w2,d:d2,y:Y,h:Math.max(.75,height-Y-extra),kind,beasts,ornament,scale:s,colour:tile,
    topW:opt.topW,topD:opt.topD,lift:opt.lift})
}
export const taihe={
  w:sum(taiheGrid.x),d:sum(taiheGrid.z),n:taiheGrid.x,m:taiheGrid.z,sign:3,
  eave:9.34,double:true,roofW:68.7,roofD:42.05,crownW:62.8,crownD:35.4,rise:2.7,upper:[52.8,26.4],
  scale:1.035,beasts:10,ornament:3.4,radius:.445,height:26.92,plinth:.33,edge:4.4
}

