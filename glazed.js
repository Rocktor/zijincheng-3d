// Huangjimen forecourt. +Z points towards the viewer in both facades.
// Separate pieces let the frustum omit the rail while inspecting the dragons.
import {C,M,TAU,sides} from './geometry.js'
import {sculpt} from './ceramic.js'
const {sin,cos,abs,round,min,max,pow}=Math
const glaze=M.enamel,vivid=0x278767,deep=0x235448,teal=0x307b6a
const seaGreen=0x5c9a80,oxide=0x955728,ochre=0xbc7b36,amber=0xd69e48
const stone=M.marble,light=0xf7f4ef,warm=0xece6d9,smoke=0xc6bdae

// An ogee-shaped bearing in the open strip of a carved railing.
function scrollBlock(g,x,y,z,s,quality){
  const p=[[-.156,.084],[-.145,.04],[-.116,.021],[-.086,.027],[-.066,.023],[-.041,.002],[0,-.009],[.041,.002],[.066,.023],[.086,.027],[.116,.021],[.145,.04],[.156,.084]]
  const point=(a,h,v)=>[x+s*a,y+s*h,z+v*.062*s]
  for(let i=1;i<p.length;i++){
    const [a,h]=p[i-1],[b,k]=p[i]
    for(const v of sides)g.quad(point(a,.093,v),point(b,.093,v),point(b,k,v),point(a,h,v),light,stone,[0,0,1,1],.949,[0,0,v])
    g.quad(point(a,h,-1),point(b,k,-1),point(b,k,1),point(a,h,1),warm,stone,[0,0,1,1],.83)
  }
  if(quality<2)return
  const {scroll,thread}=sculpt(g,s,1,stone)
  g.at(x,y,z,0,()=>{
    for(const v of sides){
      scroll(.101*v,.054,.063,.032,1,.007,light,2.05,v)
      thread([[0,.025,.065],[v*.045,.06,.066],[v*.096,.083,.066],[v*.138,.076,.066]],.007,light)
    }
  })
}
// The round head is carved in low relief, continuous around all four faces.
function cloudHead(g,l,x){
 const y=.871,h=.342,n=l===3?36:l===2?22:10
 const wrap=(a,t,H=.0)=>{
   const b=a*5+sin(t*13+cos(a*4))*.91
   const f=.43+.57*cos(b),d=l>1?.013*pow(.5+.5*cos(t*TAU*3+f*2.95),.55):0
   const r=.102+d+H-.008*pow(abs(t-.5)*2,5)
   return [x+cos(a)*r,y+h*t,sin(a)*r]
 }
 const m=l===3?24:l>1?14:4
 if(l<2){g.lathe(x,y,0,[[0,.099],[.304,.111],[h,.088],[h+.002,0]],light,M.cloud,9);return}
 const row=(q,k)=>wrap(q/n*TAU,k/m)
 for(let j=0;j<=n-1;j++){
    for(let i=0;i<m;i++)g.quad(row(j+1,i+1),row(j,i+1),row(j,i),row(j+1,i),light,stone,[j/n,.14*i,(j+1)/n,.14*(i+1)],.99)
    g.tri(row(j,m),[x,y+h+.009,0],row(j+1,m),light,stone,undefined,.971,[0,1,0])
 }
 if(l<3)return
 const relief=sculpt(g,1,1,stone)
 for(let j=0;j<5;j++)for(let i=0;i<3;i++){
   const q=Array.from({length:14},(_,k)=>{
     const a=k/13*TAU*1.44+1.1,r=(1-k/16)*.517
     return wrap(TAU*(j+i*.39)/5+cos(a)*r,(i+.5+sin(a)*r*.72)/3,.0034)
   })
   relief.thread(q,.0094,light)
 }
}
export function carvedSpan(g,l,w,end=false){
  const a=w*.5
  g.box(0,.025,0,w,.11,.243,warm,stone,1.77)
  g.box(0,.131,0,w,.334,.117,light,stone,1.764)
  g.box(0,.462,0,w,.057,.16,light,stone,1.726)
  g.box(0,.737,0,w,.09,.158,light,stone,1.671)
  g.box(-a,.024,0,.217,.854,.219,light,stone)
  if(end)g.box(a,.024,0,.217,.854,.219,light,stone)
  if(!l){
    g.box(-a,.873,0,.177,.332,.177,light,M.cloud)
    if(end)g.box(a,.873,0,.177,.332,.177,light,M.cloud)
    g.box(0,.51,0,.116,.239,.116,light,stone)
    return
  }
  for(const x of end?[-a,a]:[-a]){
    g.box(x,.078,0,.245,.06,.252,warm,stone)
    g.box(x,.839,0,.223,.044,.22,light,stone)
    cloudHead(g,l,x)
    if(l>1){
      g.box(x,.184,.11,.137,.605,.012,warm,stone)
      g.box(x,.193,.118,.119,.582,.011,light,stone)
    }
  }
  // Empty, recessed cartouches and a centre stile on the lower board.
  for(const v of sides){
    const L=(w-.276)*.5
    g.box(v*(L*.5+.016),.17,.061,L-.025,.257,.019,smoke,stone)
    g.box(v*(L*.5+.016),.181,.07,L-.051,.235,.011,light,stone)
    if(l>1){
      g.box(v*(L*.5+.016),.191,.078,L-.082,.215,.013,warm,stone)
      g.box(v*(L*.5+.016),.204,.086,L-.103,.19,.009,light,stone)
    }
  }
  g.box(0,.715,0,w,.031,.168,warm,stone)
  g.box(0,.805,0,w,.023,.169,light,stone)
  g.lathe(0,.511,0,[[0,.064],[.019,.065],[.039,.036],[.061,.043],[.106,.071],[.122,.065],[.141,.029],[.16,.034]],warm,stone,l>1?13:7)
  for(const u of [0,a-.187,-a+.187])scrollBlock(g,u,.647,0,.928,l)
}
export function screenRail(g){
  const L=30.655,count=19,step=L/count,z=1.742
  for(let j=0;j<count;j++){
    const x=(j-(count-1)*.5)*step
    g.piece('透雕栏板',x,.604,z,1.102,0,(m,l)=>m.at(0,-.604,0,0,()=>carvedSpan(m,l,step,j===count-1)),.81,1.372)
  }
  for(const v of sides)g.at(v*L/2,0,.882,v*Math.PI*.5,()=>{
    g.box(0,.025,0,1.716,.111,.233,warm,stone)
    g.box(0,.127,0,1.716,.343,.137,light,stone)
    g.box(0,.471,0,1.716,.053,.157,light,stone)
    g.box(0,.752,0,1.716,.071,.158,light,stone)
    g.box(-.828*v,.024,0,.219,.841,.217,light,stone)
    cloudHead(g,1,-.828*v)
    g.box(0,.521,0,.087,.245,.102,light,stone)
  })
}

