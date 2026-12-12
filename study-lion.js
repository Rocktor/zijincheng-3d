// 养心门. The crown, eyebrow tufts, ear folds, vertical whisker
// channels and the lower jaw have their own profiles on these two
// casts. Local +Z points south. See CREDITS.html#yangxinmen.
import {M,C,sides,TAU,mul,add,norm,cross} from './geometry.js'
import {gateUV} from './gate-inlay.js'
const {abs,min,max,cos,sin,PI,sqrt,exp,hypot}=Math
const inside=0x231813,ochre=0x996132,polish=0xde9b54,skin=0xa06f41
const surf=0x745232,bronze=0x785936,silk=0x8a6034
const points=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
export function smallHead(o){
 const {body,sweep:f,line:t,bead:b,lock,fine,high}=o
 const N=high?38:fine?27:16
 body([[-.399,-.143,.092,.091,.178],[-.326,-.102,.265,.371,.323],[-.237,-.099,.379,.416,.422],
   [-.046,-.045,.435,.459,.518],[.102,-.059,.459,.484,.495],[.31,-.039,.436,.482,.419],
   [.432,-.071,.341,.415,.31],[.517,-.062,.198,.318,.232],[.548,-.094,.036,.094,.105]],
   skin,N,high?4:fine?3:2)
 // A single sculpted forehead runs down between the eye sockets. The
 // front is pushed back into each orbit without adding white eyeballs.
 body([[-.147,.274,.06,.221,.154],[-.108,.282,.245,.388,.192],[-.058,.254,.344,.417,.224],
  [.027,.257,.378,.373,.258],[.114,.217,.368,.351,.281],[.222,.197,.354,.344,.31],
  [.331,.18,.353,.327,.284],[.412,.152,.299,.283,.232],[.473,.143,.177,.202,.226],
  [.49,.115,.027,.129,.103]],polish,N,high?5:fine?3:2,(x,y,z,a)=>{
   const k=abs(x),d=exp(-((k-.188)**2/.012+(y-.119)**2/.0064))
   const h=exp(-((k-.277)**2/.006+(y-.045)**2/.006))
   return [x,y+.027*h,z+max(0,cos(a))*(.043*h-.109*d)]
 })
 // Long lower jaw, a real small gap and tongue behind the canines.
 body([[-.392,.253,.091,.111,.126],[-.34,.341,.194,.248,.283],
   [-.287,.364,.251,.201,.169],[-.198,.324,.275,.157,.108],[-.084,.338,.279,.185,.164],
   [-.047,.36,.209,.16,.211]],inside,N,2,null,.492)
 body([[-.414,.389,.071,.118,.167],[-.394,.386,.158,.24,.239],[-.365,.394,.203,.266,.27],
   [-.31,.371,.217,.285,.292],[-.287,.372,.194,.234,.183]],skin,N,2,
   (x,y,z,a)=>[x,y+.106*sin(a)**2,z])
 f([[0,-.31,.345,.057,.029],[0,-.279,.421,.143,.035],[0,-.249,.532,.132,.029],
   [0,-.248,.591,.097,.027],[0,-.241,.601,.012,.013]],bronze,13,3,[0,1,0],.854)
 t([[0,-.257,.453],[0,-.219,.54],[0,-.229,.578]],.006,inside)
 f([[0,.194,.49,.051,.048],[0,.091,.549,.079,.066],[0,.045,.612,.093,.074],
   [0,.043,.68,.101,.082],[0,.019,.719,.088,.076],[0,-.033,.737,.028,.017]],surf,N*.5|0,3,[0,1,0])
 for(const side of sides){
   const mirror=k=>k.map(([x,...r])=>[side*x,...r])
   const F=(pts,c,n=high?13:9,up=[0,0,1])=>f(mirror(pts),c,n,fine?3:2,up)
   const T=(pts,r,c,n=high?7:5)=>t(mirror(pts),r,c,n,fine?3:2)
   const q=(x,y,z,...a)=>b(x*side,y,z,...a)
   const O=(x,y,z,a,b,c,r,j=side)=>lock([side*x,y,z],[a*side,b,c],r,j,skin,1,.969,.743)
   F([[.157,-.282,.455,.086,.069],[.246,-.19,.428,.101],[.327,-.044,.359,.106,.114],
      [.312,.063,.369,.114,.112],[.292,.178,.322,.089,.076],[.311,.248,.234,.023]],polish)
   // Temple contour and diminutive swept ear.
   F([[.303,.141,.356,.043],[.313,.214,.342,.067],[.341,.296,.319,.082],
      [.339,.36,.284,.063],[.313,.391,.256,.003]],skin)
   F([[.338,.232,.343,.016],[.375,.288,.343,.061,.032],[.384,.335,.334,.057,.028],
      [.374,.393,.311,.035,.025],[.339,.417,.301,.004]],polish)
   T([[.326,.342,.303],[.351,.366,.341],[.381,.353,.371],[.415,.291,.353],[.442,.301,.278]],.01,skin)
   // Tilted almond-shaped bronze eyes.
   F([[.067,.066,.563,.005],[.106,.078,.561,.047,.034],[.178,.104,.525,.066,.064],
      [.235,.138,.482,.063,.051],[.294,.174,.426,.023,.009]],inside,12)
   F([[.078,.066,.575,.005],[.131,.078,.557,.032,.039],[.191,.107,.528,.056,.062],
      [.244,.139,.487,.044,.057],[.272,.165,.458,.008]],0x563d28,16)
   F([[.061,.067,.577,.014],[.123,.047,.572,.017],[.194,.049,.543,.021],
      [.259,.082,.508,.024],[.298,.137,.456,.019],[.29,.174,.436,.01]],skin)
   T([[.079,.067,.576],[.165,.063,.574],[.222,.072,.541],[.265,.096,.509],[.286,.14,.48]],.007,ochre)
   // Three alternating turned locks rising in steps on either brow.
   F([[.011,.136,.565,.009],[.063,.117,.584,.04,.026],[.113,.158,.571,.067],
      [.192,.203,.534,.071],[.269,.218,.471,.076],[.302,.18,.423,.022]],bronze)
   for(const [x,y,z,r] of [[.115,.146,.602,.059],[.177,.188,.572,.067],[.253,.214,.522,.075]]){
     F([[x-.027,y-.016,z-.032,.012],[x,y,z,r],[x-.017,y+.034,z+.016,r*.88],
       [x-.035,y+.031,z+.011,.013]],bronze,11)
     O(x-.018,y+.019,z+.041,.284,.425,.78,r*.618)
     if(high)for(let i=0;i<7;i++){
       const u=PI*(i/6-.28)
       T([[x-.031,y+.042,z-.021],[x+r*cos(u)*.868,y+.017+r*sin(u)*.653,z+.025],
         [x+r*cos(u)*.658,y-.004+r*sin(u)*.65,z+.039],[x-.016,y+.017,z+.051]],.0028,i%2?surf:ochre,4)
     }
   }
   q(.043,.122,.592,.028,.029,.036,bronze,10)
   // Nose wings, sunken nares, upper curled lip and three fine fillets.
   q(.086,.031,.689,.077,.065,.058,skin,high?18:12)
   q(.085,.004,.738,.033,.027,.018,inside,11,.68)
   F([[.021,-.037,.754,.006],[.096,-.034,.745,.009],[.147,-.001,.716,.013],[.151,.044,.696,.009],
      [.112,.066,.714,.017],[.089,.034,.75,.012],[.111,.014,.748,.004]],skin)
   F([[.006,-.071,.678,.045,.047],[.089,-.063,.663,.056,.061],[.183,-.044,.631,.062,.045],
      [.276,-.024,.577,.039,.036],[.338,-.014,.464,.047,.045],[.332,-.04,.393,.016]],skin)
   F([[0,-.115,.722,.014],[.081,-.111,.719,.018],[.162,-.096,.675,.017],
      [.256,-.062,.603,.019],[.325,-.034,.496,.018],[.343,-.045,.426,.019],
      [.306,-.137,.469,.023],[.235,-.264,.583,.021],[.166,-.312,.661,.024],
      [.028,-.319,.675,.019],[0,-.319,.675,.018]],bronze,10)
   if(fine)for(let i=0;i<3;i++){
     const d=i*.018
     T([[0,-.102+d,.736],[.066,-.09+d,.729],[.122,-.078+d,.711],[.169,-.053+d,.681],
       [.246,-.05+d,.632],[.288,-.043+d*.33,.582],[.338,-.024,.448]],.0061,i===1?bronze:polish)
   }
   F([[.014,-.343,.638,.008],[.121,-.352,.641,.019],[.192,-.316,.622,.025],
      [.25,-.233,.55,.032],[.31,-.143,.472,.041],[.354,-.115,.332,.024]],skin)
   F([[.157,-.103,.661,.041],[.156,-.14,.683,.037],[.16,-.191,.666,.022],
     [.142,-.221,.648,.002]],0x7a532d,12)
   F([[.18,-.299,.636,.027],[.174,-.271,.644,.027],[.179,-.233,.63,.02],
      [.191,-.205,.61,.003]],bronze,11)
   if(fine){
     for(let k=0;k<3;k++){
       const d=.025+k*.043
       F([[d,-.099,.678-d*d,.022],[d,-.129,.684-d*d,.022,.019],[d,-.15,.679-d*d,.018,.012]],bronze,6)
       F([[d,-.312,.627,.023],[d,-.281,.633,.023,.018],[d,-.274,.624,.018,.012]],bronze,6)
     }
     for(let i=0;i<4;i++)q(.235+.023*i,-.11+.008*i,.6-.037*i,.024,.031,.021,skin,8)
   }
   F([[.098,-.339,.48,.034],[.099,-.431,.466,.031],[.148,-.519,.524,.034],
    [.149,-.571,.554,.027],[.103,-.635,.558,.006]],bronze)
   if(fine)T([[.084,-.385,.487],[.115,-.441,.507],[.143,-.536,.553],[.127,-.597,.572]],.008,skin)
 }
 studyMane(o)
}

