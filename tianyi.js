// Tianyi Gate, looking north. Decorative references and proportions are
// from the Palace Museum's catalogue (236541) and panorama 3299. The
// inferred 8.61 m facade width scales this study, not a measured survey.
import {M,C,sides,TAU,lerp,norm,sub,cross} from './geometry.js'
import {plaque} from './tablet.js'
import {roof} from './roof.js'
import {auspice} from './guardians.js'
import {wingScreen,screenWidth} from './heping.js'
import {tripod} from './tianyi-ding.js'
import {firedRun,pans} from './tianyi-eaves.js'
import {sculpt} from './ceramic.js'
const {cos,sin,PI,sqrt,abs,max,min}=Math
const st=M.stone, S=M.marble, B=M.bronze, E=M.enamel
const pale=0xd1c6bb,base=0xbfb3a3,cream=0xeee6d9,limestone=0xdfd3c3
const bronze=0x463d2e,red=0xa72b21,ox=0x7e1c12,light=0xe5b360
const green=0x245e4a,leaf=0x457963,umber=0x98482d
const W=8.61,D=4.182,d=.5*D,BY=.817,H=5.264,Y=2.368,r=1.898
const Z=-375.13,stone=0xc8bfb5

// The gilt studs sit on a regular grid clipped by the arch. Each half
// has nine columns and nine courses. There are no knockers on this face.
export function pins(){
 const rows=[]
 for(let i=0;i<9;i++){
    const y=.273+i*.467,line=[]
    for(let j=0;j<9;j++){
       const x=(j+.566)*r/9
       if(y<Y+sqrt(r*r-x*x)-.037)line.push([x,y])
    }
    rows.push(line)
 }
 return rows
}
function leafPair(g,l){
 const n=l>1?52:l?34:16
 const q=.163
 for(let side of sides)g.at(0,0,0,side<0?PI:0,()=>{
    for(let j=-n/2;j<n/2;j++){
       const x=sin(j*PI/n)*r,t=sin((j+1)*PI/n)*r
       const A=Y+sqrt(max(0,r*r-x*x)),B=Y+sqrt(max(0,r*r-t*t))
       const c=(j+20)%4?red:0xa22b22
       g.quad([x,A,q],[t,B,q],[t,.046,q],[x,.046,q],c,M.wood,
         [x/1.3,-A/1.3,t/1.3,-B/1.3,t/1.3,-.03,x/1.3,-.03],.902,[0,0,1])
    }
    g.box(0,.038,q+.006,.027,Y+r-.048,.019,0x4e241c,M.wood)
    for(let s of sides)g.box(s*.022,.046,q+.012,.016,Y+r-.062,.011,side>0?red:ox,M.wood)
    // Rows of dark nail tails are visible from the north as well.
    // The upper part of the back is in deep shade. Its row spacing
    // follows the front, while unseen locking timbers are left out.
    if(side<0&&!l)return
    if(!l&&!g.openingStuds)return
    for(let s of sides)for(const [i,row] of pins().entries())for(const [j,[off,y]] of row.entries()){
      const x=s*off,a=(17*i+7*j+3*s+67)%13
      if(side<0){
        g.rod([x,y,.161],[x,y,.199],.048,0x513427,B,l>1?10:6,.035)
        continue
      }
      if(l>1){
        g.rod([x,y,.161],[x,y,.181],.065,0x5b3221,B,11,.061)
        g.rod([x,y,.18],[x,y,.192],.054,a===2?bronze:0xb17a2c,B,11,.054)
      }
      g.oval(x,y,.18,.053,.054,.051,a===2?0x675033:a%4?0xd8a84c:0xb08548,M.gilded,l>1?12:6)
    }
 })
 g.box(0,0,0,2*r+.027,.059,.487,limestone,S,1.17)
}
function arch(g,L){
 const n=L>1?52:L?34:16
 const p=(i,z,R=r)=>[-cos(i*PI/n)*R,Y+R*sin(i*PI/n),z]
 for(let i=0;i<n;i++){
   const a=(i+.5)*PI/n,u=p(i,d),v=p(i+1,d)
   g.quad(u,v,p(i+1,-d),p(i,-d),0x897e75,M.wall,[0,0,PI*r/n/1.56,2.64],.78,[cos(a),-sin(a),0])
   for(let s of sides){
     const q=d*s,P=p(i,q),Q=p(i+1,q),N=[0,0,s]
     g.quad(P,Q,[Q[0],H,q],[P[0],H,q],pale,M.wall,
       [P[0]/2.178,P[1]/2.178,Q[0]/2.178,Q[1]/2.178,Q[0]/2.178,H/2.178,P[0]/2.178,H/2.178],1,N)
     if(L){
       const t=q+.018*s,o=i%4?0xc5bcaf:0xc6bdae
       g.quad(p(i,t),p(i+1,t),p(i+1,t,r+.437),p(i,t,r+.437),o,st,[0,0,.131,.294],.96,N)
       if(i%2===0&&L>1)g.rod(p(i,t+.001*s),p(i,t+.001*s,r+.437),.0061,0x9e9486,st,4)
       // A return for the projecting voussoirs at the two spring points.
       g.quad(p(i,t),p(i,d*s),p(i+1,d*s),p(i+1,t),0xb7a994,st)
       if(L>1){
         for(let x of [.208,.724,1.41,1.884])g.rod(p(i,x*s,r-.003),p(i+1,x*s,r-.003),.005,0x72685f,st,4)
       }
     }
   }
 }
 for(let s of sides){
   const half=W/2-r
   g.box((W/2+r)*.5*s,0,0,half,H,D,pale,M.wall,2.178)
   for(const v of sides){
      g.box((W/2+r)*.5*s,0,v*(d+.012),half,.349,.04,limestone,S,1.565)
      if(L)g.box((W/2+r)*.5*s,.342,v*(d+.014),half,.052,.031,stone,S)
   }
   g.box(s*(W/2+.021),0,0,.059,.383,D+.032,limestone,S,1.815)
 }
 leafPair(g,L)
}
// White stone balustrade. The narrow vase and ruyi-shaped pierced
// members sit above a plain solid lower band.
function baluster(g,l){
 const pale=0xebe4d6
 g.lathe(0,0,0,[[0,.065],[.023,.062],[.063,.039],[.125,.073],
    [.196,.082],[.238,.042],[.265,.055],[.293,.041],[.314,.089]],cream,S,l>1?14:8)
 for(let v of sides){
   const {sweep:f,thread:t,scroll:b}=sculpt(g,1,l,S)
   f([[0,.216,0,.028,.042],[v*.053,.216,0,.031,.046],
     [v*.132,.256,0,.046,.047],[v*.166,.315,0,.047,.05],
     [v*.113,.311,0,.041,.048],[0,.292,0,.039,.043]],cream,l>1?9:6,2)
   if(l>1){
     b(.133*v,.27,.046,.034,v,.009,limestone,-.938,v)
     t([[v*.009,.193,.027],[v*.058,.201,.026],[v*.097,.247,.041],
        [v*.056,.268,.049],[v*.089,.292,.049]],.008,cream,.8,5,2)
   }
 }
}
function newel(g,l){
 const w=.228
 g.box(0,0,0,w,1.119,w,cream,S,.866)
 for(const [y,h,s] of [[1.039,.043,1.048],[1.083,.084,.991],[1.161,.049,1.041],[1.209,.252,1.044],[1.453,.024,1.106]])g.box(0,y,0,w*s,h,w*s,limestone,S)
 if(!l)return
 const {scroll:c,thread:t}=sculpt(g,1,l,S)
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   for(let v of sides){
     g.box(.088*v,.094,.119,.009,.875,.016,limestone,S)
     g.box(0,.524+.429*v,.119,.174,.009,.017,limestone,S)
     g.oval(v*.051,1.39,.118,.065,.043,.032,cream,S,7)
     g.oval(v*.061,1.233,.115,.043,.039,.027,cream,S,7)
     if(l>1){
        c(v*.053,1.382,.147,.053,v,.011,cream,v*.36,v)
        c(v*.046,1.247,.136,.038,-v,.01,cream,-v*.46,v)
        t([[v*.084,1.35,.136],[v*.022,1.34,.145],[0,1.309,.145],
           [-v*.049,1.283,.145],[-v*.103,1.297,.128]],.015,cream,.764,5)
     }
   }
 })
}
function rail(g,w,n,corner=true){
 const l=g.level,span=w/n
 g.box(0,.003,0,w,.101,.238,limestone,S,.814)
 g.box(0,.093,0,w,.478,.113,cream,S,1.238)
 g.box(0,.56,0,w,.051,.17,cream,S)
 g.box(0,.918,0,w,.055,.158,limestone,S)
 g.box(0,.967,0,w,.11,.152,cream,S)
 if(!l){
   g.box(0,.611,0,w,.309,.058,cream,M.rail,.835)
   for(let i=corner?0:1;i<=(corner?n:n-1);i++)g.box(-w/2+i*span,0,0,.216,1.443,.216,cream,S)
   return
 }
 for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*span
   const k=max(2,Math.round((span-.21)/.404))
   for(let j=0;j<k;j++){
     const X=x+((j+.5)/k-.5)*(span-.188)
     if(l===1)g.post(X,.607,0,.047,.31,cream,S,6)
     else g.piece('天一门如意瓶栏',X,.607,0,.453,0,baluster,.422,3,44)
   }
   for(let s of sides){
     const u=x+s*(span/2-.169)
     for(let v of sides){
       g.box(u,.17,v*.059,.016,.311,.016,limestone,S)
       g.box(x,.323+s*.156,v*.059,span-.316,.017,.013,limestone,S)
     }
   }
 }
 for(let i=corner?0:1;i<=(corner?n:n-1);i++)g.piece('天一门石望柱',-w/2+i*span,0,0,1.53,0,newel,1.02,0,44)
}
function landing(g){
 const l=g.level,a=2.128,d=3.117,b=4.631,w=2*b,go=1.927,h=(BY-.062)/5
 for(const [y,dy,k,c] of [[.027,.126,.997,base],[.149,.437,.981,0xb5a99a],[.583,.074,.989,base],[.653,.164,1,limestone]]){
    g.box(0,y,0,w*k,dy,d*2*k,c,st,1.396)
 }
 for(let v of sides)g.at(0,0,0,v<0?PI:0,()=>{
    for(let i=0;i<5;i++){
      const y=.062+i*h,depth=go*(1-i/5),z=d+depth*.5-.009
      g.box(0,y,z,2*a,h,depth+.027,0xccbeb0,st,1.168)
      if(l)g.box(0,y+h-.028,d+depth-.012,2*a,.026,.067,0xddcfc1,S,1.667)
    }
    for(let s of sides){
       const x=s*(a+.112)
       const ramp=(t,k=0,b=.196)=>[x+k*s,.062+(BY-.062)*t+b,d+(1-t)*go]
       const lo=ramp(0,0,.104),hi=ramp(1,0,.104)
       const p=(t,k,up)=>ramp(t,k,up?.145:-t*(BY-.062)-.02)
       for(const m of sides){
         const u=m*.114
         g.quad(p(0,u,true),p(1,u,true),p(1,u,false),p(0,u,false),cream,S,[0,0,1,1],.98,[s*m,0,0])
       }
       g.quad(p(0,-.114,true),p(0,.114,true),p(1,.114,true),p(1,-.114,true),cream,S,undefined,.97,[0,.931,.365])
       if(l){
         g.rod(lo,hi,.108,cream,S,10)
         g.rod(ramp(.144,0,.29),ramp(.919,0,.926),.083,cream,S,12)
         for(let j=0;j<6;j++){
           const t=.167+.144*j
           g.post(x,ramp(t,0,.113)[1],ramp(t)[2],.046,.175+.706*(t-.145),cream,S,8)
         }
         g.oval(...ramp(.1,0,.245),.129,.179,.184,cream,S,11)
       }
       const u=b-.103-a-.112
       g.at(s*(a+.112+u*.5),BY,d-.127,0,()=>rail(g,u,2))
    }
 })
 for(const s of sides)g.at(s*(b-.103),BY,0,s*PI/2,()=>rail(g,(d-.127)*2,4,false))
}
// Ming-style rotating flower medallions on the two return bays. The
// colours are drawn at object scale and never lifted from the photographs.
function flower(g,l,w){
 const y=H+.198
 const k=Math.min(1,w/6.7)
 const s0=0xbf883c
 const capsule=(x,y,z,w,h,c)=>g.box(x,y-h*.5,z,w,h,.027,c,E)
 capsule(0,y,.057,w,.445,green)
 capsule(0,y,.075,w-.098,.37,0x35745f)
 for(let s of sides)capsule(0,y+.168*s,.094,w-.142,.011,s0)
 if(!l)return
 for(let s of sides){
   const edge=w*.5-.072
   const X=x=>s*(edge-x*k)
   const q=(a,b,v=.106)=>[X(a),y+b,v]
   for(let a of [.195,.235,.304,.893,.971]){
     g.box(X(a),y-.178,.104,.027,.357,.026,s0,E)
   }
   for(let i=0;i<4;i++){
     const a=i*PI/2
     g.rod(q(.575+.274*cos(a),.165*sin(a)),q(.575+.274*cos(a+PI/2),.165*sin(a+PI/2)),.011,s0,E,5)
   }
   for(let i=0;i<3;i++){
     const p=1.275+.417*i,r=i===1?.18:.136
     const turns=l>1?12:7
     for(let j=0;j<turns;j++){
       const a=TAU*j/turns
       const b=(x,y,t=.131)=>q(p+1.186*r*(x*cos(a)-y*sin(a)),r*(x*sin(a)+y*cos(a)),t)
       g.rod(b(.133,0),b(.714,.165),r*.109,i===1?0xd3893d:0xb57747,E,5,r*.166)
       if(l>1)g.line([b(.58,.187),b(.716,.361),b(.87,.267),b(.912,.048),b(.745,-.307)],.008,0xc39850,E,5)
     }
     g.oval(X(p),y,.131,.04,.037,.012,light,E,7)
   }
   if(l>1){
   // The painted end panel is divided by returning outlines. A rotating
   // flower sits inside the broken arcs and the tails turn into the frame.
   const field=0xbb8549,verd=0x547356
   const line=(P,c=field,r=.009)=>g.line(P.map(([x,b])=>q(x,b,.128)),r,c,E,5)
   for(let v of sides){
     line([[1.024,0],[1.211,v*.154],[1.36,v*.166],[1.44,.147*v],[1.577,v*.078]],0xb48652)
     line([[1.04,.061*v],[1.145,.165*v],[1.286,.179*v]],0x6b8655,.006)
     line([[1.45,v*.165],[1.496,v*.138],[1.489,v*.103],[1.449,.083*v],[1.408,.115*v]],field,.009)
     line([[1.906,.165*v],[1.955,.126*v],[1.942,.092*v],[1.899,.086*v],[1.863,.126*v]],field,.01)
     line([[1.872,.026*v],[1.993,.138*v],[2.092,.171*v],[2.267,.17*v],[2.36,.122*v],[2.474,.012*v]])
     line([[2.091,.153*v],[2.18,.112*v],[2.209,.053*v],[2.254,.041*v],[2.308,.098*v]],verd,.01)
     line([[2.255,.17*v],[2.377,.142*v],[2.525,.014*v]],field,.007)
     line([[2.353,.164*v],[2.427,.135*v],[2.586,.011*v]],0xc89f64,.008)
     line([[2.619,.129*v],[edge/k,.129*v]],0x97835c,.006)
     line([[2.448,.002*v],[2.593,.103*v],[edge/k,.103*v]],0xd1ad6e,.009)
   }
   for(let i=0;i<4;i++){
     const a=i*PI/2,c=cos(a),d=sin(a)
     const P=(x,b)=>q(.575+.215*(x*c-b*d),.117*(x*d+b*c),.132)
     g.line([P(.891,0),P(.535,.259),P(.27,.203),P(.11,.08),P(.273,-.054),P(.433,.018)],.013,field,E,5)
     g.oval(...P(.595,-.211),.021,.014,.009,field,E,6)
   }
   }else for(let v of sides)g.line([q(2.13,0),q(2.29,.104*v),q(edge/k,.104*v)],.012,s0,E,5)
 }
}
// Curved green ceramic arms with ochre ridges. The shallow return
// reproduces the visible overlap, not a hidden timber joint.
function glazeArm(g,y,z,w,h,reach,n,c){
 const dye=0xa97a42,cool=0x235340
 const P=i=>{
    const u=i/n,b=2*u-1,v=Math.abs(b)
    return [b*w/2,y+h*(.04+.18*v*v+.68*v**5)]
 }
 const path=[],lo=[]
 for(let i=0;i<=n;i++){
    const [x,b]=P(i)
    const t=Math.abs(i*2/n-1)
    path.push([x,b+.055,z])
    lo.push([x,b,z])
    if(!i)continue
    const p=path[i-1],q=path[i],r=lo[i],s=lo[i-1]
    g.quad(p,q,r,s,c,E,undefined,1,[0,0,1])
    const back=([x,y,v])=>[x,y,v-reach]
    g.quad(back(p),back(q),q,p,leaf,E,undefined,.942)
    g.quad(s,r,back(r),back(s),cool,E,undefined,.842)
 }
 for(let side of sides){
    const k=side<0?0:n,a=lo[k],x=a[0],b=a[1]
    g.box(x*.917,b+.041,z-.5*reach,.066,.048,reach+.021,green,E)
    g.box(x*.917,b+.083,z-.5*reach,.088,.021,reach+.039,c,E)
    g.box(x*.917,b+.081,z+.015,.081,.006,.006,dye,E)
 }
 const trace=(l,d,m)=>g.line(l.map(([x,y,z])=>[x,y+d,z+.0032]),.0053,m,E,4)
 trace(lo,.008,dye);trace(path,-.009,0xb0894b)
 const a=0x4c7c5c
 g.box(0,y-.03,z+.026,.057,.091,.076,a,E)
 g.box(0,y+.037,z+.035,.071,.029,.079,green,E)
 g.box(0,y+.032,z+.076,.077,.008,.006,dye,E)
 g.box(0,y-.027,z+.065,.061,.006,.007,dye,E)
 for(let side of sides)g.box(.024*side,y-.023,z+.065,.004,.053,.008,0x946d43,E)
}
function bracket(g,l){
 const y=H+.41
 g.box(0,y,.097,.159,.065,.192,green,E)
 g.box(0,y+.052,.229,.127,.07,.428,0x34614c,E)
 g.box(0,y+.141,.33,.106,.068,.614,green,E)
 g.box(0,y+.226,.418,.12,.062,.626,0x315942,E)
 if(l<2){
    for(let k=0;k<3;k++)g.box(0,y+.071+k*.086,.248+.161*k,.247+.066*k,.046,.106,leaf,E)
    return
 }
 // A compact distant shape remains on the parent, the curved lips
 // and gilded lines are local to a single bracket.
 g.piece('天一门琉璃斗栱',0,y+.15,.41,.658,0,(m,d)=>{
    for(let k=0;k<3;k++)m.at(0,-.166,0,0,()=>{
       const w=.236+.089*k,z=-.17+.19*k,h=.067+.101*k
       if(d===0){
         m.box(0,h,z-.035,w,.06,.091,green,E)
         return
       }
       if(d===1){
          for(let s of sides){
             m.rod([0,h,z],[w*.411*s,h+.012,z],.033,green,E,6)
             m.rod([w*.411*s,h+.012,z],[w*.487*s,h+.086,z],.03,leaf,E,5)
             m.box(w*.442*s,h+.076,z,.062,.045,.087,green,E)
          }
          m.box(0,h-.015,z+.032,.069,.089,.082,leaf,E)
          return
       }
       glazeArm(m,h-.032,z+.027,w,.074,.126,d>2?20:10,k===1?0x28654d:0x38765e)
       if(k<2)for(let s of sides){
         m.rod([w*.367*s,h+.047,z],[w*.428*s,h+.091,z+.179],.035,0x335844,E,6,.026)
       }
    })
 },.621,1.16)
}
// Tianyi's ceramic imitation timberwork does not carry the blue
// polychromy of the major hall rafters. Retain square and round ends.
function porcelainBay(g,A,B,C,D,angle,s,N){
 const o=lerp(A,B,.5),c=cos(angle),t=sin(angle)
 const frame=([x,y,z])=>[(x-o[0])*c+(z-o[2])*t,y-o[1],(z-o[2])*c-(x-o[0])*t]
 const a=frame(A),b=frame(B),e=frame(C),k=frame(D)
 const pale=0x437a64,dim=0x224532,mid=0x33634c
 g.piece('绿琉璃仿木椽',...o,Math.hypot(...e)+s,angle,(m,l)=>{
    const v=(p,x,y,z=0)=>[p[0]+x*s,p[1]+y*s,p[2]+z*s]
    const L=v(lerp(a,e,.226),0,-.158),R=v(lerp(b,k,.226),0,-.158)
    m.quad(L,R,v(R,0,-.197),v(L,0,-.197),mid,E,undefined,.911,[0,0,1])
    m.rod(v(L,0,-.199),v(R,0,-.199),.044*s,pale,E,6)
    for(let i=0;i<N;i++){
      const t=(i+.5)/N,n=lerp(a,b,t),d=lerp(e,k,t)
      const tip=v(n,0,-.128,-.14),end=v(lerp(n,d,.476),0,-.09)
      const corners=p=>[v(p,-.096,.087),v(p,.096,.087),v(p,.096,-.087),v(p,-.096,-.087)]
      const F=corners(tip),G=corners(end)
      m.quad(...F,pale,E,undefined,.981,[0,0,1])
      for(let j=1;j<4;j++){
        const k=(j+1)%4
        m.quad(F[j],F[k],G[k],G[j],j===2?mid:dim,E,undefined,.914,j===2?[0,-1,0]:[j===1?1:-1,0,0])
      }
      const x=v(lerp(n,d,.201),0,-.365),y=v(d,0,-.197)
      m.rod(x,y,.089*s,mid,E,l>1?12:6)
      m.rod(x,v(x,0,0,.048),.094*s,pale,E,l>1?12:6)
      if(l>1){
        for(let j=0;j<4;j++)m.rod(F[j],F[(j+1)%4],.011*s,0xaa743c,E,4)
        m.oval(...v(x,0,0,.048),.069*s,.069*s,.012*s,0xb27c47,E,10)
        m.oval(...v(x,0,0,.063),.049*s,.049*s,.011*s,mid,E,9)
      }
    }
 },1.153*s,6.8)
}
function eaves(g,l){
 g.box(0,H-.038,0,W+.088,.059,D+.088,0x286450,E)
 g.box(0,H+.013,0,W+.096,.386,D+.096,green,E)
 g.box(0,H+.386,0,W+.206,.049,D+.206,leaf,E)
 g.box(0,H+.429,0,W+.009,.304,D+.009,0x26493e,E)
 g.box(0,H+.732,0,W+1.168,.094,D+1.168,green,E)
 g.box(0,H+.826,0,W+1.412,.074,D+1.412,leaf,E)
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   const w=j%2?D:W,z=(j%2?W:D)*.5
   g.at(0,0,z,0,()=>{
     flower(g,l,w)
     if(l){
       const n=j%2?8:16
       for(let i=0;i<=n;i++)g.at((i/n-.5)*(w-.204),0,0,0,()=>bracket(g,l))
     }
   })
 })
 roof(g,{w:W+1.964,d:D+1.931,y:H+.968,h:1.564,kind:'gable',scale:.339,lift:.291,ornament:.717,beasts:3,ceramicBay:porcelainBay,pottery:{count:[29,17],cast:firedRun,pans}})
 plaque(g,32,0,H+.142,d+.827,.595,.651,.064)
}
// Low black guards around the bronze bases, separated at the steps.
// The current barriers are documented in the panorama, unlike the bronze.
function protection(g,l){
 const dark=0x3c3a32
 const r=.974,f=1.219
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   const w=j%2?f:r,z=j%2?r:f
   g.box(0,.108,z,2*w,.033,.033,dark,B)
   g.box(0,.817,z,2*w,.032,.032,dark,B)
   g.box(w,-.016,z,.046,.891,.046,dark,B)
   g.post(w,-.017,z,.065,.036,0x585143,B,9)
   if(!l)return
   const n=Math.round(w*2/.156)
   for(let i=1;i<n;i++)g.box(-w+2*w*i/n,.139,z,.014,.686,.014,dark,B)
   g.lathe(w,.833,z,[[0,.032],[.021,.046],[.046,.041],[.057,.022],[.076,.034],[.105,.03],[.14,0]],0xb88d42,B,9)
 })
}
function carvedStone(g,l){
 const eight=8
 const c=0xcdc2b2
 g.at(0,.034,0,PI/8,()=>{
   const profile=[[0,1.183],[.086,1.177],[.109,.775],[.142,.783],[.215,.763],
     [.284,.748],[.316,.712],[.349,.644],[.417,.635],[.457,.596],
     [.582,.58],[.605,.667],[.721,.684],[.752,.697],[.788,.755],
     [.846,.746],[.978,.74],[1.002,.764],[1.026,.787],[1.083,.782],[1.092,.692],[1.088,.479],[1.09,0]]
   // Build flat octagonal faces with a defined arris instead of using
   // the smoothed normals of a rotationally symmetric baluster.
   for(let i=0;i<eight;i++){
     const a=i*TAU/eight,b=a+TAU/eight
     const p=(A,j)=>[cos(A)*profile[j][1],profile[j][0],sin(A)*profile[j][1]]
     for(let j=1;j<profile.length;j++){
        g.quad(p(a,j),p(b,j),p(b,j-1),p(a,j-1),j%3===1?limestone:c,S,[0,0,.462,.087],.957)
     }
   }
 })
 if(!l)return
 const {thread:t,scroll:s}=sculpt(g,1,l,S)
 for(let i=0;i<8;i++)g.at(0,.034,0,i*PI/4,()=>{
   for(let j=-1;j<=1;j++){
     const x=j*.166
     g.oval(x,.691,.623,.08,.092,.047,c,S,l>1?10:6)
     if(l>1)t([[x,.621,.652],[x,.674,.671],[x,.719,.661],[x,.76,.65]],.011,limestone,.91,5)
   }
   if(l>1)for(let v of sides){
      s(.131*v,.915,.694,.066,v,.013,cream,1.336,v)
      t([[0,.944,.692],[v*.074,.961,.692],[v*.116,.947,.692],
        [v*.192,.896,.692],[v*.23,.91,.692],[v*.257,.958,.692]],.011,cream,.856,5)
      t([[0,.274,.71],[v*.067,.238,.71],[v*.127,.261,.707],
        [v*.158,.225,.715],[v*.232,.216,.715],[v*.267,.186,.721]],.015,c,.934,5)
   }
   g.box(0,.473,.538,.36,.101,.013,0xb8ab9b,M.carving)
 })
}
export function buildTianyi(g){
 const l=g.level
 landing(g)
 g.at(0,BY,0,0,()=>{
    arch(g,l)
    eaves(g,l)
 })
 for(let v of sides){
    g.at(v*(W+screenWidth)*.5,0,-1.309,0,()=>wingScreen(g,porcelainBay,firedRun))
    g.box(v*4.09,.031,7.652,2.051,.039,2.561,base,S,1.171)
    g.box(v*4.09,.07,7.652,1.915,.028,2.366,0xbfb196,st,1.274)
    auspice(g,4.09*v,.098,7.652,v,'獬豸',.886)
    g.piece('獬豸护栏',4.09*v,.081,7.652,1.897,0,protection,1.117,5.41,44)
    g.piece('天一门八方石座',5.147*v,0,-4.981,1.651,0,carvedStone,1.446,3.2,44)
 }
 tripod(g)
}
export function tianyi(world){
 const host=world.add('天一门',0,Z,16.15,44,g=>g.at(0,0,Z,0,()=>buildTianyi(g)),{y:4.641,range:.735})
 host.courtBarriers=true
}