// A thin raised return, the flat field, and the clipped terminals of
// the emerald horizontal beam. The long unornamented areas are deliberate.
function terminal(g,l,w,h,roundel){
 const {scroll,thread,bead}=sculpt(g,1,l,glaze)
 const x=w*.5,y=h*.5
 if(!l){bead(0,0,.007,.074,.064,.012,ochre,6);return}
 const P=(u,v)=>[x*u,y*v,.011]
 for(const v of sides){
   thread([P(.81*v,.812),P(.993*v,.094),P(.804*v,-.781)],.009,ochre,.48,4)
   for(let j=0;j<2;j++)thread([P(.44*v,-.59+j*.2),P(.662*v,-.343+j*.21),P(.618*v,.172+j*.104),P(.391*v,.511+j*.103)],.009,0xad7434)
   if(l>1){
     scroll(x*.522*v,.001,.013,.046,1,.0063,amber,-.41,v)
     for(const sign of sides)thread([P(.804*v,sign*.634),P(.681*v,sign*.553),P(.712*v,sign*.288)],.008,amber)
   }
 }
 const n=roundel?10:6
 for(let i=0;i<n;i++){
   const a=i*TAU/n,c=cos(a),s=sin(a)
   bead(.063*c,.063*s,.009,.02+.008*abs(c),.02+.009*abs(s),.009,ochre,6)
   if(l>1)thread([[.073*c,.073*s,.011],[.114*c,.114*s,.018],[.151*c,.136*s,.011]],.0085,amber,.286,4)
 }
 bead(0,0,.012,.043,.043,.015,roundel?0xb67537:amber,7)
 if(roundel&&l>1){
   const r=min(x*.63,y*.871)
   thread(Array.from({length:26},(_,j)=>[r*cos(j*TAU/25),r*sin(j*TAU/25),.013]),.0088,0xb67739,1,5)
 }
}
function spandrel(g,l,w,h){
 // The small ochre brackets contain coiling dragons and clover-like scrolls.
 const {thread,scroll,bead}=sculpt(g,1,l,glaze)
 const u=w*.469,v=h*.462
 const point=(x,y,z=.014)=>[u*x,v*y,z]
 g.box(0,-v,0,2*u,2*v,.017,0x9a6433,glaze)
 if(!l)return
 const line=(p,r,c,k=1)=>thread(p.map(a=>point(...a)),r,c,k,4)
 for(let s of sides)line([[s,.62],[.864*s,.117],[.658*s,-.548],[.438*s,-.507],[.174*s,-.86],[0,-.92]],.012,0x226251)
 line([[-.784,-.368],[-.526,-.22],[-.466,.164],[-.207,.451],[.049,.219],[.077,-.073],[.331,-.353],[.552,-.122],[.774,.39]],.023,teal,.45)
 if(l<2)return
 line([[-.769,-.311],[-.546,-.164],[-.469,.221],[-.21,.483],[.003,.243],[.04,-.088],[.337,-.366],[.559,-.153],[.749,.317]],.007,0x78ad86)
 for(const s of sides){
    scroll(.147*s,.012,.017,.042,1,.007,ochre,.37*s,s)
    line([[-.317,.117],[-.384,.343],[-.626,.344]],.009,seaGreen)
 }
 bead(.139,-.004,.032,.039,.028,.009,0x42795a,7)
 line([[.28,.203],[.21,.428],[.339,.561]],.011,teal,.214)
 bead(.029,-.099,.014,.026,.026,.017,amber,8)
}
export function band(g,w,y,z,h,depth,count,colour=teal,dragonPanel=false){
 const front=z+depth*.5,step=w/count
 g.box(0,y,z,w,h,depth,colour,glaze)
 if(!dragonPanel){
   for(let v of sides)g.box(0,y+h*(.477+v*.429),front+.002,w,.014,.021,0xb48c44,glaze)
 }
 if(!g.level)return
 const long=w>18
 for(let j=0;j<count;j++){
    const x=((j+.5)/count-.5)*w,d=abs(x)/w
    if(dragonPanel){
      g.piece('龙纹垫栱板',x,y+h*.5,front+.001,step*.624,0,(m,l)=>spandrel(m,l,step+.019,h),step*.687,4.41)
      continue
    }
    const emboss=long?(d>.144&&d<.298||d>.446):d>.214
    const colors=emboss?[0x417e68,0x45846f,0x508775,0x488373]:[0x297c65,0x357f69,0x377d66,0x37816a]
    const f=front+.007
    g.box(x,y+h*.094,f,step-.007,h*.807,.012,colors[(j*7+Math.floor(j/2))%4],glaze)
    g.box(x-step*.496,y+.004,f-.002,.007,h-.011,.014,0x585c3b,glaze)
    if(emboss)g.piece('琉璃花枋',x,y+h*.5,f+.009,step*.67,0,(m,l)=>terminal(m,l,step,h,d>.203&&d<.246||d>.479),step*.574,13)
 }
}
// Square pieces, rising arms with cut-off ends and an inclined ang. Keep
// the arms independent of the frieze so the silhouette reads from below.
export function porcelain(g,w,y,z,k,count){
  const spacing=w/count
  for(let i=0;i<=count;i++){
    const x=(i/count-.5)*w
    const col=i%4===1?0x337c69:i%4===2?0x396f5b:teal
    const box=(X,Y,Z,b,h,d,c=col)=>g.box(x+X*k,y+Y*k,z+Z*k,b*k,h*k,d*k,c,glaze,0,true)
    box(0,.011,.053,.184,.103,.192)
    if(!g.level)continue
    box(0,.039,.066,.228,.052,.243,deep)
    box(0,.091,.067,.243,.026,.242)
    for(let v of sides){
      box(.114*v,.128,.113,.199,.072,.1)
      box(.181*v,.155,.114,.142,.056,.108)
      box(.214*v,.202,.119,.132,.082,.126,col)
      box(.219*v,.218,.123,.151,.041,.144,seaGreen)
      box(.249*v,.272,.113,.179,.067,.104)
      box(.296*v,.309,.112,.103,.069,.134,col)
      if(g.level>1){
        box(.15*v,.138,.115,.089,.02,.109,0x71927d)
        box(.3*v,.332,.117,.128,.022,.162,seaGreen)
      }
    }
    box(0,.33,.118,min(.717,spacing/k+.002),.063,.176,col)
    box(0,.118,.164,.087,.076,.236)
    box(0,.194,.254,.122,.089,.103,seaGreen)
    box(0,.241,.243,.142,.052,.161,col)
    box(0,.292,.26,.084,.064,.246,col)
    box(0,.337,.326,.118,.062,.119,seaGreen)
    if(g.level>1){
      box(0,.229,.324,.078,.051,.012,deep)
      box(0,.253,.326,.139,.018,.014,0x8f9c74)
      // Sloping arm, flat cheek and square nose, never cylindrical.
      const p=(X,Y,Z)=>[x+X*k,y+Y*k,z+Z*k]
      const side=(S,H)=>[p(S*.037,.306+H,.146),p(S*.037,.191+H,.413)]
      for(const v of sides){
        const [a,b]=side(v,.066),[c,d]=side(v,0)
        g.quad(a,b,d,c,col,glaze,undefined,.98,[v,0,0])
        const [A,B]=side(-1,v>0?.066:0),[C,D]=side(1,v>0?.066:0)
        g.quad(A,B,D,C,v>0?seaGreen:deep,glaze,undefined,1,[0,.92*v,.39*v])
      }
      box(0,.183,.412,.082,.076,.016,0x37806c)
    }
  }
}

