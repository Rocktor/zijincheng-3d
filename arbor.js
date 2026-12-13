import {C,M,norm,add,mul,sub,cross,sides,TAU,clamp,mix,rng,lerp} from './geometry.js'
import {rail} from './stone.js'
const soil=0x684d39
const bark=[0x75604c,0x665140,0x665546,0x745849,0x5c4e41,0x766455,0x6f6554]
const needle=[0x305343,0x325a46,0x40654a,0x405b3d,0x3d6239,0x526f43,0x627e47,0x798d55]
const leaf=[0x465a32,0x52683a,0x5b723f,0x657b3b,0x76873d,0x769151,0x8b9a52,0x92a05a]
export const rad=(a,r,y=0)=>[r*Math.cos(a),y,r*Math.sin(a)]
const smoother=(a,b,c,d,t)=>b.map((x,i)=>x+.5*t*(c[i]-a[i]+t*(2*a[i]-5*x+4*c[i]-d[i]+t*(3*(x-c[i])+d[i]-a[i]))))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// Curved, fluted wood. A frame transported along the axis avoids abrupt
// twists where the ancient trunks arch and cross in front of Tianyi Gate.
export function bole(g,path,tone,n,steps,phase=0,rough=.076){
  const rings=[]
  let up=[0,0,1],last
  for(let j=0;j<path.length-1;j++){
    const a=path[j-1]||path[j],b=path[j],c=path[j+1],d=path[j+2]||c
    for(let i=0;i<steps;i++)rings.push(smoother(a,b,c,d,i/steps))
  }
  rings.push(path.at(-1))
  const sections=[]
  let span=0
  for(let i=0;i<rings.length;i++){
    const p=rings[i],r=Math.max(.002,p[3]),q=i/(rings.length-1)
    const axis=norm(sub(rings[i+1]||p,rings[i-1]||p))
    if(Math.abs(dot(up,axis))>.965)up=Math.abs(axis[1])>.7?[1,0,0]:[0,1,0]
    const side=norm(cross(axis,up));up=norm(cross(side,axis))
    if(i)span+=Math.hypot(...sub(p,rings[i-1]))
    const band=[]
    for(let j=0;j<n;j++){
      const t=j/n*TAU+phase+q*.791+.191*Math.sin(q*6.31+phase)
      const d=add(mul(side,Math.cos(t)),mul(up,Math.sin(t)))
      const line=.37*Math.sin(t*3+q*7)+.641*Math.cos(t*7+1.316*q)+.312*Math.sin(t*13-1.4*q)
      const eroded=.924+.13*Math.sin(t*6.-phase+q*3.91)
      const R=r*clamp(1+rough*line,.674,1.284)
      band.push({p:add(p,mul(d,R)),d,y:span,ao:eroded*(.86+.14*clamp(q*7,.31,1.))})
    }
    sections.push(band)
  }
  for(let i=0;i<sections.length;i++){
    const row=sections[i],A=sections[i-1]||row,B=sections[i+1]||row
    for(let j=0;j<n;j++){
      const p=row[j]
      const v=norm(cross(sub(row[(j+1)%n].p,row[(j+n-1)%n].p),sub(B[j].p,A[j].p)))
      p.n=norm(add(mul(p.d,.28),mul(v,dot(v,p.d)<0?-.72:.72)))
    }
    if(last)for(let j=0;j<n;j++){
      const k=(j+1)%n,a=row[j],b=row[k],c=last[k],d=last[j]
      g.quad(a.p,b.p,c.p,d.p,tone,M.bark,[j*3/n,-a.y/1.531,(j+1)*3/n,-d.y/1.531],
        [a.ao,b.ao,c.ao,d.ao],[a.n,b.n,c.n,d.n])
    }
    last=row
  }
}
// A spray is tangent to the bough it grows from. The upper and lower fans
// receive different light; their planes stay fixed as the camera turns.
export function fan(g,p,w,h,angle,lean,col,pine,shade,reverse=false){
  const dir=rad(angle,w),y=h*Math.sin(lean),depth=rad(angle+Math.PI/2,h*Math.cos(lean),y)
  const normal=norm(cross(depth,dir))
  if(normal[1]<0)for(let i=0;i<3;i++)normal[i]*=-1
  const a=add(p,depth),b=sub(p,depth),n=norm(dir)
  const up=k=>norm(add([k*n[0]*.627,.769,k*n[2]*.627],mul(normal,.655)))
  const L=up(-1),R=up(1)
  if(g.level>1){
    // Bow the bough and fold its tips down. Even from the edge the near
    // sprigs occupy volume. The bend is fixed in the branch's own frame.
    const peak=add(p,mul(normal,Math.min(w,h)*(.313+.086*Math.sin(angle*5.789))))
    const rim=[sub(a,dir),add(a,dir),add(b,dir),sub(b,dir)]
    const norms=[L,R,R,L],center=up(0),mat=pine?M.needles:M.foliage
    const U=reverse?1:0,V=1-U,coords=[[U,0],[V,0],[V,1],[U,1]]
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      g.ensure()
      g.append(rim[j],...coords[j],col,mat,norms[j],shade*(j<2?1.08:.762))
      g.append(rim[k],...coords[k],col,mat,norms[k],shade*(k<2?1.08:.762))
      g.append(peak,.5,.5,col,mat,center,shade*1.015)
    }
    return
  }
  g.quad(sub(a,dir),add(a,dir),add(b,dir),sub(b,dir),col,pine?M.needles:M.foliage,
    reverse?[1,0,0,1]:[0,0,1,1],[shade*1.08,shade*1.08,shade*.762,shade*.762],[L,R,R,L])
}
export function spray(g,p,w,h,a,tone,pine,l){
  // A projecting mass is built from a horizontal pad, an oblique spray
  // and a small hanging fringe. Gaps expose the branch structure below.
  const palette=pine?needle:leaf,c=palette[tone]
  fan(g,p,w,h*1.12,a+.222,pine?.277:.657,c,pine,.993)
  fan(g,p,w*.976,h*.94,a+1.814,pine?1.312:1.165,c,pine,.941,true)
  if(!l)return
  fan(g,add(p,rad(a,w*.218,-h*.192)),w*.854,h*.68,a+.21,1.665,palette[Math.max(0,tone-1)],pine,.96)
  if(l>1){
    fan(g,add(p,rad(a+.93,w*.17,h*.223)),w*.632,h*.69,a+3.36,.473,palette[Math.min(7,tone+1)],pine,1.059,true)
    fan(g,add(p,rad(a-1.413,w*.593,-h*.116)),w*.471,h*.487,a+1.88,.894,c,pine,1.04)
  }
}
export function roots(g,r,a,c,n=7,old=false){
  for(let i=0;i<n;i++){
    const A=a+i*TAU/n,d=.693+.258*Math.sin(A*5.77)
    const root=(l,h,w,b=0)=>[...rad(A+b,l*r*d,h*r),r*w]
    const path=[root(.36,2.91,.475,-.41),root(.847,1.02,.46,-.218),root(1.47,.503,.352),root(2.26,.149,.213,.15),root(3.52,.058,.091,.03),root(4.11,-.006,.004,.215)]
    if(old)bole(g,path,c,9,3,a,.161)
    else for(let j=1;j<=4;j++)g.rod(path[j-1],path[j],path[j-1][3],c,M.bark,5,path[j][3])
  }
}
export function detail(g,path,color,s,a,l,old){
  const r=path[0][3]
  // Buttress roots and long raised veins of bark, following the same
  // centreline as the parent mesh at every level of detail.
  if(l>0)roots(g,r,a,color,old?9:6,old)
  const n=old?15:8
  for(let i=0;i<n;i++){
    const A=a+i*TAU/n
    const fibre=[]
    for(let j=0;j<path.length-1;j++){
      const p=path[j],w=p[3],u=A+j*.517+.21*Math.sin(.64*i+j*1.114)
      fibre.push([...add(p,rad(u,w*(.915+.082*Math.sin(u*5)))),w*(.07+(old?.067:.046)*Math.cos(i+j*.76)+.089)])
    }
    const tint=bark[(i+s)%bark.length]
    if(fibre.length>2)bole(g,fibre,tint,l>1?7:5,l>1?3:1,A,.109)
  }
}
// The same seed always defines the trunk and canopy. Surface detail can
// increase without replacing an old tree by a different silhouette.
export function tree(g,x,z,r,seed,garden=false){
  const l=g.level,R=rng(seed*959+877),kind=seed%11
  const cypress=kind<4||garden&&kind%2===0,pine=cypress||kind<8||garden
  const a=R()*TAU,c=bark[seed%bark.length]
  const H=r*(cypress?2.875+.76*R():pine?1.989+.809*R():1.993+.46*R())
  const W=r*(garden==='square'?.079:garden?.12:.086)*(1+.34*R()),age=garden?.34:.203
  const dx=r*(R()-.5)*.666,dz=r*(R()-.5)*.521
  const y0=garden?.215:.01
  const trunk=[ [0,-.129,0,W*1.42] ]
  for(let j=1;j<=7;j++){
    const t=j/7,A=a+j*1.338
    const off=rad(A,r*age*(.21+.47*t),H*t*.979)
    trunk.push([dx*t+off[0],off[1],dz*t+off[2],W*(1.097-.99*t)])
  }
  g.at(x,y0,z,0,()=>{
    if(garden&&garden!=='square'){
      g.lathe(0,-.228,0,[[0,1.46],[.212,1.46],[.258,1.492],[.27,1.33]],0xc6bfae,M.marble,8)
      g.post(0,-.038,0,1.338,.063,soil,M.grass,8)
    }
    if(l){
      bole(g,trunk,c,l===1?6:11,l===1?1:2,a,age*.539)
      g.piece('古树根干',0,H*.36,0,H*.662,0,(m,d)=>m.at(0,-H*.36,0,0,()=>detail(m,trunk,c,seed,a,d,garden)),W*1.419,23)
    }else{
      g.rod(trunk[0],trunk[3],W,c,M.bark,3,W*.58)
    }
    const count=cypress?10:8
    for(let j=0;j<count;j++){
      const t=j/count,A=a+2.394*j+.46*(R()-.5)
      const radius=r*(cypress?.87-.654*t:pine?1.008-.517*t:1.137-.601*t)*(.71+R()*.306)
      const u=.273+t*.654
      const j0=clamp(Math.floor(7*u),1,6)
      const p=lerp(trunk[j0],trunk[j0+1],u*7-j0)
      const Y=H*(.09+.044*R())+(cypress?.644:pine?.206:.524)*radius
      const q=add(p,rad(A,radius,Y)),b=add(p,rad(A-.237,.486*radius,Y*.334))
      const size=r*(pine?.7:.875)*(1.-t*(cypress?.429:.239))*(.866+.335*R())
      const h=size*(cypress?.931:pine?.544:.902)
      const tint=clamp(Math.floor(1.366+2.68*t+2.869*R()),1,6)
      const w=W*(.529-.228*t)
      if(l){
        g.rod(p,b,w,c,M.bark,l===2?7:4,w*.618)
        g.rod(b,q,w*.661,c,M.bark,l===2?6:4,w*.129)
      }
      spray(g,q,size*(l?1.031:1.292),h,A,tint,pine,l)
      if(l)for(let v of sides){
        const dir=A+v*(.89+.347*Math.sin(j*3.13+v))
        const m=add(lerp(b,q,.707),rad(dir,size*.773,h*(j%2===0?.337:-.238)))
        g.rod(b,m,w*.343,c,M.bark,4,w*.071)
        spray(g,m,size*.658,h*.685,dir,clamp(tint+(v>0?1:-1),1,7),pine,l-1)
        if(l>1)for(let k=0;k<3;k++){
          const angle=dir+(k-1)*.971
          const X=add(m,rad(angle,size*.512,h*(k===1?-.264:.116)))
          g.rod(m,X,.089*w,c,M.bark,3,.013*w)
          fan(g,X,size*.272,h*.388,angle,1.23,needle[tint],pine,1.106)
        }
      }
    }
    spray(g,trunk[7],r*.478,r*(cypress?.671:.381),a,6,pine,l)
  })
}

