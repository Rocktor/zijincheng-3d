// The mountain's garden fountains are independent of the terrace drains.
// Facing the arch, the lions look inwards. Dimensions and obscured surfaces
// are illustrative. Sources: DPM 236429 and 北京市园林绿化局, 2023-08-14.
import {M,TAU,sides,norm,add,mul,sub,cross,tip} from './geometry.js'
import {sculpt} from './ceramic.js'
import {stoneMask,stonePaw} from './guardians.js'
const {sin,cos,PI,abs,max}=Math
const S=M.marble,base=0xb6a994,lip=0xcebea5,light=0xdbcdb5,old=0xa49782,shade=0x847763,depth=0x5c5241
const level=1.366,mouth=1.967
// Rounded arrises on two square blocks. The dished joint casts a narrow
// shadow all the way around the upper block, even at a grazing angle.
function plinth(g,l){
 const n=l?4:1
 let last
 for(const [y,w,r,col] of [[.052,.723,.024,base],[.101,.719,.038,lip],[.12,.698,.043,base],[.122,.649,.049,old],[.14,.645,.045,base],[.17,.614,.047,lip],[.185,.586,.062,base],[.185,0,0,lip]]){
   const pts=[]
   for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
     const a=(j+i/n)*PI/2
     pts.push([(w-r)*(j===0||j===3?1:-1)+r*cos(a),y,(w-r)*(j<2?1:-1)+r*sin(a)])
   }
   if(last)for(let j=0;j<pts.length;j++){
     const k=(j+1)%pts.length
     if(w)g.quad(last[j],pts[j],pts[k],last[k],col,S,[0,0,.27,1])
     else g.tri(last[j],[0,y,0],last[k],col,S,undefined,.97,[0,1,0])
   }
   last=pts
 }
 if(!l)return
 for(let j=0;j<4;j++)g.at(0,.186,0,j*PI/2,()=>{
    const {thread}=sculpt(g,1,l,S)
    for(let i=0;i<6;i++){
      const X=-.493+i*.1936
      thread([[X,0,.51],[X+.049,.002,.482],[X+.123,.002,.526],[X+.1936,0,.51]],.009,old,.88,4,2)
    }
    thread([[-.502,0,.547],[.502,0,.547]],.006,light,1,5,1)
 })
}
function guardian(g,l,side){
 const {sweep,bead,thread,scroll}=sculpt(g,1,l,S),n=l>1?14:l?9:6
 const body=(rows,col=base)=>sweep(rows,col,n,l>1?3:1,[1,0,0])
 // Crouch with the sternum on the ground. The back is almost horizontal.
 body([[0,.436,-.47,.117,.151],[0,.518,-.344,.271,.334],[0,.564,-.068,.267,.367],
   [0,.56,.153,.326,.375],[0,.514,.361,.307,.339],[0,.469,.448,.174,.249]],base)
 g.lathe(0,.718,-.038,[[0,.281],[.057,.301],[.083,.336],[.127,.377],[.141,.397]],old,S,l?26:10)
 for(const v of sides){
    body([[v*.26,.41,-.489,.064,.085],[v*.276,.47,-.39,.204,.166],[v*.29,.419,-.208,.214,.167],
    [v*.301,.299,-.129,.116,.13],[v*.341,.261,-.286,.078,.114],[v*.34,.268,-.462,.05,.1]])
    body([[v*.288,.58,.131,.15,.155],[v*.306,.438,.189,.174,.155],
      [v*.319,.324,.288,.115,.123],[v*.32,.286,.417,.079,.123]])
    if(!l){
      for(let z of [.438,-.429])bead(v*.328,.268,z,.147,.085,.124,lip,7)
      continue
    }
    stonePaw(g,l,v,.321*v,.176,.422,.595)
    g.at(.339*v,.187,-.41,PI,()=>stonePaw(g,l,-v,0,0,0,.448))
    g.at(.451*v,.484,-.203,-v*PI/2,()=>{
      scroll(0,0,0,.113,1,.017,lip,-.45,-1)
      for(let j=0;j<3;j++){
         const h=j*.021
         thread([[-.084,-.093+h,.004],[-.127,-.041+h,.007],[-.196,-.022+h,-.007],[-.218,.022+h,-.044]],.012,lip,.23,5,2)
      }
    })
    for(let i=0;i<3;i++){
      const w=.14+v*(i-.91)*.026
      thread([[v*.373,.654,.181],[v*(.364+w*.47),.541,.202],[v*(.409+w*.33),.427,.283],[v*(.384+w*.39),.389,.329]],.014,lip,.25,5,3)
    }
 }
 // Rounded ribbon and tasselled tail, folded over the animal's hind feet.
 for(let j=-1;j<=1;j++){
   const p=j*.031
   thread([[-.158,.621,-.37],[-.031,.608+p,-.505],[.114,.448+p,-.53],[.112,.336+p,-.522],
     [.031,.258+p,-.557],[-.091,.286+p,-.568],[-.154,.349,-.503]],.027,j?lip:base,.22,6,l?3:1)
 }
 const yaw=side*.73
 g.at(-side*.051,.561,.353,yaw,()=>{
   if(!l){bead(0,0,0,.264,.246,.239,base,7);bead(0,-.047,.156,.16,.125,.128,lip,6);return}
   tip(g,.047,()=>stoneMask(g,l,.379))
   for(let v of sides){
     // Hanging ears with a rolled edge and a recessed, fan-shaped inner leaf.
     for(let j=0;j<(l>1?6:3);j++){
       const t=j/(l>1?5:2)
       sweep([[v*.116,.151,.014,.018],[v*.203,.161,.149-t*.124,.034],
         [v*.252,.115,.199-t*.187,.039],[v*.278,.057,.164-t*.138,.03],
         [v*(.312-.074*t),-.031,.111-t*.11,.006]],j%2?base:lip,6,2)
     }
     scroll(v*.225,-.053,.175,.061,1,.012,lip,v>0?.03:PI,v)
     thread([[v*.119,-.078,.085],[v*.136,-.175,.19],[v*.159,-.228,.223],[v*.161,-.253,.218]],.014,base,.69,6,3)
     g.lathe(v*.161,-.326,.218,[[0,.018],[.012,.037],[.021,.04],[.03,.035],[.061,.031],[.068,.018],[.08,.016],[.083,0]],light,S,12)
   }
 })
}
// The heads turn out of the rounded vessel wall. Each body follows the
// curvature of the basin, rather than being carved on a flat rectangle.
function relief(g,l,j){
 const {bead,thread,sweep,scroll}=sculpt(g,1,l,S)
 // Wrap the long curled back onto the wall. Horizontal coordinates are
 // angles about the vessel, depth is measured from its moulded profile.
 const R=y=>y<1.087?.686+(y-1.087)*.796:.686+(y-1.087)*.321
 const A=(u,h,z,r)=>[(R(h)+z)*sin(u),h,(R(h)+z)*cos(u),r]
 const J=(p,r,k=lip)=>thread(p.map(k=>A(...k)),r,k,.26,l>1?6:4,2)
 const V=(p,k=base)=>sweep(p.map(k=>A(...k)),k,l>1?9:6,l>1?3:1)
 const d=j%2?-1:1
 for(let u of sides){
   const t=(d+u)*.5
   const body=[[.038,1.092,.028,.064],[.156,1.045,.025,.056],[.273,1.031,.023,.049],[.337,1.117,.025,.063],[.318,1.237,.024,.073],
     [.421,1.276,.015,.055],[.48,1.193,.013,.038],[.451,1.135,.013,.019],[.408,1.158,.034,.004]]
   V(body.map(([x,y,z,r])=>[x*u,y,z,r]),u*d<0?base:lip)
   if(!l)continue
   for(let k=-1;k<=1;k++){
     J(body.map(([x,y,z,r])=>[(x+.017*k)*u,y+k*.011,z+r*.963]),.0054,k===0?light:old)
   }
   const arm=[[.086,1.144,.037,.036],[.18,1.13,.061,.032],[.225,1.182,.063,.029],
    [.217,1.246,.064,.022],[.185,1.262,.066,.026]].map(([x,...p])=>[x*u,...p])
   V(arm,lip)
   for(let i=-1;i<=1;i++)J([[u*.192,1.257,.07],[u*(.178+i*.017),1.283,.084],
     [u*(.15+i*.027),1.311,.052],[u*(.139+i*.026),1.286,.023]],.009,light)
   if(l>1)for(let k=0;k<5;k++){
     const h=1.086+k*.031
     J([[u*.229,h,.049],[u*.273,h+.021,.06],[u*.295,h+.023,.081],[u*.348,h+.012,.099],[u*.388,h+.02,.059]],.008,k%2?lip:base)
   }
   J([[u*.248,1.034,.04],[u*.364,1.027,.07],[u*.421,1.06,.08],[u*.494,1.028,.064],[u*.523,1.094,.028]],.022,lip)
   if(l>1)for(let k=0;k<3;k++)J([[u*.024,1.008+k*.008,.026],[u*.123,.99+k*.018,.056],[u*.27,.975+k*.012,.035],[u*.412,.984+k*.011,.021],[u*.519,.968+k*.024,.016]],.009,k%2?base:lip)
 }
 bead(0,1.14,.708,.099,.112,.062,base,l?13:6)
 if(!l)return
 // Carved mask, split upper lip, tongue and returned whiskers.
 const K=l>1?8:5,H=(p,r,col=lip)=>thread(p,r,col,.22,K,3)
 const face=(p,col=base)=>sweep(p,col,K,3,[0,0,1])
 face([[0,1.071,.7,.053,.042],[0,1.127,.727,.079,.051],[0,1.177,.739,.093,.039],[0,1.214,.729,.061,.033],[0,1.252,.726,.024,.019]],base)
 bead(0,1.102,.767,.062,.032,.022,shade,K)
 face([[-.074,1.125,.75,.008],[-.052,1.097,.766,.014],[0,1.081,.779,.014],
   [.052,1.097,.766,.014],[.074,1.125,.75,.005]],lip)
 face([[0,1.123,.783,.049,.026],[0,1.148,.775,.041,.023],[0,1.18,.757,.023,.027],[0,1.192,.75,.011]],light)
 H([[-.063,1.118,.783],[-.031,1.109,.798],[0,1.115,.805],[.031,1.109,.798],[.063,1.118,.783]],.008,light)
 for(let u of sides){
    const p=v=>v.map(([x,...t])=>[u*x,...t])
    bead(.051*u,1.162,.772,.029,.026,.015,shade,K)
    bead(.046*u,1.164,.783,.018,.017,.011,lip,K+2)
    bead(.044*u,1.163,.795,.009,.008,.004,old,K)
    H(p([[.022,1.164,.779],[.04,1.188,.784],[.067,1.183,.779],[.086,1.19,.76]]),.012,light)
    H(p([[.026,1.16,.789],[.052,1.144,.793],[.076,1.156,.78],[.093,1.17,.751]]),.006,lip)
    H(p([[.018,1.168,.781],[.031,1.196,.786],[.075,1.207,.773],[.124,1.23,.766],[.149,1.268,.739]]),.019,lip)
    for(let k=0;k<3;k++){
      const b=k*.013
      H(p([[.02,1.177+b,.776],[.039,1.206+b,.786],[.083,1.219+b,.764],[.1+b,1.267+b,.741]]),.007,k%2?lip:light)
    }
    H(p([[.052,1.214,.755],[.051,1.25,.772],[.031,1.275,.765],[.043,1.309,.756],[.069,1.318,.753]]),.014,lip)
    H(p([[.043,1.259,.775],[.073,1.277,.767],[.087,1.311,.765]]),.009,lip)
    bead(u*.039,1.135,.792,.026,.018,.018,lip,K+2)
    bead(u*.04,1.139,.807,.011,.006,.005,shade,K)
    H(p([[.019,1.126,.811],[.03,1.142,.811],[.051,1.147,.8],[.062,1.126,.795]]),.007,light)
    // Fang descends from the side of the upper gum.
    face(p([[.041,1.114,.789,.006],[.042,1.102,.793,.004],[.035,1.096,.796,.001]]),light)
    H(p([[.023,1.121,.805],[.053,1.118,.804],[.089,1.141,.798],[.12,1.163,.784],[.143,1.138,.773],[.132,1.126,.77],[.121,1.137,.773]]),.006,light)
    for(let i=0;i<(l>1?5:2);i++){
      const off=i*.012
      face(p([[.07,1.144+off,.745,.01],[.105,1.119+off,.767,.016],[.123+off,1.084+off,.751,.014],
       [.173+off,1.093+off,.715,.01],[.199+off,1.129+off,.704,.002]]),i%2?lip:base)
    }
 }
 if(l>1){
   H([[0,1.174,.792],[-.002,1.218,.776],[0,1.249,.769],[.001,1.278,.759]],.009,light)
   for(let k=-3;k<=3;k++){
     const u=k*.012
     H([[u,1.081,.768],[u*1.38,1.054,.75],[u*1.62+.006,1.045,.726],[u*1.24,1.011,.691],[u*1.61,.987,.638]],.012,k%2?lip:light)
   }
 }
}
function upward(g,l){
 const {sweep,thread,bead}=sculpt(g,1,l,S)
 const curve=f=>{
   const a=(1-f)*TAU*1.14-.636,t=max(0,f-.748)*3.968
   const R=(.506-.179*f)*(1-t*t*t)
   const y=1.367+.031*sin(a*2.57)+t*t*.42
   return [R*cos(a),y,R*sin(a),.026+.097*sin(PI*f*.764)]
 }
 const p=[],N=l?32:15
 for(let i=0;i<=N;i++)p.push(curve(i/N))
 sweep(p,lip,l>1?14:8,l?2:1,[0,1,0])
 if(l>1){
   // Overlapping lozenges with an arched lower edge that turns onto
   // the inside of the coil. They lie on the same sections as the body.
   for(let i=1;i<41;i++){
      const f=.032+i*.021,c=curve(f),r=c[3],t=norm(sub(curve(f+.002),curve(f-.002)))
      const v=norm(cross([0,1,0],t)),u=norm(cross(t,v))
      for(let j=-3;j<=3;j++){
         const a=.487*j,P=add(mul(u,cos(a)),mul(v,sin(a))),Q=cross(t,P)
         const point=(x,h,z)=>add(c,add(mul(P,r*h),add(mul(t,z+.011*(j%2)),mul(Q,r*x))))
         const A=point(-.266,.958,-.033),B=point(.266,.958,-.033),C=point(.21,.989,.023)
         const D=point(0,1.033,.041),E=point(-.21,.989,.023),O=point(0,1.06,-.012)
         for(let [X,Y] of [[A,B],[B,C],[C,D],[D,E],[E,A]])g.tri(X,Y,O,i%3?light:lip,S,undefined,.955,norm(add(P,mul(t,.093))))
         thread([C,D,E],.0034,old,.53,4,1)
      }
   }
 }
 // Chin and crown part to leave a real, vertical aperture for the jet.
 sweep([[.041,1.561,-.031,.127],[.007,1.704,-.044,.144],[-.002,1.807,-.039,.155,.117],
   [0,1.891,-.087,.097,.062],[0,1.934,-.092,.081,.047],[0,1.953,-.098,.051,.041]],base,l?16:8,2)
 sweep([[-.01,1.692,.055,.083,.058],[0,1.8,.071,.099,.034],[0,1.925,.083,.076,.028],
   [0,1.954,.073,.088,.029],[0,1.969,.057,.069,.017]],light,l?11:7,2)
 g.lathe(0,1.901,0,[[0,.048],[.055,.055],[.067,.049],[.067,.032],[.011,.033],[.01,0]],shade,S,l?22:10)
 g.post(0,1.911,0,.031,.002,0x423d30,S,10)
 for(const v of sides){
    bead(v*.105,1.831,.007,.053,.051,.056,old,9)
    bead(v*.12,1.833,.045,.034,.031,.025,lip,9)
    sweep([[v*.139,1.766,-.088,.035],[v*.185,1.722,-.14,.031],[v*.2,1.656,-.177,.019],[v*.25,1.589,-.193,.003]],lip,7,2)
    if(!l)continue
    thread([[v*.191,1.682,-.165],[v*.176,1.63,-.219],[v*.192,1.58,-.238]],.016,light,.341,6,3)
    bead(v*.126,1.84,.067,.017,.017,.009,shade,8)
    thread([[v*.056,1.95,-.032],[v*.094,1.87,.026],[v*.156,1.848,.04],[v*.198,1.767,-.013],[v*.238,1.732,-.021]],.024,light,.3,7,3)
    thread([[v*.073,1.945,.051],[v*.124,1.889,.081],[v*.168,1.833,.107],[v*.158,1.739,.145],[v*.201,1.702,.111],[v*.225,1.739,.083]],.013,lip,.06,6,3)
    for(let k=0;k<4;k++){
      const u=k*.026
      sweep([[v*(.105+u*.23),1.815,-.144+u,.021],[v*(.167+u),1.77,-.065+u,.021],
        [v*(.206+u),1.667,-.071+u,.028],[v*(.16+u),1.56,-.091+u,.02],[v*(.191+u),1.489,-.081+u,.004]],k%2?lip:base,6,2)
    }
    for(let i=0;i<3;i++){
       const z=i*.038-.041
       g.rod([v*.068,1.898,z],[v*.062,1.939,z+.009],.012,light,S,6,.004)
    }
    sweep([[v*.066,1.521,-.129,.062],[v*.136,1.519,-.041,.058],[v*.194,1.495,.086,.036],[v*.168,1.465,.209,.034],[v*.257,1.418,.283,.026]],lip,6,2)
    for(let k=-1;k<=1;k++)thread([[v*.244,1.437,.257],[v*(.273+k*.024),1.471,.292-k*.019],
      [v*(.302+k*.028),1.447,.328-k*.022]],.013,light,.2,6,3)
 }
 if(l)for(let j=-2;j<=2;j++){
    const x=j*.025
    thread([[x,1.922,.087],[x*1.2,1.785,.128],[x*1.534,1.658,.121],[x*1.317,1.561+abs(x),.159],[x*1.842,1.484,.216]],.017,j%2?lip:base,.173,6,3)
 }
}
function basin(g,l){
 const steps=l>1?72:l?38:16
 const profile=[[.826,0],[.826,.301],[.858,.392],[.879,.562],[.936,.592],[1.019,.625],
  [1.087,.686],[1.205,.728],[1.326,.76],[1.34,.789],[1.359,.794],[1.371,.806],
  [1.418,.809],[1.433,.795],[1.441,.681],[1.419,.659],[1.372,.658],[1.352,.646],[1.254,.586],[1.233,0]]
 g.lathe(0,0,0,profile,base,S,steps)
 g.lathe(0,1.371,0,[[0,.808],[.013,.819],[.019,.819],[.023,.81]],lip,S,steps)
 g.lathe(0,1.419,0,[[0,.718],[.022,.721],[.024,.695],[.017,.682],[0,.681]],light,S,steps)
 g.post(0,level-.008,0,.658,.008,0x738175,M.water,steps)
 if(l){
   const {thread}=sculpt(g,1,l,S)
   for(let k=0;k<28;k++)g.at(0,0,0,k*TAU/28,()=>{
     for(let v of sides)thread([[0,1.392,.81],[.031*v,1.401,.811],[.053*v,1.41,.805],[.089*v,1.395,.805]],.006,light,.56,4,2)
   })
 }
 for(let j=0;j<6;j++){
   const a=TAU*(j-.224)/6
   if(!l){g.at(0,0,0,a,()=>relief(g,0,j));continue}
   const dx=-sin(a),dz=cos(a)
   g.piece('水法盆壁蟠螭',.672*dx,1.162,.672*dz,.471,a,(m,h)=>m.at(0,-1.162,-.672,0,()=>relief(m,h,j)),.293,4)
   // The opposite relief is hidden by the solid bowl at eye level.
   const p=g.pieces.at(-1)
   p.reliefNormal=[dx,dz]
 }
 upward(g,l)
}
export function fountains(world){
 for(const v of sides){
   const x=29.25+4.293*v,z=-420.65+9.638
   const f=world.add('石狮承盆水法',x,z,2.06,54,(g,l)=>g.at(x,0,z,0,()=>{
     plinth(g,l);guardian(g,l,v);basin(g,l)
   }),{y:1.43,range:.482})
   f.waterwork={x,y:mouth,z,jet:true,ground:level,key:19428+v,dx:v*.431,dz:Math.sqrt(1-.431**2)}
 }
}