// A carved waist, opposed lotus courses and narrow seams between the
// marble blocks. Only an oblique or low view exposes this entire strip.
function petals(g,l){
  const {sweep,thread,scroll,bead}=sculpt(g,1,l,stone)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.256
    bead(x,.648,.445,.117,.095,.069,0xded8cf,7)
    if(!l)continue
    const petal=(u,f,h,v,d)=>{
      const P=(a,b,c,r)=>[u+a,h+b*v,d+c,r,r*.71]
      sweep([P(0,.076,0,.084),P(0,.052,.006,.112),P(0,.017,.029,.104),P(0,-.028,.045,.087),P(0,-.066,.044,.05),P(0,-.089,.028,.004)],f,7,1)
      if(l<2)return
      for(const k of sides){
        thread([P(0,-.082,.028,.003),P(.034*k,-.04,.084,.012),P(.052*k,.021,.095,.008),P(.043*k,.072,.075,.002)],.009,light)
        if(l>2)thread([P(.023*k,-.066,.043,.001),P(.061*k,-.031,.067,.007),P(.084*k,.037,.067,.003)],.006,warm)
      }
    }
    petal(x,0xede7df,.645,1,.45)
    petal(x,0xd8d1c6,.287,-1,.378)
    if(l>1){
       bead(x,.844,.551,.081,.03,.016,warm,7)
       for(const v of sides)thread([[x,.827,.56],[x+v*.061,.865,.555],[x+v*.113,.859,.548]],.008,light)
    }
  }
  if(l<2)return
  for(let j=0;j<3;j++){
    const x=(j-1)*.51
    const tip=.429
    for(const v of sides){
      scroll(x+.154*v,.432,.402,.061,1,.013,0xddd7cb,.236,v)
      thread([[x+.025*v,.42,tip],[x+.116*v,.387,.414],[x+.196*v,.42,.409],[x+.244*v,.459,.396]],.019,warm)
      thread([[x+.026*v,.46,tip],[x+.102*v,.477,.42],[x+.157*v,.489,.397]],.012,smoke)
    }
    for(let j=0;j<6;j++){
      let a=j*TAU/6
      bead(x+.053*cos(a),.436+.047*sin(a),.414,.029,.023,.022,warm,7)
    }
    bead(x,.436,.428,.04,.036,.027,light,6)
  }
}
export function sumeru(g,T){
 for(let j=0;j<19;j++){
    const x=(j-9)*1.536
    g.piece('须弥座莲瓣',x,.5,.31,1.012,0,(m,l)=>m.at(0,-.5,-.31,0,()=>petals(m,l)),.808,4.35)
    if(g.level===2)for(let k=0;k<6;k++){
      const a=x+(k-2.5)*.256,t=(j*6+k)%5
      g.box(a,.976,.368,.253,.086,.03,[0xb57c31,0x97602f,0xbb873c,0xb27b32,0xc1822e][t],glaze)
      g.box(a,T-.003,.35,.253,.088,.032,[0xb47938,0xb57434,0xcc8736,0x98612b,0xb78035][t],glaze)
    }
    if(g.level&&j!==18)for(const [y,d,h] of [[.119,.538,.061],[.204,.466,.083],[.37,.39,.16],[.8,.547,.092]])g.box(x+.768,y,d,.009,h,.006,0x8b857a,stone)
 }
}

