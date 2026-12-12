import {M,C,TAU,sides,norm,add,mul,mix,rng} from './geometry.js'
import {plaque} from './tablet.js'
import {royalSeat,crownScroll} from './fret.js'
import {engraving} from './relief.js'
import {taiheAxes} from './halls.js'
import {sculpt} from './ceramic.js'
// Taihe Dian, in the frame of the existing hall. The finished floor is the
// origin. The six one-metre columns follow the central bay. Spacing, relief,
// throne and furnishings are a visual interpretation, not a measured survey.
const gold=0xf4b34e,light=0xffdc85,leaf=0xffc85a,old=0xb56b26,wood=0x712119,
  rose=0x943318,soot=0x351d18,dark=0x4e1a15,jade=0x23534d,green=0x167064,blue=0x102e42
const G=M.gold,F=M.gilt,full=[0,0,1,1]
const floorZ=-3.94,aisle=taiheAxes.x[6]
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
function dragonColumn(g,l,phase){
  const {sample}=engraving(2)
  const count=[14,24,44,89][l],rows=[6,13,37,91][l]
  const y0=.318,yTop=10.763
  // Radial displacement on three continuous sections, with a very shallow
  // gesso profile. The vertical seam runs behind the shaft.
  for(let k=0;k<3;k++){
    const angle=phase+(k-1)*.324
    const vertex=(a,b)=>{
      const u=a/count,v=b/rows,t=angle+(u-.5)*TAU
      const X=Math.sin(t),Z=Math.cos(t)
      const f=(k+1-v)/3,R=.4995-.0106*f+.000255*sample(u,v,l===3?3:8)
      return [[X*R,mix(y0,yTop,f),Z*R],[X,0,Z]]
    }
    let prev
    for(let j=0;j<=rows;j++){
      const row=[]
      for(let i=0;i<=count;i++){
        row.push(vertex(i,j))
        if(!j||!i)continue
        const [a,A]=prev[i-1],[b,B]=prev[i],[c,D]=row[i],[d,E]=row[i-1]
        g.quad(a,b,c,d,0xfff8e7,F,[4+(i-1)/count,(j-1)/rows,4+i/count,j/rows],1,[A,B,D,E])
      }
      prev=row
    }
  }
  const n=Math.max(14,count>>1)
  g.lathe(0,0,0,[[0,.695],[.083,.698],[.108,.618],[.147,.643],[.182,.566],[.21,.585],[.232,.507],[.28,.503]],0x827562,M.marble,n)
  g.lathe(0,.229,0,[[0,.502],[.034,.54],[.067,.542],[.08,.522],[.127,.518],[.142,.538],[.169,.532],[.186,.495]],0xd79238,G,n)
  for(let j of [1,2,3]){
    const Y=y0+(yTop-y0)*j/3
    g.lathe(0,Y-.0118,0,[[0,.505],[.009,.51],[.018,.50],[.024,.493]],0xe09e42,G,n)
  }
  g.lathe(0,10.356,0,[[0,.489],[.04,.54],[.114,.55],[.146,.524],[.287,.545],[.343,.627],[.4,.65],[.453,.631]],gold,G,n)
  if(l<1)return
  for(const y of [.213,10.562]){
    for(let j=0;j<24;j++){
      const a=TAU*j/24
      g.at(0,y,0,a,()=>{
        g.oval(0,.088,.526,.058,.068,.023,old,G,5)
        g.oval(0,.091,.546,.026,.036,.019,light,G,6)
      })
    }
  }
}
// The vertical couplings hang behind the main board.
// The 2002 reinstallation has a 6.8 by 2.8 metre board and two
// 7.5 by 1 metre couplets. All three are independent of the throne.
function inscriptions(g,l){
  const z=-1.189
  for(const v of sides){
    const X=v*aisle,Y=1.079,Z=-5.008,H=7.5,W=1
    g.rod([v*2.19,10.466,z-.047],[v*2.19,11.178,z-.047],.029,old,G)
    g.box(X,Y,Z-.103,W,H,.13,rose,M.wood)
    surround(g,X,Y,Z-.014,W,H,.053,old)
    const d=.502
    face(g,X,Y+.053,Z+.012,W-.099,H-.103,G,leaf)
    for(let j=0;j<14;j++){
      const U=(j%4)*.25,V=Math.floor(j*.25)*.25
      face(g,X,Y+H-.214-(j+1)*d,Z+.017,.61,d,M.legend+(v>0?5:4),C.white,[U,V,U+.25,V+.25])
    }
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
function casework(g,x,y,z,w,h,rotation,i,l){
  g.at(x,y,z,rotation,()=>{
    g.box(0,0,0,w,h,.134,old,M.wood)
    face(g,0,.129,.071,w-.108,h-.281,i===0?F:M.lacquer,C.white,i===0?[4,0,5,1]:full)
    for(const u of [.096,h-.47]){
      face(g,0,u,.091,w-.134,.307,M.fret)
      surround(g,0,u,.139,w-.122,.337,.021,light)
    }
    crownScroll(g,0,h,.108,w,l)
    surround(g,0,.012,.095,w,h-.021,.063,leaf)
    surround(g,0,.103,.105,w-.181,h-.234,.025,light)
    g.box(0,h-.053,.014,w+.059,.09,.217,light,G)
    if(l<1)return
    for(const v of sides){
      g.rod([v*(w*.5-.039),0,.114],[v*(w*.5-.039),h,.114],.032,light,G,6)
      g.oval(v*w*.49,h,.035,.071,.093,.071,leaf,G,7)
    }
    // Openwork crest of ruyi scrolls above each of the seven leaves.
    const {thread,scroll}=sculpt(g,1,l,G)
    const a=w*.442
    for(const v of sides){
      thread([[v*a,h,.012],[v*a*.99,h+.131,.011],[v*a*.676,h+.188,.03],[v*a*.25,h+.303,.024],[0,h+.274,.034]],.061,gold,.68)
      scroll(v*a*.51,h+.12,.076,.119,1,.028,light,.621*v,v)
      if(l>1)thread([[v*a,h,.013],[v*a*.786,h+.084,.072],[v*a*.392,h+.137,.088],[0,h+.22,.088]],.019,light,.32)
    }
    g.oval(0,h+.234,.045,.127,.144,.065,light,G,9)
    g.oval(0,h+.233,.089,.072,.088,.058,i%2?leaf:old,G,8)
  })
}
function throne(g,l){
  // Local y=0 is the top of the red dais. Six carved feet, three waist
  // mouldings, footrest, curved hand-rails and a seven-leaf gilded screen.
  const band=(y,w,d,h,col,mat=G,z=0)=>g.box(0,y,z,w,h,d,col,mat,0,true)
  band(0,4.371,2.042,.118,dark,M.wood,-.228)
  band(.118,4.221,1.874,.053,gold,G,-.228)
  for(let i=-3;i<=3;i++){
    const k=Math.abs(i),x=.83*i,z=-1.215+.073*k*k
    casework(g,x,.096,z,.928,2.86-k*.228,-i*.154,i,l)
  }
  for(let x of [-.876,0,.876])for(let v of sides){
    g.lathe(x,.14,v*.423,[[0,.144],[.091,.146],[.125,.09],[.225,.079],[.336,.126],[.355,.116],[.421,.154]],gold,G,9)
  }
  band(.521,2.155,1.266,.099,light)
  band(.62,2.079,1.185,.12,old)
  band(.74,2.185,1.248,.078,leaf)
  band(.819,1.798,1.119,.082,0xf1ab42,G,.001)
  band(.897,1.721,1.038,.033,0xd78527,M.wood,.004)
  band(.158,1.573,.562,.135,old,M.wood,1.091)
  band(.284,1.603,.56,.047,leaf,G,1.091)
  const {thread,scroll,bead}=sculpt(g,1,l,G)
  g.box(0,.927,-.436,1.113,.88,.143,old,M.wood)
  face(g,0,.937,-.359,1.061,.842,F)
  surround(g,0,.92,-.326,1.143,.897,.061,light)
  for(let v of sides){
    g.at(.712*v,0,-.337,-.337*v,()=>{
      g.box(0,.858,0,.418,.787,.112,old,G)
      face(g,0,.91,.059,.384,.69,F)
      surround(g,0,.89,.076,.448,.76,.033,light)
    })
    thread([[0,1.913,-.33],[.291*v,1.878,-.36],[.493*v,1.787,-.364],[.8*v,1.749,-.291],[.994*v,1.488,-.121],[.966*v,1.302,.224],[.993*v,1.352,.443],[.943*v,1.221,.563],[.924*v,.815,.551]],.077,gold,.86,9,3)
    if(l>0){
      for(let j=0;j<4;j++){
        const z=-.112+.188*j
        g.rod([v*.938,.889,z],[v*.968,1.367-.026*j,z],.027,light,G,6)
      }
      bead(.982*v,1.308,.518,.106,.084,.126,leaf)
      bead(.971*v,1.286,.634,.072,.048,.084,light)
      bead(.929*v,1.345,.583,.022,.026,.02,soot)
      scroll(.308*v,1.855,.31,-.121,-1,.035,light,.474,v)
      for(let i=0;i<7;i++){
        bead((.085+i*.145)*v,.671,.601,.049,.044,.041,i%2?leaf:light)
        bead((.077+i*.095)*v,.207,1.383,.032,.038,.022,light)
      }
    }
  }
  bead(0,1.956,-.343,.122,.148,.106,light)
  royalSeat(g,l)
}

function ceiling(g,l){
  const top=8.13
  // Inset panels of turquoise and blue. The caisson steps up from a square
  // frame through an octagon into the circular well.
  for(let i=-2;i<=2;i++){
    const x=i*8.4
    g.box(x,top,-.05,8.407,.08,25.65,0xab9d7e,M.caisson,1.17,true)
    for(const v of sides){
      if(v<0&&i!==-2)continue
      const X=x+v*4.13
      g.box(X,6.896,0,.689,.632,25.96,0xc5b399,M.hexiPanel,2.167,true)
      g.box(X,7.527,0,1.054,.229,25.96,0xdecdaf,M.brocade,1.926,true)
      g.box(X,7.814,0,1.42,.317,25.96,0xe9ce95,M.hexiBand,2.1,true)
    }
    if(!l)continue
    for(let j=-10;j<=10;j++){
      const z=j*1.185
      g.box(x,8.038,z,8.338,.102,.061,0x82693f,G,0,true)
    }
    for(let j=-3;j<=3;j++)g.box(x+j*1.186,8.026,0,.078,.117,25.84,jade,M.wood,0,true)
  }
  for(const z of [-12.17,-7.109,5.778,12.17]){
    for(let i=-2;i<=2;i++){
      const x=8.47*i
      if(Math.abs(z)>11.5){
        g.box(x,5.172,z,8.47,.471,.694,0xccad78,M.hexiPanel,0,true)
        g.box(x,5.665,z,8.469,.349,.846,0xe3d1a7,M.hexiFlank,0,true)
        for(let j=-5;j<=5;j++){
          const X=x+j*.783
          g.box(X,6.014,z,.243,.274,1.246,jade,M.wood,0,true)
          g.box(X,6.285,z,.652,.19,.967,0xd4c8ae,M.hexiBand,0,true)
        }
      }
      g.box(x,6.493,z,8.448,.564,.57,0xcbbda3,M.hexiPanel,0,true)
      for(let k of [-1,1])g.box(x,6.754+k*.317,z,8.495,.045,.586,0xddad53,G,0,true)
      g.box(x,7.085,z,8.46,.359,1.18,0xf0dfbe,M.hexiFlank,0,true)
      if(!l)continue
      for(let j=-4;j<=4;j++){
        g.box(x+j*.888,7.424,z,.37,.311,1.46,0x9fa599,M.brocade,0,true)
        for(let v of sides){
          g.box(x+j*.888,7.694,z+v*.587,.771,.193,.291,0xd9bc84,M.hexiBand,0,true)
          g.box(x+j*.888,7.891,z+v*.618,.24,.22,.29,wood,M.wood,0,true)
        }
      }
    }
  }
}
function canopy(g,l){
  // Origin at the ceiling above the throne. All relief projects downwards.
  const {thread,sweep,bead,scroll}=sculpt(g,1,l,G)
  const band=(r,y,n,w,col,step=.5)=>{
    let last
    for(let i=0;i<=n;i++){
      const a=(i+step)*TAU/n,p=[r*Math.cos(a),y,r*Math.sin(a)]
      if(last)g.rod(last,p,w,col,G,8)
      last=p
    }
  }
  function facet(radius,Y,n,w,h,color,mat=G){
    for(let i=0;i<n;i++){
      const a=TAU*i/n
      g.at(0,0,0,a,()=>g.box(0,Y,radius,2*radius*Math.tan(Math.PI/n)+.031,h,w,color,mat,0,true))
    }
  }
  g.box(0,-.194,0,5.257,.166,5.257,0xac5921,G,0,true)
  g.box(0,-.298,0,5.087,.088,5.087,0xbc995a,M.fret,.517,true)
  facet(2.608,-.952,4,.179,.774,0xe6c598,M.fret)
  facet(2.481,-.866,4,.2,.488,0xecd898,M.hexiBand)
  facet(2.365,-.716,4,.197,.407,gold)
  for(let j=0;j<3;j++)band((2.37+j*.121)*Math.SQRT2,-.74-j*.104,4,.055,j===2?light:gold)
  facet(2.091,-.728,8,.204,.47,old)
  facet(1.95,-.659,8,.115,.341,leaf)
  band(2.303,-.761,8,.079,leaf)
  band(2.112,-.679,8,.044,light)
  for(let i=0;i<4;i++)band(1.55+.108*i,-.42-i*.068,32,.071,i%2?light:old)
  if(l)for(let i=0;i<64;i++){
    const theta=i*TAU/64
    g.at(0,0,0,theta,()=>{
      g.box(0,-.591,1.717,.062,.28,.556,0xd69944,G,0,true)
      bead(0,-.68,1.851,.077,.091,.085,light,6)
      if(i%4===0){
        thread([[-.166,-.413,1.63],[0,-.598,1.768],[.167,-.419,1.633]],.037,leaf,.77)
        g.box(0,-.82,2.172,.149,.295,.366,old,G,0,true)
        bead(0,-.824,2.166,.065,.074,.112,light,6)
      }
    })
  }
  // Curling body and belly plates in the dome.
  const coils=[]
  for(let i=0;i<=90;i++){
    const t=i/90,a=10.81*t+.41,r=1.398-1.077*t
    const x=r*Math.cos(a),z=r*Math.sin(a),y=-.461-.232*t+.075*Math.cos(2*a)
    coils.push([x,y,z,.096+.126*t])
    if(l&&i%2===0){
      const rad=.117+.126*t
      thread([[(r+rad)*Math.cos(a),y,z+rad*Math.sin(a)],
        [x,y-rad,z],[(r-rad)*Math.cos(a),y,z-rad*Math.sin(a)]],.023,light,.47,5,2)
      if(l>1){
        const f=1.31*rad
        sweep([[x,y,z,.082],[x+Math.cos(a)*f,y-.094,z+Math.sin(a)*f,.051],
          [x+f*Math.cos(a+.648),y-.123,z+f*Math.sin(a+.648),.002]],leaf,5,2)
      }
    }
  }
  sweep(coils,leaf,l>1?13:8,1)
  // Frontal dragon mask looking down, open jaw with a suspended pearl.
  bead(0,-.932,0,.462,.49,.443,gold,14)
  bead(0,-1.01,.298,.391,.275,.288,leaf,12)
  for(const v of sides){
    for(let i=0;i<6;i++){
      const z=i*.131-.34
      sweep([[v*.16,-.916,z,.111],[v*.43,-1.031,z-.034,.117],
        [v*.628,-1.006,z-.246,.076],[v*.803,-.776,z-.113,.05],[v*.939,-.667,z-.26,.004]],i%2?old:leaf,7,3)
    }
    const a=[[.207,-.984,-.309],[.371,-1.027,-.625],[.514,-.878,-.794],[.694,-.943,-.879]].map(([x,y,z])=>[v*x,y,z])
    thread(a,.059,light,.22,8)
    thread([a[1],[.56*v,-1.039,-.667],[.664*v,-1.059,-.73]],.043,gold)
    bead(.231*v,-1.306,.081,.144,.095,.138,old,11)
    bead(.228*v,-1.372,.071,.1,.077,.099,light,12)
    bead(.222*v,-1.44,.089,.052,.032,.058,soot,9)
    thread([[.073*v,-1.356,.089],[.227*v,-1.406,-.051],[.413*v,-1.312,-.165],[.511*v,-1.321,-.261]],.061,leaf,.24)
    bead(.168*v,-1.434,.345,.206,.159,.153,leaf,11)
    bead(.155*v,-1.568,.359,.072,.034,.063,dark,9)
    thread([[.248*v,-1.406,.35],[.548*v,-1.491,.503],[.839*v,-1.301,.39],[.923*v,-1.252,.516],[.874*v,-1.272,.611]],.025,light,.398,6,3)
    sweep([[.327*v,-1.287,.376,.052],[.322*v,-1.435,.539,.037],[.272*v,-1.513,.553,.004]],light,7)
    thread([[.336*v,-1.213,.266],[.292*v,-1.372,.609],[0,-1.366,.632]],.045,leaf,.55)
    for(let j=0;j<3;j++)thread([[v*(.065+j*.095),-1.291,.432],[v*(.141+j*.088),-1.301,.728],[v*(.168+j*.132),-1.152,.876]],.038,gold,.344)
  }
  g.rod([0,-1.271,.462],[0,-2.109,.525],.034,gold,G,12)
  bead(0,-1.631,.493,.095,.112,.095,old,12)
  bead(0,-2.094,.525,.231,.232,.231,0xffdf9f,l>1?26:13)
  for(let i=0;i<7;i++){
    const a=i*TAU/7,x=.369*Math.cos(a),z=.499+.369*Math.sin(a)
    g.rod([.52*x,-1.315,.44+.489*(z-.44)],[x,-1.97,z],.012,light,G,6)
    bead(x,-1.979,z,.061,.068,.061,0xe9c990,10)
  }
}

function stand(g,l,kind,v){
  const {bead,sweep,thread,scroll}=sculpt(g,1,l,G)
  const n=l>1?12:8
  const MOSS=0x9cb1a3,EARTH=0x724625
  const H=kind===3?.832:1.47
  // Tall, bowed hardwood stands before the seat.
  const top=kind===3?.351:.328
  g.lathe(0,0,0,[[0,.395],[.069,.39],[.103,.34],[.15,.317],[.186,.364],[.198,0]],soot,M.wood,n)
  for(const dir of sides)for(const w of sides){
    const P=(x,y,r)=>[x*dir,y,x*w,r]
    sweep([P(.171,.148,.054),P(.131,H*.33,.036),P(.224,H*.729,.043),P(.225,H-.219,.053),P(.164,H-.101,.061)],EARTH,6,l>1?4:2)
    if(l>1)thread([P(.182,.152),P(.147,H*.332),P(.241,H*.733),P(.241,H-.218),P(.176,H-.118)],.009,gold)
  }
  g.lathe(0,H-.153,0,[[0,.295],[.041,.325],[.058,top],[.125,top],[.139,.398],[.159,.39],[.162,0]],old,G,n)
  g.at(0,H,0,.36*v,()=>{
    if(kind===0){
      // Elephant and a miniature bottle.
      for(let a of sides)for(let b of sides)g.rod([.133*a,.04,b*.147],[.117*a,.304,b*.152],.056,old,G,7,.084)
      bead(0,.34,0,.233,.19,.31,0xd4b079,11)
      bead(0,.409,.257,.181,.176,.187,0xe8ca9d,10)
      sweep([[0,.441,.338,.091],[0,.363,.469,.067],[0,.202,.502,.039],[0,.134,.558,.036],[0,.194,.579,.023]],leaf,8,3)
      for(const side of sides){
        bead(side*.168,.412,.223,.087,.146,.109,0xdb9861)
        bead(side*.102,.45,.392,.024,.022,.021,soot)
        sweep([[side*.093,.359,.366,.024],[side*.099,.32,.51,.019],[side*.069,.342,.568,.004]],0xfbe8ba,6)
        bead(side*.213,.35,.009,.036,.113,.142,green)
      }
      g.lathe(0,.503,-.074,[[0,.117],[.062,.107],[.115,.133],[.207,.134],[.291,.066],[.344,.062],[.374,.086],[.398,.089]],MOSS,G,n)
    }else if(kind===1){
      for(let a of sides)for(let b of sides)g.rod([.12*a,.037,b*.127],[.157*a,.28,b*.111],.06,old,G,7,.091)
      bead(0,.286,0,.232,.189,.304,jade)
      bead(0,.396,.201,.199,.2,.186,0xb69049)
      bead(0,.327,.347,.142,.062,.122,leaf)
      bead(0,.42,.346,.153,.068,.106,gold)
      sweep([[0,.475,.202,.066],[0,.637,.131,.038],[0,.691,.006,.004]],gold)
      for(let a of sides){
        bead(.091*a,.458,.347,.043,.042,.037,light)
        bead(.091*a,.459,.369,.027,.023,.023,dark)
        scroll(.155*a,.479,.227,.083,1,.017,gold,.261,a)
      }
      thread([[0,.258,-.213],[.051*v,.418,-.363],[.108*v,.506,-.29],[.055*v,.479,-.193]],.041,gold)
    }else if(kind===2){
      for(const v of sides)g.rod([.046*v,.025,0],[.061*v,.367,.023],.016,old,G,8)
      bead(0,.425,-.021,.132,.114,.226,MOSS,10)
      for(let v of sides){
        bead(.096*v,.422,-.091,.049,.106,.206,light,9)
        for(let j=0;j<5;j++)thread([[v*.116,.494,.018],[v*.128,.42+j*.012,-.133],[v*.086,.366+j*.022,-.327]],.012,old)
      }
      sweep([[0,.364,.041,.076],[0,.512,.155,.062],[0,.652,.191,.039],[0,.796,.106,.034],[0,.909,.141,.044]],MOSS,8,3)
      bead(0,.922,.172,.058,.062,.086,leaf,8)
      bead(0,.967,.181,.041,.029,.041,rose)
      sweep([[0,.921,.211,.029],[0,.926,.299,.022],[0,.906,.433,.002]],old,7)
    }else{
      // Open incense pavilion with a two-storey lid.
      g.lathe(0,0,0,[[0,.26],[.063,.304],[.096,.251],[.137,.246],[.224,.204],[.295,.285],[.353,.269],[.401,.261]],0xc79c64,G,n)
      for(let j=0;j<6;j++){
        const a=j*TAU/6
        g.post(.197*Math.sin(a),.396,.197*Math.cos(a),.024,.421,leaf,G,6)
      }
      g.post(0,.44,0,.141,.35,jade,M.brocade,6)
      g.lathe(0,.786,0,[[0,.323],[.056,.286],[.112,.169],[.21,.098],[.232,.218],[.314,.117],[.381,.067],[.462,.021]],gold,G,6)
      bead(0,1.264,0,.048,.071,.048,leaf)
    }
  })
}
function approach(g,l){
  const climb=1.476,w=7.144,red=0xbd3820
  g.box(0,0,-4.443,w,climb,6.341,wood,M.wood)
  g.box(0,climb-.11,-4.443,w+.22,.11,6.405,0x8a301f,M.wood)
  for(let j=0;j<7;j++){
    const y=j*climb/7,z=.789-j*.33
    g.box(0,y,z,w-.478,climb/7,.371,red,M.wood)
    g.box(0,y+climb/7-.025,z+.173,w-.479,.022,.033,0xdc6435,M.gold)
  }
  // A stepped dragon carpet (each tread and riser gets a continuous UV range).
  for(let i=0;i<7;i++){
    const y=i*climb/7,Y=(i+1)*climb/7,z=.986-i*.33,Z=z-.33,x=.954
    const a=1.-i/7,b=a-1/14,c=b-1/14
    g.quad([-x,Y,z],[x,Y,z],[x,y,z],[-x,y,z],C.white,M.carpet,[0,b,1,a],1,[0,0,1])
    g.quad([-x,Y+.008,Z],[x,Y+.008,Z],[x,Y+.008,z],[-x,Y+.008,z],C.white,M.carpet,[0,c,1,b],1,[0,1,0])
  }
  for(const v of sides){
    for(let side of [1,-1]){
      const x=v*(w*.5+.123*side)
      g.rod([x,.14,1.17],[x,climb+.14,-1.288],.118,wood,M.wood,8)
      g.rod([x,.231,1.17],[x,climb+.231,-1.288],.027,gold,G,6)
    }
    if(!l)continue
    for(let j=0;j<6;j++){
      const x=v*w*.5,z=1.12-j*.46,y=.347+(climb/5)*j
      g.post(x,y-.196,z,.064,.673,wood,M.wood,8)
      g.oval(x,y+.487,z,.108,.126,.108,gold,G,8)
    }
    g.rod([v*w*.5,.81,1.19],[v*w*.5,climb+.81,-1.35],.067,old,G,8)
    for(let j=0;j<4;j++){
      const x=v*(1.28+(j%2)*1.519),z=j<2?1.143:-.984
      g.at(x,j<2?.011:climb-.146,z,0,()=>stand(g,l,j,v))
    }
  }
}
export function court(g){
  const l=g.level
  if(!l)return
  // Polished black paving and an open central bay. Outer posts and
  // ceiling datum remain those of the principal hall, not a separate room.
  // The gilt posts follow the central span. Ordinary timber posts are
  // laid out on consecutive axes, rather than on a separate equal grid.
  const xs=taiheAxes.x.slice(7,10)
  const rz=taiheAxes.z.slice(2,4)
  const zz=taiheAxes.z[4]
  const width=taiheAxes.x[10]
  g.box(0,-.01,0,width*2-.216,.03,zz*2-.213,0x524d47,M.floor,.69)
  for(let v of sides){
    for(let k=1;k<=3;k++){
      const z=(taiheAxes.z[k]+taiheAxes.z[k+1])/2,span=taiheAxes.z[k+1]-taiheAxes.z[k]
      g.box((width-.152)*v,.043,z,.089,5.47,span,0x823119,M.wood)
    }
    // The end screens behind the rear doors and the perimeter of the
    // raised coffered ceiling share the same daylight opening.
    for(const x of [aisle,...xs])for(const z of [-zz,zz])
      g.box(v*x,.032,z-.172,.587,5.56,.423,0x80231b,M.wood)
    g.box(v*(width-.121),5.443,0,.271,6.051,zz*2-.14,0x8b3521,M.wood)
    g.box(0,5.553,v*(zz-.154),width*2-.249,5.941,.203,0x745546,M.brocade,2.17)
    for(const x of xs)for(const z of rz){
      g.post(x*v,0,z,.461,10.496,0x8d251c,M.wood,14)
      g.lathe(x*v,0,z,[[0,.624],[.167,.619],[.236,.545],[.271,.467]],0xb4a9a3,M.marble,12)
      g.box(x*v,9.898,z,1.017,.558,1.032,0xc7ab8d,M.hexiPost)
    }
  }
  // Continuation of the woven approach below the seven-step riser.
  const gx=.951
  g.quad([-gx,.033,.976],[gx,.033,.976],[gx,.033,zz-.316],[-gx,.033,zz-.316],C.white,M.carpet,[0,0,1,4],.953,[0,1,0])
  g.piece('明间天花',0,10.7,0,25.1,0,(m,d)=>m.at(0,-7.453,0,0,()=>ceiling(m,d)),1.3,9)
  for(let v of sides)for(const [i,z] of [rz[1],rz[0],-10.68].entries()){
    g.piece('沥粉贴金云龙柱',v*aisle,5.35,z,5.56,0,(m,d)=>m.at(0,-5.35,0,0,()=>dragonColumn(m,d,-v*(.622+i*.123))),1.079,6.6)
  }
  g.piece('蟠龙藻井',0,10.31,floorZ,4.266,0,(m,d)=>m.at(0,.98,0,0,()=>canopy(m,d)),1.22,7.7)
  plaque(g,36,0,9.042,-1.134,6.102,2.104,.027)
  g.piece('建极绥猷',0,4.658,-3.11,6.555,0,(m,d)=>m.at(0,-4.658,3.11,0,()=>inscriptions(m,d)),1.4,7)
  g.piece('金漆宝座',0,3.016,floorZ,3.966,0,(m,d)=>m.at(0,-1.536,0,0,()=>throne(m,d)),1.38,6)
  g.piece('宝座前陈设',0,1.818,-2.98,6.38,0,(m,d)=>m.at(0,-1.818,2.98,0,()=>approach(m,d)),1.41,6)
}
