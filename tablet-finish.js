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
// The DPM frontal photograph shows a bright inner lip around 4–6 pixels
// against a field around 118 pixels high. The broad carving outside the
// lip has tight, uneven curls. The centre and lower corners are estimates.
// Ornament stays on the frame. It has no vertices on the text plane.
export function springBorder(g,l,w,h,rim,rear){
 const shade=0x52341d,ground=0x69441e,ochre=0x96642b,raised=0xb88b45,light=0xe4ba6f
 const {thread,sweep,bead}=sculpt(g,h,l,M.foil)
 for(const [a,b,z,Z,c] of [
   [-.003,.005,-.003,.009,shade],[.005,.023,.009,.032,light],
   [.023,.034,.032,.038,raised],[.034,.041,.038,.025,ochre],
   [.041,.047,.025,.033,raised],[.047,.054,.033,.002,shade],
   [.054,.307,.002,.004,ground],
   [.307,.325,.004,.027,raised],[.325,.341,.027,.024,ochre],
   [.341,.349,.024,.006,ground],[.349,.349,.006,rear,shade]
 ])rim(a,b,z,Z,c,M.foil)
 for(const a of sides){
   const x=.349*w*a
   g.rod([x,.791*h,-.019*h],[x,.912*h,-.076*h],.014*h,0x75452c,M.bronze,6)
 }
 const W=.5*w/h
 if(l<2){
   // At a shallow projected height retain the paired curves and the
   // central pearl. The stroke count and section order stay bounded.
   for(const sign of sides){
     bead(0,sign*.697,.056,.058,.058,.031,light,5)
     for(const side of sides){
       const neck=[],rim=[]
       const n=l?27:17
       for(let j=0;j<=n;j++){
         const f=j/n,x=.076+f*(W+.132)
         const a=f*TAU*2.09+.36*cos(TAU*f*2)
         neck.push([x*side,(.681+.073*sin(a))*sign,.041,.034+.009*cos(a)])
         if(l)rim.push([x*side,(.679-.084*sin(a+.431))*sign,.025,.014])
       }
       sweep(neck,raised,4,1)
       if(l)sweep(rim,ochre,3,1)
     }
     const stem=[]
     for(let k=0;k<=16;k++){
       const t=k/16
       stem.push([(W+.171+.079*sin(t*TAU*2.14))*sign,1.349*(t-.5),.04,.032])
     }
     sweep(stem,raised,4,1)
   }
   return
 }
 const rich=l===3
 // Scrollwork rises from a continuous, chamfered timber backing.
 for(let edge=0;edge<4;edge++){
   const across=edge%2===0,sign=edge<2?1:-1
   const A=across?W:.5,B=across?.5:W
   const place=(u,v,d)=>[sign*(across?u:B+v),sign*(across?B+v:-u),d]
   const buds=across?18:6
   for(let j=0;j<buds;j++){
     const centre=(j+.5)/buds*2*A-A,wind=j%2?1:-1
     const points=[],m=rich?14:9
     for(let n=0;n<=m;n++){
       const t=n/m,a=t*TAU*1.28+.19*edge+.29*sin(j*1.7),r=.11-.093*t
       points.push(place(centre-r*cos(a),.184+wind*(.036+r*.81*sin(a)),.019+t*.021))
     }
     thread(points,.021,j%3?raised:ochre,.45,rich?5:4,1)
     // Short ridges running back under the scrolls. Match the uneven
     // overlap of the carving on either side of the middle lantern.
     const vein=(u,v,d)=>place(centre+u,.184+wind*v,d)
     thread([vein(-.111,-.055,.025),vein(-.081,-.097,.031),vein(-.023,-.093,.04),
       vein(.055,-.052,.047),vein(.108,-.062,.028)],.017,ochre,.31,4,rich?2:1)
     if(rich)thread([vein(-.091,-.081,.046),vein(-.043,-.07,.047),
       vein(.018,-.039,.053),vein(.047,-.055,.049)],.008,light,.24,4,2)
   }
   // Pairs turning inwards above and below, a climbing stem at either end.
   if(!across){
     const stem=[]
     for(let k=0;k<=25;k++){
       const a=k/25,b=TAU*a*1.72+.2*cos(a*TAU*2)
       stem.push([...place(1.24*(a-.5),.185+.074*sin(b),.054+.01*cos(b)),.041-.016*a])
     }
     sweep(stem,raised,rich?7:5,1)
     continue
   }
   for(const side of sides){
     const p=(t,y,z)=>place(t*side,y,z)
     const line=(a,r,c=raised,n=5)=>thread(a.map(v=>p(...v)),r,c,.27,n,rich?2:1)
     const body=[],dorsal=[],sections=rich?42:24
     for(let j=0;j<=sections;j++){
       const f=j/sections,a=TAU*f*1.89+PI*.34+.39*sin(TAU*f*2)
       const x=.275+f*(W-.14),y=.184+.077*sin(a),z=.073+.013*cos(a)
       const size=.047-.036*f**4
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
   // Return the carving around the mitred corner with coiled tendrils.
   const curl=(u,v,z)=>[s*(W+u),t*(.5+v),z]
   const scroll=[]
   for(let j=0;j<=21;j++){
     const u=j/21,a=u*TAU*1.36+.84,r=.138-.112*u
     scroll.push([...curl(.183+r*cos(a),.181+r*sin(a),.037+.025*u),.019+.014*u])
   }
   sweep(scroll,raised,rich?7:5,1)
   for(const swap of [false,true]){
     const vine=[[.013,.247,.051],[.046,.16,.062],[.089,.117,.069],
       [.142,.092,.067],[.189,.105,.056],[.186,.145,.053]]
     thread(vine.map(([u,v,z])=>swap?curl(v,u,z):curl(u,v,z)),.022,ochre,.34,5,2)
   }
   thread([curl(.269,.085,.054),curl(.295,.144,.067),
     curl(.276,.236,.071),curl(.216,.249,.078),curl(.183,.222,.089)],.011,light,.27,4,2)
 }
}
