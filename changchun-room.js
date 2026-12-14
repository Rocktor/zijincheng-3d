// Changchun Palace, central bay. The tablet sets the scale. Offsets and
// depths are perspective estimates from two front views, not a survey.
// Keep the unobstructed two-lantern arrangement of the visitor's view.
// All forms, including the brush marks below, are drawn here.
import {M,sides,TAU,mix,rng} from './geometry.js'
import {sculpt} from './ceramic.js'

const {PI,sin,cos,abs,max,min}=Math
const B=M.wood,P=M.board,G=M.foil,E=0x28191e,walnut=0x482932,rose=0x603638
const gold=0xd69b4d,amber=0x9a6334,lustre=0xffda86,black=0x1b151b,ivory=0xebd19d
const UP=[0,1,0],face=[0,0,1],deck=1.166
function front(g,x,y,z,w,h,c,m=B,ao=1,uv){
 const a=x-w/2,b=x+w/2
 g.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],c,m,uv,ao,face)
}
// Tapered strokes on the silk or lacquer. r and t are half widths at the ends.
function stroke(g,a,b,r,t,c){
 const u=b[0]-a[0],v=b[1]-a[1],n=Math.hypot(u,v)||1
 const off=(p,d)=>[p[0]-v*d/n,p[1]+u*d/n,p[2]]
 if(t===0)g.tri(off(a,r),b,off(a,-r),c,P,undefined,1,face)
 else g.quad(off(a,r),off(b,t),off(b,-t),off(a,-r),c,P,undefined,1,face)
}
function shadow(g,x,y,z,w,d,c=0x172c2d){
 const p=a=>[x+cos(a)*w,y,z+sin(a)*d]
 for(let j=0;j<12;j++)g.tri([x,y,z],p(j*TAU/12),p((j+1)*TAU/12),c,B,undefined,.9,UP)
}
function cloud(g,x,y,z,w,h,c){
 for(const s of sides){
   let a=[x,y,z]
   for(const [u,v] of [[.12,.51],[.33,.53],[.46,.08],[.68,.05],[.74,-.15],[1,-.23]]){
     const b=[x+u*w*s,y+v*h,z]
     stroke(g,a,b,h*.09,h*.071,c)
     a=b
   }
 }
}

// Pale lintel over the red valance, a deep lacquer return below it,
// and separate bamboo blinds in front of the lattice windows.
export function springRoom(g,l){
 g.box(0,0,-3.064,7.914,6.5,.136,0x25191e,B)
 g.box(0,4.47,-2.53,7.98,2.05,.498,0x862027,B,1.85,true)
 g.box(0,6.514,-1.28,12.036,.106,3.544,0xf8e9da,M.plaster,1.9,true)
 g.box(0,6.485,.492,12.044,.089,.092,0x6f2524,B,1.8,true)
 g.box(0,6.481,.538,12.05,.018,.034,0xc29657,G,1.8,true)
 if(l)for(const s of sides)g.box(s*3.591,6.453,-.887,.148,.094,2.764,0x7b352a,B,1.9,true)
 for(const [y,h,c] of [[4.453,.046,0x71442a],[4.495,.023,gold],[4.746,.022,0x671726],[6.337,.03,gold],[6.38,.032,0x781426]])
   g.box(0,y,-2.274,7.981,h,.051,c,B)
 // The gold pins return into the red transom. No central light.
 for(const v of sides){
   g.box(v*1.089,6.203,-2.188,.064,.174,.194,0x613122,B)
   const col=v*3.655
   g.box(col,.034,-2.267,.327,6.488,.397,0x542328,B)
   g.box(col-.14*v,.034,-2.06,.042,6.36,.037,0xae773e,G)
   if(l){
     for(let r=0;r<9;r++)for(let i=0;i<5;i++)
       cloud(g,v*(.47+i*.649+(r%2)*.21),1.023+.39*r,-2.985,.241,.096,r%2?0x835532:0x6c492e)
     for(let y of [1.006,3.96,4.251])g.box(0,y,-2.943,7.29,.037,.079,0x53362b,B)
   }
   // A hanging reed blind and two battens per side. The weave is
   // modelled with terraced slats and fine vertical stitching.
   for(let j=0;j<2;j++){
     const x=v*(4.135+j*1.578),y=1.055,z=-1.526,w=1.57
     g.box(x,.026,z-.44,w,5.208,.174,0x453039,B)
     front(g,x,1.119,z-.348,w-.14,4.018,0xfff7da,M.brightLattice,1,[0,0,1.43,3.51])
     g.box(x,y,z,w-.074,4.996,.058,0xb1a79c,P)
     for(const h of [y-.05,y+4.972])g.box(x,h,z,w+.018,.087,.102,0x5b3225,B)
     if(l){
       for(let k=0;k<91;k++){
         const Y=y+.055*k
         front(g,x,Y,z+.031,w-.076,.031,k%4?0xbfb4a9:0xc2b8ac,P)
         if(l>1)front(g,x,Y+.042,z+.032,w-.076,.008,0x998d85,B)
       }
       for(let k=-4;k<=4;k++)g.box(x+k*.18,y,z+.037,k%4?.007:.013,4.99,.009,0x776963,B)
       for(const s of sides)g.box(x+s*.762,y-.022,z,.056,5.05,.095,0x663e27,B)
     }
   }
 }
}