// Eight locks grow back from the cheek on each side. Each reaches a
// small conical coil. Thin comb lines curve with the solid lock.
function studyMane({sweep:f,line:t,lock,high,fine}){
 const ridge=(p,n,r,dir,ratio=1)=>lock(p,n,r,dir,bronze,1,ratio,1.251)
 for(let v of sides){
   for(let j=0;j<8;j++){
     const u=j/7,phi=-1.378+u*2.408
     const x=.35+.092*cos(phi),y=.264*sin(phi)+.011,z=.289-.06*u
     const X=.422+.072*cos(phi),Y=.467*sin(phi)+.015,Z=.046+.157*u
     const q=t=>[v*(x+(X-x)*t+.042*sin(PI*t)),y+(Y-y)*t,z+(Z-z)*t]
     const r=.055+.022*cos(phi)
     const p=points(5,a=>[...q(a),r*(.651+.414*sin(PI*a*.775)),r*.772])
     f(p,bronze,high?13:fine?9:6,2,[v,.154,.49])
     if(fine){
       const N=high?12:5
       for(let i=0;i<N;i++){
         const b=(i/(N-1)-.5)*1.89
         t(points(6,a=>{
           let [x,y,z]=q(a),w=r*(.651+.414*sin(PI*a*.775)),h=w*sqrt(1-b*b)
           return [x+v*(.57*h-.16*w*b*sin(phi)),y+w*b*cos(phi)*.823,z+.641*h+w*b*.512*sin(phi)]
         }),high?.0021:.0031,i%2?surf:skin,4,1)
       }
     }
     ridge([v*X,Y,Z],[v*.878,sin(phi)*.538,.495],r*.846,v)
   }
 }
 // Staggered arcs on the crown. End the lowest row behind the jaw.
 for(let j=0;j<7;j++){
   const [y,w,d,n,h,start]=[
     [-.322,.369,.397,8,-.467,1.473],[-.158,.438,.492,10,-.281,1.437],
     [.023,.457,.52,10,-.024,1.414],[.196,.452,.486,10,.331,1.28],
     [.357,.405,.392,10,.58,.745],[.447,.294,.34,9,.778,.009],
     [.514,.151,.189,5,.968,.031]][j]
   for(let k=0;k<n;k++){
     const a=start+(TAU-2*start)*(k+(j%2?.271:.622))/n
     const ca=cos(a),sa=sin(a)
     const p=[w*sa,y+.007*cos(13*j+4*k),-.067+d*ca]
     const N=norm([sa,h/sqrt(1-h*h),ca])
     const u=norm(cross(abs(N[1])>.85?[0,0,-1]:[0,1,0],N))
     const v=cross(N,u),r=.114+.008*sin(4*j+5*k)
     const hair=t=>add(p,add(mul(v,(t-1)*.139),add(mul(N,-.03+.051*t),mul(u,.049*(t-1)))))
     if(fine||j>2)f(points(4,t=>[...hair(t),r*(.97+.11*t),r*.671]),silk,9,1,N)
     ridge(add(p,mul(N,.043)),N,r*(fine?.702:.87),sa>0?1:-1)
     if(high)for(let i=-4;i<=4;i++){
       const d=.199*i
       t(points(5,t=>add(hair(t),add(mul(u,d*r*(.72+.28*t)),mul(N,r*.68*sqrt(1-d*d))))),.002,i%2?surf:skin,4,1)
     }
   }
 }
 ridge([0,.547,-.066],[0,1,0],.117,-1)
}
// Embossed collar at the base of the neck, one hollow bell on the
// centre line. The side tassels are cast against the shoulders.
export function smallCollar(o){
 const {g,s,sweep:f,line:t,bead:b,loop,lock,high,fine,grid}=o
 const band=(a,q,h=0)=>{
   const ca=cos(a),sa=sin(a),u=Math.acos(max(-1,min(1,ca)))
   const wide=.678+.1*exp(-(((u-.963)/.248)**2))-.035*q+h
   return [sa*wide,1.37-.248*ca-.263*max(0,-ca)+q*.061,.022+ca*(.858-.047*q-.117*max(0,-ca)+h)]
 }
 // Rounded mantle under the sloped strap. At the nape the curve
 // meets the hair roots. Both edges are let into the cast shoulder.
 grid(skin,high?64:fine?44:22,high?12:7,(u,v)=>{
    const a=u*TAU,d=band(a,0,-.026),w=sin(PI*v)
    const y=1.618+.144*max(0,-cos(a)),h=v*v*(3-2*v)
    const r=.674+.064*max(0,cos(a))
    return [d[0]*(1-r*h*.71+.087*w),d[1]-.153+(y+.153-d[1])*v,
      d[2]*(1-.353*h+.087*w)+.167*h]
 })
 for(let a of sides){
   f(points(58,u=>[...band(TAU*u,a,.012),.013]),skin,6,1)
   t(points(58,u=>band(TAU*u,a*.883,.019)),.005,bronze,5,1)
 }
 // Wrap the surviving ornament around the band in short segments.
 const count=fine?96:48
 for(let j=0;j<count;j++){
   const at=(k,d)=>mul(band(TAU*k/count,d,.012),s)
   const u=8*j/count%1,U=u+8/count
   const normal=[sin(TAU*(j+.5)/count),.211,cos(TAU*(j+.5)/count)]
   g.quad(at(j,1),at(j+1,1),at(j+1,-1),at(j,-1),C.white,M.chased,
     [...gateUV('wrist',u,0),...gateUV('wrist',U,1)],.851,normal)
 }
 for(let v of sides){
   for(let j=1;j<=3;j++){
     const a=.8*j*v,z=band(a,0,.028)
     const n=norm([sin(a),.36,cos(a)])
     lock(z,n,.062,v,bronze,1,.94,.689)
   }
   const [x,y,z]=band(1.039*v,-.37,.008)
   const at=(u,k,d)=>[x+v*(.061*k+.041*d-.532*u),y-.233*k,z+.009*k+.883*u+.022*d]
   f([[...at(0,0,0),.037,.024],[...at(0,.263,0),.086,.053],[...at(0,.584,0),.063,.039],[...at(0,1,0),.004]],bronze,13,3,[v,.048,.56])
   for(let j=-4;j<=4;j++){
     t(points(5,u=>at(j*.019*(1-u),u,sin(PI*u)*.972)),.0042,j%2?polish:skin,4,1)
   }
   // Parallel grooves behind the high-lit round shoulder.
   for(let j=0;j<3;j++){
     let h=.072*j
     t([[v*.651,1.198-h,.182],[v*.654,1.135-h,.125],[v*.621,1.07-h,.015],
       [v*.528,.969-h,-.126]],.011,j===1?ochre:bronze,6,2)
   }
 }
 const [x,y,z]=band(0,-.07,.056)
 loop([x,y-.061,z],[1,0,0],[0,1,0],.034,.066,.011,bronze)
 b(x,y+.029,z,.089,.058,.044,bronze,12)
 for(let v of sides){
   b(x+v*.042,y+.047,z+.031,.021,.015,.019,skin,8)
   f([[v*.086,y+.024,z,.01],[v*.063,y+.078,z+.017,.029],[v*.011,y+.049,z+.043,.012]],skin,8,3)
 }
 const Y=y-.211,Z=z+.023
 g.lathe(x*s,Y*s,Z*s,[[-.127,.015],[-.104,.069],[-.062,.105],[-.015,.118],[-.008,.124],
   [.002,.124],[.004,.115],[.036,.109],[.073,.089],[.099,.052],[.101,.024],[.119,.021]].map(([a,b])=>[a*s,b*s]),bronze,M.gilded,high?32:20)
 loop([x,Y-.018,Z],[1,0,0],[0,0,1],.119,.119,.006,skin,26)
 if(fine){
   const at=(a,r,h)=>[x+sin(a)*r,Y+h,Z+cos(a)*r]
   for(let j=0;j<10;j++){
     const a=j*TAU/10
     t([at(a-.28,.112,.031),at(a,.104,.06),at(a+.28,.112,.031)],.005,skin)
     b(...at(a,.108,.042),.009,.009,.009,ochre,6)
   }
   loop([0,Y-.046,Z+.11],[1,0,0],[0,1,0],.013,.01,.004,inside,12)
   t([[0,Y-.057,Z+.108],[0,Y-.099,Z+.081],[0,Y-.129,Z+.039]],.006,inside)
 }
}