// Nine low reliefs along the ridge. One mask faces out at the centre,
// eight running dragons look towards it. The outlines of small hidden
// parts here and on the inclined ridges are interpretations.
function ridgeFigure(g,l,order){
  const orient=order<0?-1:1,centre=!order
  const {sweep,thread,bead,scroll}=sculpt(g,1,l,glaze)
  const n=l>1?7:5,crust=0x497d66,shade=0x436153,tone=0xa57537
  const base=.089
  g.box(0,-.112,.076,3.136,.226,.018,0xbb8843,glaze)
  const cord=(points,r,col=crust,t=2)=>sweep(points.map(([x,y,d,R=1])=>[x*orient,y,base+d,r*R]),col,n,t)
  const whisker=(points,r,col)=>thread(points.map(([x,y,d])=>[x*orient,y,base+d]),r,col,.24,4,l>1?2:1)
  g.box(0,-.122,.091,3.148,.021,.018,0x785034,glaze)
  g.box(0,.103,.087,3.148,.017,.025,0xc88d3f,glaze)
  if(l)for(let j=0;j<13;j++){
    const x=(j-6)*.247
    bead(x,.111,.071,.127,.044,.029,0xb77d37,7)
    if(l>1)scroll(x+.032,.057,.091,.04,1,.0085,tone,-.05,j%2?1:-1)
  }
  const limb=(x,y,v)=>{
    const end=x-.149*v
    cord([[x,y,.029,.61],[x+.084*v,y+.053,.027],[x-.022*v,y+.081,.04],[end,y+.029,.048,.71]],.018)
    for(let j=-1;j<2;j++)whisker([[end,y+.029,.05],[end-.042*v,y+.04+.022*j,.052],[end-.066*v,y+.025+.026*j,.052]],.007,0xa8aa76)
  }
  if(centre){
    for(let v of sides){
      cord([[.035*v,.028,.019],[.227*v,.061,.003],[.396*v,-.062,.013],[.562*v,.082,.018],[.747*v,.041,.022],[.907*v,-.037,.018],[1.11*v,.067,.008],[1.33*v,-.062,.003,.53],[1.477*v,.014,.012,.03]],.039)
      whisker([[0,.045,.046],[.097*v,.106,.034],[.144*v,.127,.029],[.236*v,.108,.013]],.014,0x657f5b)
      if(l)limb(.477*v,-.04,v)
    }
  }else{
    cord([[-.823,-.025,.024],[-.662,.038,.021],[-.478,.081,.024],[-.235,-.011,.016],[-.064,-.051,.024],[.142,.057,.021],[.295,.108,.023],[.477,.04,.033],[.621,-.034,.034],[.797,.016,.021],[.94,.075,.017,.8],[1.154,-.043,.017,.58],[1.28,-.059,.011,.46],[1.438,.034,.018,.026]],.046,3)
    if(l){
       limb(-.6,.006,1);limb(-.188,-.032,-1);limb(.513,.019,1);limb(.8,.005,-1)
       whisker([[.195,.081,.016],[.223,.137,.018],[.312,.153,.018],[.419,.102,.013]],.013,0x709365)
       whisker([[.976,.062,.016],[1.102,.064,.016],[1.211,.026,.01],[1.346,.033,.018]],.017,0x5e7e59)
       whisker([[-.916,.005,.026],[-.742,.101,.019],[-.664,.132,.003],[-.464,.096,.008]],.014,shade)
       scroll(-1.264*orient,-.027,.104,.067,1,.015,0x9d6238)
    }
  }
  const x=centre?0:-.87
  bead(x*orient,.019,.117,.108,.077,.051,crust,9)
  const t=centre?x:x-.091
  bead(t*orient,-.034,.155,.078,.033,.04,crust,8)
  if(!l)return
  for(let v of sides){
    const e=centre?x+v*.054:x-.063
    if(centre||v===1){
      bead(e*orient,.033,.164,.027,.025,.016,0xe0ad55,7)
      bead(e*orient,.031,.178,.012,.013,.007,0x3a4337,6)
      whisker([[e-.038*v,.049,.079],[e+.011*v,.073,.077],[e+.104*v,.101,.025],[e+.172*v,.091,.013]],.012,shade)
    }
    whisker([[t+.012*v,-.031,.088],[t+.044*v,-.062,.091],[t+.103*v,-.086,.065],[t+.181*v,-.064,.008]],.009,shade)
    if(l>1)scroll(1.452*v,.031,.091,.047,1,.011,tone)
  }
}
export function crown(g,T){
  for(let j=-4;j<=4;j++)g.piece('正脊龙纹',j*3.148,T+1.649,0,1.59,0,(m,k)=>{
    ridgeFigure(m,k,j)
    if(k>1)m.at(0,0,0,Math.PI,()=>ridgeFigure(m,1,-j))
  },.438,5)
}