// A shallow band of gilt trim below the lacquered platform, above the
// projecting treads. The dark green field is independent of the wood.
function dais(g,l){
 g.box(0,.014,-1.25,6.66,.713,3.482,0x432a27,B)
 for(let j=0;j<5;j++){
   const y=.065+j*.139,z=1.384-j*.268
   g.box(0,.022,z,6.74,y,.278,0x684231,B)
   g.box(0,.022+y,z,6.828,.036,.303,0x976d4a,B)
 }
 g.box(0,.727,-1.487,6.481,.392,3.082,0x644234,B)
 g.box(0,1.11,-1.477,6.51,.046,3.118,0x4c2821,B)
 for(const y of [.73,.784,1.04,1.089])g.box(0,y,.062,6.534,.024,.069,0x977859,B)
 front(g,0,.807,.058,6.399,.227,0x8f6645,M.silkGold,.74,[0,0,7,1])
 if(l)for(let j=-6;j<=6;j++){
   g.box(.492*j,.797,.079,.022,.274,.044,0x846047,B)
   for(const s of sides)cloud(g,.492*j+s*.123,.911,.074,.091,.081,0x956f47)
 }
 g.box(0,1.133,-1.464,5.862,.031,2.917,0x456c6c,B)
 for(const v of sides){
   for(let j=0;j<3;j++){
     const y=1.165,c=j===1?0x65817a:0xaea679
     g.box(v*(2.901-j*.055),y,-1.474,.024,0,2.91,c,B)
     g.box(0,y,v*(1.409-j*.054)-1.46,5.78,0,.026,c,B)
   }
   if(l)for(let j=0;j<16;j++){
     const x=j*.168+.099
     g.quad([v*x,deck,-.166],[v*(x+.048),deck,-.12],[v*x,deck,-.074],[v*(x-.048),deck,-.12],0xa5aa7d,B,undefined,1,UP)
   }
 }
 shadow(g,0,deck,-1.1,1.27,.616)
}

