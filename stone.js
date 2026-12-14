import {sideFlights,centralFlight,middleZ,rearZ,gateEnd} from './court-plan.js'
import {reliefMesh} from './relief.js'
import {C,M,clamp,sides,TAU,lerp,norm,sub,cross} from './geometry.js'
const limestone=0xe6dece,alabaster=0xfff6e5,plinth=0xe1d6c2
// Balustrade along a sloping 3D line, with carved relief panels and posts.
// Each finial narrows into a waist above the square post. The band of
// volutes is modelled once more around the back, visible from the stair.
function capital(g,l,s){
  const rows=[[0,.137],[.024,.192],[.054,.191],[.066,.152],[.132,.159],[.155,.184],
    [.184,.181],[.203,.159],[.266,.175],[.289,.184],[.317,.179],[.329,.147],
    [.379,.17],[.397,.133],[.427,.099],[.437,.039],[.441,0]]
  g.lathe(0,-.211*s,0,rows.map(([y,r])=>[y*s,r*s]),0xf7efdc,M.marble,l>1?14:9)
  if(l<2)return
  const n=l>2?7:5
  for(let j=0;j<n;j++){
    const theta=j*TAU/n
    g.at(0,-.211*s,0,theta,()=>{
      for(let b=0;b<(l>2?2:1);b++){
        let prev
        for(let i=0;i<=10;i++){
          const f=i/10,a=f*7.8-.6,r=(1-f*.856)*.085*s
          const x=r*Math.cos(a),y=(.238-b*.127)*s+r*.637*Math.sin(a)
          const p=[x,y,.17*s-x*x*1.9/s]
          if(prev)g.rod(prev,p,.022*s,alabaster,M.marble,5,.019*s)
          prev=p
        }
      }
      const v=[-.011*s,.342*s,.131*s]
      g.rod(v,[.023*s,.377*s,.107*s],.031*s,C.marble,M.marble,6,.026*s)
    })
  }
}

