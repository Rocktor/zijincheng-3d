// Bronze tripod on the central path facing Tianyi Gate. The loading
// proxy and detailed casting use the same axis and principal sections.
// Height fits the view from the gate. No measured section is known.
import {M,C,sides,TAU,norm,lerp} from './geometry.js'
import {sculpt} from './ceramic.js'
const {cos,sin,PI,sqrt,hypot,abs,pow,max,min}=Math
const B=M.bronze,brass=0x74674b,dark=0x2e3632,gray=0x54524c,deep=0x363c39
const old=0x544f44,green=0x414942,patina=0x686858,polish=0x927b4c
const R=.476,Z=13.41,base=.107
function roof(g,l,y,r,h,top){
 const n=l>2?72:l>1?48:l?32:18
 const N=top?48:54
 const end=top?.182:r*.442
 const section=t=>[
    .11+(h-.135)*(.154*t+.846*t**2.36),r-(r-end)*t
 ]
 const topSteps=l?11:3
 const profile=[[0,r*.501],[.045,r*.661],[.05,r*.781],[.079,r*.883],[.097,r*.979],
    ...Array.from({length:topSteps+1},(_,i)=>section(i/topSteps)),
    [h-.024,end+.009],[h-.011,end+.016],[h,end+.016],[h,0]]
 g.lathe(0,y,0,l?profile:[[0,r*.494],[.085,r*.957],[.109,r],section(.514),[h,end],[h,0]],old,B,n)
 if(!l)return
 for(let i=0;i<N;i++)g.at(0,y,0,i*TAU/N,()=>{
    const path=[]
    for(let j=0;j<=9;j++){
       const [Y,Z]=section(j/9)
       path.push([0,Y+.003,Z])
    }
    if(l>1){
      g.line(path,.014,patina,B,6)
      g.rod([0,.029,r*.582],[0,.083,r*.953],.013,gray,B,6,.017)
      g.rod([0,.109,r*.979],[0,.108,r*1.026],.018,old,B,8,.016)
      g.oval(0,.109,r*1.027,.012,.012,.005,brass,B,6)
      if(l>2){
         const m=r*PI/N
         g.tri([0,.082,r+.003],[m,.057,r+.009],[m*2,.09,r-.005],gray,B)
         g.rod([0,.09,r+.011],[m,.055,r+.011],.0051,patina,B,5)
         g.rod([m,.055,r+.011],[m*1.97,.09,r+.004],.0051,patina,B,5)
      }
    }
    if(!(i%3)){
      const X=top?.308:.417
      g.box(0,-.114,X,.062,.046,.065,deep,B)
      g.box(0,-.078,X+.017,.091,.041,.112,old,B)
      g.box(0,-.041,X+.036,.121,.049,.122,gray,B)
      g.box(0,-.008,X+.061,.064,.061,.153,patina,B)
      if(l>1)for(let s of sides){
        g.rod([0,-.112,X],[s*.071,-.034,X+.087],.018,gray,B,5)
        g.box(s*.051,-.04,X+.057,.027,.061,.051,patina,B)
      }
    }
 })
}
function topknot(g,l){
 const n=l>1?48:l?24:12
 const Z=3.583
 const base=[[0,.175],[.017,.18],[.038,.17],[.051,.146],[.078,.087],[.111,.076],
   [.124,.099],[.134,.108],[.161,.101],[.175,.119],[.217,.137],[.269,.146],
   [.332,.148],[.391,.133],[.422,.108],[.451,.067],[.462,0]]
 g.lathe(0,Z,0,l?base:[[0,.177],[.088,.076],[.229,.137],[.353,.148],[.448,.071],[.46,0]],gray,B,n)
 if(l>1)for(let j=0;j<12;j++)g.at(0,Z,0,j*PI/6,()=>{
   const {sweep:f,thread:t}=sculpt(g,1,l,B)
   f([[0,.107,.082,.014],[0,.151,.102,.031],[0,.183,.127,.019],[0,.24,.139,.002]],patina,7,2)
   t(base.slice(9).map(([y,r])=>[0,y,r]),.0038,old,.133,4,1)
   f([[0,.015,.169,.018],[0,.041,.162,.037],[0,.057,.124,.026],[0,.062,.116,.003]],patina,7,2)
 })
}
// Both ears are bent cast straps. Form the return and the rectangular
// perforation out of the same sections so they stay open from the side.
function ear(g,l,v){
 const spine=[
    [.428,1.847,.076],[.514,1.873,.082],[.588,1.966,.096],
    [.612,2.061,.098],[.593,2.139,.096],[.562,2.226,.096],
    [.548,2.306,.102],[.567,2.379,.109],[.605,2.432,.126],
    [.671,2.471,.137],[.751,2.49,.144]
 ]
 const at=(i,j)=>spine[min(10,max(0,i))][j]
 function evalAt(t,j){
   const i=Math.floor(t),a=at(i-1,j),b=at(i,j),c=at(i+1,j),d=at(i+2,j),u=t-i
   return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
 }
 const p=(u,w=0,s=1)=>{
   const t=u*10,X=evalAt(t,0),Y=evalAt(t,1)
   const dx=evalAt(t+.017,0)-evalAt(t-.017,0),dy=evalAt(t+.017,1)-evalAt(t-.017,1)
   const a=s*(.036+.012*Math.max(0,u*4-3))/Math.max(.000001,hypot(dx,dy))
   return [v*(X+dy*a),Y-dx*a,w*evalAt(t,2)]
 }
 const n=l>1?40:l?20:10
 for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,cut=a>=.3&&b<=.6
   for(let s of sides){
     // Two cheek faces and the curved plane facing outwards.
     g.quad(p(a,s,-1),p(b,s,-1),p(b,s),p(a,s),deep,B)
     if(cut){
       for(let j of sides)g.quad(p(a,j,s),p(b,j,s),p(b,.194*j,s),p(a,.194*j,s),old,B)
       g.quad(p(a,.194*s,-1),p(b,.194*s,-1),p(b,.194*s,1),p(a,.194*s,1),dark,B)
     }else g.quad(p(a,-1,s),p(b,-1,s),p(b,1,s),p(a,1,s),old,B)
     if(l>1){
       for(let k of [.67,.866])g.rod(p(a,k*s),p(b,k*s),.0067,k>.8?patina:gray,B,5)
       for(let k of [-.791,.791])g.rod(p(a,s,k),p(b,s,k),.0037,patina,B,5)
       if(cut)g.rod(p(a,s*.252),p(b,s*.252),.0069,brass,B,6)
     }
   }
 }
 for(let [u,k] of [[0,1],[.3,.194],[.6,.194],[1,1]]){
    g.quad(p(u,-k,-1),p(u,k,-1),p(u,k),p(u,-k),u>0&&u<1?dark:patina,B)
    if(l>1)g.rod(p(u,-min(1,k*1.43)),p(u,min(1,k*1.43)),.0069,brass,B,6)
 }
 // Stub joining the rim to the bent handle.
 g.box(v*.51,2.237,0,.14,.038,.159,green,B)
 if(l<2)return
 for(let s of sides)for(let i=0;i<6;i++){
    const end=.01+.164*i
    const path=[[0,-.728],[0,.624],[.91,.624],[.91,-.536],[.29,-.536],[.29,.155],[.668,.155],[.668,-.122]]
    const P=([t,k])=>p(end+t*.164,s,k)
    g.line(path.map(P),.0058,patina,B,5)
 }
 // Small chasework above and below the slot.
 for(let y of [.181,.713]){
   for(let s of sides){
     const f=(x,d,h=1.07)=>p(y+d,s*x,h)
     g.line([f(.02,.003),f(.22,.026),f(.374,.061),f(.429,.008),f(.567,-.028)],.0081,brass,B,6)
     g.line([f(.04,-.051),f(.296,-.02),f(.386,-.047),f(.475,-.077)],.0064,patina,B,5)
     g.oval(...f(.149,.017),.009,.008,.011,polish,B,7)
   }
 }
}
function basin(g,l){
 const n=l>2?96:l>1?60:l?36:16
 const shape=[[1.396,0],[1.414,.229],[1.458,.329],[1.533,.413],
   [1.583,.443],[1.662,.475],[1.756,.494],[1.829,.491],[1.924,.472],[1.977,.432],
   [1.986,.425],[1.994,.45],[2.016,.45],[2.019,.404],[2.124,.406],
   [2.128,.473],[2.148,.491],[2.171,.49],[2.18,.481],[2.263,.48],
   [2.269,.491],[2.285,.484],[2.302,.457],[2.306,.392],[2.215,.394],[1.938,.385],[1.888,0]]
 g.lathe(0,0,0,l?shape:[[1.396,0],[1.483,.363],[1.592,.441],[1.75,.493],[1.858,.489],
   [2.022,.424],[2.216,.476],[2.235,.507],[2.305,.506],[2.306,0]],gray,B,n)
 for(let v of sides)ear(g,l,v)
 if(!l)return
 // The studs in the recessed neck and the key fret on its rim are
 // distinct bands. Continue each lattice around the complete vessel.
 for(let i=0;i<18;i++)g.at(0,0,0,i*TAU/18,()=>{
   g.rod([0,2.073,.405],[0,2.073,.435],.046,deep,B,l>1?12:6,.041)
   g.oval(0,2.073,.439,.037,.037,.036,patina,B,l>1?10:6)
 })
 if(l>1)for(let i=0;i<26;i++)g.at(0,0,0,i*TAU/26,()=>{
   const pts=[[0,0],[0,1],[1,1],[1,0],[.236,0],[.236,.657],[.748,.657],[.748,.337],[.503,.337]]
   const p=([x,y])=>[sin((x-.5)*TAU/26)*.485,2.182+.081*y,cos((x-.5)*TAU/26)*.485]
   // Flat-topped raised bronze rather than an image band.
   for(let j=1;j<pts.length;j++){
      const a=p(pts[j-1]),b=p(pts[j])
      g.rod(a,b,.0072,patina,B,4)
   }
 })
 // Each large breaking crest runs across a quarter of the belly.
 // Angles follow the changing radius. Even at the sides the small
 // ribs remain seated on the metal, inside each receding shoulder.
 const {thread:t,sweep:f}=sculpt(g,1,l,B)
 const ring=(a,y,h=.008)=>{
    let i=2
    while(i<10&&shape[i][0]<y)i++
    const [u,r]=shape[i-1],[v,s]=shape[i]
    const q=r+(s-r)*(y-u)/(v-u)+h
    return [q*sin(a),y,q*cos(a)]
 }
 const stripe=(path,w,h,c,d=1)=>{
    const pts=path.map(([a,y,k=1])=>[...ring(a,y,h),w*k])
    f(pts,c,l===3?6:5,d)
 }
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   const wave=(x,k)=>1.661+.0258*k+.024*cos(16*x)+.0135*cos(8*x)+.008*sin(24*x+.72)+.012*cos(4*x)
   const count=l===3?80:l===2?48:24
   for(let k=0;k<=(l>1?3:1);k++){
     const q=l===1?k*3:k
     const u=Array.from({length:count+1},(_,j)=>{
        const a=(j/count-.5)*PI*.5
        return [a,wave(a,q)]
     })
     stripe(u,.0097,.0061,k%2?old:patina)
   }
   // Foam around the tall heads. A low ridge climbs from each shoulder
   // and separates into two backwards curls.
   for(let s of sides){
      const line=(pts,x=0,y=0,k=1)=>pts.map(([a,b,v])=>[s*(a*k+x),b+y,v])
      const top=[[0,1.901],[.069,1.939],[.194,1.956],[.299,1.94],[.382,1.913],
        [.512,1.902],[.569,1.877],[.579,1.846],[.55,1.812],[.475,1.803],
        [.422,1.823],[.438,1.85],[.487,1.855],[.519,1.84,.44],[.497,1.831,.17]]
      stripe(line(top),.015,.008,gray,l>1?2:1)
      if(l<2)continue
      stripe(line(top,.002,.003),.0043,.0218,patina,2)
      const edge=[[0,1.872,.18],[.091,1.921],[.217,1.931],[.293,1.915],
          [.337,1.891],[.439,1.88],[.479,1.874,.22]]
      stripe(line(edge),.007,.009,patina,2)
      const coil=[[.068,1.898,.16],[.122,1.893],[.173,1.872],[.185,1.841],
       [.153,1.811],[.089,1.803],[.031,1.825],[.045,1.853],[.092,1.865],[.132,1.846],[.104,1.834,.2]]
      stripe(line(coil),.013,.009,green,2)
      const foam=[[0,1.787,.337],[.064,1.78],[.179,1.79],[.258,1.847],
        [.313,1.855],[.369,1.835],[.341,1.811],[.296,1.814,.28]]
      stripe(line(foam),.0094,.006,patina,2)
      const gap=[[.381,1.794,.087],[.481,1.777],[.59,1.795],[.665,1.85],
        [.746,1.878],[.788,1.879]]
      stripe(line(gap),.0083,.008,gray,2)
      if(l===3){
        stripe(line(coil,0,.004),.0036,.0198,patina,2)
        stripe(line(gap,.003,-.019),.0044,.008,patina,2)
        for(const [x,y,z] of [[.216,1.874,.008],[.302,1.886,.011],[.626,1.875,.009],[.37,1.78,.006],[.738,1.829,.011]]){
          g.oval(...ring(x*s,y,.009),z,z,z,patina,B,7)
        }
      }
   }
   // Between the legs the lower lappets fold inward under the band.
   if(l>1)for(let i=-2;i<2;i++){
      const a=(i+.5)*PI*.125
      for(let s of sides){
        const p=[[.002,1.512,.24],[.043,1.536],[.116,1.542],[.168,1.572],
        [.135,1.601],[.071,1.604],[.046,1.582],[.096,1.567],[.117,1.583,.25]]
        stripe(p.map(([x,y,k])=>[a+x*s,y,k]),.008,.006,gray,l===3?2:1)
      }
   }
 })
}
// A low stone disk supports a pierced bronze foot. Each aperture has
// a lobed soffit, brackets at the lower corners and a shadowed reveal.
// The number of repeats at the rear remains an estimate.
function stand(g,l){
 const n=l===3?96:l===2?60:l?36:16
 const S=M.marble
 const form=l?[[0,.708],[.048,.714],[.058,.709],[.098,.709],[.113,.691],
   [.116,.515],[.116,0]]:[[0,.71],[.113,.698],[.113,0]]
 g.lathe(0,0,0,form,0xd1c6aa,S,n)
 g.lathe(0,0,0,l?[[.115,0],[.115,.622],[.124,.657],[.14,.659],
   [.159,.644],[.193,.639],[.204,.652],[.224,.625],[.223,.426],[.166,.338],[.155,0]]:
   [[.115,.651],[.214,.637],[.223,0]],old,B,n)
 const pedestal=l?[[.495,0],[.495,.59],[.488,.645],[.498,.66],[.522,.662],[.533,.666],
   [.552,.666],[.571,.631],[.613,.583],[.646,.549],[.671,.513],[.688,.519],
   [.703,.536],[.74,.536],[.752,.519],[.774,.513],[.858,.579],[.871,.582],
   [.889,.58],[.895,.598],[.911,.616],[.943,.622],[.991,.621],[1.003,.634],
   [1.026,.636],[1.039,.615],[1.042,.57],[1.033,.544],[1.019,.517],[1.012,0]]:
   [[.484,0],[.484,.663],[.547,.66],[.674,.515],[.764,.515],[.882,.593],
   [1.027,.626],[1.04,.604],[1.012,0]]
 g.lathe(0,0,0,pedestal,green,B,n)
 const {sweep:f,thread:t,scroll:c}=sculpt(g,1,l,B)
 const k=6
 for(let i=0;i<k;i++)g.at(0,0,0,i*TAU/k+PI/k,()=>{
   // The thin webs widen at both ends into a carved spandrel.
   if(!l){g.box(0,.21,.574,.248,.29,.111,old,B);return}
   const corners=[[.198,.211],[.179,.236],[.127,.248],[.101,.273],[.123,.302],
     [.077,.32],[.075,.358],[.102,.382],[.118,.425],[.153,.444],[.232,.431],
     [.266,.451],[.282,.473],[PI/k,.442]]
   const edge=(a,y,h=.631)=>[sin(a)*h,y,cos(a)*h]
   const web=(u,b,h)=>{
      const [a,y]=corners[u]
      return edge(a*b,y,h+(y-.25)*.096)
   }
   for(const v of sides){
     for(let b=1;b<corners.length;b++){
       const a=b-1
       const [X,Y]=corners[a],[U,V]=corners[b]
       for(let h of [.61,.504]){
         const p=web(a,v,h),q=web(b,v,h)
         const side=h>.6?1:-1
         if(b<10)g.quad(edge(0,Y,h+(Y-.25)*.096),p,q,edge(0,V,h+(V-.25)*.096),
            old,B,undefined,.927,[side*sin(v*(X+U)*.21),-.093*side,side*cos((X+U)*.21)])
         if(b>9)g.quad(p,q,edge(U*v,.509,h+.025),edge(X*v,.509,h+.025),gray,B,undefined,.969,[v*side*sin((X+U)/2),0,side*cos((X+U)/2)])
       }
       g.quad(web(a,v,.61),web(b,v,.61),web(b,v,.504),web(a,v,.504),dark,B)
     }
     for(const h of [.61,.504]){
       const a=corners[9][0]*v,b=corners[9][1],z=h+(b-.25)*.096
       g.quad(edge(0,b,z),edge(a,b,z),edge(a,.509,h+.025),edge(0,.509,h+.025),old,B,
         undefined,.928,[0,-.08,h>.6?1:-1])
     }
     if(l>1){
       const p=corners.map((a,i)=>web(i,v,.615))
       t(p,.01,patina,.922,6,2)
       t(p.slice(8).map(([x,y,z])=>[x,y+.019,z]),.0052,old,.47,5,1)
       c(v*.041,.263,.628,.033,v,.008,patina,1.28,-v)
       c(v*.058,.466,.653,.032,v,.008,patina,.365,v)
       t([[0,.328,.632],[.028*v,.352,.635],[.02*v,.392,.639],[.058*v,.419,.633],
         [.051*v,.445,.644],[.022*v,.451,.651]],.008,patina,.27,5,2)
     }
   }
   if(l>1){
     for(let j=0;j<3;j++)g.oval(0,.467-j*.032,.649-j*.006,.029-.005*j,.02,.014,gray,B,9)
   }
 })
 if(l<2)return
 for(let j=0;j<30;j++)g.at(0,0,0,j*TAU/30,()=>{
    const blades=[
      [[0,.69,.532,.006],[0,.649,.558,.043,.019],[0,.603,.599,.061,.023],
       [0,.566,.64,.053,.016],[0,.556,.655,.009]],
      [[0,.756,.526,.014],[0,.78,.547,.047,.018],[0,.828,.581,.06,.026],
       [0,.875,.588,.038,.014],[0,.888,.589,.004]]
    ]
    for(const blade of blades){
       f(blade,j%5?gray:old,7,l===3?3:2)
       const v=blade.map(([x,y,z])=>[x,y,z+.023])
       if(l===3){
         t(v,.0047,patina,.259,5,2)
         for(let s of sides)t(v.map(([x,y,z],k)=>[s*.039*sin(k*PI/4),y,z-.008]),.004,green,.24,4,2)
       }
    }
    g.oval(0,.72,.537,.021,.014,.012,patina,B,7)
    g.oval(0,.959,.623,.015,.017,.011,brass,B,8)
    if(l>2){
       for(let s of sides){
          const b=a=>[a*s,.959,.624-a*a*.71]
          t([b(.023),[s*.044,.936,.625],[s*.065,.94,.623],[s*.052,.961,.624],b(.04)],.0048,patina,.553,5,2)
       }
    }
 })
 // Rock peaks and pierced tips rise from the cast tray between the feet.
 for(let j=0;j<3;j++)g.at(0,0,0,TAU*(j+.5)/3,()=>{
   for(let i=-4;i<=4;i++){
     const x=i*.071,y=1.019,z=.253+.074*sin(3.645*i+j*.673)
     const h=.214-.036*abs(i)+.025*sin(1.83*i)
     f([[x,y,z,.077,.124],[x+.018,y+h*.42,z-.024,.073,.092],
       [x-.012,y+h*.77,z+.007,.046,.063],[x+.029,y+h,z,.012,.024],
       [x+.032,y+h+.01,z,.003]],i%2?deep:old,8,2)
     if(l===3)for(let v of sides)t([[x+v*.066,1.027,z+.076],[x+v*.041,y+h*.439,z+.08],
      [x+v*.023,y+h*.542,z+.059],[x+v*.037,y+h*.721,z+.039]],.005,patina,.58,5,2)
   }
   for(let m=-2;m<=2;m++)g.at(0,0,0,.294*m,()=>{
      const q=.025+.011*cos(m*2.77)
      c(.031,1.057,.438,q,1,.012,gray,.272,1)
      f([[-.096,1.018,.373,.046],[-.029,1.069,.423,.036],
        [.031,1.041,.46,.024],[.097,1.031,.463,.015]],old,6,2)
   })
 })
}
function lionFoot(g,l){
 const {sweep:f,bead:o,thread:t,scroll:c}=sculpt(g,1,l,B)
 const n=l>2?10:l>1?8:6
 // A vase-like bronze shoe narrows under the animal mask.
 g.lathe(0,1.021,.379, l?[[0,.088],[.018,.092],[.035,.103],[.119,.132],
    [.135,.141],[.147,.141],[.17,.093],[.18,.087],[.206,.081],[.228,.093],
    [.244,.111],[.255,.119],[.279,.107],[.322,.107],[.38,.084],[.406,.066]]:
    [[0,.089],[.135,.136],[.187,.079],[.256,.112],[.39,.092]],gray,B,l>1?32:12)
 o(0,1.514,.433,.128,.139,.104,green,n)
 if(!l)return
 for(let j=-1;j<=1;j++)o(.051*j,1.257,.473-.012*abs(j),.029,.015,.018,old,n)
 for(let s of sides){
   f([[.045*s,1.606,.431,.052],[.095*s,1.621,.412,.049],
      [.141*s,1.607,.454,.043],[.144*s,1.625,.49,.013]],gray,7,2)
   o(.059*s,1.543,.51,.042,.04,.028,deep,n)
   o(.053*s,1.544,.532,.022,.023,.014,brass,n)
   o(.051*s,1.542,.545,.011,.012,.006,dark,6)
   f([[.003*s,1.588,.533,.017],[.041*s,1.571,.544,.021],
      [.083*s,1.577,.519,.018],[.117*s,1.596,.471,.007]],patina,7,2)
   o(.043*s,1.479,.521,.049,.033,.039,patina,n)
   if(l<2)continue
   // Individual curls, muzzle and nose.
   for(let j=0;j<6;j++){
     const a=(j-2.5)*.467,x=s*(.127*cos(a)),y=1.51+.153*sin(a),z=.452-.029*sin(a)
     o(x,y,z,.041,.042,.047,gray,n)
     c(x,y,z+.041,.034,1,.0072,patina,.162,s)
   }
   o(.025*s,1.504,.576,.009,.008,.006,dark,n)
   for(let j=0;j<3;j++)t([[s*.038,1.483+j*.011,.547],[s*.065,1.469+j*.011,.553],
     [s*.094,1.469+j*.013,.528],[s*.125,1.48+j*.021,.476]],.0049,brass,.381,4,1)
   f([[.056*s,1.46,.539,.009],[.053*s,1.447,.542,.007],[.05*s,1.426,.543,.002]],polish,7,1)
   c(.056*s,1.396,.512,.029,1,.0067,brass,.519,s)
 }
 o(0,1.52,.54,.029,.06,.023,old,n)
 o(0,1.505,.557,.049,.021,.027,gray,n)
 o(0,1.431,.512,.064,.023,.039,dark,n)
 o(0,1.41,.495,.072,.032,.049,old,n)
 if(l>1)for(let j=-1;j<=1;j++){
   t([[j*.014,1.42,.546],[j*.019,1.381,.536],[j*.014,1.36,.509],
     [j*.018,1.336,.462],[j*.029,1.29,.426]],.01,patina,.13,6,2)
 }
}
// A pair of tiny dragons turns toward the pearl over each opening.
// The tails curl away from the hot centre. Leave an actual aperture
// between the two serpentine contours, including in the distant model.
function dragons(g,l){
 const {sweep:f,thread:t,scroll:c,bead:o}=sculpt(g,1,l,B)
 const r=.412
 const curve=(x,h=0)=>sqrt(max(.002,r*r-x*x))+h
 o(0,.344,.429,.024,.026,.024,brass,l>1?11:6)
 const n=l>2?8:6
 if(l>1)for(let j=0;j<12;j++){
   const a=j*PI/6
   const loc=(v,b)=>[v*cos(a+b),.344+v*sin(a+b),.424]
   t([loc(.024,0),loc(.03,.045),loc(.043,.225)],.0038,patina,.24,4,1)
 }
 for(let s of sides){
   const pt=(x,y,h=.012,w)=>[x*s,y,curve(x,h),w]
   const body=[[.096,.326,.025,.017],[.129,.307,.029,.022],[.141,.283,.023,.023],
     [.123,.267,.026,.023],[.095,.253,.021,.024],[.102,.222,.024,.022],
     [.128,.197,.029,.021],[.13,.169,.024,.021],[.096,.143,.024,.017],
     [.103,.112,.021,.017],[.129,.094,.021,.015],[.127,.058,.019,.011],[.139,.037,.018,.003]]
   f(body.map(a=>pt(...a)),gray,n,l>1?2:1)
   f([pt(.113,.327,.027,.023),pt(.088,.336,.036,.026),pt(.063,.334,.042,.015),
     pt(.045,.321,.041,.012)],patina,n,2)
   if(!l)continue
   f([pt(.101,.326,.04,.017),pt(.082,.31,.032,.009),pt(.056,.304,.035,.005)],patina,6,2)
   o(...pt(.079,.341,.058).slice(0,3),.008,.009,.007,brass,n)
   o(...pt(.077,.341,.064).slice(0,3),.004,.005,.004,dark,5)
   for(let i=0;i<3;i++){
     const y=.339+i*.009
     t([pt(.09,y,.047),pt(.115,y+.011,.042),
       pt(.137,y-.003,.049),pt(.166,y+.012,.038)],.005,brass,.211,5,1)
   }
   for(let i=-2;i<3;i++){
     const x=i*.009
     t([pt(.127,.083,.027),pt(.134+x,.046,.026),pt(.141+x*1.9,.018,.021)],.0054,patina,.367,5,1)
   }
   const joints=[[.093,.27,-1],[.123,.23,1],[.129,.164,1],[.112,.106,-1]]
   for(let i=0;i<(l>2?4:2);i++){
      const [x,y,d]=joints[i],X=x+d*(d<0?.022:.039)
      t([pt(x,y,.034),pt(x+.014*d,y+.018,.043),pt(X,y+.009,.031),
        pt(X-.002*d,y+.024,.041)],.0069,patina,.722,6,1)
      for(let j=-1;j<=1;j++)t([pt(X,y+.022,.041),pt(X+j*.012,y+.029,.041),
         pt(X+j*.011,y+.037,.044)],.0029,brass,.08,4,1)
   }
   if(l<2)continue
   t([pt(.052,.32,.048),pt(.061,.295,.043),pt(.046,.283,.031),
      pt(.028,.296,.034),pt(.036,.319,.029)],.0029,brass,.294,4,2)
   t([pt(.081,.349,.05),pt(.102,.368,.041),pt(.143,.374,.044),
     pt(.16,.388,.036)],.0051,patina,.26,4,1)
   for(let i=1;i<body.length-1;i++){
      const [x,y,z,w]=body[i]
      const a=body[i-1],b=body[i+1],angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      const U=sin(angle),V=-cos(angle)
      const pos=(v,t,d,r)=>pt(x+w*(v*U+t*V),y+w*(v*V-t*U),z+w*d,r)
      f([pos(.55,0,.483,.007),pos(1.02,.062,.166,.006),pos(1.423,.54,0,.0008)],brass,4,1)
      if(l>2)for(let j=0;j<2;j++)t([pos(-.78,.515*j,.695),
          pos(0,.515*j+.327,1.001),pos(.681,.515*j,.797)],.0029,patina,.36,4,1)
   }
   // Clouds fill the corners, with open space left between the scrolls.
   for(let j=0;j<6;j++){
      const x=.162+.004*(j%2),y=.063+j*.054
      c(s*x,y,curve(x,.012),.017,1,.0042,brass,.362,s*(j%2?1:-1))
      t([pt(x-.011,y+.006,.014),pt(x-.02,y+.022,.023),
         pt(x,y+.025,.014),pt(x+.02,y+.012,.011)],.0039,gray,.51,4,1)
   }
   for(let j=0;j<9;j++){
      const x=.008+.019*j
      t([pt(x-.014,.391),pt(x,.376,.021),pt(x+.014,.388,.018),
         pt(x+.009,.405,.014)],.0047,patina,.632,5,1)
   }
 }
}
function firebox(g,l){
 const n=l>2?84:l>1?54:l?36:18
 // Ring lips do not seal the air chamber. The lid casts the dark interior.
 for(let y of [2.292,2.723]){
   const H=y>2.6?.145:.043
   g.lathe(0,y,0,[[0,.383],[.008,.43],[.024,.433],[.029,.414],[H,.414],
     [H+.012,.437],[H+.033,.437],[H+.039,.372],[0,.373]],old,B,n)
 }
 g.lathe(0,2.834,0,[[0,.331],[.012,.403],[.059,.402],[.083,.413],[.101,.424],[.146,.43]],deep,B,n)
 g.lathe(0,3.049,0,[[0,.28],[.081,.281],[.137,.323],[.208,.347],[.272,.362]],gray,B,n)
 for(let j=0;j<6;j++)g.at(0,2.33,0,j*PI/3,()=>{
   g.at(0,0,0,PI/6,()=>g.box(0,-.011,.393,.049,.541,.064,gray,B))
   if(l){
      dragons(g,l)
      const {thread:t,scroll:c}=sculpt(g,1,l,B)
      if(l>1)for(let j=-3;j<=3;j++){
         const x=j*.053,z=sqrt(.414*.414-x*x)
         c(x,.456,z+.003,.021,1,.0046,patina,-.561,j%2?1:-1)
         t([[x-.031,.453,z],[x,.429,z+.006],[x+.031,.461,z]],.0054,brass,.267,4,1)
      }
      for(let s of sides){
        g.rod([s*.172,.418,.351],[s*.127,.297,.365],.031,green,B,6,.022)
        g.rod([s*.127,.297,.365],[s*.169,.048,.354],.023,deep,B,7,.032)
      }
   }else for(let s of sides)g.rod([s*.151,.025,.361],[s*.127,.434,.371],.037,green,B,5,.059)
 })
}
export function makeDing(g,l){
 stand(g,l)
 for(let i=0;i<3;i++)g.at(0,0,0,TAU*i/3,()=>lionFoot(g,l))
 basin(g,l)
 firebox(g,l)
 roof(g,l,2.941,.69,.283,false)
 roof(g,l,3.223,.578,.367,true)
 topknot(g,l)
}
export function tripod(g){
 g.piece('天一门青铜香炉',0,base+2,Z,2.183,0,(m,l)=>{
    m.at(0,-2,0,0,()=>makeDing(m,l))
 },1.927,1.793,44)
}