// Five ink paintings, each with its own culm lengths, pressure,
// branches and negative space. Coordinates are local to the inset,
// so even the outside leaves remain behind the raised frame.
const groves=[
 [[.23,.09,.99],[.13,.46,.56],[.68,.55,.4],[.88,.76,.96]],
 [[.16,.23,.91],[.09,.72,.74],[.34,.61,.35],[.8,.94,1]],
 [[.46,.62,1],[.86,.89,1],[.91,.44,.81],[.58,.3,.65],[.12,.23,.4]],
 [[.18,.24,1],[.08,.17,.59],[.81,.65,.47],[.93,.87,.98]],
 [[.09,.24,1],[.58,.85,.54],[.93,.82,.99],[.78,.67,.94]]
]
function bamboo(g,l,i,w,h,z){
 const random=rng(6731+171*i)
 const pt=(u,v,d)=>[max(-w*.493,min(w*.493,u)),max(.012,min(h-.007,v)),z+d]
 const greens=[0x406747,0x486f50,0x608257,0x2f573e,0x72895a]
 function spray(x,y,s,len,d){
   const root=pt(x,y,d),mid=pt(x+s*len*.49,y+.035,d)
   stroke(g,root,mid,.006,.003,0x637242)
   const count=l?10:4
   for(let k=0;k<count;k++){
     const a=k/(count-1),u=x+s*len*a*.64,v=y+.048*sin(2.72*a),t=.057+.134*random()
     const dx=s*t*(a*.72+(k%2?.29:-.34)),dy=t*((k%5===2?.56:-.55)-.58*random())
     const b=.008+random()*.009,A=pt(u,v,d),D=pt(u+dx,v+dy,d)
     if(abs(D[1]-A[1])+abs(D[0]-A[0])<.014)continue
     const col=greens[Math.floor(random()*5)]
     if(l){
       const Q=pt(u+dx*.46+s*.009,v+dy*.32+.009,d)
       stroke(g,A,Q,.002,b,col);stroke(g,Q,D,b,0,col)
     }else stroke(g,A,D,.012,0,col)
   }
 }
 for(const [j,[a,b,e]] of groves[i].entries()){
   if(!l&&j>1)continue
   const n=l?Math.ceil(8*e):3,x=(a-.5)*w,H=h*e,dir=(j+i)%2?1:-1
   const p=t=>pt(mix(x,(b-.5)*w,t)+dir*.026*sin(4*t),H*t,.002+j*.0005)
   for(let k=0;k<n;k++){
     const A=p((k+.013)/n),D=p((k+1)/n),r=(1.12-k*.53/n)*.011
     stroke(g,A,D,r,r*.88,j%2?0x969252:0x72834a)
     if(l)stroke(g,[D[0]-.018,D[1]-.005,D[2]+.001],[D[0]+.016,D[1]+.004,D[2]+.001],.006,.004,0x4c582d)
     if((k+j)%2===0||!l){
       const s=(abs(D[0])<w*.22?k%3===0:D[0]>0)?-1:1,d=.005+(k%3)*.001
       const tip=pt(D[0]+s*(.05+random()*.152),D[1]+.058+random()*.113,d)
       stroke(g,D,tip,.005,.002,0x617348)
       spray(tip[0],tip[1],s,.11+.113*random(),d+.001)
       if(l&&k%3===1)spray(D[0],D[1]-.017,-s,.166,d+.001)
     }
   }
 }
 if(!l)return
 // Russet earth, garden rocks and a few birds linking the panels.
 for(let k=0;k<10;k++){
   const x=(k/10-.45)*w
   stroke(g,[x-w*.051,.03,z+.014],[x+w*.051,.047,z+.014],.033,.039,k%2?0xa06b44:0x965938)
 }
 for(let j=0;j<4;j++){
   const s=i%2?1:-1
   stroke(g,[s*w*(.32-j*.061),.014,z+.015],[s*w*(.351-j*.07),.18-random()*.11,z+.015],.068,.016,j%2?0x46393b:0x716358)
 }
 for(const [u,v,s] of [[[-.08,.73,1]],[[.07,.69,-1],[-.07,.49,1]],[[.09,.813,1]],[[.097,.166,-1]],[[.024,.255,-1]]][i]){
   const f=(x,y)=>pt(u+x*s,v*h+y,.017)
   stroke(g,f(-.116,.011),f(.057,-.005),.013,.031,0x624538)
   stroke(g,f(-.03,.008),f(-.122,.089),.037,0,0x43322f)
   stroke(g,f(.048,-.003),f(.104,.008),.023,0,0x372321)
   stroke(g,f(-.037,-.017),f(.034,-.022),.011,0,0xcbad87)
 }
}
function screens(g,l){
 const y=deck+.127,z=-2.004
 // Each pivot is at the previous leaf's edge. The outer pair folds
 // further forward. Widths are along the wood, not the projected plane.
 function leaf(i,w,top){
   const hi=top-.321,lo=1.889,sw=w-.147,t=hi-lo
   g.box(0,y,0,w-.006,top-y,.093,E,B)
   for(const s of sides)g.box(s*(w-.06)*.5,y-.089,.023,.065,top-y+.101,.163,walnut,B)
   front(g,0,lo,.049,sw,t,0xeadfc7,P,[.88,.98,.88,.91])
   g.at(0,lo,0,0,()=>bamboo(g,l,i,sw,t,.052))
   for(let h of [lo-.053,hi])g.box(0,h,.051,w-.076,.053,.114,rose,B)
   for(let h of [top-.067,y-.026,lo-.29])g.box(0,h,.039,w+.025,.051,.118,walnut,B)
   if(l){
     for(const s of sides){
       g.box(s*(w-.13)*.5,y,.084,.023,top-y,.035,0x764646,B)
       for(let h of [top-.238,y+.13,lo-.204]){
         front(g,0,h-.024,.052,w-.18,.151,0x351d23,B)
         cloud(g,s*sw*.227,h+.042,.073,sw*.216,.091,rose)
         for(let q of [h-.031,h+.118])g.box(s*sw*.222,q,.065,sw*.449,.018,.027,0x613c3b,B)
       }
     }
   }
   g.box(0,deck,.01,w+.047,.13,.304,E,B)
   g.box(0,deck+.13,.021,w+.028,.04,.269,walnut,B)
 }
 g.at(0,0,z,0,()=>leaf(2,1.126,4.607))
 for(const v of sides){
   const tilt=.145,w=.859,b=.563
   const p=(d)=>[v*(b+d*cos(tilt)),0,z+d*sin(tilt)]
   g.at(...p(w*.5),v*tilt,()=>leaf(2+v,w,4.298))
   const [x,,a]=p(w),u=.765,t=.384
   g.at(x+v*cos(t)*u*.5,0,a+sin(t)*u*.5,v*t,()=>leaf(2+2*v,u,3.787))
 }
}

