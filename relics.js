// Paired furnishings on the raised platform in Taihe Hall. The square
// table, tall inlaid stand, and floor-standing incense columns are separate
// objects. Their dimensions are fitted to the seated and front panorama.
import {M,C,sides,TAU,mix} from './geometry.js'
import {sculpt} from './ceramic.js'
const G=M.gold,black=0x281b14,honey=0xba8549,gold=0xe4ac59,shine=0xf9da93,patina=0x826440,oxide=0x504833
const timber=0x483126,deep=0x49291c,dark=0x392820,white=0xf4e1b8,umber=0x886445
export const platform=1.792,seatZ=-5.451
function tablet(g,x,y,z,w,h,mat,col=C.white,n=1){
 g.quad([x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],col,mat,[0,0,n,1],1,[0,0,1])
}
// Cloisonné elephant on a tall inlaid hardwood stand.
function elephant(g,l,v){
 const {bead,sweep,thread,scroll}=sculpt(g,1,l,G)
 const fine=l>1,n=10+l*2
 const warm=0xb69161,body=0xb29979,light=0xd0b690
 // The dark inlaid pedestal has a broad waist and tapering legs.
 for(const i of sides)for(const j of sides){
   const x=i*.177,z=j*.193
   if(!l){g.post(x,0,z,.019,.993,deep,G,5);continue}
   sweep([[x,0,z,.015],[x,.074,z,.019],[x,.28,z,.015],[x,.725,z,.021],[x,.887,z,.028],[x,.914,z,.041],[x,.969,z,.043],[x,1.009,z,.057]],timber,9,2)
   g.lathe(x,.726,z,[[0,.021],[.014,.024],[.021,.027],[.035,.028],[.042,.021]],umber,G,7)
   if(fine){
     bead(x,.898,z+j*.019,.04,.053,.032,deep)
     for(const s of sides)scroll(x+s*.019,.943,z+j*.038,.023,j,.0055,honey,.198,s)
     thread([[x-.023,.934,z+j*.052],[x,.884,z+j*.053],[x+.023,.934,z+j*.052]],.0064,honey,.49)
   }
 }
 for(const [y,r,H,col] of [[0,.245,.027,timber],[.964,.283,.126,timber],[1.09,.253,.021,honey],[1.111,.257,.106,deep],[1.217,.279,.026,umber],[1.243,.27,.009,0x769995]]){
   g.lathe(0,y,0,[[0,r],[H*.86,r],[H,r*.983],[H,0]],col,G,8)
 }
 if(l)for(let j=0;j<8;j++)g.at(0,0,0,TAU*(j+.5)/8,()=>{
   for(const [y,r] of [[.984,.265],[1.132,.241]]){
     tablet(g,0,y,r,.167,.064,M.inlaid)
     if(fine){
       for(const s of sides){
         g.box(.086*s,y-.006,r,.009,.077,.006,patina,G)
         g.box(0,y+.03+s*.036,r,.177,.007,.008,patina,G)
       }
     }
   }
 })
 g.at(0,1.252,0,v*.361,()=>{
   if(!l){
     g.oval(0,.257,0,.147,.127,.221,body,G,7)
     for(const s of sides)for(const d of sides)g.post(s*.079,0,d*.126,.041,.23,body,G,6)
     g.oval(0,.325,.172,.116,.115,.121,light,G,6)
     g.rod([0,.324,.233],[0,.07,.293],.036,light,G,6,.014)
     g.lathe(0,.378,-.061,[[0,.05],[.082,.067],[.126,.028],[.15,.041]],gold,G,6)
     return
   }
   // Shoulder, spine, rounded back, and four straight legs.
   sweep([[0,.259,-.223,.018],[0,.241,-.193,.103,.113],[0,.253,-.135,.136,.137],[0,.257,-.015,.126,.143],[0,.274,.084,.122,.137],[0,.301,.163,.087,.099],[0,.293,.218,.033]],body,n,3,[1,0,0])
   for(const s of sides)for(const d of sides){
     const x=s*.083,z=d*.122,foot=z+(s<0?.011:-.012)
     sweep([[x,.008,foot,.045],[x,.071,foot,.042],[x,.132,z,.043],[x,.184,z+.009*d,.053],[x*.83,.269,z,.072],[x*.78,.313,z,.052]],body,n,2)
     g.lathe(x,.001,foot,[[0,.048],[.007,.049],[.012,.046],[.026,.045]],gold,G,n)
     if(fine)for(let j=-1;j<2;j++)bead(x+.022*j,.015,foot+.043-.008*Math.abs(j),.009,.012,.006,shine,7)
   }
   // Head and paired ear folds.
   sweep([[0,.304,.103,.051],[0,.328,.143,.101,.105],[0,.33,.202,.126,.106],[0,.312,.257,.082,.079],[0,.307,.28,.047,.048]],light,n,3,[1,0,0])
   const trunk=[[0,.34,.249,.053],[0,.281,.271,.041],[0,.238,.274,.036],[.003,.164,.296,.027],[.002,.118,.298,.021],[-.009,.091,.275,.018],[-.018,.112,.247,.012]]
   sweep(trunk,light,n,4)
   for(const s of sides){
     sweep([[s*.066,.376,.197,.028],[s*.093,.37,.172,.041,.026],[s*.118,.337,.16,.044,.031],[s*.12,.281,.166,.029,.02],[s*.133,.252,.178,.004]],warm,10,3)
     bead(s*.068,.333,.261,.0165,.011,.012,0x81542f,12)
     bead(s*.072,.333,.268,.0089,.008,.008,black,12)
     if(fine){
       bead(s*.074,.337,.274,.0027,.0023,.0023,shine,7)
       thread([[s*.05,.333,.279],[s*.063,.347,.27],[s*.081,.345,.256],[s*.09,.335,.245]],.004,0x7f5834,.24,6,3)
       thread([[s*.054,.329,.276],[s*.069,.321,.267],[s*.081,.323,.253]],.0027,warm,.21,5,2)
     }
     thread([[s*.006,.384,.256],[s*.039,.383,.255],[s*.079,.371,.237],[s*.104,.352,.212],[s*.123,.326,.186]],.006,gold,.85)
     thread([[0,.29,.304],[s*.041,.294,.294],[s*.068,.275,.264],[s*.103,.248,.214]],.0063,gold,.88)
     sweep([[s*.053,.265,.251,.014],[s*.057,.201,.289,.012],[s*.042,.134,.339,.008],[s*.017,.085,.364,.001]],white,8,4)
     thread([[s*.09,.343,.217],[s*.139,.379,.187],[s*.15,.337,.18],[s*.118,.289,.19]],.006,gold,.42,6,3)
     // Caparison. The bottle sits above a saddle with a gold piping.
     const x=.138*s
     g.at(x,.135,-.041,-s*Math.PI/2,()=>{
       g.box(0,0,0,.198,.181,.011,patina,G,0,true)
       tablet(g,0,.011,.008,.178,.159,M.chintz)
       for(let k=0;k<8;k++)thread([[.024*k-.081,.018,0],[.024*k-.081,-.026,.002]],.004,gold,.74)
     })
     sweep([[s*.141,.302,-.039,.011],[s*.125,.364,-.039,.018],[s*.076,.396,-.039,.02],[0,.406,-.039,.01]],gold,8,3)
   }
   thread([[0,.459,.191],[0,.426,.242],[0,.388,.266],[0,.333,.305],[0,.292,.317]],.0057,gold,.59,6,4)
   bead(0,.383,.269,.015,.019,.01,gold,11)
   bead(0,.384,.279,.007,.01,.004,0x17605a,9)
   if(fine){
     for(let j=0;j<9;j++){
       const y=.278-.015*j,r=.037-j*.0015,z=.277+.021*j/9
       thread([[-r*.88,y,z],[0,y-.005,z+r],[r*.88,y,z]],.0019,0x997751,.167,5,3)
     }
     thread([[0,.326,-.181],[0,.265,-.239],[.021,.169,-.249],[.038,.036,-.207]],.007,burnt,.94,6,3)
   }
   const z=-.051
   g.lathe(0,.385,z,[[0,.062],[.018,.083],[.031,.059],[.054,.054]],gold,G,n)
   g.lathe(0,.426,z,[[0,.046],[.013,.054],[.044,.062],[.077,.058],[.089,.034],[.114,.033],[.126,.04]],0xfffbe8,M.chintz,n)
   for(const [y,r] of [[.438,.053],[.507,.053],[.548,.043]])g.post(0,y,z,r,.0078,gold,G,n)
   g.post(0,.555,z,.034,.003,black,G,n)
 })
}
const burnt=0x60472e
function luduan(g,l,v){
 const {bead,sweep,thread,scroll}=sculpt(g,1,l,G)
 const enamel=sculpt(g,1,l,M.chintz),fine=l>=2,n=l?14:8
 const fin=0xc49745,light=0xe4d484
 // Low, square table with a stretcher at floor level.
 for(const s of sides)for(const k of sides){
   g.box(s*.171,.002,k*.177,.031,.402,.03,0x716048,G)
   if(k===1){
     g.box(s*.17,.015,0,.022,.022,.355,patina,G)
     g.box(0,.015,s*.177,.351,.022,.022,patina,G)
   }
 }
 for(const [y,r,h,col] of [[.386,.203,.026,patina],[.412,.196,.051,0x826540],[.463,.201,.019,0xa99060]]){
   g.box(0,y,0,r*1.93,h,r*2.13,col,G,0,true)
 }
 if(fine)for(let j=0;j<4;j++)g.at(0,0,0,TAU*j/4,()=>{
   tablet(g,0,.412,j%2?.192:.213,.275,.049,M.fret,0xa78252,3)
   for(const s of sides)scroll(s*.141,.384,.179,.023,1,.0064,patina,.338,s)
 })
 g.at(0,.482,0,.156*v,()=>{
   if(!l){
     g.oval(0,.186,0,.134,.142,.177,0xbcb484,G,7)
     for(const s of sides)for(const d of sides)g.post(s*.081,0,d*.096,.037,.182,0xa1af8a,G,5)
     g.oval(0,.336,.084,.097,.081,.112,honey,G,6)
     g.rod([0,.39,.059],[0,.461,.021],.017,gold,G,6,.007)
     return
   }
   // Enamel ground, gilded claws, and a raised seam where the lid fits.
   enamel.sweep([[0,.19,-.182,.023],[0,.199,-.134,.09,.116],[0,.192,-.027,.133,.137],[0,.21,.062,.121,.147],[0,.207,.136,.083,.123],[0,.183,.16,.024]],0xdfdfbd,n,3,[1,0,0])
   for(const s of sides)for(const d of sides){
     const x=.089*s,z=.102*d
     enamel.sweep([[x,.024,z,.029],[x,.068,z,.032],[x*1.068,.138,z,.043],[x*1.105,.193,z*.812,.062],[x,.214,z*.763,.042]],0xe0d8ac,10,2)
     g.lathe(x,.004,z,[[0,.034],[.011,.038],[.02,.034],[.028,.034]],fin,G,9)
     for(let j=-1;j<=1;j++)sweep([[x+.014*j,.025,z+.014,.011],[x+.015*j,.016,z+.039,.011],[x+.013*j,.004,z+.052,.003]],gold,6,2)
     if(fine)scroll(x*1.501,.171,z+.027,.032,1,.005,honey,.514,s)
   }
   for(const s of sides){
     thread([[s*.1,.028,-.133],[s*.13,.016,-.05],[s*.118,.008,.106],[s*.092,.029,.134]],.0067,gold,.86,6,2)
     thread([[0,.263,.139],[.084*s,.26,.132],[.123*s,.247,.076],[.091*s,.207,.116],[.093*s,.18,.145]],.009,fin,.276,6,3)
   }
   // A gaping mouth and two distinct rows of teeth, turned upward.
   enamel.sweep([[0,.234,.045,.047],[0,.284,.058,.095,.114],[0,.323,.072,.089,.094],[0,.35,.074,.071,.08],[0,.392,.078,.025]],0xbabb93,n,3,[1,0,0])
   g.lathe(0,.247,.067,[[0,.102],[.009,.107],[.014,.099]],gold,G,n,.892)
   sweep([[0,.292,.056,.065],[0,.292,.154,.056,.082],[0,.316,.212,.027,.051],[0,.323,.238,.012,.022]],black,n,3,[1,0,0])
   sweep([[0,.314,.074,.055],[0,.335,.134,.047,.076],[0,.361,.187,.027,.072],[0,.363,.221,.012,.043]],fin,n,3,[1,0,0])
   sweep([[0,.276,.092,.027],[0,.26,.165,.021,.082],[0,.265,.228,.012,.066],[0,.28,.249,.006,.018]],gold,10,3,[1,0,0])
   for(const s of sides){
     bead(s*.037,.372,.192,.037,.018,.029,gold,9)
     bead(s*.04,.383,.203,.012,.006,.009,black,7)
     bead(s*.062,.37,.134,.022,.02,.019,shine,10)
     bead(s*.068,.375,.146,.012,.011,.01,black,9)
     thread([[s*.037,.391,.142],[s*.064,.39,.13],[s*.091,.393,.089],[s*.086,.407,.065]],.012,fin,.33,6,3)
     sweep([[s*.069,.353,.077,.016],[s*.107,.364,.067,.022],[s*.139,.402,.036,.001]],gold,7,3)
     for(let j=0;j<(fine?6:3);j++){
       let t=j/(fine?5:2)
       const x=s*(.009+.059*t),z=.222-.067*t*t
       sweep([[x,.355-.012*t,z,.008],[x,.338-.019*t,z+.003,.006],[x,.332-.015*t-(j===4?.029:0),z+.004,.001]],white,6,1)
       sweep([[x,.265,.23-.087*t*t,.007],[x,.275,.229-.084*t*t,.008],[x,.284+(j===3?.009:0),.228-.079*t*t,.002]],light,6,1)
     }
     if(fine)for(let j=0;j<4;j++){
       const ty=j*.022
       sweep([[.063*s,.342-ty,.117,.012],[.113*s,.373-ty,.081,.016],[.124*s,.34-ty,.034,.014],[.134*s,.353-ty,-.021,.001]],j%2?honey:gold,7,3)
     }
   }
   thread([[0,.238,-.138],[-.011,.298,-.159],[.011,.35,-.125],[0,.369,-.082],[0,.342,-.068]],.017,honey,.57,6,3)
   sweep([[0,.381,.062,.021],[0,.42,.039,.016],[0,.439,.005,.013],[0,.459,.001,.009],[0,.477,.016,.003]],gold,10,4)
   bead(0,.451,.002,.014,.013,.014,gold,8)
 })
}

