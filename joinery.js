import {TAU,M,sides,lerp,add,mul,norm} from './geometry.js'

// The red fascia carries a first row of square flying rafters. Underneath
// it, a second row of round eave rafters extends back to the purlin.
// U and V already follow the individual lift and splay of the eave.
export function rafterBay(g,A,B,C,D,angle,s,N){
  const o=lerp(A,B,.5),c=Math.cos(angle),t=Math.sin(angle)
  const unroll=([x,y,z])=>[(x-o[0])*c+(z-o[2])*t,y-o[1],(z-o[2])*c-(x-o[0])*t]
  const near=unroll(A),far=unroll(B),back=unroll(C),end=unroll(D)
  const radius=Math.max(Math.hypot(...back),Math.hypot(...end),Math.hypot(...near))+.46*s
  const white=0xfff9e6
  g.piece('飞椽与檐椽',...o,radius,angle,(m,l)=>{
    const wide=Math.min(.179*s,(far[0]-near[0])/N*.819)
    const h=.185*s
    const at=(p,x,y,z=0)=>[p[0]+x,p[1]+y,p[2]+z]
    // Red board behind the outer ends. The set-back step has a painted bead.
    const a=at(lerp(near,back,.247),0,-.124*s),b=at(lerp(far,end,.247),0,-.124*s)
    m.quad(a,b,at(b,0,-.156*s),at(a,0,-.156*s),0x9a3430,M.wood,[0,0,2,1],.9,[0,0,1])
    if(l){
      m.rod(at(a,0,-.115*s),at(b,0,-.115*s),.034*s,0xb55338,M.wood,6)
      m.rod(at(a,0,-.197*s),at(b,0,-.197*s),.024*s,0xd0a158,M.wood,6)
    }
    for(let i=0;i<N;i++){
      const k=(i+.5)/N
      const U=lerp(near,far,k),V=lerp(back,end,k)
      const f=at(U,0,.036*s,.069*s),b=at(lerp(U,V,.374),0,-.027*s)
      const w=.5*wide,y=h*.5
      const corners=p=>[at(p,-w,y),at(p,w,y),at(p,w,-y),at(p,-w,-y)]
      const F=corners(f),B=corners(b)
      m.quad(...F,white,M.flyFace,undefined,1,[0,0,1])
      for(let j of [1,2,3]){
        const u=(j+1)%4
        const multi=j===2?M.flowerBand:M.wood
        const N=j===2?[0,-1,0]:[j===1?1:-1,0,0]
        m.quad(F[j],F[u],B[u],B[j],j===2?white:0xae362a,multi,[0,0,1,j===2?3.72:1],[1,1,.81,.81],N)
      }
      if(l){
        m.quad(F[0],F[1],B[1],B[0],0xa63823,M.wood)
        for(const v of sides){
          // Narrow blue, white and green returns around both sides of the face.
          for(let j=0;j<3;j++){
            const start=.006+j*.019,q=j>0?.02:.017
            const P=at(lerp(f,b,start),v*(w+.001*s),-y),Q=at(lerp(f,b,start+q),v*(w+.001*s),-y)
            m.quad(P,Q,at(Q,0,h*.44),at(P,0,h*.44),[0x18436a,0xffdfa7,0x286957][j],M.wood,undefined,1,[v,0,0])
          }
        }
        if(l>1){
          const p=F.map(a=>at(a,0,0,.0023*s))
          for(let j=0;j<4;j++)m.rod(p[j],p[(j+1)%4],.0041*s,0xd1a960,M.wood,5)
        }
      }
      const u=at(lerp(U,V,.183),0,-.212*s),v=at(V,0,-.076*s)
      const count=l>1?14:l?10:6,r=w*.938
      const rN=a=>[Math.cos(a),Math.sin(a),0]
      const point=(p,a,scale=1)=>add(p,mul(rN(a),r*scale))
      for(let j=0;j<count;j++){
        const t=j*TAU/count,T=(j+1)*TAU/count
        const P=point(u,t),Q=point(u,T)
        const uv=a=>[.5+.484*Math.cos(a),.5-.484*Math.sin(a)]
        m.tri(u,P,Q,white,M.roundFace,[.5,.5,...uv(t),...uv(T)],.99,[0,0,1])
        m.quad(P,Q,point(v,T),point(v,t),white,M.flowerBand,[j/count*3,0,(j+1)/count*3,6.58],[1,1,.79,.79],[rN(t),rN(T),rN(T),rN(t)])
        if(l){
          const w=lerp(u,v,.02)
          m.quad(point(u,t,1.017),point(u,T,1.017),point(w,T,1.017),point(w,t,1.017),0xb38242,M.wood,undefined,.99,[rN(t),rN(T),rN(T),rN(t)])
        }
      }
    }
  },1.15*s,6.52)
}
// Section through a bracket set. Each course has a flared base block, a
// projecting arm and transverse bow. The smaller bearing blocks are seated
// in the shoulder of each bow, not suspended under the next course.
export function bracketSet(g,x,z,y,w,h,reach,upper,atPost){
  const tiers=upper?4:3,H=h/tiers
  g.piece(atPost?'柱头科斗栱':'平身科斗栱',x,y,z,Math.hypot(w,h,reach)+.33,0,(m,l)=>{
    const verd=0x167365,celadon=0x338976,indigo=0x123e69,gold=0xf0bc68,light=0xffde90
    const width=w*(atPost?1.07:.96)
    const base=atPost?.21:.175
    function block(X,Y,Z,R,S,D,tint){
      const points=(k,q)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[X+a*k*R*.5,Y+S*q,Z+b*k*D*.5])
      const a=points(.65,0),b=points(1,.58),c=points(1,.93)
      for(let j=0;j<4;j++){
        const k=(j+1)%4
        m.quad(a[k],a[j],b[j],b[k],tint,M.wood,undefined,[.79,.79,.98,.98])
        m.quad(b[k],b[j],c[j],c[k],0xfaf8de,M.flowerBand,[0,.42,1,.6])
      }
      m.quad(...a,indigo,M.wood,undefined,.83,[0,-1,0])
      m.box(X,Y+S*.902,Z,R*1.023,S*.112,D*1.023,gold,M.wood)
      if(l>=2){
        m.box(X,Y+S*.497,Z,R*1.014,S*.071,D*1.016,light,M.wood)
        m.box(X,Y+S*.569,Z,R*1.032,S*.069,D*1.03,indigo,M.wood)
      }
    }
    // Extrude a bowed section, with a bead following the scalloped soffit.
    function bow(X,Y,Z,L,D,S,tint,forward=false){
      const profile=forward?
        [[-.5,.01],[.179,.01],[.252,-.09],[.319,-.27],[.392,-.29],[.457,-.087],[.502,.302],[.5,.898],[-.5,.898]]:
        [[-.5,.345],[-.487,.194],[-.417,.096],[-.355,.083],[-.28,.022],[-.2,-.12],[.2,-.12],[.28,.022],[.355,.083],[.417,.096],[.487,.194],[.5,.345],[.5,.926],[-.5,.926]]
      const pt=([a,b],d)=>[X+a*L,Y+b*S,Z+d*D*.5]
      for(const t of sides){
        const N=[0,0,t],origin=pt([0,.59],t)
        for(let j=0;j<profile.length;j++){
          const p=profile[j],q=profile[(j+1)%profile.length]
          const uv=([a,b])=>[a+.5,.99-b*.87]
          m.tri(origin,pt(p,t),pt(q,t),tint,M.wood,[.5,.48,...uv(p),...uv(q)],1,N)
          if(t===1){
            const edge=norm([q[1]-p[1],(p[0]-q[0])*L/S,0])
            const end=forward&&j===profile.length-3
            m.quad(pt(p,-1),pt(q,-1),pt(q,1),pt(p,1),end?0xffffee:tint,end?M.caisson:M.wood,undefined,.91,edge)
          }
          const line=(a,f)=>pt([a[0],a[1]+f],t*1.018)
          if(j<profile.length-3){
            m.quad(line(p,.04),line(q,.04),line(q,.108),line(p,.108),gold,M.wood,undefined,1,N)
            if(l>1)m.quad(line(p,.156),line(q,.156),line(q,.196),line(p,.196),0x80c0a1,M.wood,undefined,1,N)
          }
        }
        m.quad(pt([-.497,.877],t*1.018),pt([.497,.877],t*1.018),pt([.497,.92],t*1.018),pt([-.497,.92],t*1.018),gold,M.wood,undefined,1,N)
      }
    }
    const zShift=reach/(tiers+.16)
    for(let i=0;i<tiers;i++){
      const Y=i*H,Z=zShift*i,tip=Z+zShift*1.04
      const across=width*(.674+.32*i/(tiers-1)),timber=width*base
      const tint=i%2?indigo:verd
      if(!l){
        m.box(0,Y,Z,width*.34,H*.27,timber*1.5,celadon,M.wood,0,true)
        m.box(0,Y+.23*H,(tip-.18*w)/2,timber,H*.397,tip+.18*w,tint,M.wood,0,true)
        m.box(0,Y+.21*H,tip,timber*1.04,H*.414,.06,0xfffff0,M.caisson,0,true)
        m.box(0,Y+H*.57,tip-.12*w,across,H*.44,timber,0xffffed,M.brocade,0,true)
        continue
      }
      block(0,Y-.017*H,Z,width*(i?.236:.348),H*.317,width*(i?.27:.329),celadon)
      const start=-.208*w,finish=tip+.131*w
      m.at(0,Y+.298*H,(start+finish)*.5,Math.PI*.5,()=>{
        bow(0,0,0,finish-start,timber,.415*H,tint,true)
      })
      const crossz=tip-.149*w
      bow(0,Y+.559*H,crossz,across,timber*1.042,.319*H,i%2?verd:indigo)
      // The outer head tapers below the arm. A gilded cloud sits on its face.
      const head=finish+.019*w,height=Y+.43*H
      m.box(0,Y+.151*H,finish-.017*w,timber*1.047,.467*H,.073*w,0xf5faf2,M.caisson,0,true)
      if(l>=2){
        const p=[[-.53,.221],[-.58,-.019],[-.53,-.175],[-.41,-.32],[-.22,-.37],[0,-.219],[.22,-.37],[.41,-.32],[.53,-.175],[.58,-.019],[.53,.221]]
        m.line(p.map(([x,y])=>[x*timber,height+y*H*.576,head+.013*w]),.0085*w,light,M.wood,5)
        for(const v of sides){
          const path=[]
          for(let j=0;j<=11;j++){
            const a=j*TAU/9,r=.266-.019*j
            path.push([v*timber*(.239+r*Math.cos(a)),height-H*.039+timber*r*Math.sin(a),head+.013*w])
          }
          m.line(path,.0087*w,gold,M.wood,5)
        }
      }
      for(const d of sides){
        block(d*(across*.412),Y+H*.804,crossz,.164*width,.271*H,.192*w,verd)
        if(i<tiers-1){
          // Short transverse members carry the next bearing blocks.
          m.box(d*across*.409,Y+.995*H,crossz+.016*w,.139*width,H*.169,.266*w,indigo,M.wood,0,true)
        }
      }
      if(i<tiers-1){
        m.box(0,Y+H*.837,Z+.89*zShift,.205*width,H*.195,.412*w,celadon,M.wood,0,true)
        m.box(0,Y+H*.907,Z+.91*zShift,.21*width,H*.058,.42*w,gold,M.wood,0,true)
      }
    }
    if(l&&atPost){
      // Stronger bracket above the column head with a decorated lower brace.
      m.box(0,-.26*H,.109*w,.294*w,.339*H,.582*w,0xfffaeb,M.brocade,0,true)
      block(0,-.356*H,.208*w,.223*w,.169*H,.312*w,verd)
    }
  },w*.36)
}