// Hexagonal pendant, double red silk fringe, and long pendant cords.
// Paired lights hang outside the letters from a common ceiling rail.
function lamp(g,l,v){
 const red=0xad1227,orange=0xdf3b31,lip=0x461722,brass=0xe4ae5a
 g.at(v*2.056,3.659,-1.749,0,()=>{
   const lat=(p,c)=>g.lathe(0,0,0,p,c,B,l?12:6)
   g.post(0,1.608,0,.009,1.253,amber,G,5)
   lat([[0,.168],[.391,.15],[.427,.158,amber],[.458,.143,lip],[.503,.101]],red)
   lat([[.489,.117],[.535,.178,lip],[.589,.225,brass],[.617,.232],[.848,.23,brass],[.882,.222,lip],[.94,.178],[.967,.108]],lip)
   lat([[.95,.12],[1.004,.158,brass],[1.035,.161,red],[1.257,.16],[1.292,.154,amber],[1.309,.174,lip],[1.362,.159],[1.468,.235,amber],[1.503,.141],[1.546,.059],[1.559,0]],lip)
   g.oval(0,1.564,0,.041,.058,.041,lustre,G,6)
   const n=l?8:4
   for(let j=0;j<n;j++){
     const a=j*TAU/n+(l?.0:PI/4)
     g.at(0,0,0,a,()=>{
       const r=l?.207:.19
       front(g,0,.627,r+.027,l?.124:.191,.211,0xab615c,P)
       if(l){
         front(g,0,.637,r+.03,.114,.19,0xd8ad88,M.silk)
         g.oval(0,.732,r+.038,.048,.07,.009,0xa6353a,P,7)
         g.oval(0,.732,r+.049,.027,.033,.006,lustre,G,6)
         g.rod([.086,.59,.214],[.086,.88,.214],.012,lip,B,5)
         g.rod([0,1.344,.152],[0,1.526,.267],.017,lip,B,5)
       }
       if(l?j%2===1:true){
         g.rod([0,1.448,.196],[0,1.507,.293],.009,brass,G,4)
         g.post(0,.314,.287,.005,1.191,brass,G,4)
         for(const h of (l?[.374,.952,1.321]:[.343])){
           g.oval(0,h,.287,.025,.025,.024,lustre,G,5)
           g.rod([0,h-.056,.287],[0,h-.39,.287],.012,0xbf7123,B,5,.023)
         }
       }
     })
   }
   if(l){
     for(let j=0;j<32;j++){
       const a=j*TAU/32
       for(const [bot,top] of [[0,.394],[1.022,1.276]]){
         const p=(r,y)=>[r*sin(a),y,r*cos(a)]
         g.rod(p(bot?.162:.17,bot+.009*sin(j)),p(bot?.162:.154,top),.008,j%3?0x821927:orange,B,4)
       }
     }
     for(let y of [.411,.462,.568,.892,.984,1.303,1.485]){
       const r=y<.51?.153:y<.931?.203:y<1.328?.166:.235
       g.lathe(0,y,0,[[0,r],[.013,r+.004]],brass,G,12)
     }
   }
 })
}