// The open metal cylinders stand at the two front corners, away from
// the rear screen. A coiling creature rises along the pierced sleeve.
function incenseTower(g,l,side){
 const {thread,bead,scroll,sweep}=sculpt(g,1,l,G)
 const n=l>1?26:l?14:8,fine=l>1
 g.lathe(0,.003,0,[[0,.151],[.034,.18],[.082,.173],[.121,.129],[.151,.164],[.184,.16],[.214,.128],[.278,.142],[.304,.14],[.339,.112],[.37,.11]],patina,G,n)
 g.post(0,.361,0,.076,1.59,black,G,n)
 g.lathe(0,1.904,0,[[0,.122],[.044,.125],[.075,.139],[.105,.159],[.13,.16],[.165,.09],[.207,.066],[.228,.054],[.244,.024],[.291,.014]],honey,G,n)
 g.oval(0,2.199,0,.022,.039,.022,shine,G,9)
 if(!l)return
 for(let j=0;j<10;j++){
    const a=TAU*j/10
    g.at(0,0,0,a,()=>{
      g.post(0,.371,.092,.006,1.546,honey,G,5)
      if(fine)for(let k=0;k<10;k++){
        const y=.382+.151*k
        thread([[0,y,.094],[.029,y+.055,.086],[0,y+.139,.094],[-.03,y+.052,.087],[0,y,.094]],.0056,patina,.82,4)
        if(l>2)scroll(0,y+.059,.093,.02,1,.004,gold,.589*k,1)
      }
      bead(0,2.008,.151,.011,.017,.011,gold,6)
      thread([[0,2.03,.15],[0,2.074,.073],[0,2.124,.051]],.009,shine,.42,5,3)
    })
 }
 const path=[],steps=fine?77:49
 for(let j=0;j<=steps;j++){
   const t=j/steps,a=side*(t*2.271*TAU-1.684),r=.111+.009*Math.sin(13.61*t)
   path.push([r*Math.sin(a),.366+t*1.423,r*Math.cos(a),.013+.026*Math.sin(t*2.631)])
   if(fine&&j%2===1)g.at(0,.366+t*1.423,0,-a,()=>{
     thread([[-.024,.018,r+.019],[.002,.013,r+.049],[.032,.025,r+.031]],.0057,gold,.26,4)
     sweep([[0,0,r+.021,.009],[.016,-.024,r+.064,.003]],burnt,5)
   })
 }
 sweep(path,honey,fine?9:6,1)
 for(const j of [.17,.334,.719,.876])g.at(0,.366+1.423*j,0,-side*(j*2.271*TAU-1.684),()=>{
   thread([[0,0,.117],[.053,.038,.142],[.071,.086,.121],[.027,.151,.116]],.015,patina,.69)
   if(fine)for(const q of [-1,0,1])thread([[.027,.148,.114],[.027+.021*q,.16,.09],[.029+.029*q,.18,.086]],.006,gold,.23,5)
 })
 g.oval(0,1.806,.11,.048,.077,.051,honey,G,9)
 for(const s of sides){
   bead(.041*s,1.83,.143,.008,.008,.009,black)
   thread([[.031*s,1.819,.121],[.048*s,1.877,.09],[.081*s,1.924,.124]],.014,gold,.14)
   if(fine)for(let i=0;i<3;i++)thread([[.039*s,1.812-.027*i,.113],[.086*s,1.862-.027*i,.109],[.091*s,1.89-.021*i,.08]],.009,burnt,.314)
 }
}
export function furnishings(g){
 for(const v of sides){
   for(const [name,obj,x,h,z,scale] of [
     ['宝象与嵌饰高几',elephant,1.937,.943,-5.306,.621],
     ['甪端香熏与方几',luduan,2.104,.493,-4.342,.577],
     ['盘龙香亭',incenseTower,3.263,1.117,-1.631,.56]]){
     g.piece(name,x*v,platform+h+.019,z,h+.168,0,(m,d)=>m.at(0,-h,0,0,()=>obj(m,d,v)),scale,6.01)
   }
 }
}
