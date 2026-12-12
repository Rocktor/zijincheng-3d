import {figure} from './figures.js'
import {C,M,TAU,sides,clamp,norm,cross,sub,add,lerp,mix} from './geometry.js'
const gilt=0xffca60, glaze=0xf6ac43
export function finial(g,y,s=1){
  const n=g.level?14:7
  g.lathe(0,y,0,[[0,.76],[.2,.89],[.38,.65],[.49,.7],[.55,.44],[.7,.49],[.8,.4],[1.16,.76],[1.51,.82],[1.9,.62],[2.12,.22],[2.15,0]].map(([a,r])=>[a*s,r*s]),0xffd566,M.bronze,n)
  if(g.level)for(let i=0;i<12;i++){
    const a=i*TAU/12
    g.oval(.6*s*Math.cos(a),y+.29*s,.6*s*Math.sin(a),.18*s,.28*s,.18*s,C.gold,0,5)
  }
}
// The gilded ridge-end ornament wraps the end of the main ridge.
function chiwen(g,x,y,s,dir,col){
  const k=s/3.4
  g.at(x,y,0,dir<0?Math.PI:0,()=>{
    if(!g.level){
      g.lathe(0,0,0,[[0,.8*k],[1.05*k,.98*k],[3.28*k,.44*k],[3.4*k,0]],col,0,5,.75)
      return
    }
    const ring=[[-.99,0],[.83,0],[1.16,.74],[.86,1.45],[1.19,2.19],[1.1,3.12],[.61,3.4],[.15,3.19],[.34,2.54],[-.11,1.89],[-.44,2.4],[-.72,2.46],[-.42,1.67],[-1.27,1.25],[-1.27,.83],[-.86,.67]]
    for(const side of sides){
      const p=([X,Y])=>[X*k,Y*k,side*.42*k]
      for(let i=0;i<ring.length;i++){
        const a=p(ring[i]),b=p(ring[(i+1)%ring.length])
        g.tri([.23*k,1.39*k,.65*k*side],a,b,col,M.ridge,[.5,.5,a[0],a[1],b[0],b[1]],1,[0,.05,side])
        if(side===1)g.quad(a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]],col,M.ridge)
      }
      g.oval(-.63*k,1.31*k,side*.49*k,.31*k,.26*k,.17*k,gilt,0,7)
      g.oval(-.68*k,1.33*k,side*.64*k,.108*k,.135*k,.08*k,0x745331,0,6)
      g.rod([.2*k,2.8*k,.48*k*side],[.6*k,3.15*k,.48*k*side],.15*k,gilt,0,6)
      if(g.level===2){
        for(let j=0;j<5;j++)g.line([[.84*k,(.62+j*.27)*k,.53*k*side],[.14*k,(.48+j*.26)*k,.67*k*side],[-.18*k,(.78+j*.24)*k,.59*k*side]],.045*k,gilt)
        for(let j=0;j<6;j++)g.rod([(-1.21+.15*j)*k,.88*k,.44*k*side],[(-1.18+.15*j)*k,.65*k,.45*k*side],.064*k,0xffdd85,0,4,.017*k)
      }
    }
    g.rod([0,1.5*k,0],[-.05*k,3*k,0],.09*k,C.gold,0,6)
    g.box(-.04*k,2.52*k,0,.55*k,.15*k,.21*k,C.gold)
  })
}
// A separate rectangular apron is used for lower eaves, so its surface cannot
// poke through the upper roof. Hip, gable, pyramidal and flat crowns share the same loft.
export function roof(g,{w,d,y,h,kind='hip',topW,topD=0,beasts=0,ornament=0,scale=1,colour=C.tile,lift,flourish=1,small=false}){
  const lod=g.level, detail=small?0:lod
  const lower=kind==='apron',point=kind==='point',gable=kind==='gable',straight=kind==='straight',flat=kind==='flat'
  const s=scale, halves=[w*.5,d*.5]
  const corn=lift??Math.min(1.2*s,h*.44)
  const hipWidth=point?0:lower||flat?topW/2:straight?w*.5:gable?w*.5-d*.186:Math.max(.1,(w-d)*.5)
  const zEnd=topD/2,runZ=d/2-zEnd,runX=w/2-hipWidth,join=.4
  function widths(t){return [w*.5-runX*(gable?Math.min(1,t/join):t),d*.5-runZ*t]}
  const height=t=>h*(lower?(.67*t+.33*t*t):(.54*t+.32*t*t+.14*t*t*t))
  function pointAt(face,t,u){
    const [a,b]=widths(t),e=face%2
    let X=(e?b:a)*u,Z=e?a:b
    let k=Math.pow(Math.abs(u),5)*(1-t)**2
    const Y=y+height(t)+corn*k
    switch(face){
      case 0:return [X,Y,Z]
      case 1:return [Z,Y,-X]
      case 2:return [-X,Y,-Z]
      default:return [-Z,Y,X]
    }
  }
  const steps=detail?(lower?4:10):(small?1:3)
  const intervals=Array.from({length:steps+1},(_,i)=>i/steps)
  if(gable&&!intervals.includes(join))intervals.push(join)
  intervals.sort((a,b)=>a-b)
  for(let face=0;face<4;face++){
    const side=face%2,half=halves[side]
    if(straight&&side){
      {const a=pointAt(face,0,-1),b=pointAt(face,0,1),p=pointAt(face,1,0)
        g.tri(a,b,p,C.wall,M.wall,[0,0,d/3,0,d/6,h/3],1,[face===1?1:-1,0,0])}
      continue
    }
    const columns=detail===2?24:detail?12:small?2:6
    const len=Math.hypot(h,side?runX:runZ),part=side&&gable
    const tileScale=1/(2.02*clamp(s,.7,1.15))
    const uv=(t,u)=>[widths(t)[side]*u*tileScale,(1-t)*len*tileScale]
    for(let i=0;i<columns;i++){
      const u=i*2/columns-1,v=(i+1)*2/columns-1
      const a=pointAt(face,0,u),b=pointAt(face,0,v),out=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][face]
      if(!small){
        const c=add(b,[0,-.25*s,0]),e=add(a,[0,-.25*s,0])
        g.quad(a,b,c,e,colour,M.ridge,[u*half,0,v*half,1],.93,out)
        const A=add(e,[0,-.24*s,0]),B=add(c,[0,-.24*s,0])
        g.quad(e,c,B,A,C.white,M.rim,[u*half/2,0,v*half/2,1],.88,out)
        const m=pointAt(face,lower?.68:.27,u),n=pointAt(face,lower?.68:.27,v)
        // Join the soffit tightly at the four hips; flat soffits can protrude through the eave.
        for(let j of [0,2]){m[j]=a[j]*Math.max(.54,1-3.7*s/(j===0?w/2:d/2));n[j]=b[j]*Math.max(.54,1-3.7*s/(j===0?w/2:d/2))}
        m[1]=y-.77*s;n[1]=y-.77*s
        g.quad(A,B,n,m,C.white,M.caisson,[u*half/1.8,0,v*half/1.8,1.4],.74,[0,-1,0])
        if(detail===2){
          const counts=Math.round((v-u)*half/(.28*s))
          for(let j=0;j<counts;j++){
            const t=(j+.5)/counts,U=lerp(A,B,t),V=lerp(m,n,t)
            g.rod(add(U,[0,-.044*s,0]),add(V,[0,-.044*s,0]),.083*s,j%4?C.green:0xba5540,M.wood,4)
            if(j%3===0)g.rod(add(U,[0,-.05*s,0]),add(lerp(U,V,.065),[0,-.052*s,0]),.092*s,C.gold,0,5)
          }
        }
      }
      for(let j=1;j<intervals.length;j++){
        const t=intervals[j-1],T=intervals[j]
        const A=pointAt(face,T,u),B=pointAt(face,T,v),D=pointAt(face,t,u),E=pointAt(face,t,v)
        let N=norm(cross(sub(D,A),sub(E,D)))
        if(N[1]<0)N=N.map(k=>-k)
        if(part&&t>=join){
          g.quad(A,B,E,D,0x8b3d2a,M.plank,[u*4,t,v*4,T],.97,out)
          if(detail&&i===0){
            g.rod(A,D,.245*s,C.gold,M.ridge,7)
            g.rod(pointAt(face,T,1),pointAt(face,t,1),.245*s,C.gold,M.ridge,7)
          }
        }else{
          const tex=[...uv(T,u),...uv(T,v),...uv(t,v),...uv(t,u)]
          g.quad(A,B,E,D,colour,M.tiles,tex,[.93,.93,1,1],N)
        }
      }
    }
    if(!small&&part){
      let a=pointAt(face,join,-1),b=pointAt(face,join,1),p=pointAt(face,1,0)
      g.rod(a,b,.22*s,gilt,M.ridge,6)
      g.rod(lerp(a,b,.5),p,.11*s,0xdca94e,M.wood,6)
      for(let r of [.2,.35,.65,.8])g.rod(lerp(a,b,r),lerp(r<.5?a:b,p,Math.min(r,1-r)*1.6),.085*s,C.gold,0,5)
    }
    // Rolled tile relief and individual circular eave-end tiles.
    if(detail===2){
      const gap=1/(tileScale*8),limit=part?join:1
      for(let i=Math.ceil(-half/gap);i<=Math.floor(half/gap);i++){
        const f=(i+.18)*gap
        if(Math.abs(f)>=half)continue
        const a=pointAt(face,0,f/half)
        const pt=(t,l=0)=>pointAt(face,t,(f+l)/Math.max(widths(t)[side],.001))
        let end=limit
        if(Math.abs(f)+.08>widths(limit)[side])end=(half-Math.abs(f)-.08)/(half-widths(limit)[side])*limit
        const n=Math.ceil(end*(lower?4:10))
        for(let j=0;j<n;j++){
          const t=j/n*end,T=(j+1)/n*end
          const U=add(pt(T),[0,.065*s,0]),V=add(pt(t),[0,.065*s,0])
          for(let a of sides){
            const l=pt(T,.071*s*a),m=pt(t,.071*s*a)
            let N=norm(cross(sub(V,U),sub(m,V)))
            if(N[1]<0)N=N.map(x=>-x)
            const top=norm([N[0]*.49,N[1]+.64,N[2]*.49])
            const axis=face%2?2:0,dir=(face===0||face===3?1:-1)*a
            top[axis]=0
            const outside=N.slice();outside[axis]=dir*.91
            const Nt=norm(top),No=norm(outside)
            g.quad(U,l,m,V,colour,M.roll,[0,T*len/4.62,1,t*len/4.62],a===-1?1.02:.92,[Nt,No,No,Nt])
          }
        }
        const r=.089*s
        const xx=a[0]+[0,.04,0,-.04][face],zz=a[2]+[.04,0,-.04,0][face]
        g.at(xx,a[1]-.047*s,zz,-face*Math.PI/2,()=>{
          const N=[0,0,1],P=[0,0,.045]
          const end=t=>[r*Math.cos(t),r*Math.sin(t),.046]
          for(let j=0;j<7;j++){
            let t=j*TAU/7,T=(j+1)*TAU/7
            g.tri(P,end(t),end(T),C.white,M.tileFace,[.5,.5,.5+.5*Math.cos(t),.5+.5*Math.sin(t),.5+.5*Math.cos(T),.5+.5*Math.sin(T)],1,N)
          }
          const drip=[[-.079,-.018],[.079,-.018],[.071,-.071],[.035,-.083],[0,-.12],[-.035,-.083],[-.071,-.071]]
          for(let i=0;i<drip.length;i++){
            const [x,y]=drip[i],[X,Y]=drip[(i+1)%drip.length]
            const pt=(x,y)=>[(.135+x)*s,y*s-r,.033]
            g.tri(pt(0,-.049),pt(x,y),pt(X,Y),C.white,M.tileFace,[.5,.5,.5+x*5,-y*7,.5+X*5,-Y*7],.9,N)
          }
        })
      }
    }
    // Diagonal hip ridges, corner figures and upturned eave caps.
    if(!straight&&!small){
      const end=gable?join:1,base=pointAt(face,0,-1)
      const diag=t=>add(pointAt(face,t,-1),[0,.12*s,0])
      const n=detail?Math.ceil(end*12):3
      for(let j=0;j<n;j++){
        let a=diag(j*end/n),b=diag((j+1)*end/n)
        g.rod(a,b,.2*s,gilt,M.ridge,detail?7:4)
        if(detail)g.rod(add(a,[0,.2*s,0]),add(b,[0,.2*s,0]),.096*s,colour,M.ridge,6)
      }
      if(beasts&&detail){
        const a=diag(0),b=diag(end),angle=Math.atan2(b[2]-a[2],b[0]-a[0])
        const length=Math.hypot(b[2]-a[2],b[0]-a[0])
        const spacing=Math.min(.58*s,length*.81/(beasts+1))
        for(let j=0;j<=beasts;j++){
          const t=(j+.65)*spacing/length*end
          const centre=add(diag(t),[0,.273*s,0])
          figure(g,centre,angle,spacing/.55,j)
          if(!lower&&beasts===10&&face===0){
            const y=j===0?.52:j===2?.43:j===10?.49:.367
            g.mark(...add(centre,[0,y*spacing/.55,0]))
          }
        }
        const boss=diag((beasts+1.72)*spacing/length*end)
        g.at(...boss,angle,()=>{
          g.oval(0,.57*s,0,.294*s,.511*s,.255*s,glaze,M.enamel,10)
          g.oval(-.172*s,.788*s,0,.293*s,.259*s,.249*s,gilt,M.enamel,11)
          g.oval(-.33*s,.713*s,0,.231*s,.132*s,.174*s,glaze,M.enamel,9)
          for(let side of sides){
            g.rod([-.131*s,.96*s,.106*s*side],[.063*s,1.263*s,.162*s*side],s*.065,gilt,M.enamel,6,.013*s)
            g.oval(-.304*s,.85*s,.219*s*side,s*.065,s*.065,s*.052,gilt,M.enamel,8)
            if(g.macro)for(let k=0;k<4;k++){
              g.rod([.09*s,(.54+k*.089)*s,.181*s*side],[.468*s,(.882+k*.111)*s,.205*s*side],s*.088,gilt,M.enamel,6,.021*s)
            }
          }
        })
      }
      if(detail){
        const p=add(base,[0,-.42*s,0]),q=add(base,[0,-1.03*s,0])
        g.rod(p,q,.019*s,0x684631,0,4)
        g.lathe(q[0],q[1],q[2],[[0,.105*s],[.15*s,.067*s],[.2*s,0]],0xbc9349,0,7)
      }
    }
  }
  if(point){finial(g,y+h,s*flourish);return}
  if(flat){
    g.box(0,y+h-.06,0,topW,.1,topD,colour,M.tiles,1.6)
    for(let dir of sides){
      g.box(0,y+h,dir*topD/2,topW,.27,.36,C.gold,M.ridge,1)
      g.box(dir*topW/2,y+h,0,.36,.27,topD,C.gold,M.ridge,1)
    }
    return
  }
  if(lower)return
  const r=hipWidth,h2=y+h
  g.box(0,h2-.22*s,0,r*2+.3*s,.43*s,.5*s,colour,M.ridge,1.2)
  if(!small){
    g.box(0,h2+.11*s,0,r*2,.52*s,.32*s,C.gold,M.ridge,1)
    g.rod([-r,h2+.66*s,0],[r,h2+.66*s,0],.16*s,C.gold,M.plaster,detail?9:4)
    if(ornament)for(let sign of sides)chiwen(g,r*sign,h2,ornament,sign,colour)
  }
}

