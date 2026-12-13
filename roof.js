import {rafterBay} from './joinery.js'
import {chiwen} from './chiwen.js'
import {guardian,hip,eaveRun,bank} from './eaves.js'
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
// A separate rectangular apron is used for lower eaves, so its surface cannot
// poke through the upper roof. Hip, gable, pyramidal and flat crowns share the same loft.
export function roof(g,{w,d,y,h,kind='hip',topW,topD=0,beasts=0,ornament=0,scale=1,colour=C.tile,lift,flourish=1,small=false,edging=0,tipTop=finial,checker=false,ceramicBay=null,pottery=null,decoratedGable=false}){
  const lod=g.level, detail=small?0:lod
  const trim=colour===0x418d66
  const border=edging||C.tile
  const edgeMat=(t,f)=>checker?(t<.112||Math.abs(f)>.928?C.tile:
    [0x418b69,0x326386,0x398968,C.tile][(Math.floor((f+1)*(1-t)*12+.37)+Math.floor(t*10.01)*3+40)%4]):edging?(t<(kind==='apron'?.18:.069)||Math.abs(f)>.946?border:colour):trim&&(t<.1||Math.abs(f)>.864)?C.tile:colour
  const lower=kind==='apron',point=kind==='point',gable=kind==='gable',straight=kind==='straight',flat=kind==='flat'
  const s=scale, halves=[w*.5,d*.5]
  const corn=lift??Math.min(1.2*s,h*.44)
  const hipWidth=point?0:lower||flat?topW/2:straight?w*.5:gable?w*.5-d*(decoratedGable?.251:.186):Math.max(.1,(w-d)*.5)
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
  if(edging)intervals.push(lower?.18:.069)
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
    // The fired runs share a pitch with the raised rolls and caps. One
    // centered half-channel beyond each terminal leaves a drip at each end.
    const tileScale=pottery?(pottery.count[side]+1)/(16*half):1/(2.02*clamp(s,.7,1.15))
    const uv=(t,u)=>[widths(t)[side]*u*tileScale+(pottery?.01725:0),(1-t)*len*(pottery?.546:tileScale)]
    for(let i=0;i<columns;i++){
      const u=i*2/columns-1,v=(i+1)*2/columns-1
      const a=pointAt(face,0,u),b=pointAt(face,0,v),out=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][face]
      if(!small){
        const c=add(b,[0,-.25*s,0]),e=add(a,[0,-.25*s,0])
        g.quad(a,b,c,e,edging||(trim?C.tile:colour),M.ridge,[u*half,0,v*half,1],.93,out)
        const A=add(e,[0,-.24*s,0]),B=add(c,[0,-.24*s,0])
        g.quad(e,c,B,A,ceramicBay?0x336342:detail===2?0xa13a26:C.white,ceramicBay?M.enamel:detail===2?M.wood:M.rim,[u*half/2,0,v*half/2,1],.91,out)
        const m=pointAt(face,lower?.68:.27,u),n=pointAt(face,lower?.68:.27,v)
        // Join the soffit tightly at the four hips; flat soffits can protrude through the eave.
        for(let j of [0,2]){m[j]=a[j]*Math.max(.54,1-3.7*s/(j===0?w/2:d/2));n[j]=b[j]*Math.max(.54,1-3.7*s/(j===0?w/2:d/2))}
        m[1]=y-.77*s;n[1]=y-.77*s
        g.quad(A,B,n,m,ceramicBay?0x275343:detail===2?0x852b20:C.white,ceramicBay?M.enamel:detail===2?M.wood:M.caisson,[u*half/1.8,0,v*half/1.8,1.4],.74,[0,-1,0])
        if(detail===2){
          const counts=Math.max(1,Math.round((v-u)*half/(.312*s)))
          const bay=ceramicBay||rafterBay
          bay(g,A,B,m,n,-face*Math.PI/2,s,counts)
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
          g.quad(A,B,E,D,edgeMat(t,(u+v)*.5),M.tiles,tex,[.93,.93,1,1],N)
        }
      }
    }
    if(!small&&part&&decoratedGable){
      // Recessed russet bargeboards with a triangular gilded cut-out
      // field. The curves are interpolated in the actual roof plane.
      const axis=face===1?1:-1
      const [X,Y]=pointAt(face,join,0),L=d*(1-join)*.5
      const peak=pointAt(face,1,0)[1]
      const at=(u,t,r=0)=>[X+axis*r,Y+(peak-Y)*t,L*u]
      const edge=(u,off=0)=>pointAt(face,join+(1-join)*(1-Math.abs(u)),u<0?-1:1)[1]-off
      const top=u=>(edge(u,.256*s)-Y)/(peak-Y)
      g.rod(at(-1,.01,.077),at(1,.01,.077),.154*s,0x63251d,M.wood,6)
      if(detail)for(const v of sides){
        for(let j=0;j<10;j++){
          const a=j/10,b=(j+1)/10
          g.rod(at(v*a,top(a),.068),at(v*b,top(b),.068),.161*s,0x572117,M.wood,7)
        }
        const obj=at(0,.314,.113)
        g.piece('山花 · 卷草',...obj,L+.329,0,(q,l)=>{
          const stroke=(a,r=.05)=>{
            const p=a.map(([u,t])=>sub(at(v*u,t,.128),obj))
            if(!l)return
            q.line(p,r,0xe9b259,M.bronze,l>1?6:4)
          }
          const pts=Array.from({length:12},(_,i)=>[.811*i/11,Math.max(.071,top(.811*i/11)-.097)])
          stroke(pts,.042);stroke([[0,.069],[.816,.069]],.042)
          const scroll=(x,y,s,sign)=>{
            const n=l>1?28:11
            stroke(Array.from({length:n+1},(_,j)=>{
              const t=j/n,r=s*(1-.85*t),a=sign*(t*7.644-.784)
              return [x+Math.sin(a)*r*.658,y+Math.cos(a)*r]
            }),l>1?.048:.056)
          }
          const border=[[0,.107],[.057,.161],[.116,.257],[.153,.294],[.199,.299],[.234,.247],[.303,.18],[.36,.19],[.403,.233],[.454,.249],[.496,.22],[.522,.151],[.606,.125]]
          stroke(border)
          for(const [x,y,r,k] of [[.067,.287,.105,-1],[.16,.173,.105,-1],[.286,.337,.099,1],[.448,.164,.082,-1],[.606,.14,.061,1],[.107,.531,.159,1],[.037,.717,.072,-1]])scroll(x,y,r,k)
          if(l>1){
            stroke([[.0,.393],[.047,.416],[.1,.482],[.167,.49],[.223,.422],[.27,.326],[.354,.273],[.398,.273]])
            for(const u of [.055,.205,.354,.517,.693])stroke([[u-.043,.07],[u,.139],[u+.043,.07]],.029)
          }
        },2.945,6.7)
      }
    }else if(!small&&part){
      let a=pointAt(face,join,-1),b=pointAt(face,join,1),p=pointAt(face,1,0)
      g.rod(a,b,.22*s,gilt,M.ridge,6)
      g.rod(lerp(a,b,.5),p,.11*s,0xdca94e,M.wood,6)
      for(let r of [.2,.35,.65,.8])g.rod(lerp(a,b,r),lerp(r<.5?a:b,p,Math.min(r,1-r)*1.6),.085*s,C.gold,0,5)
    }
    // Rolled tile relief and individual circular eave-end tiles.
    if(detail===2){
      const gap=1/(tileScale*8),shell=pottery?gap*2.617:s,limit=part?join:1,tips=[]
      for(let i=Math.ceil(-half/gap);i<=Math.floor(half/gap);i++){
        const f=(i+(pottery?0:.18))*gap
        if(Math.abs(f)+.079*shell>=half)continue
        const a=pointAt(face,0,f/half)
        const pt=(t,l=0)=>pointAt(face,t,(f+l)/Math.max(widths(t)[side],.001))
        let end=limit
        // On a xieshan roof the main slope hits the gable at the break,
        // not at the upper ridge. End each roll inside its actual hip.
        const edge=half-Math.abs(f)-.072*shell
        if(edge<half-widths(limit)[side])end=edge/(half-widths(limit)[side])*(gable&&!part?join:limit)
        const n=Math.ceil(end*(lower?4:10))
        for(let j=0;j<n;j++){
          const t=j/(lower?4:10),T=Math.min(end,(j+1)/(lower?4:10))
          const U=add(pt(T),[0,.073*shell,0]),V=add(pt(t),[0,.073*shell,0])
          for(let a of sides){
            const l=pt(T,.071*shell*a),m=pt(t,.071*shell*a)
            let N=norm(cross(sub(V,U),sub(m,V)))
            if(N[1]<0)N=N.map(x=>-x)
            const top=norm([N[0]*.49,N[1]+.64,N[2]*.49])
            const axis=face%2?2:0,dir=(face===0||face===3?1:-1)*a
            top[axis]=0
            const outside=N.slice();outside[axis]=dir*.91
            const Nt=norm(top),No=norm(outside)
            // Two bevels round off each half of the cylinder.
            const k=add(lerp(U,l,.655),[0,.03*shell,0]),q=add(lerp(V,m,.655),[0,.03*shell,0]),Nc=norm(add(Nt,No))
            const edgeTile=edgeMat(t,f/Math.max(.0001,widths(t)[side]))
            g.quad(U,k,q,V,edgeTile,M.roll,[0,T*len/4.62,.55,t*len/4.62],1,[Nt,Nc,Nc,Nt])
            g.quad(k,l,m,q,edgeTile,M.roll,[.55,T*len/4.62,1,t*len/4.62],.94,[Nc,No,No,Nc])
          }
        }
        if(pottery||Math.abs(f+gap*.47)<half-.03*shell)tips.push(a)
      }
      bank(g,tips,-face*Math.PI/2,pottery?gap*2.617:s,gap)
      if(pottery){
         pottery.cast(g,tips,-face*Math.PI/2,s,gap)
         if(pottery.pans)pottery.pans(g,half,gap,limit,
           (t,x)=>pointAt(face,t,x/Math.max(.001,widths(t)[side])),t=>widths(t)[side],len)
      }
      else for(let i=0;i<tips.length;i+=7)eaveRun(g,tips.slice(i,i+7),-face*Math.PI/2,s,gap)
    }
    // Diagonal hip ridges, corner figures and upturned eave caps.
    if(!straight&&!small){
      const end=gable?join:1
      const diag=t=>add(pointAt(face,t,-1),[0,.12*s,0])
      const n=detail?Math.ceil(end*12):3
      const a=diag(0),b=diag(end),angle=Math.atan2(b[2]-a[2],b[0]-a[0])
      const length=Math.hypot(b[2]-a[2],b[0]-a[0])
      if(detail===2)hip(g,s,diag,end,length,angle,beasts)
      else for(let j=0;j<n;j++){
        let a=diag(j*end/n),b=diag((j+1)*end/n)
        g.rod(a,b,.2*s,gilt,M.enamel,detail?7:4)
        if(detail)g.rod(add(a,[0,.2*s,0]),add(b,[0,.2*s,0]),.096*s,colour,M.enamel,6)
      }
      if(beasts&&detail){
        const spacing=Math.min(.58*s,length*.81/(beasts+1))
        const guide=!lower&&face===0&&beasts>=g.markers.length
        if(guide)g.markers.length=0
        for(let j=0;j<=beasts;j++){
          const t=(j+.65)*spacing/length*end
          const centre=add(diag(t),[0,.273*s,0])
          figure(g,centre,angle,spacing/.55,j,(diag(t+.001)[1]-diag(t)[1])*end*1000/length)
          if(guide){
            const y=j===0?.52:j===2?.43:j===10?.49:.367
            g.mark(...add(centre,[0,y*spacing/.55,0]))
          }
        }
        const boss=diag((beasts+1.72)*spacing/length*end)
        if(detail===2)g.piece('垂兽',...boss,1.58*s,angle,(m,l)=>guardian(m,s,l),s*1.35)
        else g.at(...boss,angle,()=>{
          g.oval(0,.57*s,0,.294*s,.511*s,.255*s,glaze,M.enamel,8)
          g.oval(-.224*s,.754*s,0,.255*s,.132*s,.174*s,glaze,M.enamel,6)
        })
      }
    }
  }
  if(point){tipTop(g,y+h,s*flourish);return}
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
    if(ornament)for(let sign of sides)chiwen(g,r*sign,h2,ornament,sign)
  }
}
