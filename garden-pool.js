import {M,C,TAU,norm,sides,sub,cross,mix,rng} from './geometry.js'
import {sculpt} from './ceramic.js'
const pi=Math.PI,H=.842,A=.529,P=3.943,L=4.236,X=9.412,buff=0xdfd5c6,st=0xf7f0e5
const top=z=>H+.212*(1-(z/L)**2)
function stepSide(g){
  // Flared scroll returns from both faces of the two steps. A pair
  // joins the baluster above and the lower landing without a gap.
  const p=[[0,0],[.91,0],[.895,.122],[.838,.194],[.794,.212],[.72,.239],[.607,.334],[.478,.551],[.432,.652],[.358,.712],[.291,.736],[.204,.719],[.152,.692],[.113,.631],[.085,.582],[.092,.517],[0,.487]]
  for(let j=0;j<p.length;j++){
    const [z,y]=p[j],[u,b]=p[(j+1)%p.length]
    g.quad([-.113,y,z],[.113,y,z],[.113,b,u],[-.113,b,u],st,M.marble,undefined,1,norm([0,u-z,y-b]))
    for(let v of sides)g.tri([v*.113,.083,.298],[v*.113,y,z],[v*.113,b,u],buff,M.marble,undefined,.899,[v,0,0])
  }
  if(!g.level)return
  for(let v of sides){
    const {thread}=sculpt(g,1,1,M.marble)
    let p=[[.113*v,.095,.865],[.113*v,.183,.755],[.113*v,.211,.664],[.113*v,.293,.522],[.113*v,.428,.439]]
    for(let i=0;i<17;i++){
      const r=.165-.0084*i,a=-.55+.514*i
      p.push([.114*v,.541+Math.sin(a)*r,.283+Math.cos(a)*r])
    }
    thread(p,.018,st,.677,6,2)
    thread(p.map(([x,y,z])=>[x*.991,y-.028,z+.009]),.009,0xbfb5a8,.664,5,2)
    thread([[v*.114,.089,.507],[v*.114,.193,.399],[v*.114,.212,.254],[v*.114,.291,.213],[v*.114,.336,.274],[v*.114,.283,.323]],.016,st,.484,6,2)
  }
}
function support(g,l){
 for(let v of sides){
   const points=[[0,.134],[.037,.145],[.057,.117],[.103,.088],[.152,.081],[.208,.098],[.264,.138],[.284,.137],[.334,.118]]
   for(let j=1;j<points.length;j++){
     const [y,r]=points[j-1],[Y,R]=points[j],P=(a,t)=>[a*.069,t[0],t[1]*v]
     g.quad(P(-1,points[j]),P(1,points[j]),P(1,points[j-1]),P(-1,points[j-1]),0xd8cfc2,M.stone,undefined,.866,norm([0,r-R,(Y-y)*v]))
     g.quad([v*.069,Y,-R],[v*.069,Y,R],[v*.069,y,r],[v*.069,y,-r],buff,M.stone,undefined,.881,[v,0,0])
   }
 }
}
export function seat(g,w,back=true,rise=0){
 for(const v of sides)g.at(v*w*.315,rise*.815,0,0,()=>support(g,g.level))
 const red=0x922e24,mah=0x803127
 g.box(0,.318,0,w,.066,.333,red,M.wood,.483,true)
 if(!back)return
 g.box(0,.276,.11,w,.058,.045,mah,M.wood,1)
 const n=Math.round(w/.29)
 for(let i=0;i<=n;i++){
   const x=mix(-w*.49,w*.49,i/n)
   const p=[[x,.346,.107],[x,.455,.101],[x,.534,.106],[x,.617,.132],[x,.716,.174],[x,.805,.235]]
   if(g.level){
     for(let j=1;j<p.length;j++)g.rod(p[j-1],p[j],.019,mah,M.wood,7)
     g.rod([x,.543,.106],[x,.598,.124],.028,mah,M.wood,7,.027)
   }else if(i%2===0)g.rod(p[0],p.at(-1),.024,mah,M.wood,4)
 }
 g.rod([-w/2,.811,.234],[w/2,.811,.234],.037,red,M.wood,9)
 g.box(0,.774,.217,w,.038,.054,mah,M.wood,1,true)
}
function leafCap(g,l){
 for(let i=0;i<4;i++)g.at(0,0,0,i*pi/2,()=>{
   const profile=[[0,.092],[.018,.105],[.044,.104],[.065,.085],[.203,.089],[.236,.061],[.25,0]]
   for(let j=1;j<profile.length;j++){
     const [a,r]=profile[j-1],[b,w]=profile[j]
     g.quad([-r,a,r],[r,a,r],[w,b,w],[-w,b,w],st,M.marble,undefined,.991,norm([0,r-w,b-a]))
   }
   if(!l)return
   const {thread}=sculpt(g,1,1,M.marble)
   for(let v of sides){
     thread([[v*.072,.07,.084],[v*.052,.142,.089],[v*.031,.184,.091],[0,.214,.081]],.009,0xeeebe3,.63,5,2)
     for(let k=0;k<3;k++)thread([[0,.074+.031*k,.094],[v*(.034-.004*k),.101+.025*k,.092],[v*(.051-.009*k),.133+.023*k,.091]],.006,0xfdf7eb,.21,5,1)
   }
   g.rod([0,.069,.09],[0,.21,.087],.01,st,M.marble,5,.005)
 })
}
// The balustrade follows the curve of the bridge deck. Each panel has
// an open upper register divided by a central pierced bottle support.
export function gardenRail(g,w,dy=0,end=true,scale=1){
 const T=x=>x*dy/w,S=scale
 const bar=(x,W,y,H,D,c=st,m=M.marble,off=0)=>{
   const B=x-W*.5,F=x+W*.5
   const vertex=(u,a,v)=>[u,T(u)+a*S,(v*D*.5+off)*S]
   for(let v of sides){
     g.quad(vertex(B,y+H,v),vertex(F,y+H,v),vertex(F,y,v),vertex(B,y,v),c,m,[0,0,1,1],.976,[0,0,v])
     g.quad(vertex(B,y+(v>0?H:0),-1),vertex(F,y+(v>0?H:0),-1),vertex(F,y+(v>0?H:0),1),vertex(B,y+(v>0?H:0),1),c,M.marble,undefined,.955,norm([-dy/w*v,v,0]))
   }
 }
 bar(0,w,0,.085,.195,buff)
 bar(0,w,.082,.228,.132,st,M.rail)
 bar(0,w,.303,.081,.174)
 bar(0,w,.614,.076,.164)
 bar(0,w,.683,.045,.116,buff)
 for(const x of end?[-w*.5,w*.5]:[-w*.5]){
   g.box(x,T(x),0,.193*S,.809*S,.193*S,st,M.marble)
   g.box(x,T(x)+.766*S,0,.223*S,.067*S,.223*S,buff,M.marble)
   if(g.level)g.piece('蕉叶望柱',x,T(x)+.822*S,0,.28,0,leafCap,.161,4)
   else g.box(x,T(x)+.823*S,0,.159,.173,.159,st,M.marble)
 }
 if(!g.level)return
 for(let v of sides)bar(0,w-.174,.108,.167,.018,buff,M.marble,.067*v)
 for(let v of sides){
   const W=w*.5-.068
   for(const x of [.139*v,W*v]){
     const d=x===.139*v?.091:.117
     g.box(x,T(x)+.368*S,0,d,.262*S,.113*S,st,M.marble)
     for(let j=0;j<3;j++){
       const a=j*.063
       g.box(x,T(x)+(.59-a)*S,0,d+.174-.068*j,.053*S,.114*S,st,M.marble)
     }
   }
 }
 g.lathe(0,.365*S,0,[[0,.106],[.04,.086],[.082,.043],[.134,.05],[.194,.098],[.223,.099],[.252,.103]].map(([y,r])=>[y*S,r*S]),st,M.marble,10,.74)
}
function blossom(g,l){
 // Separate curved petals taper toward their tips. No cards are used.
 for(let i=0;i<3;i++){
   const n=9-i,A=.078-.018*i
   for(let j=0;j<n;j++)g.at(0,0,0,j*TAU/n+i*.39,()=>{
     const p=(u,v)=>{
       const r=.019+v*A+Math.sin(pi*v)*.006-.008*u*u
       return [.042*u*Math.pow(Math.sin(v*pi),.64),v*(.074+.025*i)+v*v*.014+.016*u*u*Math.sin(v*pi),r]
     }
     const rows=l>=2?6:4,nx=l>=2?4:2
     for(let t=0;t<rows;t++)for(let a=0;a<nx;a++){
       const u=-1+a*2/nx,U=u+2/nx,v=t/rows,V=v+1/rows
       const N=(u,v)=>norm([u*.51,.867-.31*i,-.58-.54*i+.51*v])
       g.quad(p(u,v),p(U,v),p(U,V),p(u,V),[0xd09a70,0xfae3ca,0xfee3d6,0xf5bdb7,0xe6939c,0xdb7789][Math.floor(v*6)],M.plain,undefined,.993,[N(u,v),N(U,v),N(U,V),N(u,V)])
     }
   })
 }
 g.oval(0,.079,0,.029,.017,.029,0xe3b047,M.plain,9)
}
function cluster(g,l){
 const R=rng(2802),n=l===0?9:20
 for(let j=0;j<54;j++){
   const a=j*2.39,d=Math.sqrt((j+.4)/54),x=d*Math.cos(a)*.879,z=d*Math.sin(a)*1.169,r=.103+R()*.112,h=.024+R()*.038+(j%8?.012:.174*R())
   const tint=[0x4e7545,0x789346,0x667c39,0x80954a,0x376740][j%5]
   const edges=(k,t)=>{
     const f=k/n*6.05+a,u=Math.cos(f),v=Math.sin(f),b=1+.05*Math.sin(7*f)+.057*Math.sin(3*f)
     return [[x+r*t*u*b,h+.036*t*t*(.74+.21*Math.sin(5*f))+.021*u*t,z+r*t*v*b*.913],norm([.166-t*u*.446,1,-t*v*.531])]
   }
   const mid=[x,h,z]
   if(h>.112)g.rod([x-.071,-.01,z-.078],mid,.007,0x648147,M.plain,5)
   for(let k=0;k<n;k++){
     const [A,B]=edges(k,1),[U,V]=edges(k+1,1)
     g.tri(A,U,mid,tint,M.plain,undefined,.965,[B,V,[0,1,0]])
     if(l>=2&&k%2===0)g.rod([x,h+.002,z],[A[0],A[1]+.002,A[2]],.0018,0x9baf56,M.plain,4,.0004)
   }
 }
 for(const [x,z,y] of [[.464,-.12,.377],[-.348,-.55,.286],[-.634,.067,.217]]){
   g.rod([x-.036,-.016,z],[x,y,z],.007,0x789256,M.plain,6)
   g.at(x,y,z,0,()=>blossom(g,l))
 }
}

