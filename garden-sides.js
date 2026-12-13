import {C,M,TAU,sides,rng,norm,sub,cross} from './geometry.js'
import {roof} from './roof.js'
import {glazedPearl} from './bridge-pavilions.js'
import {grid} from './garden-well.js'
import {trim,pane,gardenWindow,gardenDoor,crownBeam,gableWall} from './garden-rooms.js'
import {stair} from './stone.js'
import {gardenRail,seat} from './garden-pool.js'
import {plaque} from './tablet.js'
import {rockery} from './lake-stone.js'
const PI=Math.PI,red=0xa93724,W=M.wood,S=M.marble,buff=0xe3d7c6
function lowBench(g,w){
 for(const v of sides)g.box(v*(w-.103)/2,0,0,.101,.533,.114,red,W,.343)
 g.box(0,.461,0,w,.093,.317,red,W,.67,true)
 g.box(0,.352,.043,w-.129,.106,.086,0x306452,W,1)
 if(!g.level)return
 for(let v of sides)g.box(0,.42,v*.126,w,.047,.037,0x893328,W,.56,true)
}
export function bamboo(g,seed,n=12){
 const R=rng(seed),L=g.level
 g.box(0,.084,0,1.812,.176,.871,0x796555,M.stone,.886)
 for(let i=0;i<n;i++){
   const x=R()*1.481-.723,z=R()*.67-.34,y=2.217+R()*2.74,u=R()*.44-.22,v=R()*.29-.15,
       pos=(t,w=0)=>[x+y*(u*t*t*.63+w),.15+y*t,z+v*t*t*y*.66]
   const N=Math.ceil(y/.332)
   for(let j=0;j<N;j++){
     const a=pos(j/N),b=pos((j+1)/N),r=.021-.011*j/N
     g.rod(a,b,r,0x727949,W,5,r*.953)
     if(L>0)g.rod([b[0],b[1]-.024,b[2]],b,r+.004,0xaf995d,W,6)
     if(j/N<.34)continue
     const A=R()*TAU,c=Math.cos(A),s=Math.sin(A)
     const p=t=>[b[0]+.564*c*t,b[1]+.291*t+.195*t*(1-t),b[2]+.564*s*t]
     g.rod(b,p(1),.009,0x5f723d,W,4,.003)
     const count=L===2?11:L?7:3
     for(let k=0;k<count;k++){
       const a=p(.21+.84*k/count),f=A+(R()*.817+.09)*(k%2?1:-1),b=.191+R()*.236,d=Math.cos(f),t=Math.sin(f),h=R()*.261-.193
       const at=(q,w)=>[a[0]+q*d*b+t*w,a[1]+h*q+.09*Math.sin(q*3.14),a[2]+q*t*b-d*w]
       const C=[0x517544,0x4d7436,0x76914b,0x618235][R()*4|0]
       g.quad(a,at(.382,-.032),at(1,0),at(.392,.031),C,M.plain,undefined,.931,norm([.66*d,.77,.66*t]))
     }
   }
 }
}
function corners(g,east){
 const x=1.514,Y=.476
 g.box(0,.056,0,3.798,.315,3.766,buff,M.stone,1.159)
 g.box(0,.361,0,3.862,.115,3.876,0xece0ce,S,1.478)
 stair(g,0,Y,1.942,1.613,Y-.069,.859,{s:.5,step:.154})
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   g.box(-x,Y,x,.224,.165,.224,buff,S)
   g.box(-x,Y+.129,x,.197,2.681,.196,red,W,.618)
   crownBeam(g,x*2,2.719,x)
   if(g.level)for(let i=0;i<5;i++){
     const u=(i-2)*.615
     g.box(u,3.359,x+.036,.144,.164,.281,0x31655d,W,.309,true)
     g.box(u,3.476,x+.097,.391,.067,.264,0xc9aa7a,M.hexiBand,0,true)
     for(const v of sides)g.box(u+v*.158,3.538,x+.038,.112,.064,.223,0x337264,W,.237,true)
   }
   g.box(0,3.593,x+.304,2*x+.184,.1,.986,0x585437,W,1.036,true)
   g.at(0,Y,x,0,()=>{
     if(j)lowBench(g,2.906)
     else for(let v of sides)g.at(v*1.052,0,0,0,()=>lowBench(g,.811))
   })
 })
 g.piece('亭内百花天花',0,3.16,0,2.445,0,(m,l)=>grid(m,true,5,5,.611,false,l),.46)
 roof(g,{w:4.956,d:4.956,y:3.829,h:1.683,kind:'point',scale:.306,colour:0x418d66,tipTop:glazedPearl,checker:true,lift:.412,beasts:3})
 if(!east)plaque(g,60,0,3.015,1.969,.369,.633,.14)
 for(let v of sides)g.at(v*2.328,0,-.82,v*PI/2,()=>bamboo(g,(east?404:904)+v,6))
}
// Rolled gable over a hipped skirt. The end below the crown is a
// vertical bargeboard. Keep the four eave corners below the curved gable.
function rolledHip(g,w,d,y,rise,tone){
 const h=w/2,a=d*.5,steps=g.level?20:8
 const power=t=>rise*(1.245*t*t-.325*t+.442*(1-Math.sqrt(1.035-t*t)))*.789
 const width=t=>h-Math.min(.636,t)*a*.82
 const pos=(u,t,v)=>[u*width(t),y+power(t)+.349*Math.abs(u)**6*(1-Math.min(1,t/.636))**2,v*a*(1-t)]
 for(let v of sides)for(let j=0;j<steps;j++){
   const t=j/steps,T=(j+1)/steps,n=g.level?30:8
   for(let i=0;i<n;i++){
     const u=-1+2*i/n,U=u+2/n,A=pos(u,t,v),B=pos(U,t,v),Q=pos(U,T,v),D=pos(u,T,v)
     g.quad(A,B,Q,D,C.tile,M.tiles,[u*h/1.67,1-t,U*h/1.67,1-T],1,norm(cross(sub(B,A),sub(D,A))).map(k=>k*v))
     if(!j){
       g.rod(A,B,.069,0xe6a654,M.ridge,6)
       if(g.level)g.rod(A,[A[0],A[1]-.027,A[2]+v*.09],.071,0xebad5e,M.enamel,8)
     }
   }
   for(let b of sides){
     const A=pos(b,t,v),B=pos(b,T,v)
     g.rod(A,B,.096,0xffb341,M.enamel,8)
     const apron=(p,s)=>[b*(h-.297*(1-s)),s<.636?p[1]-.256:y+power(.636)-.172,p[2]]
     if(t>.635){
       const low=p=>[p[0],y+power(.636)-.112,p[2]]
       g.quad(A,B,low(B),low(A),tone,W,undefined,1,[b,0,0])
     }
     const p=apron(A,t),q=apron(B,T)
     p[1]=y+.187*(1-t);q[1]=y+.187*(1-T)
     p[0]=q[0]=h*b
     g.quad(t>.635?[A[0],y+power(.636)-.074,A[2]]:A,T>.635?[B[0],y+power(.636)-.074,B[2]]:B,q,p,C.tile,M.tiles,[t*1.142,.1,T*1.142,.539],1,norm([b*.483,.936,0]))
   }
 }
 g.box(0,y-.183,0,w-.089,.121,d-.067,tone,W,1.64,true)
}
function shrine(g){
 const r=2.193,d=r*.4142,W2=d*2,u=2.814
 g.lathe(0,.021,0,[[0,3.374],[.447,3.471],[.568,3.53],[.568,0]],buff,S,8)
 g.box(0,.049,2.984,4.146,.519,2.714,buff,S,1.053)
 stair(g,0,.568,4.34,2.194,.481,1.081,{step:.132})
 for(let j=0;j<8;j++)g.at(0,0,0,j*PI/4,()=>{
    if(j){
      g.box(0,.569,r,W2,.827,.184,0xaaa397,M.bond,1.612)
      g.at(0,1.427,r,0,()=>gardenWindow(g,W2-.101,1.807,3,red,false))
      g.at(0,.569,u,0,()=>lowBench(g,2.171))
    }else g.at(0,.569,r,0,()=>gardenDoor(g,W2+.031,2.764,2,2))
    g.box(-d,.526,r,.15,2.969,.177,red,W,.619)
    g.box(-u*.41421,.55,u,.177,3.194,.177,red,W,.612)
    g.box(-u*.41421,.55,u,.203,.121,.212,buff,S)
    crownBeam(g,u*.828,3.191,u,false)
    g.box(0,3.876,u+.11,u*.925,.061,.851,0x5a4f3f,W,1.166,true)
    const a=PI/8,w=3.592*Math.tan(a),N=g.level?10:4
    const P=(x,t)=>[x*w*(1-t),4.084+t*(1.461+.758*t)+.351*Math.abs(x)**6*(1-t)**3,3.592*(1-t)]
    for(let k=0;k<N;k++){
      const t=k/N,T=(k+1)/N
      for(let v=-4;v<4;v++){
        const p=v/4,q=p+.25
        g.quad(P(p,t),P(q,t),P(q,T),P(p,T),C.tile,M.tiles,[p*.816,t*2.493,q*.816,T*2.493],1,[0,.788,.615])
        if(!k)g.rod(P(p,t),P(q,t),.08,0xebaa4d,M.ridge,7)
      }
      g.rod(P(1,t),P(1,T),.082,0xfbb854,M.enamel,7)
    }
 })
 glazedPearl(g,6.243)
 g.piece('缠枝莲井口',0,3.644,0,3.121,0,(m,l)=>grid(m,true,7,7,.578,false,l),.356)
 for(let v of sides){
   g.box(v*1.657,.568,4.024,.182,2.754,.179,red,W,.58)
   g.box(v*1.657,.568,4.024,.235,.173,.235,buff,S)
   g.at(v*1.124,.568,4.024,0,()=>lowBench(g,.962))
   g.at(v*1.657,.568,3.24,PI/2,()=>lowBench(g,1.486))
   g.at(v*1.657,0,3.24,PI/2,()=>crownBeam(g,1.459,3.073,0))
 }
 crownBeam(g,3.395,3.073,4.024)
 g.piece('抱厦花格天花',0,3.556,3.367,2.17,0,(m,l)=>grid(m,true,7,4,.494,false,l),.515)
 plaque(g,61,0,3.113,4.406,.54,.634,.092)
 g.at(0,0,3.367,0,()=>rolledHip(g,4.841,2.726,3.956,1.224,red))
}
function pavilionGallery(g){
 const W2=6.917,a=2.291,r=2.821
 g.box(0,.021,0,W2*2+.912,.358,6.211,buff,S,1.468)
 g.box(0,.35,0,W2*2+1.071,.107,6.485,C.marble,S,1.313)
 stair(g,0,.457,3.235,5.061,.371,.942,{step:.134})
 g.box(0,.449,-.188,2*W2,4.541,5.311,C.wall,M.wall,2.17)
 for(let v of sides){
   g.box(v*W2,.441,0,.369,4.344,2*r,0xaa402b,M.wall,1.492)
   g.box(v*W2,.465,0,.387,.936,2*r+.01,0x8c8977,M.bond,1.63)
 }
 for(let i=-1;i<=1;i++){
   const x=i*a*2
   g.at(x,.458,r,0,()=>{
     if(i){
       g.box(0,0,-.13,2*a,.881,.478,0x998f80,M.bond,1.577)
       g.at(0,.898,0,0,()=>gardenWindow(g,2*a-.353,2.664,1))
     }else gardenDoor(g,2*a-.342,3.566,6,1)
     crownBeam(g,2*a,3.578,0)
   })
 }
 for(let j=-3;j<=3;j+=2)g.post(j*a,.422,r,.167,3.889,red,W,14)
 roof(g,{w:16.371,d:8.323,y:4.96,h:1.592,kind:'apron',topW:13.541,topD:5.841,scale:.531,beasts:3})
 g.box(0,4.456,0,13.555,2.872,5.828,C.wall,M.wall,2.111)
 for(let v of sides)g.box(0,6.538,v*2.918,13.636,.653,.136,0xcebb89,M.hexiPanel,0)
 g.box(0,7.201,0,14.115,.313,6.504,0x9a582d,W,1.122,true)
 g.box(0,7.421,0,14.126,.135,6.453,0xd39343,M.ridge,1.051,true)
 g.box(0,7.54,0,10.526,3.667,3.654,red,W,1.956)
 for(let j=0;j<4;j++)g.at(0,7.553,0,j*PI/2,()=>{
   const n=j%2?2:3,a=j%2?2.929:6.514,b=j%2?6.514:2.929,L=a*2/n
   for(let i=0;i<n;i++){
     const x=-a+L*(i+.5)
     g.post(x-L/2,0,b,.14,3.132,red,W,12)
     g.box(x,.082,b,L-.218,.183,.2,0x8e4333,W)
     g.box(x,.942,b,L-.22,.098,.126,red,W,1,true)
     for(let k=1;k<=10;k++)g.box(x+L*(k/11-.5),.242,b,.047,.739,.042,0x9a3722,W)
     g.at(x*(a-1.21)/a,.002,b-1.207,0,()=>{
       gardenDoor(g,L*(a-1.21)/a,2.786,4,2)
     })
     crownBeam(g,L,2.973,b)
   }
   g.box(0,3.521,b+.392,a*2+.31,.176,1.374,0x5a5146,W,1.776,true)
 })
 roof(g,{w:15.737,d:8.772,y:11.443,h:3.249,kind:'gable',scale:.552,beasts:3,lift:.722,ornament:1.037})
 plaque(g,62,0,4.029,3.68,.68,.826,.153)
}

