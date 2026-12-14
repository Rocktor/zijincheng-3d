import {studFace} from './tablet-mounts.js'
import {gildedBrace,taohuan} from './carvers.js'
import {framePlan,elevation,axisData} from './frames.js'
import {room,rooms} from './rooms.js'
import {plaque} from './tablet.js'
export {plaque}
import {bracketSet} from './joinery.js'
import {C,M,TAU,sides,clamp,lerp} from './geometry.js'
import {roof} from './roof.js'

// Keep the published *present* overall column-to-column dimensions
// separate from the historical bay ratios. Do not scale the roof or terrace
// as if they were column centres. See DPM Journal 247037, p. 1.
export const surveyedTaihe={width:60.11,depth:33.33}
const fitRecord=(ratio,total)=>ratio.map(v=>v*total/sum(ratio))
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
export const taiheGrid={
 x:fitRecord([11.1,17.3,17.3,17.3,17.3,26.35,17.3,17.3,17.3,17.3,11.1],surveyedTaihe.width),
 z:fitRecord([11.1,23.27,34.85,23.27,11.1],surveyedTaihe.depth)
}
export const taiheAxes=Object.fromEntries(Object.entries(taiheGrid).map(([axis,a])=>[axis,lines(a)]))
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
function post(g,x,z,y,h,r,detail,paint=C.post){
  if(!detail){g.box(x,y,z,r*1.75,h,r*1.75,paint,M.wood);return}
  const f=r*1.15,n=detail===2?20:9
  g.lathe(x,y,z,[[.02,1.53],[.21,1.53],[.24,1.43],[.3,1.26],[.48,1.19],[.56,1.4],[.64,1.23],[.65,0]].map(([Y,R])=>[Y*f,R*r]),C.marble,M.marble,n)
  g.lathe(x,y+.56*f,z,[[0,1.01*r],[.2*h,1.024*r],[.65*h,.988*r],[h-.56*f,.925*r]],paint,M.wood,n)
  if(detail===2){
    g.post(x,y+.65*f,z,r*1.04,.08,0x773228,M.wood,n)
    g.post(x,y+h-.26*f,z,r*.99,.21*f,0xc88a45,M.bronze,n)
  }
}
export function hexi(g,x,y,z,W,H,s,xuan=false){
  const N=[0,0,1]
  const strip=(u,v,a,b,m,U=0,V=1,depth=0,occl=1)=>g.quad(
    [x+W*u,y+H*b,z+depth],[x+W*v,y+H*b,z+depth],
    [x+W*v,y+H*a,z+depth],[x+W*u,y+H*a,z+depth],
    C.white,m,[U,0,V,1],occl,N)
  for(const d of sides){
    const half=(l,r,a,b,m)=>d<0?strip(-r,-l,a,b,m):strip(l,r,a,b,m,1,0)
    if(xuan){
      half(0,.231,.02,.986,M.xuanHeart)
      half(.231,.491,.02,.986,M.xuanWing)
      half(.491,.5,.02,.986,M.hexiPost)
      continue
    }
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
function haunch(g,x,y,z,v,s){
  // Stepped, scrolled que-ti shaped like paired ruyi heads.
  const line=[[.113,1.025],[.334,1.021],[.386,1.064],[.511,1.051],[.548,.978],
     [.612,.947],[.722,.966],[.801,.911],[.815,.792],[.777,.693],
     [.884,.637],[1.009,.673],[1.134,.638],[1.175,.516],[1.162,.397],
     [1.241,.371],[1.381,.407],[1.469,.353],[1.57,.355],[1.621,.238],[1.83,.183],[1.872,.004]]
  const depth=.199*s
  const at=(a,b,d=0)=>[x+v*a*s,y-b*s,z+d]
  let j=0
  for(let k of (g.level===2?[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]:[4,8,11,14,16,19,21])){
    const [a,b]=line[j],[c,d]=line[k],P=at(a,b),Q=at(c,d)
    g.quad(at(a,0),at(c,0),Q,P,C.white,M.cornerPaint,[a/1.88,0,c/1.88,0,c/1.88,d/1.07,a/1.88,b/1.07],.972,[0,0,1])
    if(g.level===2){
      g.quad(P,Q,at(c,d,-depth),at(a,b,-depth),0x415a4e,M.wood,undefined,.89)
      const U=at(a,b-.006,.004),V=at(c,d-.006,.004)
      g.quad(U,V,at(c,d-.027,.004),at(a,b-.027,.004),0xd7aa56,M.bronze,undefined,1,[0,0,1])
    }
    j=k
  }
}
function face(g,widths,z,yTop,edge,s,upper,extra=false,gilding=0,counts=null){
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
    hexi(g,x,b0+.185*s,Z+.176*s,u,hh,s,gilding<0)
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
    // Light behind weathered carved fretwork makes the rounded ends legible.
    // The supporting block occupies the column axis, not the air in the bay.
    if(!upper&&gilding!==-2)for(let dir of sides){
      const X=grid[i+(dir<0?1:0)]
      if(gilding>0)gildedBrace(g,X,b0-.075*s,z+.301*s,dir,Math.min(s*.963,u/5.312))
      else haunch(g,X,b0-.067*s,z+.334*s,dir,Math.min(s,u/3.87))
    }
    if(gilding===22)g.at(x,0,0,0,()=>taohuan(g,u,z+.206*s,arm+.046*s,s))
    const count=counts?counts[i]+1:Math.max(1,Math.round(u/((detail===2?1.35:2.1)*s)))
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
export function belt(g,xx,zz,yTop,ew,ed,s,upper=false,ornate=true,lightwell=null,gilding=0,counts=null){
  const w=sum(xx),d=sum(zz),cap=yTop-.73*s
  let b0
  for(let side=0;side<4;side++){
    const even=side%2===0,over=(even?ed-d:ew-w)/2
    g.at(0,0,0,-side*Math.PI/2,()=>{
      b0=face(g,even?xx:zz,(even?d:w)*.5,yTop,over,s,upper,ornate&&side===0,side===0||gilding<0?gilding:0,counts?.[even?0:1])
    })
  }
  const W=w+(ew-w)*.44,D=d+(ed-d)*.44
  if(lightwell){
    const [iw,id]=lightwell
    for(let v of sides){
      g.box(v*(W+iw)/4,cap,0,(W-iw)*.5,.14*s,D,C.white,M.caisson,1.42,true)
      g.box(0,cap,v*(D+id)/4,iw,.14*s,(D-id)*.5,C.white,M.caisson,1.42,true)
    }
  }else{
    g.quad([-W/2,cap,-D/2],[W/2,cap,-D/2],[W/2,cap,D/2],[-W/2,cap,D/2],C.white,M.caisson,[0,0,W/1.42,D/1.42],.85,[0,-1,0])
    g.box(0,cap+.025,0,w,.77*s,d,C.green,M.plaster,2)
  }
  return b0
}
// A separate screen for the two great ceremonial gates. The door leaves
// sit behind the front columns. Their angles describe one possible opening.
function threshold(g,xx,D,y,h,r,sign,front){
  const grid=lines(xx),taihe=sign===2
  const z=taihe?-D*.23:-D*.5+.14,mid=(xx.length-1)/2,s=h/5
  const top=y+h,lintel=top-(taihe?.58:1.62)*s
  const horizontal=(x,Y,Z,W,H,col,mat)=>g.box(x,Y,Z,W,H,.31*s,col,mat,0,true)
  for(let i=0;i<xx.length;i++){
    const delta=i-mid,w=xx[i],x=grid[i]+w/2,L=taihe?w-r*1.26:w*(delta?.456:.417)
    if(Math.abs(delta)>1){
      // A sill and a framed, deeply inset window at the ends of the open portico.
      const outer=i===0||i===xx.length-1
      const Z=outer?D*.477:z
      const sill=y+h*.269
      const screen=(Z,back)=>{
        if(!taihe){
          // Sill, side lights and the wider central field are framed separately.
          const a=back?-1:1,H=top-sill
          g.box(x,y,Z,w,sill-y,.49*s,C.white,M.bond,2.27)
          g.box(x,sill,Z,w,H,.19*s,C.white,M.fangyan,1.232,false,.922)
          horizontal(x,sill-.16*s,Z,w,.186*s,C.post,M.wood)
          horizontal(x,top-.19*s,Z,w,.194*s,C.red,M.wood)
          if(!g.level)return
          for(const k of [-.5,-.266,.266,.5]){
            const X=x+k*L
            g.box(X,sill,Z+.155*s*a,.153*s,H,.152*s,C.post,M.wood)
            if(g.level===2)for(const v of sides)g.box(X+v*.066*s,sill,Z+.236*s*a,.014*s,H,.018*s,0xdcad50,M.gilt)
          }
          for(const k of [.025,.812,.928]){
             const Y=sill+H*k
             g.box(x,Y,Z+.169*s*a,L,.129*s,.131*s,C.red,M.wood)
             if(g.level===2)g.box(x,Y+.043*s,Z+.241*s*a,L,.014*s,.018*s,0xe4b955,M.gilt)
          }
          return
        }
        const wall=taihe?0xaa4228:0x84807b
        g.box(x,y,Z,w,sill-y,.49*s,wall,taihe?M.plaster:M.stone,1.95)
        g.box(x,sill,Z,w,top-sill,.19*s,C.white,taihe?M.lattice:M.window,0,false,.846)
        if(!g.level)return
        horizontal(x,sill-.18*s,Z,w,.21*s,C.red,M.wood)
        horizontal(x,top-.29*s,Z,w,.33*s,C.red,M.wood)
        const a=back?-1:1
        for(let k=0;k<=4;k++)g.box(x+(k/4-.5)*L,sill,Z+.127*s*a,.109*s,top-sill,.13*s,C.post,M.wood)
        for(let k of [.13,.71,.88])g.box(x,sill+(top-sill)*k,Z+.154*s*a,L,.071*s,.13*s,C.red,M.wood)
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
    if(taihe){
      horizontal(x,lintel,z,w,top-lintel,C.white,M.beam)
      horizontal(x,lintel-.093*s,z,w,.113*s,C.red,M.wood)
    }else{
      // Qianqing Gate. The signed transom is above the rear leaves.
      // In the oblique view the front lintel occludes its upper edge.
      // Four studs share the same pitch as the two feet of the board.
      horizontal(x,lintel,z,w,top-lintel,C.post,M.wood)
      horizontal(x,lintel+.328,z+.071,w,.327,C.white,M.beam)
      horizontal(x,lintel-.051,z+.039,w,.131,0x8d281d,M.wood)
      horizontal(x,lintel-.048,z+.061,L+.135,.031,0xce9042,M.bronze)
      for(const v of sides){
        const edge=x+v*(L+w)*.25,span=(w-L)*.5
        horizontal(edge,y,z,span,lintel-y,C.post,M.wood)
        if(g.level)for(const j of [-1,1]){
          const t=edge+j*(span-.466)*.5
          g.box(t,y+.139,z+.157,.023,lintel-y-.321,.034,0xcc9250,M.wood)
          g.box(edge,y+(j>0?lintel-y-.199:.139),z+.157,span-.463,.024,.034,0xcc9250,M.wood)
        }
      }
      for(const n of [-1.5,-.5,.5,1.5]){
        const px=x+n*L*.339,py=lintel+.076
        g.rod([px,py,z+.085],[px,py,z+.548],.139,0x9d2e24,M.wood,8)
        g.rod([px,py,z+.545],[px,py,z+.562],.146,0xe2b054,M.foil,8)
        studFace(g,px,py,z+.562,.146,8,0xb32b21,0xffce78)
      }
      if(!delta&&front)plaque(g,6,x,lintel+1.009,z+.646)
    }
    // The central pair is closed. Cover the joint with the vertical meeting stile.
    if(delta===0)g.box(x,y+.048*s,z+.054*s,.121*s,lintel-y-.142*s,.174*s,C.post,M.wood)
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
function doors(g,xx,z,y,h,r,mode,back=false,sill=0xbd4933){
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
    const window=kunning?i!==Math.floor(xx.length/2)+1:mode==='study'?gap>0:gap>2.1
    const floor=window?h*.235:.12
    if(gate){
      g.box(x,y,z,L,h,.58,C.wall,M.plaster,1.8);continue
    }
    if(window)g.box(x,y,z,L,floor,.52,sill,M.wall,1.85)
    const base=y+floor
    g.box(x,base,z-.15,L,h*.83-floor,.34,C.white,kunning?(window?M.window:M.studded):mode==='study'&&gap?M.window:M.door,0,false,1.05)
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
  if(axisData[opt.sign])opt={...opt,...axisData[opt.sign]}
  const {w,d,n=5,m=3,eave=7.2,double=false,kind='hip',sign=-1,scale:s=1,beasts=0,ornament=0,
    edge=2.55*s,dist=2.68*s,rise=2.7*s,mode='',col=C.post,tile=C.tile,front=true,
    ornate=true,plinth=.28,portico=true,upperEdge=edge*.89,roofW=w+edge*2,roofD=d+edge*2,
    height=eave+(double?rise+3.33*s:0)+d*.31+1.22*s,radius=.365*s,closedSides=true}=opt
  const xx=spans(w,n),zz=spans(d,m),W=sum(xx),D=sum(zz),X=lines(xx),Z=lines(zz)
  const innerX=portico&&xx.length>3&&!opt.fullGates?xx.slice(1,-1):xx.map(t=>t*clamp((W-2*dist)/W,.5,1))
  const innerZ=portico&&zz.length>3?zz.slice(1,-1):zz.map(t=>t*clamp((D-2*dist)/D,.5,1))
  const iw=portico?sum(innerX):W,id=portico?sum(innerZ):D
  const plan=framePlan(opt.roomKey??sign,xx,zz),lod=g.level
  const chamber=opt.roomKey??sign
  const interior=lod&&rooms[chamber]
  if(interior)room(g,chamber,plan?Math.min(plan.w,iw||plan.w):iw,plan&&plan.porch==='none'?D:id,eave-.73*s,plinth,plan)
  if(g.roomOnly)return
  if(!plan&&!opt.screen)g.box(0,0,0,W+2.15*s,plinth,D+2.15*s,C.stone,M.marble,2.1)
  if(g.distantCourt&&!opt.screen){
    // Coarse, closed hall for neighbouring views, with both eaves on
    // their actual rings. No fake ground-level block under the terraces.
    g.box(0,0,0,W,eave-1.11,D,0x962d22,M.wood,2.714)
    g.box(0,eave-1.11,0,W+.56,1.137,D+.56,C.white,M.beam,4.53)
    let Y=eave,X=roofW,Z=roofD
    if(double){
      const [a,b]=opt.upper||[iw,id]
      roof(g,{w:X,d:Z,y:Y,h:rise,kind:'apron',topW:a-.33,topD:b-.33,scale:s,small:true})
      Y+=rise
      g.box(0,Y-.299,0,a,3.34*s+.299,b,C.white,M.brocade,2.563)
      Y+=3.34*s;X=opt.crownW||a+upperEdge*2;Z=opt.crownD||b+upperEdge*2
    }
    roof(g,{w:X,d:Z,y:Y,h:height-Y-(kind==='point'?2.15:.82)*s,kind,scale:s,small:true,decoratedGable:opt.decoratedGable})
    return
  }
  const b0=belt(g,xx,zz,eave,roofW,roofD,s,false,ornate,lod&&sign===3?[taiheAxes.x[10]*2-.107,taiheAxes.z[4]*2-.232]:null,opt.gilding||0)
  const h=b0-plinth
  const ceremonial=mode==='gate'&&(sign===2||sign===6||opt.ceremonial)
  if(opt.screen)opt.screen(g,{xx,X,Z,D,W,plinth,h,H:b0,r:radius,s},post)
  else if(ceremonial)threshold(g,xx,D,plinth,h+.14,radius,sign,front)
  if(plan)elevation(g,plan,plinth,h,radius,s,post,col)
  else if(!opt.screen&&mode!=='open'&&!ceremonial){
    if(mode!=='gate'&&!interior&&(sign!==3||!lod))g.box(0,plinth,0,iw-.25,h+.15,id-.59,0x68231e,M.plaster,3)
    for(const side of sides){
      g.at(0,0,0,side===1?0:Math.PI,()=>doors(g,portico?innerX:xx,id*.5,plinth,h+.14,radius,sign===3&&lod?'throne':mode,side<0,opt.sill))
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
  if(!plan&&!opt.screen)for(let zi=0;zi<Z.length;zi++)for(let xi=0;xi<X.length;xi++){
    const outer=xi===0||xi===xx.length||zi===0||zi===zz.length
    if(!outer&&!lod)continue
    if(interior&&Math.abs(X[xi])<iw/2-.214&&Math.abs(Z[zi])<id/2-.17)continue
    if(!outer&&mode==='open'&&xi!==1&&xi!==xx.length-1)continue
    if(!outer&&mode==='gate'&&!ceremonial&&Math.abs(Z[zi])<.55)continue
    const x=X[xi],z=Z[zi]
    if(opt.square&&outer)g.box(x,plinth,z,radius*1.64,h+.29,radius*1.64,col,M.wood)
    else post(g,x,z,plinth,h+.29,radius,outer?lod:Math.min(lod,1),col)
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
    const ix=innerX.map(t=>t*uw/sum(innerX)),iz=plan?.ring?plan.lateral:innerZ.map(t=>t*ud/sum(innerZ))
    belt(g,ix,iz,Y,w2,d2,s,true,ornate,null,opt.gilding<0?opt.gilding:0)
    g.box(0,y-.24*s,0,uw-.2,2.65*s,ud-.2,C.white,M.brocade,1.7)
    // Offsets from the base of the upper storey and its column axes.
    const mount={9:[1.108,2.93],11:[1.273,2.664],12:[1.211,2.703],21:[1.014,2.959],23:[.921,2.43]}[sign]
    if(mount&&front)plaque(g,sign,0,y+mount[0],ud/2+mount[1])
    else if(sign>=0&&front)plaque(g,sign,0,y+1.384*s,ud/2+(d2-ud)*.481,1.52*s,(sign===13?2.893:sign===5?1.719:1.931)*s,.155)
  }else if(sign>=0&&sign!==6&&front){
    // Fit each centre to the host beam. Do not centre the sign on
    // the door leaf, which can be a bay farther back than the eaves.
    const position={4:[1.212,1.931],16:[.573,1.68],17:[1.029,1.987],22:[.887,2.075]}[sign]
    if(position)plaque(g,sign,0,b0+position[0],D*.5+position[1])
    else if(sign===26||sign===30){
      const rear=sign===26?-D*.5+zz[0]:0,span=xx[(xx.length-1)/2]
      const level=b0-(sign===26?.493:.386)
      g.box(0,level,rear,span,1.126,.372,C.post,M.wood)
      g.box(0,level+.132,rear+.052,span,.238,.329,C.white,M.beam)
      g.box(0,level+.906,rear+.062,span,.291,.341,C.white,M.hexiPanel)
      for(const v of [-1.5,-.5,.5,1.5]){
        const x=v*(sign===26?.92:.692),Y=level-.092
        g.rod([x,Y,rear],[x,Y,rear+.422],.127,0x952d1f,M.wood,6)
        g.rod([x,Y,rear+.417],[x,Y,rear+.439],.134,0xca9639,M.bronze,6)
        studFace(g,x,Y,rear+.439,.134,6,0x812115,0xca9639)
      }
      plaque(g,sign,0,level+(sign===26?1.028:.694),rear+(sign===26?.584:.543))
    }else if(sign===24||sign===25){
      // Keep the model transom and column grid. The two clear crops
      // place the centres of the inner pins about 0.52 field widths
      // apart and 0.094 field heights below the bottom of the blue.
      const east=sign===24,span=xx[(xx.length-1)/2]
      const z=-D*.5+zz[0],sill=b0-(east?1.746:1.611),py=sill+(east?1.470:1.370)
      g.box(0,sill,z,span,eave-.733*s-sill,.343,C.post,M.wood)
      g.box(0,sill-.086,z+.043,span,.165,.467,0x88271b,M.wood)
      g.box(0,sill+.57,z+.042,span,.274,.318,C.white,M.beam)
      for(const n of [-1.5,-.5,.5,1.5]){
        const px=n*(east?.751:.716),r=east?.111:.106,t=sill+.185
        g.rod([px,t,z],[px,t,z+.446],r,C.post,M.wood,8)
        g.rod([px,t,z+.442],[px,t,z+.461],r*1.08,0xd4a954,M.bronze,8)
        studFace(g,px,t,z+.461,r*1.08,8,C.red,0xd4a954)
      }
      plaque(g,sign,0,py,z+.51)
    }
    else plaque(g,sign,0,eave-2.334*s,D/2+edge*(sign===8?.592:.918),1.39*s,(sign===8?1.493:2.152)*s,.095)
  }
  const extra=kind==='point'?2.15*s:kind==='flat'?.27:.82*s
  // Interior exclusion volumes. The spans below are deliberately smaller
  // than the opaque paper screens and roof. Never continue one through
  // a porch or across the openings in a gate. Each slab must fit at all
  // levels of detail. Only acquire them when generating the registry.
  if(g.level===1&&sign>=0&&Math.abs(g.tr[4])<.001&&!opt.screen){
    const [x,b,z]=g.tr
    const put=(w,d,start,end)=>{
      if(end<=start+.1)return
      ;(g.blocks??=[]).push([x,b+(start+end)/2,z,w/2,(end-start)/2,d/2])
    }
    const closed=mode!=='open'&&mode!=='gate'&&sign!==3
    const A=closed?plinth+.231:eave-.439*s
    const U=double?(opt.upper||[iw,id]):[W,D]
    const e=double?Math.min(U[0],iw):iw,f=double?Math.min(U[1],id):id
    if(closed)put(iw-.86,id-.86,A,eave-.159*s)
    const headroom=Math.max(.751,height-Y-extra)
    put(e-.971,f-.832,A,Y-.083)
    put(Math.min(e-.91,w2*.422),Math.min(f-.74,d2*.393),A,Y+headroom*.417)
    put(Math.min(e-.914,w2*.223),Math.min(f-.72,d2*.204),A,Y+headroom*.65)
  }
  roof(g,{w:w2,d:d2,y:Y,h:Math.max(.75,height-Y-extra),kind,beasts,ornament,scale:s,colour:tile,
    topW:opt.topW,topD:opt.topD,lift:opt.lift,small:!!g.distantCourt,decoratedGable:opt.decoratedGable})
}
export const taihe={
  w:sum(taiheGrid.x),d:sum(taiheGrid.z),n:taiheGrid.x,m:taiheGrid.z,sign:3,
  eave:9.34,double:true,roofW:68.7,roofD:42.05,crownW:62.8,crownD:35.4,rise:2.7,upper:[52.8,26.4],
  scale:1.035,beasts:10,ornament:3.4,radius:.445,height:26.92,plinth:.33,edge:4.4
}
