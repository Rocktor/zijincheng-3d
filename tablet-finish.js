// Raised details visible only in a close approach to two tablets.
// Lengths are local proportions from frontal photographs. The profiles,
// relief heights and the parts hidden by a hanging lantern are estimates.
import {M,sides,TAU} from './geometry.js'
import {sculpt} from './ceramic.js'

const {sin,cos,PI,min}=Math

// Small retaining lugs and darkened screw heads beside the cast letters on
// the exposed blue ground of 中和殿. Keep the missing upper hole open.
export function centreFixings(g,w,h,l){
 if(l<2)return
 const Z=min(w,h)
 const metal=0x645135
 for(const [a,b,angle,len] of [
  [195,84,-.12,14],[197,131,.03,12],[228,185,.22,12],
  [163,330,-.14,16],[205,413,.18,14],[142,588,.31,13],
  [214,544,.27,13],[275,640,.03,13]
 ]){
   const x=w*((a-2)/419-.5),y=h*(.5-(b-3)/684)
   const X=(u,v,d)=>[x+Z*(u*cos(angle)-v*sin(angle)),y+Z*(u*sin(angle)+v*cos(angle)),Z*d]
   const d=len/838
   g.quad(X(-d,.013,.002),X(d,.013,.002),X(d,-.013,.002),X(-d,-.013,.002),
    metal,M.bronze,undefined,.88,[0,0,1])
   g.oval(x,y,.003*Z,.0078*Z,.0078*Z,.0038*Z,0x442f23,M.bronze,l===3?9:6)
 }
}

// Changchun's inner plaque has a broad carved frame with a black field.
// The narrow double fillet separates the lettering from the relief.
// Ornament stays on the frame. It has no vertices on the text plane.
export function springBorder(g,l,w,h,rim,rear){
 const shade=0x67401e,ground=0x8e5422,ochre=0xb27932,raised=0xce9246,light=0xf2c575
 const {thread,sweep,bead}=sculpt(g,h,l,M.foil)
 for(const [a,b,z,Z,c] of [
   [-.003,.011,-.003,.009,shade],[.011,.027,.009,.032,light],
   [.027,.039,.032,.038,raised],[.039,.05,.038,.025,ochre],
   [.05,.063,.025,.033,raised],[.063,.079,.033,.002,shade],
   [.079,.307,.002,.004,l>=2?ground:ochre],
   [.307,.325,.004,.027,raised],[.325,.341,.027,.024,ochre],
   [.341,.349,.024,.006,ground],[.349,.349,.006,rear,shade]
 ])rim(a,b,z,Z,c,M.foil)
 for(const a of sides){
   const x=.349*w*a
   g.rod([x,.791*h,-.019*h],[x,.912*h,-.076*h],.014*h,0x75452c,M.bronze,6)
 }
 if(l<2)return
 const rich=l===3
 const W=.5*w/h
 // Scrollwork rises from a continuous, chamfered timber backing.
 for(let edge=0;edge<4;edge++){
   const across=edge%2===0,sign=edge<2?1:-1
   const A=across?W:.5,B=across?.5:W
   const place=(u,v,d)=>[sign*(across?u:B+v),sign*(across?B+v:-u),d]
   const buds=across?15:5
   for(let j=0;j<buds;j++){
     const centre=(j+.5)/buds*2*A-A,wind=j%2?1:-1
     const points=[],m=rich?15:10
     for(let n=0;n<=m;n++){
       const t=n/m,a=t*TAU*1.14+(edge<2?.18:-.27),r=.112-.1*t
       points.push(place(centre-r*cos(a),.195+wind*(.025+r*.72*sin(a)),.014+t*.014))
     }
     thread(points,.018,j%3?ochre:raised,.45,rich?5:4,1)
     if(rich)thread([place(centre-.102,.117,.026),place(centre-.077,.092,.019),
       place(centre-.029,.096,.026),place(centre+.047,.131,.032)],.011,raised,.15,4,2)
   }
   // Pairs turning inwards above and below, a climbing stem at either end.
   if(!across){
     const stem=[]
     for(let k=0;k<=25;k++){
       const a=k/25,b=TAU*a*1.43
       stem.push([...place(1.24*(a-.5),.194+.078*sin(b),.046+.01*cos(b)),.036-.025*a])
     }
     sweep(stem,raised,rich?7:5,1)
     continue
   }
   for(const side of sides){
     const p=(t,y,z)=>place(t*side,y,z)
     const line=(a,r,c=raised,n=5)=>thread(a.map(v=>p(...v)),r,c,.27,n,rich?2:1)
     const body=[],dorsal=[],sections=rich?42:24
     for(let j=0;j<=sections;j++){
       const f=j/sections,a=TAU*f*1.51+PI*.31
       const x=.275+f*(W-.14),y=.184+.072*sin(a),z=.054+.014*cos(a)
       const size=.048-.043*f**2
       body.push([...p(x,y,z),size,.85*size])
       dorsal.push(p(x,y+.68*size,z+.61*size))
       if(rich&&j>2&&j%2===0&&j<sections-6){
         line([[x-.011,y-size*.69,z+size*.6],[x+.013,y,z+size*.89],[x-.004,y+size*.62,z+size*.58]],.0048,light,4)
       }
     }
     sweep(body,raised,rich?9:6,1)
     thread(dorsal,.007,light,.19,4,1)
     for(const [s,v] of [[.44,1],[.83,-1]]){
       line([[s,.22,.072],[s-.093,.203+v*.042,.074],[s-.05,.19+v*.09,.081],[s-.113,.191+v*.097,.09]],.019,raised)
       for(let d=-1;d<2;d++)line([[s-.115,.19+v*.097,.09],[s-.136+d*.018,.19+v*.12,.092],
        [s-.159+d*.03,.181+v*.11,.101]],.0081,light,4)
     }
     // Raised brows, an open jaw and two narrow horns.
     bead(...p(.245,.19,.085),.083,.069,.049,raised,rich?10:6)
     bead(...p(.161,.172,.111),.044,.029,.022,light,rich?8:6)
     line([[.128,.15,.124],[.17,.142,.139],[.218,.154,.134],[.255,.169,.129]],.009,shade)
     line([[.133,.132,.126],[.191,.126,.132],[.244,.145,.112]],.014)
     bead(...p(.196,.218,.126),.018,.017,.011,shade,7)
     bead(...p(.193,.222,.134),.006,.006,.005,light,6)
     line([[.153,.223,.11],[.181,.253,.111],[.243,.243,.121],[.298,.264,.111]],.013,light)
     for(const a of sides){
       line([[.253,.193+a*.044,.103],[.32,.19+a*.083,.103],[.352,.19+a*.077,.089],[.432,.195+a*.094,.071]],.011,light)
       line([[.144,.162,.107],[.094,.181+a*.042,.107],[.12,.186+a*.086,.113],[.173,.181+a*.101,.087]],.0066,light,4)
     }
   }
   bead(...place(0,.193,.086),.056,.06,.048,light,rich?11:7)
   thread([place(-.022,.234,.094),place(-.058,.259,.087),place(.049,.294,.054),place(.035,.261,.082),place(.048,.223,.079)],.012,raised,.19,5,2)
 }
 for(const s of sides)for(const t of sides){
   const x=s*(W+.19),y=t*.69
   for(let k=0;k<5;k++){
     const a=k*TAU/5+.31
     bead(x+.073*cos(a),y+.073*sin(a),.028,.052,.049,.032,ochre,rich?8:5)
   }
   bead(x,y,.061,.055,.055,.042,raised,rich?9:6)
   bead(x,y,.099,.026,.026,.012,light,6)
 }
}