// The peacock fans sit in dark independent footed stands. Each rank
// of overlapping plumes curves towards the tip, with small painted eyes.
function fan(g,l,s){
 g.at(s*1.177,deck,-1.348,0,()=>{
   const n=l?12:6,stem=2.34
   g.box(0,0,0,.473,.088,.413,E,B)
   g.lathe(0,.088,0,[[0,.213],[.071,.184],[.121,.133],[.226,.108],[.271,.046],[.3,.034]],black,B,n)
   g.post(0,.352,0,.027,stem-.35,walnut,B,7)
   g.lathe(0,stem-.085,0,[[0,.032],[.042,.057],[.068,.13,amber],[.124,.145,gold],[.161,.194]],black,G,n,.73)
   if(l){
     for(let i=0;i<8;i++){
       const a=i*TAU/8
       g.oval(sin(a)*.107,.218,cos(a)*.107,.061,.107,.062,E,B,6)
     }
     for(const y of [.359,stem-.119,stem-.052])g.post(0,y,0,.044,.026,amber,G,n)
     for(let i=-3;i<=3;i++){
       const h=stem+.084+.031*cos(i*1.9)
       g.oval(i*.044,h,.119,.034,.032,.018,lustre,G,6)
     }
   }
   const leaves=l?3:1,random=rng(s+43625)
   for(let j=0;j<leaves;j++){
     const m=l?6-j:4
     for(let k=-m;k<=m;k++){
       const u=k/m,side=u*(.523+.065*j)
       const L=(.993-.193*j-.368*abs(u)**1.38)*(1-.102*random())
       const C=0x24191f+(k%2===0?0x0a0705:0)+(j*0x050302)
       const point=(f,q=0,d=0)=>[sin(side)*f*L+q+.107*u*f*f,stem+.064+cos(side)*f*L-.283*u*q,.03*j+.062*sin(f*PI)-.017*abs(u)+d]
       const W=.079+.016*random()
       const A=point(0),D=point(.67,-W*.802),F=point(.68,W*.77)
       g.tri(A,D,F,C,B,undefined,.92,face)
       g.quad(D,point(.896,-W*.88),point(.906,W*.791),F,C,B,undefined,1,face)
       g.tri(point(.896,-W*.88),point(1),point(.906,W*.791),C,B,undefined,1,face)
       if(!l)continue
       stroke(g,point(.52,0,.008),point(.96,0,.008),.005,0,0x7a5046)
       for(const sign of sides)for(let i=0;i<5;i++){
         const t=.493+i*.066
         stroke(g,point(t,0,.007),point(t+.11,W*sign*(1.21-random()*.274),.007),.012,0,i%2?0x5f3f36:0x38232b)
       }
       // Narrow tear-shaped marking, bronze at its edge.
       for(let k=0;k<3;k++){
         const h=.897-k*.011,r=.036-k*.011,d=.013+k*.004
         g.quad(point(h-.069+r*.2,0,d),point(h,-r,d),point(h+.041-k*.006,0,d),point(h,r,d),[0x865134,0x364749,0x191629][k],B,undefined,.95,face)
       }
     }
   }
 })
}