export function smallRocks(g,seed,x,z,width,depth,height){
 const field=add=>{
    const r=rng(seed),n=Math.max(4,Math.round(width*1.687))
    add(0,.12,0,.53*width,.261*height,.496*depth,.012)
    for(let i=0;i<n;i++){
      const x=(i/(n-1)-.5)*width*.87,v=height*(.53+.343*r()-.11*Math.cos(i*5.2)),z=(r()-.5)*depth*.625
      add(x,v*.393,z,.453+.342*r(),v*.522,.376+r()*.361,r()*.594-.38)
      add(x,v*.707,z,.37+.256*r(),v*.283,.39+r()*.356,r()*.653-.292)
    }
    for(let i=0;i<n;i++)add((r()-.5)*width,height*(.181+r()*.637),0,.117+r()*.389,.118+.21*r(),depth*.793,.492-r(),true)
 }
 g.at(x,0,z,0,()=>rockery(g,{box:[-width*.5-1.65,-.671,-depth*.5-1.461,width+3.3,height+2.34,depth+2.922],steps:[.749,.326,.161],field,tint:0xaca092,rough:.684}))
}
function ivoryWood(g,x,z,h,b){
 g.box(x,.349,z,b,h-.32,b,0xb9ac88,W,.389)
 if(g.level){
   const R=rng(Math.round(145+x*103+z*27))
   for(let j=0;j<18;j++){
     const u=x+(R()-.5)*b*.89,y=.493+R()*(h-.745)
     const q=.006+.014*R()
     g.oval(u,y,z+b*.5,q,q*2.934,.001,0x786043,W,6)
   }
 }
}
function screenLeaf(g,w,h){
 // Open circular bosses and axial bars of the bronze upper support
 // window. The original longevity and good-fortune seals are not legible
 // in every reference, so the innermost pattern is just a fret.
 const c=0x8b714d,dim=0x51452e,pale=0xbfad89
 const r=Math.min(w,h)*.097
 const line=(x,y,a,b,k=.014)=>g.box(x,y-b/2,.085,a,b,.031,c,W,.824,true)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=i*w/3,y=j*h/3
   if((i+j)%2){
     trim(g,x,y-r,.071,2*r,2*r,.017,c,.029)
     for(let v of sides){line(x+.047*v,y,.015,r*1.144);line(x,y+.045*v,r*1.184,.015)}
   }else{
     const n=g.level>1?16:8
     const at=a=>[x+r*Math.cos(a),y+r*Math.sin(a),.081]
     for(let k=0;k<n;k++)g.rod(at(k*TAU/n),at((k+1)*TAU/n),.016,c,M.bronze,5)
     for(let v of sides){
       line(x+v*.45*r,y,r*.127,1.072*r)
       line(x,y+v*.45*r,.911*r,r*.126)
     }
   }
   for(let v of sides){
     line(x,y+(h/6+r)*.5*v,.019,h/6-r)
     line(x+(w/6+r)*.5*v,y,w/6-r,.019)
   }
 }
}
function blooms(g,l,seed=94){
 const R=rng(seed),col=[0xe0b2a2,0xc97879,0xc98781,0xd6a897,0xa85160]
 const n=l?19:9
 for(let j=0;j<n;j++){
   const x=R()*.898-.449,z=R()*.704-.352,h=.28+.374*R()
   g.rod([x*.47,0,z*.52],[x,h,z],.008,0x445731,W,5,.003)
   for(let k=0;k<4;k++){
     const u=R()*.61+.322,a=R()*TAU
     g.at(x*u,h*u,z*u,a,()=>g.oval(.041,0,0,.113,.016,.041,k%2?0x577136:0x3c542b,M.plain,5))
   }
   if(j%3===0)for(let k=0;k<8;k++)g.at(x,h,z,TAU*k/8,()=>{
     g.oval(.029,.014,0,.038,.036,.026,col[(j+k%2)%5],M.plain,5)
     if(l>=2)g.oval(.011,.031,0,.022,.031,.022,0xe6b9a7,M.plain,5)
   })
 }
}
function planter(g){
 const a=4.71,d=2.922
 g.box(0,.052,0,2*a+.28,.087,d+.288,buff,S,1.425)
 g.box(0,.131,0,2*a+.11,.148,d+.115,0xe5a754,M.enamel)
 g.box(0,.276,0,2*a,.219,d,0x828a60,M.flowerBand)
 g.box(0,.483,0,2*a+.197,.066,d+.181,0x246f5b,M.enamel)
 g.box(0,.533,0,2*a+.269,.122,d+.232,C.marble,S,1.073)
 g.box(0,.607,0,2*a-.115,.212,d-.131,0x786343,M.grass,1.551)
 for(let j=0;j<4;j++)g.at(0,.662,0,j*PI/2,()=>{
   const n=j%2?3:8,k=j%2?d:2*a,w=k/n,z=j%2?a:d/2
   for(let i=0;i<n;i++){
     const x=i*w-k/2
     g.box(x,0,z,.105,.588,.113,0x755065,M.enamel)
     g.oval(x,.592,z,.077,.097,.077,0x875866,M.enamel,9)
     g.box(x+w/2,0,z,w-.112,.304,.078,0x2d8a68,M.enamel)
     g.box(x+w/2,.438,z,w-.101,.049,.091,0x288361,M.enamel)
     for(let k=1;k<6;k++)g.box(x+w*k/6,.287,z,.035,.166,.05,0x267854,M.enamel)
     if(g.level)trim(g,x+w/2,.035,z+.056,w-.211,.246,.016,0xa4b986,.021,M.enamel)
   }
 })
 g.at(0,.774,0,0,()=>smallRocks(g,939,0,-.257,6.179,1.308,2.099))
 for(let i=0;i<6;i++)g.piece('牡丹',-3.997+i*1.601,.794,.892,.989,0,(m,l)=>blooms(m,l,2297+17*i),.19,3)
}
function snowStudio(g){
 const ivory=0xad9b72,axes=[-10.696,-6.592,-2.297,2.297,6.592,10.696]
 g.box(0,.039,-1.883,22.497,.353,8.662,buff,S,1.799)
 g.box(0,.045,3.817,14.019,.347,4.931,buff,S,1.66)
 stair(g,0,.392,6.265,4.694,.345,.972,{step:.127})
 g.box(0,.369,-2.314,21.396,4.101,7.706,C.wall,M.wall,2.012)
 for(let i=0;i<5;i++){
   const w=axes[i+1]-axes[i],x=axes[i]+w/2
   g.at(x,.391,1.765,0,()=>{
     if(i===2)gardenDoor(g,w-.281,3.449,4,3,ivory)
     else{
       g.box(0,0,-.119,w,.773,.365,0xc7bc9d,M.bond,1.585)
       const n=2,k=(w-.326)/n
       for(let j=0;j<n;j++){
         const U=(j-(n-1)*.5)*k
         trim(g,U,.79,0,k,2.692,.086,ivory,.143)
         pane(g,U,.857,-.04,k-.18,1.339)
         pane(g,U,2.128,-.051,k-.18,1.284,true)
         if(g.level)g.piece('楠木支窗',U,2.785,0,1.344,0,(m,l)=>screenLeaf(m,k-.205,1.179),.812,4)
         g.box(U,2.112,.039,k,.073,.162,ivory,W,1.015,true)
       }
     }
     g.box(0,3.466,0,w,.553,.301,ivory,W,.681,true)
     if(i>0&&i<4)g.box(0,3.257,4.009,w,.393,.322,0xaaa27f,W,1,true)
   })
 }
 for(let x of axes){
   ivoryWood(g,x,1.813,4.383,.262)
   if(Math.abs(x)<7){
     ivoryWood(g,x,5.82,4.219,.245)
     g.box(x,3.916,3.759,.234,.359,4.461,ivory,W,.792,true)
     for(const v of sides)g.rod([x,3.409,5.828],[x+.543*v,3.744,5.828],.086,ivory,W,7)
   }
 }
 g.at(0,0,-2.54,0,()=>{
   gableWall(g,10.748,9.029,4.706,8.294,1.037,.428)
   roof(g,{kind:'straight',w:21.951,d:9.029,y:4.706,h:3.588,scale:.534,lift:.14,ornament:1.17})
 })
 g.at(0,0,4.014,0,()=>rolledHip(g,15.796,5.666,4.405,2.01,ivory))
 plaque(g,63,0,3.59,6.047,.557,.799,.172)
 g.at(.185,0,11.79,0,()=>planter(g))
}
function lifetime(g){
 const arms=3.256
 g.box(0,.025,0,25.604,.482,6.704,buff,S,1.693)
 g.box(0,.026,5.196,25.159,.462,5.964,0x827870,M.floor,1.051)
 g.box(0,.47,5.196,25.284,.046,6.025,0x92877b,M.pave,1.418)
 stair(g,0,.509,8.211,4.304,.438,1.217,{step:.116})
 function body(w,d,n,side){
   g.box(0,.517,-.699,w,7.717,d-1.389,0xbe4934,M.wall,1.715)
   for(let k=0;k<2;k++){
     const y=.524+3.911*k,z=d/2-(k?1.291:.183)
     for(let i=0;i<n;i++){
       const L=w/n,x=(i+.5)*L-w/2
       if(!k&&i===3&&!side)g.at(x,y,z,0,()=>gardenDoor(g,L-.249,3.16,4,3))
       else{
         g.box(x,y,z-.114,L,.789,.313,0xa95645,M.bond,1.021)
         g.at(x,y+.799,z,0,()=>gardenWindow(g,L-.294,2.344,1,red,false))
       }
       g.at(x,0,z,0,()=>crownBeam(g,L,y+3.154,0))
       if(k){
         g.post(x-L*.5,y,d/2-.217,.127,3.58,red,W,12)
         g.box(x,y+.892,d/2-.189,L-.139,.085,.169,red,W,1,true)
         for(let l=1;l<9;l++)g.box(x+L*(l/9-.5),y,d/2-.2,.048,.918,.052,red,W)
       }
     }
   }
   g.box(0,4.265,0,w+.254,.205,d+.158,0x7b3026,W,1.695,true)
   g.box(0,8.115,0,w+.89,.309,d+.854,0x7b5039,W,1.693,true)
   roof(g,{w:w+1.367,d:d+1.432,y:8.529,h:3.162,kind:'hip',beasts:3,scale:.452,lift:.613,ornament:.957})
 }
 body(22.753,6.478,7,false)
 for(let v of sides){
   g.at(arms*2.476*v,0,3.921,v*PI/2,()=>body(9.745,6.304,3,true))
   g.at(8.065*v,0,8.803,0,()=>{
     g.box(0,.049,0,6.28,8.018,.299,C.wall,M.wall,2.332)
     for(let u of sides)for(let j=0;j<2;j++){
       g.at(1.348*u,1.548+3.894*j,.232,0,()=>gardenWindow(g,2.451,2.234,1))
     }
     crownBeam(g,5.952,3.882,.219)
     crownBeam(g,5.952,7.536,.221)
   })
 }
 plaque(g,64,0,3.983,3.496,1.657,.555,.088)
 for(let v of sides)smallRocks(g,2304+v,5.973*v,10.123,6.269,2.991,3.166)
}
export function gardenSides(world){
 for(const [id,name,x,z,a,r,h,make] of [
   [55,'玉翠亭',-65.33,-420.94,0,5.46,2.98,g=>corners(g,false)],
   [56,'四神祠',-29.75,-372.65,PI,7.755,3.59,shrine],
   [57,'延晖阁',-29.26,-422.36,0,13.898,6.723,pavilionGallery],
   [58,'绛雪轩',59.89,-354.41,PI/2,21.822,4.163,snowStudio],
   [59,'养性斋',-65.37,-354.4,-PI/2,21.293,5.043,lifetime],
   [60,'凝香亭',65.04,-420.77,0,5.469,2.987,g=>corners(g,true)]
 ]){
   world.add(name,x,z,r,id,g=>g.at(x,0,z,a,()=>make(g)),{y:h,range:.544})
 }
}
