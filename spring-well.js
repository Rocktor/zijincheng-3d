// Garden cross-plan pavilions. Two leaves shut, two opening toward
// the pavilion. The inner set folds back against the sidelights.
import {M,C,TAU,sides,tip,norm} from './geometry.js'
import {sculpt} from './ceramic.js'
const pi=Math.PI,tau=TAU,sin=Math.sin,cos=Math.cos,W=M.wood
const vermilion=0xaa3328,oxide=0x77261f,dark=0x4f2019,gold=0xe3b559,honey=0xc39748,black=0x4c321e
const jade=0x375e56,teal=0x264749,bay=0x2b6162,ivory=0xd1be9b
const fwd=[0,0,1],down=[0,-1,0],up=[0,1,0]
function sheet(g,y,z,w,h,m,col,k=1,u=1,v=1){
 const b=w*.5
 g.quad([-b,y+h,z],[b,y+h,z],[b,y,z],[-b,y,z],col,m,[0,0,u,v],k,fwd)
}
function lattice(g,x,w,H,y,wings,inner=false){
 const l=g.level,K=inner?0x8a2d22:0xaa3727,h=H-y,wide=w-.107
 const bot=wings?.999:y+.079,top=H-.061
 g.at(x,0,0,0,()=>{
   for(let s of sides)g.box(s*(w*.5-.035),y,0,.071,h,.084,K,W,.646,true)
   g.box(0,top,0,wide,.061,.088,oxide,W,.788,true)
   g.box(0,bot-.066,0,wide,.066,.092,K,W,.799,true)
   const n=wide>.813?3:2.5
   sheet(g,bot-.01,0,wide,top-bot+.02,M.springLace,0xffeee0,1.062,n,n*(top-bot)/wide*1.1547)
   if(wings){
     const width=wide+.012
     g.box(0,y,0,width,bot-y-.065,.079,oxide,W,.921,true)
     const b=y+.086,T=.711
     for(const v of sides)g.at(0,0,0,v>0?0:pi,()=>{
       sheet(g,b,.041,width,T-b,M.springDoor,0xfff3e8,1.074)
       if(l){
         g.box(0,.716,.042,width,.047,.039,K,W,.755,true)
         g.box(0,.882,.042,width,.054,.043,vermilion,W,.678,true)
         g.box(0,.774,.043,width-.076,.09,.017,0x681e18,W,.692,true)
         for(let s of sides){
           g.box(0,.813+s*.031,.056,width-.156,.012,.012,gold,M.gold)
           g.box(s*(width*.5-.079),.786,.057,.017,.068,.013,honey,M.gold)
         }
       }
     })
   }
   if(l)for(let v of sides){
     for(let s of sides)g.box(v*(wide/2-.014),bot,s*.04,.026,top-bot,.018,s>0?0x69231b:0x68211b,W,.347,true)
     if(l>1){
       for(let i of [bot,top])g.box(0,i-.012,v*.044,wide,.024,.016,0xb74f35,W,.484,true)
       g.box(v*(w*.5-.018),y+.068,.045,.016,h-.126,.017,0xb35432,W,.532,true)
     }
   }
 })
}
export function arm(g,w,inner=false){
 const l=g.level,R=w*.5-.207,U=(R-.057)*.5,A=inner?2.777:2.828,b=.123
 const gap=U-.021,T=inner?A:A-.334
 g.box(0,A,0,w+.053,.207,.221,oxide,W,.981,true)
 g.box(0,.008,0,w,b-.008,.352,inner?0x955b3f:0xa48463,W,1.05,true)
 for(const u of sides){
   const x=(R+U)*.5*u
   g.box(u*(R+.055),b,0,.118,A-b,.21,vermilion,W,.837,true)
   lattice(g,x,R-U-.014,A-.052,b,true,inner)
   g.box(u*U,b,.012,.064,A+.024-b,.163,oxide,W,.638,true)
   if(l){
     g.box(u*(R-.007),b,.095,.019,A-b,.019,honey,M.gold)
     g.box(u*(U+.036),b,.105,.016,A+.023-b,.014,gold,M.gold)
     g.box(u*(U-.024),b,.106,.013,A+.017-b,.016,gold,M.gold)
   }
   const swing=inner?pi-.092:pi*.485
   g.at(u*U,b-.123,inner?-.141:-.058,u*swing,()=>{
     const x=-u*gap*.493
     if(l||!inner)lattice(g,x,gap-.042,T-.038,.123,true,true)
     if(l){
       const t=-u*(gap-.105)
       g.box(t,1.216,.045,.052,.364,.025,0x706037,M.bronze)
       g.box(t,1.283,.058,.026,.223,.041,0x555e46,M.bronze)
       for(let i of [1.249,1.535])g.oval(t,i,.068,.018,.018,.016,gold,M.gold,6)
     }
   })
 }
 if(l)g.box(0,A-.017,.111,R*2,.016,.017,honey,M.gold)
 if(!inner){
   const h=A-T
   g.box(0,T-.068,0,U*2,.072,.157,0x9d3023,W,.69,true)
   g.box(0,T-.056,.084,U*2,.013,.015,gold,M.gold)
   g.box(0,T-.004,.084,U*2,.012,.015,gold,M.gold)
   if(l){
     for(let k=-7;k<=7;k++)g.box(k*U/8,T,0,.02,h,.041,0x862d24,W,.453,true)
     for(let i of [1,2])g.box(0,T+i*h/3,0,U*2,.021,.04,vermilion,W,.457,true)
   }
   g.box(0,3.394,-.963,w+.114,.082,2.166,0x87462d,W,.418,true)
   for(let k=-1;k<=1;k++)g.box(k*w*.334,3.209,-.893,.136,.196,1.97,ivory,M.hexiBand)
 }else{
   for(let u of sides){
     g.post(w*.5*u,2.816,0,.178,.675,0x9e2d21,W,l?15:6)
     if(l)g.post(w*.5*u,0,0,.223,.112,0xcabca5,M.marble,10)
   }
   summerBeam(g,0,2.984,0,w+.062,.379,.473,0xb7a997)
   g.box(0,3.361,0,w+.109,.145,.547,0xb1aaa1,M.hexiBand)
   if(l)for(let k=-1;k<=1;k++)g.box(k*U,2.69,-.148,.134,.164,.123,oxide,W,.773,true)
 }
}
export function panes(g,w){
 const l=g.level,B=.751,k=(w-.257)/2
 g.box(0,2.781,0,w+.055,.235,.186,oxide,W,.776,true)
 g.box(0,.026,0,w,.109,.312,0xb3a38c,M.marble)
 g.box(0,.122,0,w,.563,.245,0x194136,W)
 for(let v of sides){
   g.at(0,0,0,v>0?0:pi,()=>sheet(g,.144,.126,w-.122,.522,M.tortoise,0xf4eacf,.962,1,.78))
   g.box(v*(w*.5-.09),.677,0,.182,2.16,.186,vermilion,W,.822,true)
   lattice(g,v*k/2,k,2.815,B,false)
   if(l)g.box(v*.059,1.419,.05,.041,.369,.027,0x685838,M.bronze)
 }
 g.box(0,.67,0,w,.09,.308,0xa73e27,W,.196,true)
}
// Split the face into a central field, two end paintings and post
// panels. Use short returns under the beam rather than stretching a
// single dragon tile across an entire span.
export function summerBeam(g,x,y,z,w,h,d,tone=0xbcb6a5){
  if(!g.level){g.box(x,y,z,w,h,d,tone,M.hexiPanel);return}
  g.box(x,y,z,w,h,d,0x365550,W,.746,true)
  for(const step of sides)g.at(x,y,z,step>0?0:pi,()=>{
    const face=d/2+.002
    for(const v of sides){
      const end=Math.min(w*.138,h*.772)
      const mid=Math.min(w*.302,h*3.403)
      for(const [a,b,mat] of [[0,mid,M.hexiPanel],[mid,w/2-end,M.hexiFlank],[w/2-end,w/2,M.hexiPost]]){
        const A=v*a,B=v*b
        g.quad([A,h,face],[B,h,face],[B,0,face],[A,0,face],tone,mat,[1,0,0,1],.973,fwd)
        g.quad([A,-.002,0],[B,-.002,0],[B,-.002,d*.499],[A,-.002,d*.499],tone,mat,[1,0,0,1],.893,down)
      }
    }
    if(g.level>1){
      for(let Y of [0,h-.023])g.box(0,Y,face,w+.018,.023,.051,0x88713c,W,.196,true)
      sheet(g,-.064,face-.027,w,.068,M.hexiBand,0xc0b296,.799,w/.893)
    }
  })
}
// Observed by counting in the two museum panoramas. Twelve lights on
// the outside of the drum and twenty painted bays inside the recess.
function ribbon(g,N,r,h,R,H,C0,T=W,a=.955,div=1){
 const t=Math.tan(pi/N),x=r*t,z=R*t
 for(let i=0;i<N;i++)g.at(0,0,0,TAU*i/N,()=>{
   g.quad([-x,h,r],[x,h,r],[z,H,R],[-z,H,R],C0,T,[0,0,div,1],a,norm([0,R-r,h-H]))
 })
}
export function drum(g,E){
 const l=g.level,r=3.89,D=12,u=r*Math.tan(pi/D),N=l?72:24
 // Ground-floor diagonal ties, stepped consoles and the first octagon.
 for(let k=0;k<4;k++)g.at(0,0,0,k*pi/2,()=>{
   g.tri([4.51,3.51,4.51],[1.58,3.51,4.51],[4.51,3.51,1.58],0x9d5a32,M.parkGold,undefined,.856,down)
   g.box(0,3.417,4.422,9.085,.198,.316,0xc7baa6,M.hexiBand)
   for(let i of [-1,1])summerBeam(g,i*3.355,2.976,4.486,2.277,.471,.451,0xb7aea4)
   if(l)g.at(0,0,0,-pi/4,()=>{
     g.box(0,3.328,4.479,3.911,.197,.189,0xd7c3a2,M.parkBand)
     for(let i=-5;i<=5;i++){
       let d=4.792+.633*(1-Math.abs(i)/5)
       g.box(.258*i,3.424,d,.173,.093,.132,0x99672c,M.carving)
       g.box(.258*i,3.481,4.677,.169,.049,.121,honey,M.bronze)
     }
   })
 })
 ribbon(g,8,4.566,3.56,4.354,3.424,jade)
 ribbon(g,8,4.354,3.424,4.309,3.409,black)
 ribbon(g,8,4.309,3.409,3.979,3.576,E?0xc6bba8:0xbeb9b0,M.hexiPanel)
 ribbon(g,8,3.979,3.576,3.921,3.63,jade)
 ribbon(g,8,3.921,3.63,3.706,3.875,teal)
 ribbon(g,8,3.706,3.875,3.681,4.21,dark)
 ribbon(g,N,4.031,4.201,3.593,4.101,teal)
 ribbon(g,N,3.593,4.101,3.473,4.288,ivory,M.parkRib+Number(E))
 ribbon(g,N,3.473,4.288,3.416,4.359,honey)
 ribbon(g,N,3.416,4.359,3.404,4.543,bay)
 ribbon(g,N,3.404,4.543,3.677,4.669,jade)
 ribbon(g,12,3.691,4.664,3.644,5.583,0x70251e)
 ribbon(g,12,3.644,5.581,3.883,5.652,0x983124)
 if(l)for(let i=0;i<(l>1?88:48);i++)g.at(0,0,0,TAU*i/(l>1?88:48),()=>{
   for(let a=0;a<(l>1?3:2);a++){
     const y=3.64+a*.157,z=3.862-.112*a
     g.box(0,y,z,.096,.109,.242,i%4?0x386258:0x745538,W,.301,true)
     g.box(0,y+.076,z-.018,.209,.068,.104,0x89a99c,W,.554,true)
     if(l>1)g.box(0,y+.111,z-.094,.087,.051,.153,0x968d72,W,.245,true)
   }
 })
 for(let i=0;i<D;i++)g.at(0,0,0,i*TAU/D,()=>{
   // Twin-sided opening. The narrow red stiles terminate in a continuous
   // string course at the head of the yellow roof.
   g.box(0,5.326,r,2*u+.018,.373,.194,0x8f2a20,W,.826,true)
   for(let v of sides){
     g.box(v*(u+.481)*.5,5.613,r,u-.479,.745,.179,vermilion,W,.805,true)
     g.box(.48*v,5.651,r,.073,.683,.206,oxide,W,.752,true)
   }
   g.box(0,6.278,r,2*u+.043,.102,.199,oxide,W,.849,true)
   if(l){
     for(let j=-3;j<=3;j++)g.box(.114*j,5.681,r,.018,.618,.037,0x9c3a2b,W,.461,true)
     for(let j=1;j<4;j++)g.box(0,5.691+.147*j,r,.979,.019,.042,oxide,W,.456,true)
   }
   g.box(0,5.697,r+.018,.934,.587,.009,0xd6c099,M.window)
   g.post(-u,4.805,r-.179,.147,1.756,0xac3b2d,W,l>1?16:8)
   for(let j=0;j<2;j++)g.post(-u,5.958+.183*j,r-.179,.187,.091,0x973426,W,l?12:6)
   summerBeam(g,0,6.337,r-.081,u*2+.02,.365,.24,0xb2a590)
   g.box(0,6.692,r-.01,u*2+.044,.105,.302,0xb1a78f,M.hexiBand)
 })
 // Bridge the upper shell to the outer roof, where daylight must stop.
 ribbon(g,N,4.472,5.738,3.889,5.356,0x6e3526)
 ribbon(g,N,4.69,7.341,3.546,6.715,0x916042)
 ribbon(g,12,3.941,6.305,3.458,6.414,0xafa392,M.hexiPanel)
 ribbon(g,12,3.458,6.414,3.312,6.414,bay)
 ribbon(g,20,3.579,6.451,3.288,6.392,dark)
 ribbon(g,20,3.288,6.392,3.255,6.459,0x936045)
 ribbon(g,20,3.255,6.459,3.004,6.812,0x66312b)
 ribbon(g,20,3.004,6.812,2.896,6.805,jade)
 ribbon(g,20,2.896,6.805,2.815,6.945,0x304046)
 ribbon(g,20,2.815,6.945,2.779,7.057,black)
 ribbon(g,20,2.779,7.057,2.078,7.576,E?0xd1b89d:0xe7dcbe,M.springFeng+Number(E),1.047)
 ribbon(g,20,2.078,7.576,2.008,7.561,black)
 ribbon(g,20,2.008,7.561,1.989,7.57,0xb79958)
 // Each rib meets a truss, even when the upper light spacing is different.
 if(l)for(let i=0;i<20;i++)g.at(0,0,0,(i+.5)*TAU/20,()=>{
   const col=i%2?0x375949:0x283857
   for(let j=0;j<2;j++){
     const y=6.391+j*.223,z=3.296-j*.201
     g.box(0,y,z,.108,.186,.338,col,W,.326,true)
     g.box(0,y+.067,z-.131,.171,.091,.112,0x877560,W,.293,true)
   }
   const a=[0,6.295,3.469],b=[0,7.009,2.753],c=[0,7.559,2.044]
   g.rod(a,b,.059,col,W,6)
   g.rod(b,c,.056,jade,W,6)
   if(l>1)for(let v of sides)g.rod([.04*v,7.003,2.775],[.04*v,7.532,2.081],.012,honey,M.gold,4)
 })
}
// A pierced gold ground behind the roundel. The central carving has a
// continuous swept spine, jointed limbs, scaled dorsal ridges and a projecting
// muzzle. Brushwork, limb poses and gilding losses are interpretations.
const umber=0x81502e,brass=0xbf8848,shine=0xefd084,aged=0xa57643,old=0x926031
function carving(g,l,E){
 const d=l>1,H=l>2,K=E?0xc18a40:0xd2a259,base=E?0x634021:0x745032
 const {sweep,bead,thread,scroll}=sculpt(g,1,l,M.bronze)
 const trace=(P,col=K,S=d?8:5,Q=d?3:2)=>sweep(P,col,S,Q)
 const petal=(a,X,Y,R,Z)=>{
   const x=Math.cos(a),y=Math.sin(a),R0=R*.537
   for(let i=0;i<(d?7:5);i++){
     let r=TAU*i/(d?7:5)+.147
     const u=cos(r),v=sin(r)
     trace([[X,Y,Z,.017],[X+R0*u,Y+R0*v,Z+.029,R*.34,R*.23],[X+R*u,Y+R*v,Z+.071,R*.231,R*.14],[X+R*1.074*u,Y+R*1.074*v,Z+.101,.002]],i%3?0x912a20:0xb54c30,d?6:4,2)
   }
   bead(X,Y,Z+.064,.039,.039,.041,0xd69b46,6)
 }
 for(let j=0;j<6;j++){
    const a=.043+TAU*j/6
    if(l)petal(a,1.074*cos(a),1.074*sin(a),.139,.076)
    else bead(1.071*cos(a),1.071*sin(a),.125,.125,.058,0x9f3224,7)
 }
 // Aureole of tiny red lotus flowers and malachite leaves.
 if(l){
   for(let i=0;i<(d?19:11);i++){
     const a=TAU*i/(d?19:11),R=1.001+.106*sin(i*2.68),A=a+.037
     const Q=(r,t,z,b)=>[r*cos(t),r*sin(t),z,b]
     if(d)for(let j=0;j<3;j++){
       const t0=A+j*.083,R0=R+(j-1)*.056
       trace([Q(R0-.222,t0-.236,.066,.012),Q(R0-.052,t0-.071,.131,.088),Q(R0+.06,t0,.127,.06),Q(R0,t0+.065,.177,.009)],j===0?0x415d4d:j===1?0x46645e:0x634829,6,2)
     }
     scroll(.949*cos(a),.949*sin(a),.154,.124,1,.029,i%3?brass:honey,a-pi/2,i%2?1:-1)
   }
 }
 const p=[[.004,.006,.35,.186],[.092,.327,.252,.169],[.369,.556,.258,.158],[.454,.783,.287,.156],[.268,.886,.288,.142],[-.114,.818,.246,.136],[-.432,.707,.219,.148],[-.729,.422,.235,.147],[-.765,.004,.266,.135],[-.561,-.321,.274,.145],[-.281,-.629,.235,.138],[.013,-.712,.194,.137],[.408,-.668,.241,.132],[.667,-.477,.236,.124],[.782,-.182,.237,.109],[.735,.111,.244,.092],[.574,.209,.221,.076],[.444,.133,.201,.067],[.463,.024,.226,.046],[.581,.027,.248,.009]]
 trace(p,K,d?13:7,d?4:2)
 if(l)for(let i=1;i<p.length-1;i++){
   const A=p[i],B=p[i+1],dx=B[0]-A[0],dy=B[1]-A[1],m=Math.hypot(dx,dy),u=dx/m,v=dy/m,F=Math.ceil(m/(d?.059:.114))
   for(let n=0;n<F;n++){
      const t=(n+.37)/F,r=A[3]+t*(B[3]-A[3]),x=A[0]+t*dx,y=A[1]+t*dy,z=A[2]+t*(B[2]-A[2])
      const side=(t,a,b)=>[x+r*(u*t-v*a),y+r*(v*t+u*a),z+r*b]
      const N=d?4:2
      for(let k=0;k<N;k++){
        const c=-1.241+2.482*(k+.5)/N,h=1.257/N
        const q=(dt,b,s=1)=>side(dt,s*sin(b),s*cos(b))
        const a=q(-.14,c-h,.96),b=q(-.14,c+h,.96),c1=q(.298,c+h*.713,1.01),e=q(.506,c,1.102),f=q(.286,c-h*.743,1.02),top=q(.139,c,1.126)
        const color=(n+k+i)%4?K:brass
        g.quad(a,b,c1,top,color,M.bronze,undefined,.836,[0,0,1])
        g.tri(a,top,f,brass,M.bronze,undefined,.981,[v*.357,-u*.357,.921])
        g.quad(f,top,c1,e,shine,M.bronze,undefined,.897,[-v*.481,u*.481,.818])
      }
      if(i<16&&n%2===0)trace([[...side(.01,-.82,.33),.031],[...side(.26,-1.218,.44),.021],[...side(.77,-1.391,.43),.001]],honey,4,2)
   }
 }
 // Four articulated legs. The inner toe bends back over the palm.
 for(let u of sides)for(let s of sides){
   const up=s>0,v=up?.666:-.583,X=u*(up?.713:.641),Y=v+(u>0?.036:-.039),angle=Math.atan2(Y,X)-(u>0?.113:-.044)
   const A=(x,y,z,r,t=r)=>[u*x,s*y,z,r,t]
   trace([A(.219,.224,.286,.124),A(.386,.273,.415,.116),A(.582,.135,.389,.096),A(.716,.251,.398,.082),A(.596,.444,.48,.077),[X,Y,.443,.073]],K,d?10:5,3)
   if(l){
     for(let j=0;j<3;j++){
       trace([A(.544,.183,.392,.046),A(.751+.022*j,.171-.035*j,.387,.027),A(.818+.044*j,.194-.022*j,.438,.023),A(.93+.01*j,.281-.045*j,.497,.001)],j%2?aged:gold,5,3)
     }
   }
   bead(X,Y,.434,.094,.094,.078,K,d?9:5)
   const len=d?5:3
   for(let j=0;j<len;j++){
     const alpha=angle+(j/(len-1)-.5)*2.678,L=j===(len-1)/2?.265:.197
     const finger=(a,b,z,r)=>[X+cos(alpha)*a-b*sin(alpha),Y+sin(alpha)*a+b*cos(alpha),z,r]
     trace([finger(.013,0,.456,.038),finger(L*.417,0,.493,.038),finger(L*.736,-.017,.463,.032),finger(L,.005,.487,.024)],K,d?7:4,2)
     trace([finger(L*.816,.012,.473,.023),finger(L,.006,.488,.027),finger(L+.022,.024,.523,.012),finger(L-.009,.057,.541,.001)],shine,d?6:4,2)
   }
 }
 // Facial mask. The crown and horns recede. The end of the snout is
 // below the rest of the relief in world space.
 bead(0,.058,.441,.263,.306,.177,brass,d?17:9)
 for(let u of sides){
   const T=(pts,color,n,steps)=>trace(pts.map(([x,...v])=>[u*x,...v]),color,n,steps)
   T([[.098,.191,.492,.055],[.151,.427,.469,.058],[.235,.689,.524,.044],[.294,.819,.552,.038],[.335,.892,.577,.01]],K,9,3)
   T([[.201,.579,.499,.031],[.17,.695,.527,.023],[.198,.807,.552,.002]],shine,7,3)
   T([[.249,.671,.512,.032],[.342,.724,.494,.026],[.373,.766,.509,.001]],honey,7,3)
   T([[.143,.134,.527,.077],[.294,.187,.432,.096],[.366,.375,.484,.027],[.32,.351,.473,.002]],K)
   if(l){
     for(let j=1;j<7;j++){
       const a=.285-j*.091,x=.164+.072*sin(pi*j/8),y=a-.061
       T([[x,a,.469,.068],[x+.138,a+.066,.435,.056],[x+.224,a+.022,.438,.047],[x+.299,a+.117,.48,.032],[x+.274,a+.163,.496,.002]],j%3===0?brass:K,7,2)
       if(d)T([[x,a,.519,.008],[x+.139,a+.069,.496,.014],[x+.236,a+.028,.484,.01],[x+.297,a+.127,.502,.001]],shine,5,2)
     }
     for(let j=0;j<7;j++)bead(u*(.165+j*.019),.483+j*.048,.554+.009*j,.021,.013,.014,shine,6)
     scroll(u*.239,-.184,.548,.086,1,.023,aged,.456,u)
   }
   bead(.111*u,.019,.598,.093,.095,.062,black,11)
   bead(.107*u,.018,.624,.073,.073,.058,0xeac378,12)
   bead(.088*u,.003,.677,.036,.043,.017,0x39261d,10)
   bead(.081*u,.022,.694,.008,.009,.007,0xffde9f,7)
   T([[.008,.097,.614,.028],[.067,.071,.643,.038],[.148,.108,.618,.041],[.181,.199,.596,.036],[.113,.209,.593,.017],[.123,.148,.62,.005]],K,d?12:6,d?4:2)
   T([[.008,.126,.628,.009],[.087,.112,.681,.017],[.153,.159,.638,.016],[.132,.193,.632,.001]],shine,6)
   T([[.07,-.095,.594,.091],[.145,-.13,.618,.077],[.219,-.096,.643,.043],[.272,-.022,.613,.003]],aged)
   T([[.175,-.076,.634,.033],[.285,-.149,.689,.037],[.359,-.33,.758,.028],[.441,-.414,.714,.021],[.481,-.519,.742,.017],[.436,-.574,.709,.004]],shine,9,3)
   T([[.173,-.195,.634,.024],[.147,-.242,.743,.021],[.13,-.329,.799,.001]],shine,7,3)
 }
 bead(0,-.187,.654,.192,.113,.111,0x371f16,15)
 bead(0,-.268,.687,.17,.074,.104,honey,14)
 bead(0,-.088,.668,.172,.093,.093,K,14)
 for(let u of sides){
   bead(.073*u,-.092,.744,.059,.041,.023,base,9)
   bead(.073*u,-.098,.756,.042,.025,.013,0x392617,8)
   for(let j=0;j<3;j++)bead(u*(.021+.034*j),-.16,.74,.017,.033,.025,shine,7)
 }
 if(l)for(let j=-4;j<=4;j++)thread([[j*.027,-.262,.709],[j*.033,-.331,.702],[j*.043,-.422,.648],[j*.057,-.469,.681]],.021,brass,.073,6,3)
 // Dark metal bell, tiny loops and the reflective pearl described by the museum.
 for(let i=0;i<6;i++)g.at(0,0,0,0,()=>{
   const f=i/5,r=.043+f*f*.103,z=.769+f*.192
   trace([[0,-.212,z-.012,r],[0,-.212,z+.034,r+.011]],i%2?old:black,d?24:10,1)
 })
 g.oval(0,-.212,1.052,.138,.138,.138,0xd8d4c8,M.mirrorOrb,d?22:10)
}
export function heart(g,l,E){
 const n=l>1?80:l?40:20
 // Local zero lies level with the inner edge of the twenty panels.
 // Keep the perimeter fixed across detail levels.
 const shape=[[2.035,0,black],[1.994,-.063,honey],[1.955,-.082,old],[1.903,-.06,teal],[1.827,-.014,black],[1.802,-.076,gold],[1.765,-.072,black],[1.688,.004,bay],[1.657,-.004,brass],[1.603,-.074,black],[1.578,-.093,old],[1.526,-.084,0x445842],[1.341,.023,aged],[1.306,-.037,0x4d2d19],[1.247,-.043,brass],[1.219,.015,black],[1.196,.077,0x28221d],[.001,.14]]
 for(let i=1;i<shape.length;i++) {
   if(!l&&i%3!==1&&i!==shape.length-1)continue
   const [r,a,c]=shape[l?i-1:i===1?0:i===shape.length-1?16:i-3]
   const [R,b]=shape[i]
   ribbon(g,n,r,a,R,b,c)
 }
 if(l)for(let k=0;k<(l>1?56:28);k++)g.at(0,0,0,TAU*k/(l>1?56:28),()=>{
    g.box(0,-.103,1.887,.031,.064,.154,Knot(k),M.bronze)
    const {thread}=sculpt(g,1,1,M.bronze)
    thread([[-.114,-.077,1.867],[-.043,-.115,1.935],[.029,-.097,1.944],[.074,-.113,1.861],[.02,-.094,1.838],[-.014,-.125,1.878]],.018,brass,.42,5,2)
    g.oval(0,-.037,1.442,.076,.043,.057,k%4?0x943527:0xc57545,M.bronze,7)
    if(l>1){
      for(let u of sides){
        g.oval(.057*u,-.046,1.488,.056,.017,.038,0xa54b35,M.bronze,5)
        g.oval(.069*u,-.019,1.399,.058,.031,.056,0x546349,M.bronze,6)
        g.oval(.07*u,-.054,1.675,.064,.051,.039,honey,M.bronze,6)
      }
      g.oval(0,-.068,1.439,.026,.034,.023,0xe6a345,M.bronze,6)
    }
 })
 function Knot(k){return k%4?0xa87435:0xb47c40}
 // Fixed orientation of the painted and carved faces, facing south.
 g.at(0,.049,0,0,()=>tip(g,-pi*.5,()=>carving(g,l,E)))
}