// Cabriole feet support a round dark stand. On it the small gilt
// pavilion has a pierced drum, finial, bell-shaped roof and turned foot.
function sideTable(g,l,s){
 g.at(2.042*s,deck,-1.087,0,()=>{
   shadow(g,0,.002,0,.397,.331)
   const sweep=sculpt(g,1,l,B).sweep,n=l?14:7
   for(let j=0;j<4;j++)g.at(0,0,0,TAU*(j+.5)/4,()=>{
     if(l){
       sweep([[0,.02,.297,.041],[0,.097,.261,.028],[0,.493,.279,.026],[0,.79,.326,.039],[0,.938,.239,.039]],E,6,2)
       g.oval(0,.023,.31,.054,.02,.061,walnut,B,6)
     }else g.rod([0,.021,.27],[0,.935,.279],.031,E,B,4)
   })
   g.lathe(0,0,0,[[.83,.317],[.881,.335,walnut],[.939,.28],[.963,.343,E],[1.009,.354],[1.016,0]],E,B,n)
   g.lathe(0,1.016,0,[[0,.104],[.034,.103,amber],[.058,.082],[.093,.079,gold],[.306,.079,amber],[.33,.095],[.352,.082],[.417,.034],[.432,.022]],gold,G,n)
   g.oval(0,1.47,0,.021,.042,.021,lustre,G,6)
   if(l)for(let k=0;k<8;k++)g.at(0,0,0,TAU*k/8,()=>{
     front(g,0,1.114,.082,.035,.185,0x633a20)
     g.rod([0,1.096,.083],[0,1.337,.083],.006,lustre,G,4)
     g.rod([0,1.368,.074],[0,1.36,.117],.007,gold,G,4)
     g.rod([0,1.36,.117],[0,1.397,.128],.007,lustre,G,4,.001)
     g.oval(0,1.308,.112,.01,.019,.01,gold,G,5)
   })
 })
}

// White enamel neck, dark wings, golden leg and cloisonné rock pedestal.
function crane(g,l,s){
 g.at(2.151*s,deck,-.489,0,()=>{
   const n=l?9:5,white=0xe1e1d5,slate=0x43495a
   g.box(0,0,0,.469,.013,.454,0x966f4a,B)
   g.box(0,.014,0,.36,.028,.366,0x284159,B)
   g.box(0,.042,0,.337,.032,.341,amber,G)
   g.box(0,.074,0,.311,.05,.316,0x497179,B)
   g.box(0,.118,0,.328,.021,.322,gold,G)
   g.oval(0,.168,0,.126,.071,.112,0x5c8586,B,n)
   g.rod([0,.214,0],[0,.69,0],.013,gold,G,n,.018)
   g.oval(0,.765,0,.108,.177,.127,white,B,n)
   const sweep=sculpt(g,1,l,B).sweep
   // The burner's bill turns outward and carries a small dish.
   sweep([[0,.806,.004,.079],[s*.026,.939,.008,.036],[s*.012,1.12,.01,.019],[s*.055,1.226,.011,.021],[s*.119,1.248,.011,.032]],white,n,l?3:1)
   g.oval(s*.116,1.251,.009,.056,.042,.043,slate,B,n)
   g.oval(s*.113,1.285,.01,.028,.017,.021,0xc93722,B,6)
   g.rod([s*.145,1.245,.01],[s*.228,1.263,.009],.017,amber,G,6,.004)
   g.lathe(s*.21,1.248,.003,[[0,.012],[.048,.023],[.067,.063],[.078,.063],[.076,0]],gold,G,n)
   g.post(s*.21,1.318,.003,.005,.093,gold,G,5)
   for(const v of sides)g.oval(.047*v,.73,.067,.05,.138,.058,slate,B,n)
   if(!l)return
   g.oval(s*.122,1.257,.05,.008,.008,.005,lustre,G,6)
   for(let k=-2;k<=2;k++){
     g.oval(k*.056,.156,.085,.037,.037+.03*cos(k),.045,k%2?0x7995a2:0x31516c,B,7)
     const u=k*.034
     g.rod([0,.247,.002],[u,.187,.075],.008,gold,G,5)
     g.rod([u,.712,.064],[u*1.071,.529,.067],.026,0x292334,B,5,.003)
     g.rod([0,.903,.029],[u,.741,.122],.019,k===0?0xc3bdac:0x626978,B,5,.004)
   }
   g.rod([-.007,.633,.003],[-s*.088,.73,.152],.012,gold,G,6)
   g.rod([-s*.088,.73,.152],[-s*.032,.702,.182],.012,lustre,G,6)
 })
}

