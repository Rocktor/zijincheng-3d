import {M,C,TAU,sides,norm,add,mul,mix,rng} from './geometry.js'
import {inkFace} from './brush.js'
import {plaque} from './tablet.js'
import {uvAt} from './domains.js'
import {throne} from './seat.js'
import {canopy,cofferField} from './coffers.js'
import {platform,seatZ,furnishings} from './relics.js'
import {goldPost} from './powder.js'
import {taiheAxes} from './halls.js'
import {sculpt} from './ceramic.js'
// Taihe Dian, in the frame of the existing hall. The finished floor is the
// origin. The six one-metre columns follow the central bay. Spacing, relief,
// throne and furnishings are a visual interpretation, not a measured survey.
const gold=0xf4b34e,light=0xffdc85,leaf=0xffc85a,old=0xb56b26,wood=0x712119,
  rose=0x943318,soot=0x351d18,dark=0x4e1a15,jade=0x23534d,green=0x167064,blue=0x102e42
const G=M.gold,F=M.gilt,full=[0,0,1,1]
const wellZ=-.078,aisle=taiheAxes.x[6],boardZ=taiheAxes.z[1]+.81
export const motto=['建極綏猷','天心佑夫一德永言保之遹求厥寧','帝命式于九圍茲惟艱哉奈何弗敬']
function face(g,x,y,z,w,h,mat=F,color=C.white,uv=full,ao=1){
  const a=x-w/2,b=x+w/2
  g.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],color,mat,uv,ao,[0,0,1])
}
function surround(g,x,y,z,w,h,b=.036,col=gold,mat=G){
  for(const dir of sides){
    g.box(x+dir*(w-b)*.5,y,z,b,h,b*1.32,col,mat)
    g.box(x,y+(h-b)*(.5+.5*dir),z,w-b*2,b,b*1.32,col,mat)
  }
}
// The board is hung at the rear beam, level with the two couplets.
// The 2002 reinstallation has a 6.8 by 2.8 metre board and two
// 7.5 by 1 metre couplets. All three are independent of the throne.
function inscriptions(g,l){
  const z=boardZ-.057
  for(const v of sides){
    const X=v*aisle,Y=.646,Z=taiheAxes.z[1]+.618,H=7.5,W=1
    g.rod([v*2.19,10.466,z-.047],[v*2.19,10.543,z-.047],.029,old,G)
    g.box(X,Y,Z-.103,W,H,.13,rose,M.wood)
    surround(g,X,Y,Z-.014,W,H,.053,old)
    const k=v>0?1:0
    face(g,X,Y+.052,Z+.012,W-.1,H-.102,M.foil,0xcb9741)
    surround(g,X,Y+.076,Z+.013,.85,H-.152,.014,0x9c5d28,M.foil)
    surround(g,X,Y+.096,Z+.014,.788,H-.192,.019,0xe6b967,M.foil)
    // Full leaf and seal pair in the historic order. Do not refit
    // individual characters to a grid or to a modern font.
    inkFace(g,306+k,M.legend+4+k,X,Y+.113,Z+.016,.728,H-.226)
    if(l>1){
      const {thread}=sculpt(g,1,l,G)
      for(let j=0;j<3;j++){
        const k=j*.039
        thread([[v*2.166,10.412,z+.05],[v*(2.395+k),10.65,z+.077],[v*(2.211+k),10.743,z+.097],[v*2.104,10.586,z+.064]],.034,leaf,.28,7)
      }
      const s=2.13*v
      for(let j=0;j<8;j++)g.oval(s+.071*Math.sin(j*TAU/8),7.63+.071*Math.cos(j*TAU/8),z+.099,.044,.047,.033,0xf3ce7c,G,8)
      g.oval(s,7.63,z+.108,.052,.052,.041,0xffda8c,G,8)
    }
  }
}
function ceiling(g,l){
  const top=8.13
  // Each longitudinal tie is directly over a column file. Transverse
  // members end at the next actual axis, including the wider central bay.
  const X=taiheAxes.x.slice(1,-1),Z=taiheAxes.z.slice(1,-1)
  const W=X.at(-1)*2,D=Z.at(-1)*2
  g.box(0,top,-.52,W+.34,.073,D+1.536,0xd4c4a8,M.agedCeiling,1.143,true)
  for(const x of X){
    g.box(x,6.896,-.41,.712,.641,D+1.001,0xc9ac86,M.hexiPanel,2.164,true)
    g.box(x,7.532,-.41,.955,.246,D+1.001,0xc8b387,M.brocade,1.953,true)
    g.box(x,7.772,-.41,1.251,.352,D+1.001,0xe3cc99,M.hexiBand,2.011,true)
    if(!l)continue
    for(let j=0;j<Z.length;j++){
      const z=Z[j]
      // A block, two pairs of projecting arms and a carved fascia.
      g.box(x,6.343,z,.774,.209,.799,0x764b2e,M.wood,0,true)
      g.box(x,6.473,z,.937,.175,.932,0x9c967b,M.hexiPost,0,true)
      for(let k=0;k<2;k++){
        const y=6.613+k*.242
        g.box(x,y,z,1.452+.671*k,.177,.403,0x90af8f,M.hexiBand,0,true)
        g.box(x,y-.022,z,.417,.184,1.488+.67*k,0xab9f7f,M.brocade,0,true)
        for(const v of sides){
          g.box(x+v*(.583+k*.328),y+.148,z,.274,.165,.337,0x815538,M.wood,0,true)
          g.box(x,y+.148,z+v*(.602+k*.328),.371,.159,.281,0x39625a,M.wood,0,true)
        }
      }
    }
  }
  for(let i=0;i<X.length-1;i++){
    const w=X[i+1]-X[i],x=X[i]+w*.5,n=Math.round(w/1.121)
    if(l&&Math.abs(x)>.001){
      for(let j=1;j<n;j++)g.box(X[i]+w*j/n,8.034,-.524,.071,.101,D+1.4,jade,M.wood,0,true)
    }
    for(let j=0;j<Z.length;j++){
      // The caisson is inside the bay bounded by the two intermediate rows.
      const z=Z[j]
      if(j===0||j===Z.length-1){
        g.box(x,5.236,z,w,.457,.666,0xc0a472,M.hexiPanel,0,true)
        g.box(x,5.692,z,w,.316,.841,0xceb497,M.hexiFlank,0,true)
        if(l)for(let a=0;a<=n;a++){
          const u=X[i]+(a+.5)*w/(n+1)
          g.box(u,6.008,z,.223,.277,1.144,jade,M.wood,0,true)
          g.box(u,6.248,z,.641,.223,1.013,0xc8bc93,M.hexiBand,0,true)
        }
      }
      g.box(x,6.485,z,w,.571,.56,0xddbc96,M.hexiPanel,0,true)
      for(const k of sides)g.box(x,6.732+k*.279,z,w,.041,.577,0xcfa559,G,0,true)
      g.box(x,7.052,z,w,.381,1.131,0xeadabf,M.hexiFlank,0,true)
      if(!l)continue
      for(let a=0;a<n;a++){
        const u=X[i]+w*(a+.5)/n
        g.box(u,7.426,z,.302,.26,1.419,0xb9b59a,M.brocade,0,true)
        for(const v of sides){
          g.box(u,7.681,z+v*.552,w/n-.064,.198,.281,0xdec483,M.hexiBand,0,true)
          g.box(u,7.849,z+v*.574,.239,.24,.286,wood,M.wood,0,true)
        }
      }
    }
  }
  if(l)for(let j=-12;j<=11;j++)for(const s of sides)g.box(s*(W/4+aisle/2),8.033,j*1.136,W/2-aisle,.088,.066,0x9b7645,G,0,true)
  cofferField(g,l,aisle,wellZ)
}
// Tall, slender stands and blue enamel vessels photographed at the
// four stringers of the throne steps. They stand at floor level.
function incense(g,l){
  const fine=l>=2,macro=l>=3,n=macro?34:fine?22:12
  const {sweep,thread,scroll,bead}=sculpt(g,1,l,G)
  const mahogany=0x5e351e,bronze=0x93633f,foil=0xe1bc70,cream=0xffdfa0,base=0x573421
  if(!l){
    g.lathe(0,.014,0,[[0,.204],[.221,.194],[.227,0]],base,M.wood,8)
    for(const s of sides)for(const v of sides){
      const p=[s*.081,.514,v*.081]
      g.rod([s*.134,.217,v*.134],p,.024,mahogany,M.wood,5)
      g.rod(p,[s*.155,1.48,v*.155],.024,mahogany,M.wood,5,.035)
    }
    g.lathe(0,1.423,0,[[0,.242],[.114,.213],[.268,.193],[.268,0]],bronze,G,8)
    g.lathe(0,1.689,0,[[0,.107],[.177,.143],[.31,.137],[.42,.159],[.526,.081],[.549,.032]],0xf9f8e3,M.enamelware,9)
    for(const s of sides){
      g.rod([s*.129,1.993,0],[s*.227,2.016,0],.012,cream,G,5)
      g.rod([s*.227,2.016,0],[s*.26,2.179,0],.012,cream,G,5)
    }
    g.post(0,2.218,0,.043,.12,foil,G,8)
    return
  }
  function ring(y,r,h,col=foil,m=G,s=n){
    g.lathe(0,y,0,[[0,r*.97],[h*.22,r],[h*.81,r],[h,r*.974]],col,m,s)
  }
  function rail(y,height,r){
    g.lathe(0,y,0,[[0,r*1.023],[height*.08,r*1.028],[height*.21,r],[height*.77,r],[height*.872,r*1.046],[height,r*1.045],[height,0]],mahogany,M.wood,8)
    for(let k=0;k<8;k++)g.at(0,0,0,k*TAU/8+TAU/16,()=>{
      face(g,0,y+height*.194,r*.935,r*.675,height*.587,M.fret,0xdcb283)
      if(fine)surround(g,0,y+height*.171,r*.939,r*.72,height*.638,.007,bronze,G)
    })
    ring(y+.009,r*1.053,.012,bronze,G,8)
  }
  g.lathe(0,0,0,[[0,.192],[.019,.19],[.032,.222],[.049,.21],[.078,.184],[.102,.173]],mahogany,M.wood,8)
  rail(.088,.132,.181)
  g.lathe(0,.204,0,[[0,.197],[.018,.204],[.032,.198],[.032,0]],base,G,8)
  const cap=1.538
  for(let j=0;j<6;j++)g.at(0,0,0,j*TAU/6,()=>{
    const leg=[[0,.231,.171,.015],[0,.262,.194,.025],[0,.293,.166,.022],[0,.419,.103,.017],[0,.791,.119,.018],
      [0,1.026,.159,.021],[0,1.273,.206,.03],[0,1.412,.199,.034],[0,1.485,.154,.039]]
    sweep(leg,mahogany,fine?9:6,fine?3:1)
    if(fine){
      thread(leg.map(([x,y,z,r])=>[x,y,z+r-.002]),.0047,foil)
      scroll(0,.269,.209,.022,1,.0067,foil)
      g.rod([0,1.001,.16],[0,1.021,.163],.024,bronze,G,8)
      g.rod([0,1.014,.162],[0,1.024,.162],.025,cream,G,8)
    }
    if(macro)for(const s of sides)thread([[s*.002,1.139,.202],[s*.019,1.269,.236],[s*.003,1.374,.241],[s*.028,1.421,.232]],.0046,foil)
    thread([[0,1.411,.209],[.051,1.451,.208],[.12,1.438,.176],[.177,1.409,.096]],.021,bronze,.94)
    if(fine)scroll(.079,1.45,.198,.026,1,.008,foil,-.43,1)
  })
  g.lathe(0,cap-.115,0,[[0,.235],[.04,.242],[.11,.197],[.129,.211],[.156,.208],[.156,0]],bronze,G,12)
  rail(cap,.139,.187)
  ring(1.667,.212,.017,base)
  for(let j=0;j<(fine?24:8);j++){
    const a=j*TAU/(fine?24:8)
    g.rod([.187*Math.sin(a),1.669,.187*Math.cos(a)],[.187*Math.sin(a),1.746,.187*Math.cos(a)],j%3?.005:.009,bronze,G,5)
  }
  ring(1.726,.201,.011,bronze,G,8)
  const H=1.69,glass=0xfbf9ee
  g.lathe(0,H,0,[[.024,.072],[.045,.117],[.083,.141],[.154,.154],[.23,.142],[.319,.136],[.345,.141],[.401,.159],[.416,.158]],glass,M.paleBlue,n)
  g.lathe(0,H+.416,0,[[0,.156],[.041,.131],[.089,.119],[.117,.084],[.129,.051],[.134,0]],glass,M.paleBlue,n)
  for(const [h,r,w] of [[.018,.091,.024],[.331,.147,.008],[.397,.164,.022],[.419,.147,.005],[.538,.063,.016]])ring(H+h,r,w)
  for(const s of sides){
    sweep([[s*.127,H+.312,0,.011],[s*.201,H+.31,0,.013],[s*.226,H+.332,0,.014],[s*.23,H+.437,0,.013],[s*.249,H+.482,0,.014],[s*.284,H+.49,0,.007]],cream,8,3)
    if(fine)thread([[s*.147,H+.312,.012],[s*.219,H+.317,.011],[s*.229,H+.43,.012],[s*.246,H+.48,.013],[s*.279,H+.494,.006]],.0034,bronze)
  }
  for(let j=0;j<3;j++)g.at(0,0,0,j*TAU/3,()=>{
    for(const s of sides){
      bead(.047*s,H+.132,.162,.038,.041,.021,foil,7)
      bead(.021*s,H+.142,.186,.018,.015,.008,cream,7)
      if(fine)scroll(.056*s,H+.131,.18,.024,1,.0055,bronze,0,s)
      thread([[.042*s,H+.083,.157],[.026*s,H+.115,.19],[.022*s,H+.17,.163]],.01,bronze)
    }
    sweep([[0,H+.163,.144,.023],[0,H+.128,.198,.026],[0,H+.069,.179,.017],[0,H+.029,.161,.014],[0,H+.012,.182,.017]],foil,7,2)
    g.oval(0,H+.011,.18,.029,.007,.027,cream,G,8)
    if(fine){
      for(let i=0;i<8;i++)bead(.03*Math.sin(i*TAU/8),H+.242+.029*Math.cos(i*TAU/8),.14,.008,.009,.005,cream,6)
      bead(0,H+.242,.142,.014,.014,.009,0xf6c473,8)
    }
  })
  g.lathe(0,H+.549,0,[[0,.037],[.013,.029],[.035,.031],[.044,.047],[.088,.044],[.102,.03],[.104,0]],foil,G,n)
  if(macro)for(let i=0;i<22;i++){
    const a=i*TAU/22
    g.oval(.046*Math.sin(a),H+.61,.046*Math.cos(a),.004,.013,.004,bronze,G,5)
  }
}
// The enamel crane stands in front of a gilt post, with the red crown
// just below the lower claw on the post. The rock rests on a low dais.
function whiteCrane(g,l,dir){
  const {sweep,thread,bead}=sculpt(g,1,l,G),fine=l>=2
  const white=0xe6dcc5,black=0x393536,feather=0xa8aaa3,beak=0xc4b277
  if(!l){
    g.box(0,0,0,.832,.162,.761,wood,M.wood)
    g.lathe(0,.152,0,[[0,.3],[.229,.218],[.303,0]],0x355e7d,G,7)
    for(const v of sides)g.post(v*.068,.375,0,.024,.819,beak,G,6)
    g.oval(0,1.153,-.024,.184,.191,.337,white,G,8)
    g.oval(0,1.109,-.203,.155,.143,.242,black,G,7)
    g.rod([0,1.157,.136],[0,1.588,.223],.116,white,G,6,.051)
    g.rod([0,1.588,.223],[0,2.296,.194],.051,white,G,6,.044)
    g.oval(0,2.295,.254,.064,.079,.105,white,G,6)
    g.rod([0,2.295,.313],[0,2.218,.571],.034,beak,G,6,.002)
    return
  }
  g.box(0,0,0,.822,.083,.746,wood,M.wood)
  g.box(0,.073,0,.855,.071,.785,old,G)
  for(const s of sides)face(g,0,.087,.399*s,.765,.043,M.fret,0xd0b88c,[0,0,4,1])
  g.lathe(0,.141,0,[[0,.408],[.055,.39],[.09,.305],[.112,.313],[.125,0]],0xf0dbc6,M.agedCeiling,12)
  for(let j=0;j<8;j++)bead(Math.sin(j)*.146,.28+j*.027,.09*Math.cos(j),.143,.089,.118,j%2?0x325484:0x386480,9)
  for(const v of sides){
    const leg=.069*v
    sweep([[leg,.381,.008,.023],[leg,.625,0,.019],[leg,.78,-.044,.025],[leg,.825,-.04,.019],[leg,.984,.015,.03],[leg,1.12,.05,.073]],beak,8,3)
    for(let i=-1;i<=1;i++)thread([[leg,.421,.005],[leg+.038*i,.428,.055],[leg+.06*i,.391,.111]],.012,beak)
  }
  // Body, layered primaries, and upswept black tail tips.
  sweep([[0,1.22,.234,.065],[0,1.194,.187,.129],[0,1.147,.065,.19],[0,1.17,-.103,.188],[0,1.187,-.294,.117],[0,1.109,-.392,.022]],white,13,4)
  for(const v of sides){
    for(let j=0;j<7;j++){
      const t=j/6,x=v*(.151-.078*t)
      sweep([[v*.044,1.236,.063,.048],[x,1.275-t*.092,-.115,.066],[x*.964,1.189-t*.098,-.328,.047],[x*.976,1.053-t*.167,-.427-t*.047,.004]],j<3?feather:black,7,3)
    }
    if(fine)for(let i=0;i<12;i++){
      const q=i/12
      thread([[v*.104,1.235,.149],[v*.189,1.176+q*.086,.021],[v*.165,1.079+q*.16,-.162],[v*.128,1.095+q*.146,-.263]],.012,white,.127)
    }
  }
  sweep([[0,1.157,.136,.123],[0,1.329,.206,.089],[0,1.588,.223,.051],[0,1.813,.163,.046],[0,2.064,.137,.038],[0,2.263,.197,.044],[0,2.297,.254,.047]],white,12,5)
  bead(0,2.295,.254,.064,.079,.105,white,12)
  bead(0,2.352,.26,.057,.036,.069,0xa02d26,10)
  for(const v of sides){
    bead(v*.06,2.298,.282,.009,.023,.025,0xba8c52)
    bead(v*.067,2.302,.284,.007,.013,.013,black)
  }
  sweep([[0,2.295,.313,.039],[0,2.298,.384,.024],[0,2.263,.509,.013],[0,2.218,.571,.001]],beak,9,3)
  sweep([[0,2.266,.306,.02],[0,2.251,.397,.017],[0,2.199,.534,.003]],black,7,3)
}
function approach(g,l){
  const climb=platform,w=7.144,red=0xb74732
  g.box(0,0,-4.851,w,climb,7.157,wood,M.wood)
  g.box(0,climb-.11,-4.851,w+.22,.11,7.231,0x8a301f,M.wood)
  g.box(0,climb,-4.844,w+.133,.013,7.198,0xa93224,M.plain)
  g.box(0,.022,6.952,4.977,.015,10.744,0xdfc5a3,M.hallRug)
  for(const s of sides){
    // The short handrails along the two sides of the platform turn
    // back on either side of the lateral flights and meet the rear screen.
    const x=s*3.563
    for(let j=0;j<5;j++){
      const z=-4.24-j*1.019
      g.post(x,climb,z,.044,.46,0x805838,G,8)
      if(l)g.lathe(x,climb+.43,z,[[0,.042],[.027,.055],[.085,.057],[.116,.031],[.134,0]],0x805838,G,8)
    }
    g.box(x,climb+.037,-6.28,.084,.139,4.159,0x805838,M.wood,0,true)
    g.rod([x,climb+.357,-4.232],[x,climb+.357,-8.359],.03,0x805838,G,8)
    if(l)for(let j=0;j<12;j++)g.lathe(x,climb+.165,-4.417-j*.338,[[0,.054],[.041,.031],[.076,.014],[.174,.017],[.191,.051]],0x805838,G,6)
  }
  for(let j=0;j<7;j++){
    const y=j*climb/7,z=.789-j*.33
    g.box(0,y,z,w-.478,climb/7,.371,red,M.plain)
    g.box(0,y+climb/7-.025,z+.173,w-.479,.022,.033,0xdc6435,M.plain)
  }
  // The runner crosses both the treads and risers without a repeated stamp.
  for(let i=0;i<7;i++){
    const y=i*climb/7,Y=(i+1)*climb/7,z=.986-i*.33,Z=z-.33,x=.954
    const a=1-i/7,b=a-.746/7,c=a-1/7
    g.quad([-x,Y,z],[x,Y,z],[x,y,z],[-x,y,z],C.white,M.chased,uvAt('runner',b,a),1,[0,0,1])
    g.quad([-x,Y+.008,Z],[x,Y+.008,Z],[x,Y+.008,z],[-x,Y+.008,z],C.white,M.chased,uvAt('runner',c,b),.96,[0,1,0])
  }
  const bronzed=0x846343
  for(const v of sides){
    g.box(v*3.772,0,-3.083,1.207,climb,3.56,0x6c4127,M.wood)
    g.box(v*3.787,climb-.066,-3.083,1.267,.066,3.599,0x976843,M.wood)
    g.box(v*4.031,climb,-3.096,.771,.011,3.542,0xa72819,M.plain)
    // Short returning flights to either side of the throne.
    for(let j=0;j<7;j++){
      const x=v*(4.428+(6-j)*.296),y=climb*j/7
      g.box(x,0,-2.909,.328,climb*(j+1)/7,2.547,0x633321,M.wood)
      g.box(x,y+climb/7-.038,-2.909,.339,.038,2.551,bronzed,G)
      g.box(x,y+climb/7-.016,-2.909,.337,.023,2.354,0xb23325,M.plain)
    }
    for(const z of [-1.606,-4.196]){
      const A=v*6.413,B=v*4.351
      for(let k=0;k<6;k++){
        const f=k/5,x=mix(A,B,f),y=.157+climb*f
        g.post(x,y-.11,z,.037,.519,0x8d6740,G,7)
        if(l)g.oval(x,y+.417,z,.052,.089,.052,bronzed,G,7)
      }
      g.rod([A,.462,z],[B,climb+.462,z],.042,bronzed,G,8)
      g.rod([A,.176,z],[B,climb+.176,z],.051,old,G,7)
      const slat=(dh,h)=>{
        const X=v*6.421,Y=v*4.376,S=z+.043
        g.quad([X,dh+h,S],[Y,climb+dh+h,S],[Y,climb+dh,S],[X,dh,S],0xd6af83,M.fret,[0,0,5,1])
      }
      slat(.216,.203)
    }
    for(const col of [1.113,3.359]){
      const x=col*v
      for(const side of sides){
        const u=x+.079*side
        g.rod([u,.053,1.125],[u,climb+.04,-1.275],.089,bronzed,G,9)
        g.rod([u,.111,1.125],[u,climb+.118,-1.275],.034,0xcea061,G,8)
      }
      if(l)for(let j=0;j<6;j++){
        const z=1.004-j*.463,y=climb*j/5+.029
        g.post(x,y,z,.037,.561,bronzed,G,8)
        g.lathe(x,y+.479,z,[[0,.046],[.034,.059],[.071,.063],[.131,.046],[.172,0]],0x967449,G,9)
      }
      g.rod([x,.468,1.006],[x,climb+.472,-1.312],.041,bronzed,G,8)
      for(const s of sides){
        const X=x+s*.052
        g.quad([X,.407,.99],[X,climb+.407,-1.31],[X,climb+.126,-1.31],[X,.126,.99],0xb49367,M.fret,[0,0,5,1])
      }
    }
  }
}
// Room-facing elevations. The pale panels sit above a blue-green diapered
// wainscot. The three rear door bays are aligned with the exterior axes.
function lining(g,l){
  const red=0x8e302d,blue=0x194259,ochre=0xad7332
  const X=taiheAxes.x.slice(1,-1),Z=taiheAxes.z.slice(1,-1)
  function insideBay(w,door,n,isSide){
    const h=5.69
    g.box(0,.006,-.094,w+.022,h,.161,0xcbac81,M.plain)
    if(door){
      const width=(w-.48)/n
      for(let j=0;j<n;j++){
        const x=width*(j-(n-1)*.5)
        g.box(x,.014,.022,width+.003,5.313,.056,red,M.wood)
        face(g,x,.196,.062,width-.133,1.28,M.redSkirt,0xe2ba9d)
        for(const [y,H] of [[1.807,2.501],[4.628,.552]]){
          face(g,x,y,.067,width-.151,H,M.linghuaPaper,0xffede0,[0,0,.657,H/1.994])
          surround(g,x,y,.094,width-.087,H+.074,.047,0x722e24,M.wood)
        }
        for(const y of [1.54,4.42]){
          g.box(x,y,.08,width-.139,.107,.047,ochre,G)
          g.box(x,y+.031,.111,width-.207,.047,.016,0x682719,M.wood)
        }
        if(l>1)g.box(x-width*.47,.175,.076,.057,5.039,.064,0x952e22,M.wood)
      }
      g.box(0,.034,.081,w,.118,.289,0x603824,M.wood)
    }else if(isSide){
      g.box(0,.047,.0,4.632,4.199,.112,0x2c211b,M.plank)
      for(const s of sides){
        g.box(s*1.035,.096,.062,2.021,3.827,.084,0x66211e,M.wood)
        g.box(s*2.256,.059,.115,.404,4.163,.607,0x594032,M.wood)
      }
      g.box(0,4.02,.351,4.98,.338,1.315,0x957351,M.brocade)
      for(let i=-10;i<=10;i++)g.box(i*.226,3.893,.529,.105,.145,1.239,0x674531,M.wood)
    }else{
      face(g,0,.144,.011,w-.092,1.137,M.wainscot,0xffebd6,[0,0,w/1.386,1])
      face(g,0,1.453,.007,w-.09,3.964,M.plain,0xe7cea2)
      surround(g,0,1.372,.025,w-.262,4.141,.129,blue,M.wood)
      surround(g,0,1.507,.028,w-.524,3.876,.031,ochre,G)
      for(const y of [.019,1.218,5.51]){
        g.box(0,y,.023,w,.123,.101,blue,M.wood)
        g.box(0,y+.029,.084,w,.025,.031,ochre,G)
      }
    }
    for(const s of sides)g.box(s*(w/2-.082),.04,.082,.159,h-.04,.174,red,M.wood)
    g.box(0,h-.02,-.19,w+.007,4.979,.371,0x82694d,M.agedCeiling,1.19)
    g.box(0,h-.063,.033,w+.012,.654,.387,0xaf906e,M.hexiFlank)
    g.box(0,h+.534,.108,w+.012,.182,.612,0x6d6242,M.brocade)
    g.box(0,h+.786,.107,w+.01,.601,.67,0xd5b18a,M.hexiPanel)
  }
  // Continue the side lining into the end walls with no exposed sliver.
  Z[0]=-14.532
  for(const sign of sides){
    const back=sign<0
    g.at(0,0,back?-14.235:taiheAxes.z[4],back?0:Math.PI,()=>{
      for(let j=0;j<X.length-1;j++){
        const x=(X[j]+X[j+1])/2
        g.at(x,0,0,0,()=>insideBay(X[j+1]-X[j],Math.abs(x)<(back?9.9:20.9),j===4?6:4,false))
      }
    })
    g.at(sign*X.at(-1),0,0,sign*Math.PI/2,()=>{
      for(let j=0;j<Z.length-1;j++){
        g.at(sign*(Z[j]+Z[j+1])/2,0,0,0,()=>insideBay(Z[j+1]-Z[j],false,0,j===1))
      }
    })
  }

}
const roomExtents={
  '沥粉贴金云龙柱':[.714,5.37,.714],'明间天花':[27.3,2.321,14.85],'宝座前陈设':[6.59,1.831,15.54],
  '蟠龙藻井':[2.989,1.76,2.989],'金漆宝座':[2.891,2.014,2.306],
  '蓝地珐琅器与曲腿高几':[.335,1.2,.305],'仙鹤与海水山石':[.652,1.251,.663],
  '宝象与嵌饰高几':[.357,.961,.381],'甪端香熏与方几':[.269,.503,.273],
  '盘龙香亭':[.219,1.137,.219],'建极绥猷':[4.843,5.561,.419]
}
export function court(g){
  const l=g.level
  if(!l)return
  // Polished black paving and an open central bay. Outer posts and
  // ceiling datum remain those of the principal hall, not a separate room.
  // The gilt posts follow the central span. Ordinary timber posts are
  // laid out on consecutive axes, rather than on a separate equal grid.
  const X=taiheAxes.x.slice(1,-1),Z=taiheAxes.z.slice(1,-1)
  g.box(0,-.01,-.578,X.at(-1)*2+.181,.03,Z.at(-1)*2+1.501,0x6b655d,M.floor,.69)
  lining(g,l)
  // The interior, the soffit and the principal hall use one set of axes.
  for(const x of X)for(const [j,z] of Z.entries()){
    const v=Math.sign(x),central=Math.abs(Math.abs(x)-aisle)<.001
    if(central&&j!==3){
      g.piece('沥粉贴金云龙柱',x,5.35,z,5.56,0,(m,d)=>m.at(0,-5.35,0,0,()=>goldPost(m,d,v,2-j)),1.079,6.6)
    }else{
      const trim=j===3||Math.abs(x)>26,r=trim?.371:.461
      g.post(x,0,z,r,10.367,trim?0x892625:0x9c3430,M.wood,l===1?12:24)
      g.lathe(x,0,z,[[0,r+.155],[.136,r+.144],[.22,r+.064],[.247,r]],0xb4a9a3,M.marble,12)
      if(l>1)g.box(x,9.902,z,.991,.562,1.004,0xc7ab8d,M.hexiPost)
    }
  }
  for(const v of sides){
    const climb=platform
    for(const col of [1.113,3.359]){
      // Separate bounds avoid four high-detail copies at long range.
      const Z=1.424
      g.piece('蓝地珐琅器与曲腿高几',v*(col+.179),1.19,Z,1.261,0,(m,d)=>m.at(0,-1.17,0,0,()=>incense(m,d)),.69,7.11)
    }
    g.piece('仙鹤与海水山石',v*3.091,climb+1.241,-5.431,1.483,v*.74,
      (m,d)=>m.at(0,-1.224,0,0,()=>whiteCrane(m,d,v)),.736,6.09)
  }
  g.box(0,.024,1.177,7.497,.013,.58,0xb39772,M.plain)
  g.piece('明间天花',0,10.7,0,30.6,0,(m,d)=>m.at(0,-7.453,0,0,()=>ceiling(m,d)),1.3,9)
  g.piece('蟠龙藻井',0,10.31,wellZ,4.266,0,(m,d)=>m.at(0,.98,0,0,()=>canopy(m,d)),1.63,7.7)
  furnishings(g)
  plaque(g,36,0,8.943,boardZ,6.102,2.104,.027)
  g.piece('建极绥猷',0,5.261,-12.387,7.647,0,(m,d)=>m.at(0,-5.261,12.387,0,()=>inscriptions(m,d)),1.4,7)
  g.pieces.at(-1).inkVolume=3
  g.piece('金漆宝座',0,platform+1.916,seatZ,3.814,0,(m,d)=>m.at(0,-1.898,0,0,()=>throne(m,d)),1.12,4)
  g.piece('宝座前陈设',0,1.818,-2.98,8.725,0,(m,d)=>m.at(0,-1.818,2.98,0,()=>approach(m,d)),1.01,3)
  for(const a of g.pieces)if(roomExtents[a.name])a.half=roomExtents[a.name]
  const board=g.pieces.find(p=>p.tablet?.inside)
  if(board)board.half=[3.541,1.744,.371]
}
