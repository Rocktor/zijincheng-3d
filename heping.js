// Raised glaze on the flanking screens of Tianyi Men. The gate catalogue
// and photographs show the two cranes in the central lobed field, with
// smaller birds at the four cut-away corners. Scale and relief are fitted.
import {M,C,sides,TAU,norm} from './geometry.js'
import {sculpt} from './ceramic.js'
import {roof} from './roof.js'
const {PI,cos,sin,pow,abs,max}=Math
const E=M.enamel,ochre=0xd49741,light=0xf5c165,pear=0xe9d095
const glaze=0x23614b,dark=0x274538,slate=0x353a2e,rust=0xad5933,base=0xb1a08a
const yellow=0xdc9c37,honey=0xb57235,cream=0xe8cf97
const stained=0xb56245

// Local coordinates run along the plane of each screen. Linear dimensions
// are fractions of its cloud field, with an independent height for the slip.
function bird(g,l,p,s,ang,flip,flight){
 const a=cos(ang),b=sin(ang)
 const point=(x,y,z=.018)=>[p[0]+s*(a*x*flip-b*y),p[1]+s*(b*x*flip+a*y),p[2]+s*z]
 const {sweep:f,thread:t,bead:r}=sculpt(g,1,l,E)
 const strip=(v,c,z=.027,q=1)=>{
    f(v.map(([x,y,w,h])=>[...point(x,y,z),w*s*q,(h||w*.65)*s*q]),c,l>1?8:5,l>1?3:1,[0,0,1])
 }
 // Swept secondary feathers grow from the two shoulder blades. The
 // primaries curve away from each other and end at separate pointed tips.
 strip([[-.21,.071,.017],[-.096,.053,.096],[.034,.011,.093],[.168,-.021,.05],[.25,-.029,.006]],cream,.056)
 strip([[-.142,.037,.053],[-.192,.089,.039],[-.198,.169,.026],
   [-.15,.231,.024],[-.128,.291,.025],[-.165,.33,.036],[-.201,.324,.023]],pear,.08)
 strip([[-.19,.32,.014],[-.228,.31,.013],[-.28,.29,.002]],light,.086)
 if(l>1){
   r(...point(-.163,.35,.085),.019*s,.009*s,.01*s,rust,7)
   r(...point(-.18,.326,.106),.008*s,.009*s,.01*s,slate,7)
 }
 for(let v of sides){
   const back=v<0
   const w=flight?(back?1.139:1.012):.883
   const tip=back?.302:.365
   strip([[.02,-v*.005,.062],[.021,v*.106*w,.11],[.064,v*.159*w,.113],
     [.181,v*.263*w,.069],[.257,v*tip*w,.004]],cream,.04)
   if(l){
     for(let i=0;i<(l>1?7:4);i++){
       const u=i/(l>1?6:3),X=.25+.053*sin(PI*u)+.017*u
       const Y=(tip-.235*u)*v*w
       strip([[.017,v*(.124-.084*u),.018],[.112,v*(.212-.131*u)*w,.03],
         [X-.039,Y*.939,.022],[X,Y,.002]],i%3===1?0xd2ad60:pear,.089)
       if(l>1)t([point(.079,v*(.16-.105*u),.101),point(.18,Y*.817,.101),point(X-.022,Y*.98,.096)],.0041*s,light,.713,4)
     }
     for(let i=0;i<3;i++)strip([[.158,-.01,.013],[.233,.013*i-.024,.018],
       [.307+.022*i,.023*i-.056,.002]],i===1?0x916035:cream,.057)
     t([point(.174,-v*.011,.072),point(.261,-v*.015,.076),
       point(.392,-v*.027,.06),point(.433,-v*.032,.051)],.008*s,light,.658,5)
     if(l>1)for(const d of sides)t([point(.408,-v*.03,.057),
       point(.445,-v*.03+d*.018,.056)],.0048*s,light,.67,4)
   }
 }
}
// A band of separately modelled, alternating raised cloud heads and
// hooked tails. Recesses remain green when seen from the side.
function scroll(g,l,x,y,z,size,dir=1,tilt=0){
 const c=cos(tilt),s=sin(tilt),u=size
 const P=(a,b,d)=>[x+u*(a*dir*c-b*s),y+u*(a*dir*s+b*c),z+u*d]
 const {sweep:f,thread:t}=sculpt(g,1,l,E)
 f([[-.736,-.057,.197],[-.353,.006,.268],[.063,-.077,.241],[.566,-.253,.135],
     [.874,-.185,.084],[1.061,.057,.013]].map(([x,y,r])=>[...P(x,y,.119),u*r,u*.164]),honey,l>1?6:5,l>1?2:1,[0,0,1])
 for(const [a,b,r] of [[-.563,.073,.347],[-.121,.276,.443],[.27,.057,.326]]){
   g.oval(...P(a,b,.156),r*u,r*u*.818,r*u*.515,ochre,E,l>1?9:6)
   if(l>1){
     const points=[]
     for(let i=0;i<=14;i++){
       const h=i/14,A=h*TAU*1.232-1.163,R=r*(.933-.818*h)
       points.push(P(a+cos(A)*R,b+sin(A)*R*.823,.286+(.059*h)))
     }
     t(points,u*.062,light,.539,5,1)
   }
 }
 if(l>1)t([P(-.684,-.15,.276),P(-.123,-.14,.271),P(.188,-.146,.25),
     P(.537,-.334,.239),P(.763,-.331,.208),P(.951,-.127,.169)],u*.083,light,.676,5,2)
}
function cloudField(g,l){
 const R=l>1?144:l?72:32
 const pt=(t,b=0,z=.043)=>{
    const a=.807+.189*Math.sqrt(max(0,.5+.5*cos(t*8)))+b
    return [sin(t)*a*1.083,cos(t)*a,z]
 }
 for(let i=0;i<R;i++){
   const a=TAU*i/R,b=TAU*(i+1)/R
   g.tri([0,0,.043],pt(a),pt(b),glaze,E,undefined,.944,[0,0,1])
   if(l){
     g.rod(pt(a,-.011,.062),pt(b,-.011,.062),.021,light,E,7)
     g.rod(pt(a,.022,.04),pt(b,.022,.04),.026,honey,E,7)
     g.rod(pt(a,-.048,.044),pt(b,-.048,.044),.011,dark,E,5)
   }
 }
 const clouds=[[-.18,.603,.193,1,.281],[.061,.473,.164,-1,-.361],
  [-.551,.411,.138,1,-.138],[-.32,.25,.16,1,-.41],[-.636,.109,.145,1,.375],
  [-.311,.006,.099,-1,.06],[.021,.015,.15,1,-.25],[.394,.054,.147,1,.017],
  [.583,-.111,.187,1,-.323],[.281,-.255,.131,-1,.373],[.484,-.478,.134,-1,-.415],
  [.189,-.623,.197,1,.544],[-.043,-.515,.136,-1,.243],[-.186,-.747,.116,1,.13]]
 if(l)for(const [x,y,s,v,a] of clouds)scroll(g,l,x,y,.042,s,v,a)
 bird(g,l,[.41,.263,.081],.943,.586,-1,true)
 bird(g,l,[-.417,-.293,.087],.978,.832,1,false)
}
// Triangular spandrels share the glaze, not the pose of the larger pair.
function corner(g,l,u,v){
 const X=1.445*u,Y=1.096*v,k=.862
 const p=(x,y,z=.052)=>[X-u*x,Y-v*y,z]
 const path=Array.from({length:11},(_,i)=>p(k*i/10,k*(1-i/10)-.074*sin(i*PI/10)))
 for(let i=0;i<10;i++)g.tri(p(0,0),path[i],path[i+1],glaze,E,undefined,.91,[0,0,1])
 if(l)g.line(path,.017,ochre,E,6)
 bird(g,l,p(.258,.256,.064),.626,PI*.247*u*v,-u,false)
 if(l>1){
    scroll(g,2,...p(.082,.538,.053),.073,1,-PI/2)
    scroll(g,2,...p(.554,.079,.053),.084,u)
 }
}
// The shoulders step down to the low wall. Both sides are glazed and
// carry the same composition in the rear view of the museum catalogue.
export const screenWidth=3.258
export function wingScreen(g,ceramicBay,cast){
 const L=g.level,W=screenWidth,D=.704,H=3.541,y=2.278
 const band=(Y,h,d,c,m=E,w=W)=>g.box(0,Y,0,w,h,d,c,m,1.2,true)
 band(.012,.145,D+.23,base,M.stone,W+.094)
 band(.146,.135,D+.158,0xc9b8a2,M.stone,W+.052)
 band(.273,.598,D+.025,0xc28543)
 band(.845,.224,D+.131,honey)
 band(1.047,H-1.047,D,stained,M.plaster)
 if(L)for(const [Y,h,d,c,m] of [
   [.274,.066,D+.13,0xe3d2b6,M.stone],[.339,.084,D+.039,honey],[.421,.092,D+.012,0xedc17b,M.brocade],
   [.514,.027,D+.076,yellow],[.539,.061,D+.095,ochre],[.593,.126,D+.065,0xe4ad64,M.flowerBand],
   [.715,.025,D+.158,yellow],[.738,.071,D+.189,0xcd8734],[.804,.074,D+.207,honey],
   [.889,.073,D+.229,yellow],[.956,.105,D+.124,0xd2a567,M.brocade]
 ])band(Y,h,d,c,m||E)
 for(const v of sides)g.at(0,y,D/2*v,v<0?PI:0,()=>{
   const b=(x,h,z,w,d,t,c,m=E)=>g.box(x,h,z,w,d,t,c,m,1.21,true)
   for(let s of sides){
     b(s*1.548,-1.232,.043,.161,2.465,.114,ochre)
     b(0,s*1.183-.068,.043,3.228,.136,.116,ochre)
     if(L){
        b(s*1.446,-1.119,.053,.033,2.235,.057,light)
        b(s*1.5,-1.174,.081,.032,2.329,.057,honey)
        b(0,s*1.086-.013,.058,2.893,.028,.04,light)
        b(0,s*1.124-.013,.045,2.926,.036,.042,honey)
     }
   }
   // A small coloured silhouette remains as the camera recedes.
   if(!L){
     g.oval(0,0,.04,1.024,.922,.042,glaze,E,8)
     for(let s of sides)g.oval(.4*s,.254*s,.081,.193,.337,.031,cream,E,6)
     return
   }
   g.piece('云鹤琉璃影壁',0,0,.012,1.958,0,(m,l)=>{
     cloudField(m,l)
     for(let u of sides)for(let v of sides)corner(m,l,u,v)
   },1.438,2.154,44)
   g.pieces.at(-1).reliefNormal=[0,v]
 })
 band(H-.082,.136,D+.143,yellow)
 band(H+.051,.043,D+.234,glaze)
 band(H+.085,.179,D+.203,0xd5b975,M.brocade)
 band(H+.255,.046,D+.239,ochre)
 band(H+.298,.217,D+.052,dark)
 band(H+.493,.104,D+.533,glaze)
 band(H+.587,.056,D+.618,yellow)
 if(L)for(let s of sides)for(let j=-4;j<=4;j++){
   const x=j*.344
   g.box(x,H+.289,.433*s,.136,.079,.25,glaze,E)
   g.box(x,H+.359,.513*s,.251,.063,.203,0x548568,E)
   g.box(x,H+.426,.512*s,.102,.075,.264,glaze,E)
   if(L>1)for(let v of sides){
     g.box(x+.103*v,H+.415,.553*s,.063,.079,.109,glaze,E)
     g.rod([x,H+.312,.513*s],[x+.143*v,H+.507,.622*s],.031,0x457461,E,5)
   }
 }
 roof(g,{w:W+.611,d:D+1.078,h:.838,y:H+.621,scale:.252,lift:.112,ornament:.367,beasts:0,ceramicBay,pottery:{count:[11,7],cast}})
}