export function fishBridge(g,E){
 const W=4.253,rise=.71,R=1.764,n=g.level?32:10
 // The water is set just above the common low court plane. Clear channel
 // through the full width beneath the barrel. Dressed stones on two faces.
 g.box(0,.095,0,2*X,0,8.136,0x42665a,M.water,4)
 const spring=(i,t=0)=>[.071+(rise+t)*Math.sin(i*pi/n),-(R+t)*Math.cos(i*pi/n)]
 for(let i=0;i<n;i++){
   const a=spring(i),b=spring(i+1)
   g.quad([-W,...a],[W,...a],[W,...b],[-W,...b],0x978f7c,M.stone,[0,0,2.84,.22],.562,norm([0,a[1]-b[1],b[0]-a[0]]))
   for(let v of sides){
     const x=W*v,q=x+.035*v
     g.quad([x,...a],[x,...b],[x,top(b[1]),b[1]],[x,top(a[1]),a[1]],0xd8cfc1,M.marble,[0,0,.2,.514],.84,[v,0,0])
     if(g.level){
       const A=spring(i+.018),B=spring(i+.982),C=spring(i+.982,.154),D=spring(i+.018,.154)
       g.quad([q,...A],[q,...B],[q,...C],[q,...D],i%3?0xefe6d9:0xdfd7cd,M.marble,undefined,1,[v,0,0])
       g.quad([x,...a],[q,...A],[q,...B],[x,...b],0xb4ac9e,M.marble,undefined,.775,[0,-1,0])
     }
   }
 }
 const strip=(a,b)=>{
   const y=top(a),Y=top(b)
   if(Math.min(Math.abs(a),Math.abs(b))>=R-.01&&a*b>=0){
     for(const v of sides)g.quad([W*v,y,a],[W*v,Y,b],[W*v,.034,b],[W*v,.034,a],buff,M.stone,[0,0,1.51,.626],.961,[v,0,0])
   }
   for(let v of sides){
     const X=v*(W+.079)
     g.quad([X,y,a],[X,Y,b],[X,Y-.114,b],[X,y-.114,a],st,M.marble,[0,0,1,.3],.91,[v,0,0])
   }
   const U=W+.079
   g.quad([-U,y,a],[U,y,a],[U,Y,b],[-U,Y,b],0xccc2b2,M.pave,[0,(a+L)/2.02,4.31,(b+L)/2.02],1,norm([0,b-a,y-Y]))
 }
 const co=[-L,-L*.75,-L*.5,-R,-L*.25,0,L*.25,R,L*.5,L*.75,L]
 for(let i=1;i<co.length;i++)strip(co[i-1],co[i])
 for(const v of sides){
   // Pool bank walls are interrupted by the bridge, not carried across it.
   const U=(X-W)/3
   g.box(X*v,.021,0,.229,.61,8.21,0xd6ccbf,M.marble,2)
   g.box(X*v,.614,0,.285,.12,8.46,0xf1e8d9,M.marble,1.47)
   for(let i=-2;i<2;i++)g.at(v*X,.726,(i+.5)*2.03,pi/2,()=>gardenRail(g,2.03,0,i===1,.75))
   for(const s of sides){
     g.box(v*(X+W)/2,.013,s*4.122,X-W,.638,.215,buff,M.marble,2.32)
     g.box(v*(X+W)/2,.63,s*4.122,X-W,.107,.308,st,M.marble,1.587)
     for(let i=0;i<3;i++)g.at(v*(W+U*(i+.5)),.728,s*4.122,v>0?0:pi,()=>gardenRail(g,U,0,false,.753))
     g.at(2.936*v,H,s*4.153,0,()=>gardenRail(g,2.49))
     g.at(2.933*v,H+.004,s*3.513,s===1?0:pi,()=>seat(g,1.706))
   }
   for(let i=-2;i<2;i++){
     const a=i*2.075,b=(i+1)*2.075
     g.at(4.183*v,(top(a)+top(b))/2,(a+b)/2,pi/2,()=>gardenRail(g,2.075,top(b)-top(a),false))
   }
   const ts=[-3.746,-2.132,-1.79,1.79,2.132,3.746]
   for(let j=0;j<5;j+=2){
     const low=ts[j],high=ts[j+1],mid=(low+high)/2,N=j===2?2:1
     for(let k=0;k<N;k++){
       const u=mid+(k-(N-1)*.5)*(high-low)/N
       g.at(3.484*v,top(u),u,-v*pi/2,()=>seat(g,(high-low)/N))
     }
   }
   g.box(0,.016,L*v,2*W,.821,.144,buff,M.stone,1.845)
   g.box(0,H-.116,(L+.039)*v,2*W+.187,.116,.262,st,M.marble,1.229)
   if(E)g.piece('池中芙蓉',6.436*v,.095,.111*v,1.923,v>0?0:2.238,cluster,.428,3)
   const south=v>0,d=south?4.244:1.426
   g.at(0,0,L*v,south?0:pi,()=>{
     g.box(0,.042,d/2,south?8.833:3.891,A-.123,d,0xd2c7b8,M.stone,1.256)
     g.box(0,A-.081,d/2,south?8.917:3.968,.081,d+.043,buff,M.pave,1.409)
     g.box(0,A,.163,3.491,(H-A)/2,.642,st,M.stone,1.42)
     g.box(0,A,.044,3.491,H-A,.224,st,M.stone,1.446)
     for(const t of sides){
       g.at(t*1.734,A,-.136,0,()=>stepSide(g))
       g.at(t*1.976,0,d+.051,0,()=>{
         g.quad([-.196,A,0],[.196,A,0],[.196,.077,.948],[-.196,.077,.948],st,M.marble,undefined,1,[0,.903,.43])
         for(let u of sides)g.tri([.196*u,.077,0],[.196*u,A,0],[.196*u,.077,.948],buff,M.marble,undefined,.934,[u,0,0])
       })
     }
     for(let j=0;j<3;j++)g.box(0,.065,d+.173+j*.31,3.581,(A-.065)*(3-j)/3,.339,st,M.marble,1.133)
   })
 }
}