// Two ancient cypresses inside Tianyi Gate form the distinctive joined crown.
// The trunks are asymmetric. The branch rising from the west passes in front
// of the one from the east before meeting the neighbouring upright.
export function joinedCypress(g){
  const l=g.level,ultra=g.macro
  const B=0x7b6c56,W=0xbba47b
  for(const v of sides){
    const R=rng(v===1?2019:821)
    const curl=v<0?.138:-.22
    const path=(...a)=>a.map(([x,y,z,r])=>[x*v,y,z,r])
    const trunk=path([1.48,.076,.038,.589],[1.325,.563,.053,.471],
      [1.23,1.375,.074,.433],[1.133,2.062,.032,.418],[1.039,2.604,-.071,.425],
      [.996,3.252,-.194,.33],[1.078+curl,4.225,-.215,.321],[1.12+curl,5.19,-.345,.296],
      [1.33+curl,6.39,-.517,.264],[1.577+curl,7.326,-.364,.226],[1.508,8.48,-.241,.228],
      [1.694,9.362,-.226,.169],[1.89,10.736,-.114,.108],[1.684,11.462,.328,.04])
    const bridge=path([1.141,2.047,.064,.323],[.885,2.669,.111-.072*v,.291],[.554,3.036,.044-.172*v,.244],
      [.03,3.446-.163*v,-.108-.168*v,.216],[-.354,3.825-.218*v,-.155-.149*v,.184],
      [-.736,4.23-.206*v,-.196,.155],[-1.087,4.666-.302*v,-.253,.108],[-1.143,5.38,-.369,.048])
    bole(g,trunk,B,[7,14,32][l],ultra?7:l?3:1,2.119*v,.184)
    bole(g,bridge,0x816c55,l===2?22:8,ultra?6:l?3:1,.923*v,.185)
    if(l){
      g.at(v*1.48,.176,.061,0,()=>roots(g,.477,v*2.137,B,8,true))
      // Light weathered ridges, hollows and winding seams on the deadwood.
      for(const [stem,count,phase] of [[trunk,ultra?27:14,2.113*v],[bridge,ultra?12:7,1.452*v]]){
        for(let j=0;j<count;j++){
          const u=j*TAU/count
          const vein=stem.map(([x,y,z,r],k)=>{
            const t=u+phase+.29*k+.196*Math.sin(.95*k+u*2.8)
            const P=add([x,y,z],rad(t,r*(.907+.096*Math.sin(t*5))))
            return [...P,r*(.14+.077*Math.sin(k*.761+u)+.044*R())]
          })
          bole(g,vein,j%4===0?W:j%4===1?0x504232:bark[(j+11)%7],ultra?8:5,ultra?6:3,u,.114)
        }
      }
      for(let j=0;j<8;j++){
        const i=1+j%6,p=trunk[i],[x,y,z,w]=p
        const n=path([v*x,y,z+w*.74,w*.396],[v*x+.109,y+.191,z+w*.87,w*.271],[v*x+.168,y+.301,z+w*.829,w*.166])
        if(j===1||j===4)bole(g,n,0x6b5a41,8,3,.253*j,.132)
        if(j%3)continue
        g.oval(x-.069*v,y+.103,z+w*.95,w*.188,w*.457,w*.077,0x433522,M.bark,11)
      }
      const hollow=path([1.147,1.43,.415,.017],[1.261,1.568,.447,.061],[1.198,1.823,.461,.082],[1.141,1.946,.413,.006])
      bole(g,hollow,0x382918,7,4)
      const snag=path([1.037,2.72,-.037,.154],[1.242,3.166,.134,.183],[1.452,3.409,.237,.141],[1.531,3.588,.242,.053])
      bole(g,snag,0x948066,11,4,1.47,.226)
    }
    // Broad fans, some sparse lower branches and a high, loosely layered crown.
    for(let j=0;j<18;j++){
      const a=.357*v+j*2.397+.27*R(),k=6+Math.floor(j*.309)
      // The tree stands just beyond the flight. Its asymmetric crown
      // spreads across the yard, keeping the central stones clear.
      const t=j/18,p=trunk[k],L=Math.min((1.895+2.428*R())*(1.-t*.548),(.96+p[2])/Math.max(.057,-Math.sin(a)))
      const A=add(p,rad(a,L*.274,.333+.224*R()))
      const D=add(p,rad(a+.297*v,L*.67,.723+.213*R()))
      const E=add(p,rad(a,L,1.439+.995*R()))
      const b=.126*(1.-t*.619)
      const pts=[[...p.slice(0,3),b],[...A,b*.762],[...D,b*.44],[...E,.008]]
      if(l)bole(g,pts,0x5b4935,l===2?8:5,2,a)
      const w=(.967+.652*R())*(1.-t*.327),h=w*(.65+.379*R())
      const tint=clamp(3+Math.round(2.568*R()+t),2,7)
      spray(g,E,w,h,a,tint,true,l)
      if(!l)continue
      for(let q=0;q<5;q++){
        const theta=a+(q-2)*.913
        const Q=add(lerp(A,E,.374+.139*q),rad(theta,.724+R()*.477,.947*R()-.576))
        Q[2]=Math.max(-1.305,Q[2])
        g.rod(D,Q,.029,B,M.bark,5,.009)
        spray(g,Q,w*.503,h*.657,theta,clamp(tint+(q%3)-1,1,7),true,l-1)
        if(l>1)for(let m=0;m<4;m++){
          const u=theta+m*2.3,F=add(Q,rad(u,.42+.25*R(),.097-R()*.617))
          g.rod(Q,F,.012,B,M.bark,4,.003)
          fan(g,F,.329,.471,u,.626+R(),needle[q+1],true,.954)
        }
      }
    }
  }
  // Low marble fence, two beds and the paving through the fork.
  for(let v of sides){
    const x=v*1.54
    g.box(x,.031,0,1.633,.197,2.28,0xb7ac9b,M.marble)
    g.box(x,.204,0,1.544,.049,2.143,0x634b37,M.grass,1.3)
    for(let q of sides){
      g.box(x,.213,q*1.087,1.636,.117,.116,0xf2e5cd,M.marble)
      g.box(x+q*.782,.213,0,.131,.119,2.13,0xe8dccb,M.marble)
    }
    rail(g,[-2.592,.102,v*1.344],[2.592,.102,v*1.344],{s:.674,gap:2.5})
    rail(g,[v*2.592,.102,-1.344],[v*2.592,.102,1.344],{s:.674,gap:2.312,skip:1})
  }
  g.box(0,.076,0,1.435,.131,2.386,0xd6c9b2,M.pebble,.86)
}