export function rail(g,a,b,{s=1,gap=2.52,skip=0}={}){
  const L=Math.hypot(b[0]-a[0],b[2]-a[2])
  if(L<.09)return
  const l=g.level,n=Math.max(1,Math.round(L/(gap*s))),H=b[1]-a[1],P=i=>[-L/2+L*i,a[1]+H*i,0]
  g.wallSegment(a[0],a[2],b[0],b[2],()=>{
    function bar(left,right,Y,h,d,color,mat,rep=1,depth=0){
      const x=P(left),X=P(right),y=x[1]+Y*s,u=X[1]+Y*s,D=d*s*.5
      const p=(right-left)
      const v=(o,t,sign)=>[o[0],o[1]+t*s,sign*D+depth]
      if(l===0){
        g.quad(v(x,Y+h,1),v(X,Y+h,1),v(X,Y,1),v(x,Y,1),color,mat,[0,0,rep,1],1,[0,0,1]);return
      }
      for(const r of sides)g.quad(v(x,Y+h,r),v(X,Y+h,r),v(X,Y,r),v(x,Y,r),color,mat,[0,0,rep,1],1,[0,0,r])
      g.quad(v(x,Y+h,-1),v(X,Y+h,-1),v(X,Y+h,1),v(x,Y+h,1),color,M.marble,[0,0,rep,1],.98,[0,1,0])
    }
    if(!l){bar(0,1,.03,.89,.25,C.marble,M.rail,n);return}
    bar(0,1,.025,.15,.42,alabaster,M.marble,n)
    bar(0,1,.15,.57,.15,C.marble,M.rail,n)
    bar(0,1,.72,.089,.22,limestone,M.marble,n)
    bar(0,1,.806,.12,.25,C.marble,M.marble,n)
    if(l===2)bar(0,1,.93,.041,.18,C.white,M.marble,n)
    for(let i=0;i<=n;i++){
      if(skip&&i===n)continue
      const [x,y]=P(i/n),w=.295*s
      g.box(x,y,0,w,1.08*s,w,alabaster,M.marble)
      if(l===1){
        g.box(x,y+1.05*s,0,w*1.23,.27*s,w*1.23,C.marble,M.cloud);continue
      }
      g.box(x,y+1.03*s,0,w*1.28,.092*s,w*1.28,C.marble,M.stone)
      g.lathe(x,y+1.125*s,0,[[0,.148*s],[.257*s,.144*s],[.356*s,.088*s],[.376*s,0]],C.marble,M.cloud,8)
      g.piece('望柱',x,y+1.336*s,0,.39*s,0,(m,l)=>capital(m,l,s),.434*s,15)
      g.box(x,y+.04*s,0,w*1.4,.16*s,w*1.4,alabaster,M.marble)
    }
  })
}
export function stair(g,x,y,z,w,drop,run,{rot=0,center=0,rails=false,s=1,lanes=[],level=0,step=.147,reliefs=null,owner}={}){
  // Positive Z is the direction of descent. Landings are provided by the deck.
  if(!drop||!run||w<.01)return
  const count=Math.ceil(drop/step),r=run/count,h=drop/count,lod=g.level
  g.at(x,y,z,rot,()=>{
    const plane=(a,b,Y,mat,col,rep=1)=>{
      g.quad([a,Y,0],[b,Y,0],[b,Y-drop,run],[a,Y-drop,run],col,mat,[0,0,rep,1],1,norm([0,run,drop]))
    }
    if(!lod)plane(-w/2,w/2,.035,M.stone,C.marble,w/1.9)
    else for(let i=0;i<count;i++){
      const Y=-h*i,Z=i*r
      g.quad([-w/2,Y,Z],[w/2,Y,Z],[w/2,Y,Z+r],[-w/2,Y,Z+r],C.stone,M.stair,[0,0,w/4,1],1,[0,1,0])
      g.quad([-w/2,Y,Z+r],[w/2,Y,Z+r],[w/2,Y-h,Z+r],[-w/2,Y-h,Z+r],0xd3c5ae,M.stair,[0,0,w/4,1],.96,[0,0,1])
    }
    if(center){
      const half=center*.5
      const oneStone=reliefs?.[0]?.[0]===4
      plane(-half,half,.187,M.carving,0xe2d1b8)
      if(oneStone){
        for(let t of sides){
          plane(half*t,(half+.068)*t,.194,M.marble,limestone)
          const X=(half+.068)*t
          if(lod)g.quad([X,.194,0],[X,.194-drop,run],[X,-drop-.034,run],[X,-.034,0],C.stone,M.marble,[0,0,run/1.373,.182],.915,[t,0,0])
        }
      }else for(let q of sides){
        plane(half*q,(half+.27)*q,.217,M.cloud,C.marble)
        if(lod)g.rod([half*q,.195,0],[half*q,.195-drop,run],.063,C.stone,M.marble,6)
      }
      if(lod&&center>1.32){
        const panels=reliefs||Array.from({length:Math.max(1,Math.round(run/(center*1.32)))},(_,i)=>[i%2,!!(i%2)])
        const r=run/panels.length,d=drop/panels.length
        panels.forEach(([style,flip],i)=>{
          const w=center-.056
          g.piece(style===4?'六龙丹陛石':style===3?'九龙大石雕':style===2?'龙凤御路石':'云龙御路石',0,.198-d*(i+.5),r*(i+.5),Math.hypot(w,r,d)*.552,0,
            (m,l)=>reliefMesh(m,w,r,d,l,style,flip),w*(style===4?1.16:style===3?1:.506),style===4?27:5.8,owner)
        })
      }
    }
    const outer=w/2
    for(let side of sides){
      const u=outer*side
      g.tri([u,.116,0],[u,-drop,0],[u,-drop+.116,run],limestone,M.stone,[0,0,0,drop/1.8,run/1.8,drop/1.8],1,[side,0,0])
    }
    for(let u of [-outer,...lanes,outer]){
      const v=.225*s
      plane(u-v,u+v,.16,M.marble,alabaster)
      if(lod){
        for(let q of sides){
          const X=u+q*v
          g.quad([X,.16,0],[X,.16-drop,run],[X,-drop-.08,run],[X,-.08,0],limestone,M.marble,[0,0,run/3,1],1,[q,0,0])
        }
        if(rails)rail(g,[u,.164,0],[u,.164-drop,run],{s,gap:2.1})
      }
    }
  })
}
function rim(g,a,b,y,h,bal,s=1){
  const lod=g.level
  const [x,z]=a,[X,Z]=b
  g.wallSegment(x,z,X,Z,w=>{
    const band=(Y,D,H,col,mat,r)=>{
      g.quad([-w/2,y+Y+H,D],[w/2,y+Y+H,D],[w/2,y+Y,D],[-w/2,y+Y,D],col,mat,[0,0,Math.max(1,Math.round(w/r)),1],1,[0,0,1])
      if(lod)g.quad([-w/2,y+Y+H,-.08],[w/2,y+Y+H,-.08],[w/2,y+Y+H,D],[-w/2,y+Y+H,D],col,M.stone,[0,0,w/1.8,.24],1,[0,1,0])
    }
    if(lod){
      band(.04,.24,.17,limestone,M.marble,1.45)
      band(.22,.19,h*.19,alabaster,M.marble,1.59)
      band(h*.26,.1,h*.14,0xe6ddcd,M.cloud,1.82)
      band(h*.41,.117,h*.13,0xcdbfae,M.marble,1.42)
      band(h*.57,.089,h*.07,limestone,M.marble,1.48)
      band(h*.64,.159,h*.13,0xf7edd8,M.cloud,1.63)
      if(lod===2)band(h*.785,.26,h*.054,0xd8cbb4,M.marble,1.84)
    }
    band(h*.832,.31,h*.167,alabaster,M.marble,1.81)
  })
  if(bal)rail(g,[x,y+h,z],[X,y+h,Z],{s,skip:1})
}
export function deck(g,w,d,h,{stairs=0,run=h*2.11,center=0,back=false,rails=false,s=1,col=alabaster,z=0,lanes=[],reliefs=null,rear=stairs}={}){
  g.at(0,0,z,0,()=>{
    g.box(0,0,0,w,h,d,col,M.stone,2.62)
    if(h<.27)return
    for(let t of sides){
      rim(g,[w/2*t,d/2*t],[w/2*t,-d/2*t],0,h,rails,s)
      if(stairs&&(t===1||back)){
        const span=t>0?stairs:rear,m=w/2*t,k=span/2*t,u=d/2*t
        rim(g,[-m,u],[-k,u],0,h,rails,s)
        rim(g,[k,u],[m,u],0,h,rails,s)
        // Intermediate stringers and a carved centre belong to the front flight only.
        stair(g,0,h,u,span,h-.05,run,{rot:t<0?Math.PI:0,center:t>0||!lanes.length?center:0,rails,s,lanes:t>0?lanes:[],reliefs:t>0?reliefs:null})
      }else rim(g,[-w/2*t,d/2*t],[w/2*t,d/2*t],0,h,rails,s)
    }
  })
}
// The outline is a symmetric interpretation of the mapped terrace rings. Heights sum to 8.13 m.
export const terraces=[
   [165.3,44.5,129.6,66.8,46,35.8,17,-64.7],
   [156,38.6,124.4,59.1,52,28,12,-57.9],
   [149,33.3,118.4,53.8,57.7,22.2,7.2,-51.7]]