// Fabric strip ends lie against the sphere. Crossed diagonal ribs
// produce the slanting lattice around the ball below the raised paw.
export function wovenBall(o){
 const {sweep:f,bead:b,line:t,body,fine,high,loop}=o
 const X=-.446,Y=.239,Z=.941,R=.239
 b(X,Y,Z,R,R,R,bronze,high?30:fine?22:12)
 const at=(a,h,r)=>[X+sin(a)*cos(h)*r,Y+sin(h)*r,Z+cos(a)*cos(h)*r]
 if(fine){
   const n=11
   for(let j=0;j<n;j++){
     for(let v of sides)t(points(high?31:20,u=>{
       const h=2.497*(u-.5)
       return at(j*TAU/n+v*h*.893,h,R+.0035+.002*cos(20*h)*v)
     }),.0064,skin,5,1,.77)
     for(let k=-4;k<=4;k++){
       const h=k*PI/(n*.893),a=TAU*(j+(k%2?.5:0))/n
       b(...at(a,h,.249),.0085,.0085,.0085,polish,high?7:5)
       if(!high||cos(a)<-.49)continue
       const p=at(a,h,R+.003),x=[cos(a),0,-sin(a)],y=cross(norm(add(p,[-X,-Y,-Z])),x)
       loop(p,x,y,.024,.024,.0038,skin,10)
     }
   }
 }
 for(let k of sides){
   const direction=[k,0,0]
   loop([X+k*.229,Y-.031,Z],direction,[0,1,0],.042,.036,.013,surf,11)
   for(let j=-3;j<=3;j++){
     const a=j*.015
     f([[X+k*.224,Y-.041,Z+a*.64,.009],[X+k*.269,Y-.039,Z+.037+a,.014],
       [X+k*.299,Y-.108,Z+.107+a*1.32,.013],[X+k*.314,Y-.136,Z+.166+a*.75,.009],
       [X+k*.337,Y-.106,Z+.201+a*.25,.002]],j%2?skin:ochre,5,2)
   }
 }
}