// Rounded silk rolls and the hand-shaped, scalloped back bolster.
// The lower section is broad, with two small shoulders and a high crown.
function throne(g,l){
 const n=l?23:8,linen=0xf0e2bd
 g.at(0,deck,-1.102,0,()=>{
   const sweep=sculpt(g,1,l,B).sweep
   for(const v of sides){
     for(const d of sides)g.at(v*.731,0,d*.298,0,()=>{
       if(l){
         sweep([[0,0,0,.052],[.026*v,.061,0,.064],[.013*v,.247,0,.051],[-.009*v,.392,0,.081]],E,7,2)
         g.box(0,0,0,.152,.032,.135,walnut,B)
       }else g.box(0,0,0,.104,.363,.121,E,B)
     })
     g.box(.771*v,.559,0,.058,.31,.691,E,B)
     g.box(.761*v,.863,.007,.082,.027,.757,walnut,B)
     g.box(.621*v,.548,-.327,.284,.612,.084,E,B)
     g.oval(.757*v,.83,.373,.042,.081,.029,rose,B,6)
     if(l){
       cloud(g,v*.626,1.047,-.282,.113,.123,rose)
       sweep([[v*.277,1.099,-.351,.041],[v*.59,1.193,-.349,.044],[v*.724,1.171,-.35,.039],[v*.75,1.038,-.239,.04],[v*.768,.9,.035,.033],[v*.766,.89,.345,.029]],walnut,6,2)
     }
   }
   g.box(0,.308,0,1.586,.187,.722,walnut,B)
   g.box(0,.488,0,1.561,.029,.701,E,B)
   g.box(0,.517,0,1.645,.053,.799,walnut,B)
   g.box(0,.57,0,1.596,.021,.767,E,B)
   if(l)for(let i=-3;i<=3;i++){
     cloud(g,i*.2,.374,.367,.096,.113,E)
     g.box(i*.2,.461,.362,.2,.018,.028,rose,B)
   }
   const pillow=(x,y,z,profile,d,c=ivory)=>g.lathe(x,y,z,profile,c,B,n,d,1.097)
   pillow(0,.573,.025,[[0,0],[.012,.66],[.061,.739],[.105,.736],[.156,.641],[.163,.388],[.163,0]],.548,linen)
   pillow(0,.67,-.169,[[0,.388],[.093,.46],[.284,.452],[.495,.43],[.584,.41],[.628,.384],[.668,.307],[.701,.284],[.742,.241],[.765,.198],[.771,.14],[.815,.107],[.846,.066],[.858,0]],.477)
   for(const v of sides){
     pillow(v*.558,.714,.011,[[0,.089],[.026,.143],[.127,.168],[.22,.147],[.265,.119],[.269,0]],1.802,linen)
     if(l)g.oval(v*.559,.841,.28,.078,.092,.029,linen,B,12,1.1)
   }
 })
 // Low footstool standing free of the apron, with a separate pale pad.
 g.box(0,deck+.193,-.536,.942,.048,.302,E,B)
 g.box(0,deck+.14,-.536,.902,.054,.269,walnut,B)
 for(const s of sides)g.box(.402*s,deck,-.536,.077,.154,.261,walnut,B)
 g.box(0,deck+.242,-.536,.806,.022,.247,0xd6c6a5,P)
}
export function springSeat(g,l){
 dais(g,l)
 screens(g,l)
 throne(g,l)
 for(const s of sides){
   lamp(g,l,s)
   fan(g,l,s)
   sideTable(g,l,s)
   crane(g,l,s)
 }
}