export const floorH=8.13/3
// Both balustrades and waterspouts share the same breaks for stairs.
export function rings(i,segment){
  const [F,L,S,W,A,N,B,R]=terraces[i]
    for(const v of sides){
      const ring=[[13.9,F],[L,F],[L,S],[W,S],[W,A],[N,A],[N,B],[W,B],[W,R],[13.2,R]]
      for(let j=0;j<ring.length-1;j++){
        let [x,z]=ring[j], [X,Z]=ring[j+1]
        const run=(a,b,c,d)=>{
          const A=[a*v,b],B=[c*v,d]
          segment(v>0?A:B,v>0?B:A)
        }
        // Subtract the same clearances from the rails and from the
        // distribution of rain spouts. Clip in the direction of the run.
        const cuts=[]
        if(j===5)cuts.push([centralFlight.z,centralFlight.width])
        if(j===3||j===7)cuts.push([j===3?middleZ:rearZ,i===0?gateEnd*2+.18:1.53])
        for(const [tier,edge,a,b,w] of sideFlights)
          if(i===tier&&j===edge)cuts.push([z===Z?a:b,w])
        if(!cuts.length){run(x,z,X,Z);continue}
        const flat=z===Z,sign=flat?Math.sign(X-x):Math.sign(Z-z)
        const start=(flat?x:z)*sign,end=(flat?X:Z)*sign
        const pass=(a,b)=>{
          if(b-a<.05)return
          if(flat)run(a*sign,z,b*sign,Z)
          else run(x,a*sign,X,b*sign)
        }
        let cursor=start
        for(const [at,width] of cuts.sort((a,b)=>(a[0]-b[0])*sign)){
          pass(cursor,Math.min(end,at*sign-width/2))
          cursor=Math.max(cursor,at*sign+width/2)
        }
        pass(cursor,end)
      }
    }
 }
export function platforms(g){
  for(let i=0;i<3;i++){
    const [F,L,S,W,A,N,B,R]=terraces[i],h=floorH,y=i*h
    const box=(a,b,r)=>g.box(0,y,(a+b)/2,r*2,h,a-b,0xf2ebdc,M.marble,3.45)
    box(F,S,L);box(S,A,W);box(A,B,N);box(B,R,W)
    rings(i,(a,b)=>rim(g,a,b,y,h,true,.98))
  }
  // Three distinct approaches; leave the two level landings open to the
  // side terraces. The north apron includes the nine-dragon stone.
  for(const [i,start,run,panels] of [
    [2,149,5.77,[[1,false]]],[1,156,7.3,[[0,true]]],[0,165.3,13.1,[[1,true],[0,false]]]]){
    stair(g,0,(i+1)*floorH,start,27.8,floorH-(i===0?.065:0),run,
      {rails:true,center:4.5,lanes:[-7.42,7.42],s:1.03,reliefs:panels})
  }
  for(const [i,start,run,w,panels] of [
    [2,-51.7,5.09,3.9,[[1,true]]],[1,-57.9,5.48,3.8,[[0,false]]],
    [0,-64.7,16.35,3.07,[[3,false]]]]){
    stair(g,0,(i+1)*floorH,start,26.4,floorH-(i===0?.065:0),run,
      {rails:true,center:w,rot:Math.PI,lanes:[-7,7],reliefs:panels,owner:5})
  }
  for(let side of sides){
    const {z,width,run}=centralFlight
    const rot=-side*Math.PI/2
    stair(g,terraces[2][5]*side,8.13,z,width,8.065,run,{rot,rails:true,s:.945})
    for(const [tier,edge,x,Z,w,L] of sideFlights)
      stair(g,x*side,(tier+1)*floorH,Z,w,floorH-(tier===0?.065:0),L,{rot:edge===2?0:rot,rails:true,s:.858})
  }
}