// Two individually traced branching habits in Yangxingdian forecourt.
// The eastern tree forks near the ground. The smaller tree stands to
// the west. Trunk centre lines are identical at every viewing distance.
export function lacebark(g,side){
 const east=side>0,R=rng(east?12077:6047),l=g.level
 const c=east?0xb5ad92:0x776551
 const origin=east?[[0,0,0,.43],[-.04,.39,-.021,.366],[-.06,.95,.027,.32],[-.172,1.63,.154,.273],[-.347,2.51,.103,.203],[-.316,3.11,.174,.162]]
 :[[0,.017,0,.193],[.009,.55,-.01,.161],[.17,1.21,-.01,.14],[.2,1.74,-.074,.133],[.069,2.65,-.089,.115],[.149,3.16,.079,.099]]
 const boughs=east?[
 [1,.36,1.28,.502,.274,1.193,2.373,.98,3.94,4.98,2.826],
 [2,.49,2.25,-.731,.226,1.382,3.827,-1.82,1.936,7.54,-3.13],
 [3,-1.07,2.886,-.822,.191,-1.397,5.542,-1.119,-2.16,9.311,-.96],
 [3,-1.379,2.64,.352,.226,-2.657,4.51,1.061,-4.853,6.356,.164],
 [4,-.739,4.023,.944,.194,-1.126,5.874,1.348,-1.278,9.326,1.539],
 [4,.376,3.98,.062,.151,2.124,6.096,-.327,2.849,8.833,-.751],
 [4,-1.417,3.281,-.649,.116,-3.669,3.957,-.589,-4.64,4.462,-1.864],
 [5,-.133,4.673,.11,.138,.012,6.157,-.285,.664,10.123,.291],
 [5,-.064,4.462,1.213,.092,.426,5.91,1.842,1.862,6.882,2.164]]
 :[
 [1,-.856,1.535,.093,.071,-1.58,2.33,.364,-2.07,3.263,.046],
 [2,.498,1.93,.377,.074,1.448,2.484,1.016,2.102,2.965,1.685],
 [2,.193,2.475,-.719,.099,.689,3.116,-1.415,1.542,4.511,-2.056],
 [3,-.348,2.811,-.024,.117,-.565,3.856,-.369,-.667,6.321,-.535],
 [4,.529,3.17,.084,.078,1.397,4.113,.274,1.881,5.119,.687],
 [5,.068,4.189,.119,.074,-.526,5.473,.232,-.356,7.628,.111]]
 const draw=(path,t,r)=>{
   if(l)bole(g,path,t,l>1?r:5,l>1&&r>6?3:1,.435,.092)
   else for(let i=1;i<path.length;i++)g.rod(path[i-1],path[i],path[i-1][3],t,M.bark,4,path[i][3])
 }
 g.box(0,.044,0,4.46,.027,4.832,0x997c5c,M.grass,2.419,true)
 if(l)for(let d of sides){
   g.box(0,.055,d*2.419,4.597,.062,.125,0xad9e8b,M.stone)
   g.box(d*2.26,.057,0,.125,.06,4.736,0x998b75,M.stone)
 }
 draw(origin,c,14)
 if(l)roots(g,east?.397:.174,.795,east?0x897e6b:c,8,l>1)
 for(let [i,x,y,z,w,X,Y,Z,a,b,d] of boughs){
   let path=[[...origin[i].slice(0,3),w*1.11],[x,y,z,w],[X,Y,Z,w*.573],[a,b,d,.026]]
   draw(path,c,9)
   // End each leader in rising twig tips instead of a bare cut end.
   const apex=[a,b,d]
   const limb=Math.atan2(d-Z,a-X)
   const T=east?.77:.608
   for(const v of [-1,0,1]){
     const dir=limb+v*1.42,end=add(apex,rad(dir,T*(v?.622:.244),T*(v?.39:.73)))
     if(l)g.rod(lerp(path[2],apex,.918),end,.022,0x736452,M.bark,5,.004)
     if(l||!v)spray(g,end,T*(l?.867:1.329),T*(l?.546:.901),dir,5-v,true,l)
   }
   for(let k=0;k<6;k++){
     const t=.03+k*.183,A=k*2.396+R()*.742+2.43*i
     const start=lerp(path[1],path[2],Math.min(1,t*2))
     const p=(t<.5?start:lerp(path[2],path[3],2*t-1)).slice(0,3)
     const reach=(east?1.963:1.446)*(.957-.369*t)*(.61+.443*R())
     const U=add(p,rad(A,reach*.467,reach*.342))
     const V=add(p,rad(A+.338,reach,reach*(.347+.467*R())))
     const wood=east&&k<3?0xb0a995:0x6e6857
     const f=w*(.432-.273*t)
     const tint=(east?2:3)+Math.floor(R()*4)
     if(l){
       g.rod(p,U,f,wood,M.bark,l>1?6:4,f*.543)
       g.rod(U,V,f*.543,wood,M.bark,l>1?5:3,.012)
     }
     const scale=(east?.73:.624)*(.641+.537*R())*(k===0?.639:k===1?.817:.992)
     if(!l){
       if(k%2===1||k===0)spray(g,V,scale*1.861,scale*1.54,A,tint,true,0)
       continue
     }
     for(let j=0;j<4;j++){
       const P=j?lerp(U,V,.717):V
       const T=add(P,rad(A+2.48*j,scale*(j===0?.117:.993),scale*(j===0?.698:.29+.259*Math.sin(A+j))))
       const F=A+2.41*j
       const tone=tint+(j?0:1)
       if(l===1){
         spray(g,T,scale*(j?.84:1.091),scale*.72,F,tone,true,l)
         continue
       }
       // Let the fine twigs fan apart. Keep a glimpse of the smaller
       // leaders between the sprays at the edge of the crown.
       const V1=lerp(P,T,.52),limb=0x6f5b43
       g.rod(P,T,.023,limb,M.bark,5,.006)
       fan(g,T,scale*.71,scale*.51,F+.192,.477,needle[tone],true,.844)
       for(let m=-1;m<=1;m++){
         const B=F+m*1.388+.347*Math.cos(F-j)
         const a=add(T,rad(B,scale*(.342+.197*Math.sin(2.911*F+m)),scale*(.266-.132*m*m)))
         const b=m?V1:T
         g.rod(b,a,.012,limb,M.bark,4,.003)
         const tone2=Math.min(7,Math.max(1,tone+(m<0?-1:m===1?0:1)))
         const u=needle[tone2],w=scale*(m?.391:.553)
         fan(g,a,w,w*.799,B,.432,u,true,1.048,m<0)
         fan(g,a,w*.889,w*.706,B+2.096,1.212,u,true,.959,m>0)
       }
     }
   }
 }
}
