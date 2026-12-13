// The two state rooms share joinery conventions but have different
// silhouettes, ornaments, seats, incense stands and levels. Coordinates
// are proportions fitted from frontal views, not surveyed measurements.
// Original sources, process and license: tools/harmony-relief.mjs.
import {casts} from './zhonghe-cast.js'
import {M,C,sides,TAU,norm} from './geometry.js'
import {sculpt} from './ceramic.js'
const {sin,cos,PI,abs,min}=Math
const G=M.foil,B=M.wood,K=M.chased
const gold=0xe1b762,bright=0xffdf99,amber=0x99592e
const lac=0x721919,lake=0xb12536,rose=0x770c1c
const black=0x2e1d18,edge=0x533324,old=0x897357,stone=0x75755e
const crops=[
 [8,8,653,173],[674,8,338,173],[8,195,241,88],[262,195,388,164],
 [663,195,349,102],[8,297,241,77],[663,311,349,75],
 [8,400,640,182],[662,400,350,182],[8,596,316,150],[338,596,116,169],
 [468,596,174,181],[656,596,356,90],[656,700,356,86],
 [8,760,435,80],[8,854,1004,162],[459,795,551,47]
]
const inset=(n,u,v)=>{
 const [x,y,w,h]=crops[n]
 return [(x+1.1+u*(w-2.2))/1024,(y+1.1+v*(h-2.2))/1024]
}
function panel(g,n,x,y,z,w,h,tint,v=1){
 const a=x-w/2,b=x+w/2
 g.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],tint,K,[...inset(n,v<0?1:0,0),...inset(n,v<0?0:1,1)],1,[0,0,1])
}
// Two edges of each openwork carving, from left to right. The backing
// and thickness follow both edges, even under the curled ear pieces.
const profiles={
 0:[[.35,.499,.534,.493,.458,.539,.704,.742,.775,.844,.947,1,.933,.861,.824,.735,.731,.532,.466,.515,.611,.57,.419],
    [.34,.138,.097,.058,.075,.102,.112,.149,.155,.157,.16,.165,.164,.169,.169,.172,.146,.064,.08,.138,.162,.218,.401]],
 1:[[.425,.714,.786,.844,.865,.828,.786,.727,.653,.61,.495,.417,.334,.322,.293,.318,.351],
    [.408,.198,.097,.072,.059,.137,.074,.088,.065,.08,.104,.132,.134,.117,.138,.139,.183]],
 3:[[.456,.576,.617,.56,.431,.423,.485,.583,.644,.711,.935,.938,.715,.621,.541,.441,.385,.413,.548,.571,.527,.409],
    [.436,.306,.274,.163,.064,.089,.109,.148,.177,.201,.196,.187,.195,.177,.169,.118,.083,.075,.103,.248,.291,.399]],
 7:[[.421,.541,.638,.65,.599,.67,.716,.772,.824,.808,.835,.91,.98,.902,.85,.821,.822,.776,.701,.644,.604,.638,.633,.562,.438],
    [.393,.251,.19,.157,.076,.114,.158,.207,.243,.219,.217,.251,.314,.252,.213,.223,.221,.191,.166,.083,.101,.149,.2,.27,.39]],
 8:[[.338,.539,.568,.692,.759,.835,.781,.684,.721,.699,.68,.578,.563,.576,.543,.496,.426],
    [.331,.319,.247,.147,.083,.113,.14,.188,.243,.314,.352,.369,.39,.413,.432,.439,.42]],
 9:[[.074,.251,.39,.42,.426,.581,.682,.684,.743,.862,.886,.954,.893,.763,.736,.683,.655,.566,.425,.433,.387,.24,.085],
    [.041,.094,.125,.147,.23,.283,.295,.334,.346,.342,.283,.218,.287,.346,.35,.332,.299,.271,.222,.146,.111,.098,.041]]
}
function carving(g,l,id,x,y,z,w,h,v=1){
 const [top,bottom]=profiles[id],n=top.length-1,rows=l>1?4:l?2:1
 const chair=id===3||id===9,col=id===3?black:chair?amber:gold
 const thick=chair?.075:.125
 const pt=(i,a,back=false)=>{
    const k=v<0?n-i:i
    const Y=bottom[k]+a*(top[k]-bottom[k]),t=k/n
    const d=.471+.313*sin(PI*a)+.14*sin(27.28*t+3.81*a)+.154*sin(17.91*a-18.45*t)
    return {p:[x+w*(i/n-.5),y+h*Y,z+thick*(back?-.61:d)],uv:inset(id,t,1-Y)}
 }
 for(let i=0;i<n;i++){
   for(let j=0;j<rows;j++){
     const a=pt(i,(j+1)/rows),b=pt(i+1,(j+1)/rows),c=pt(i+1,j/rows),d=pt(i,j/rows)
     g.quad(a.p,b.p,c.p,d.p,col,K,[...a.uv,...b.uv,...c.uv,...d.uv])
   }
   for(const k of [0,1]){
     const j=k?i:i+1,t=k?i+1:i
     g.quad(pt(j,k,true).p,pt(t,k,true).p,pt(t,k).p,pt(j,k).p,col,G)
   }
   g.quad(pt(i+1,1,true).p,pt(i,1,true).p,pt(i,0,true).p,pt(i+1,0,true).p,col,chair?B:G)
 }
 if(l&& !chair){
   const {thread,bead}=sculpt(g,1,min(2,l),G)
   const side=id===1||id===8
   for(const t of side?[v]:sides){
     const u=x-t*w*(side?.279:.395),Y=y+h*(side?.489:.415)
     const r=h*(side?.159:.148)
     const points=Array.from({length:14},(_,k)=>{
       const f=.052+.262*k/13,a=2.052+k*.509
       return [u+t*r*3*f*cos(a),Y+r*3*f*sin(a),z+thick*(.963+.12*cos(k*.41))]
     })
     bead(u,Y,z+thick*.976,r*.258,r*.258,.029,bright,6)
     thread(points,r*.121,bright,.636,5,1)
   }
 }
}
// A face with a stepped or arched rail. All layers follow the same ogee
// instead of letting a rectangular cloth cut through the lower corners.
function field(g,l,x,w,b,top,profile,flip,paint,cloth,small=false){
 const H=i=>top+profile[flip<0?profile.length-1-i:i]
 const n=profile.length-1
 const layers=[
   [0,-.018,paint,B],[.031,.037,bright,G],[.047,.049,paint,B],
   [.111,.051,gold,G],[.132,.054,stone,B],[.184,.056,old,B],[.208,.059,cloth,B]
 ]
 for(const [off,z,col,mat] of layers){
   if(!l&&(off===.031||off===.184||off===.047||off===.132))continue
   const a=off*(small?.581:1),left=x-w*.5+a,d=(w-2*a)/n
   if(d<=0)continue
   for(let i=0;i<n;i++){
     const X=left+i*d,A=H(i)-a,D=H(i+1)-a
     const under=b+a
     g.quad([X,A,z],[X+d,D,z],[X+d,under,z],[X,under,z],col,mat,[i/n,0,(i+1)/n,1],1,[0,0,1])
     if(off===0){
       g.quad([X,A,-.115],[X+d,D,-.115],[X+d,D,z],[X,A,z],paint,B)
       g.quad([X+d,D,-.115],[X,A,-.115],[X,b,-.115],[X+d,b,-.115],lac,B)
     }
     if(l&&off===.031){
       g.rod([X,A,.067],[X+d,D,.067],small?.01:.016,bright,G,6)
     }
   }
 }
 for(let v of sides){
   const X=x+v*(w/2-.019),h=H(v===1?n:0)-b
   if(h>.042){
     g.post(X,b,0,small?.034:.072,h,paint,B,l?12:7)
     g.post(X,b,small?.034:.075,small?.008:.013,h,gold,G,6)
     for(let y of [b+.012,b+h-.036])
       g.lathe(X,y,0,[[0,.078],[.023,.087],[.052,.082]],gold,G,l?12:7)
   }
 }
}
// A perforated, closed-back relief. Zeroes are air. Use mid-edge crossings
// at the rims so the holes stay open even if no bitmap has been decoded.
// Coarse entry views keep the profile and share the same atlas registration.
const rawRelief=[]
function relief(g,l,id,x,y,z,w,h,flip=1){
 if(g.openingInk)return carving(g,l,id,x,y,z,w,h,flip)
 const key=id===3?2:id,[N,H,data]=casts[key],chair=id===3
 let heights=rawRelief[key]
 if(!heights){
   const bytes=atob(data)
   heights=rawRelief[key]=new Uint8Array(bytes.length*2)
   for(let i=0;i<bytes.length;i++){
     const p=bytes.charCodeAt(i)
     heights[i*2]=p&15;heights[i*2+1]=p>>4
   }
 }
 const colour=chair?0x563820:0xffcc68,back=chair?0x3c2519:0xb47127
 const stride=l>=2?1:2,at=(i,j)=>heights[(flip<0?N-i:i)+j*(N+1)]||0
 const solid=chair?.036:.053
 const point=(i,j,a,ox,oy,border=false)=>{
   const u=i/N,v=j/H,f=a/15
   const bulge=(chair?.16:.23)*sin(PI*u)
   const Z=z+solid*(.456+f*.849+bulge+(border?-.231:0))
   const p=[x+w*(u-.5),y+h*(1-v),Z]
   return {p,back:[p[0],p[1],z-solid*.69],uv:inset(id,flip<0?1-u:u,v),n:norm([ox,oy,1]),ao:.55+f*.85}
 }
 function sample(i,j){
   const a=at(i,j)
   if(!a)return {empty:true,i,j}
   const nx=(at(i-1,j)-at(i+1,j))*.089,ny=(at(i,j+1)-at(i,j-1))*.089
   return {...point(i,j,a,nx,ny),i,j,a}
 }
 function edge(a,b){
   const c=a.empty?b:a
   return point((a.i+b.i)*.5,(a.j+b.j)*.5,c.a*.81,c.n[0]*1.32,c.n[1]*1.32,true)
 }
 function face(a,b,c,d){
   if(d){
     g.quad(a.p,b.p,c.p,d.p,colour,K,[...a.uv,...b.uv,...c.uv,...d.uv],[a.ao,b.ao,c.ao,d.ao],[a.n,b.n,c.n,d.n])
     g.quad(d.back,c.back,b.back,a.back,back,chair?B:G,undefined,.756,[0,0,-1])
   }else{
     g.tri(a.p,b.p,c.p,colour,K,[...a.uv,...b.uv,...c.uv],(a.ao+b.ao+c.ao)/3,[a.n,b.n,c.n])
     g.tri(c.back,b.back,a.back,back,chair?B:G,undefined,.756,[0,0,-1])
   }
 }
 let last
 for(let j=0;j<=H;j+=stride){
   const row=[]
   for(let i=0;i<=N;i+=stride){
     const c=sample(i,j)
     row.push(c)
     if(i===0||j===0)continue
     const k=row.length-1,a=last[k-1],b=last[k],d=row[k-1]
     const count=+!!a.empty+!!b.empty+!!c.empty+!!d.empty
     if(!count){face(a,b,c,d);continue}
     if(count===4)continue
     const path=[],q=[a,b,c,d]
     for(let m=0;m<4;m++){
       const t=q[m],r=q[(m+1)&3]
       if(!t.empty)path.push(t)
       if(!!t.empty!==!!r.empty){
         const e=edge(t,r)
         path.push(e)
         e.out=!t.empty
       }
     }
     for(let m=1;m<path.length-1;m++)face(path[0],path[m],path[m+1])
     for(let m=0;m<path.length;m++){
       const A=path[m],D=path[(m+1)%path.length]
       if(!A.out)continue
       g.quad(A.p,A.back,D.back,D.p,back,chair?B:G,undefined,.837)
     }
   }
   last=row
 }
}
// Zhonghe: the clear warm panels have no painted dragons. The carved
// crowns sit above rolled lacquer rails and two separate recessed lights.
// A single arch laid over all three panels would cover the wing joints.
function zhongheScreen(g,l){
 const w=1.544,s=.706,angle=.156,red=0x982025,lite=0xdbac50
 const fine=l&&!g.openingInk
 function leaf(v){
   const W=v?s:w,base=.312
   const curve=v?[.023,.023,.023,.02,.019,.016,.008,-.004,-.03,-.069,-.103,-.112,-.117]:
     [-.101,-.096,-.075,-.028,-.001,.013,.014,.014,.014,.014,.014,.013,-.001,-.028,-.075,-.096,-.101]
   const sign=v||1,top=v?1.792:2.113,cap=top+.334
   const y=i=>curve[sign===1?i:curve.length-1-i]
   const n=curve.length-1
   g.box(0,.021,-.017,W+.004,base-.02,.177,red,B)
   for(const Y of [.046,.127,.262,.308])g.box(0,Y,.078,W+.003,.016,.025,lite,G)
   if(fine){
     g.box(0,.149,.075,W-.113,.089,.015,0xb28854,M.board)
     g.box(0,.148,.077,W-.161,.039,.016,0x876c4a,M.board)
     panel(g,2,0,.038,.094,W-.082,.068,amber)
   }
   // The gold, green-grey, and ochre fillets track the stepped return
   // at the shoulder. The small crown panel is raised above the long one.
   function framed(low,high,upper){
     const steps=upper?.68:1
     const bands=[[0,.013,red,B],[.026,.032,0xf6ce78,G],[.041,.045,0x9f2221,B],[.094,.049,0xbb8138,G],[.107,.051,0x776a4c,M.board],[.151,.053,0xae8041,M.board],[.165,.055,0xeac07b,M.board]]
     for(const [a,z,col,mat] of bands){
       if(!fine&&a!==0&&a!==.026&&a!==.107&&a!==.165)continue
       const t=a*steps,A=-W*.5+t,dx=(W-2*t)/n
       for(let i=0;i<n;i++){
         const x=A+dx*i,T=high+y(i),R=high+y(i+1)
         const U=low+(upper?y(i):0),V=low+(upper?y(i+1):0)
         g.quad([x,T-t,z],[x+dx,R-t,z],[x+dx,V+t,z],[x,U+t,z],col,mat,[i/n,0,(i+1)/n,1],1,[0,0,1])
         if(a===0){
           g.quad([x,T,-.103],[x+dx,R,-.103],[x+dx,R,z],[x,T,z],red,B)
           g.quad([x+dx,R,-.103],[x,T,-.103],[x,U,-.103],[x+dx,V,-.103],lac,B)
         }
       }
     }
   }
   framed(base,top,false)
   framed(top-.018,cap,true)
   for(const f of sides){
     const X=f*(W/2-.014),Y=cap+y(f<0?0:n)
     g.post(X,base,-.021,.045,Y-base,red,B,fine?10:5)
     g.post(X,base,.043,.01,Y-base,bright,G,5)
     g.lathe(X,Y-.091,.006,[[0,.048],[.024,.058],[.062,.062],[.083,.051]],gold,G,fine?10:6)
   }
   if(!v)relief(g,l,0,0,cap-.098,.017,2.292,.689)
   else relief(g,l,1,v*.126,cap-.09,.018,1.134,.523,-v)
   if(!fine)return
   // A red scrolled terminal under each projecting ear, with a line
   // of gold curving into its centre. The crown is clear of this trim.
   const wood=sculpt(g,1,1,B),wire=sculpt(g,1,1,G)
   const path=Array.from({length:n+1},(_,i)=>[(i/n-.5)*W,cap+y(i)+.013,.037])
   wood.thread(path,.048,red,1,8)
   wire.thread(path.map(([x,Y])=>[x,Y+.009,.084]),.009,lite,1,5)
   for(const f of v?[v]:sides){
     const X=f*(W*.5+.039),Y=cap-.039
     const curl=[[X-.108*f,Y-.045,.043],[X-.006*f,Y-.059,.046]]
     for(let i=0;i<14;i++){
       const a=i*.412-1.321,r=.081-.0046*i
       curl.push([X+f*r*cos(a),Y+r*sin(a),.041])
     }
     wood.thread(curl,.048,red,.86,7)
     wire.thread(curl.map(([x,y])=>[x,y+.006,.093]),.0097,lite,.85,5)
   }
   const band=Array.from({length:n+1},(_,i)=>[(i/n-.5)*W,top+y(i),.059])
   wood.thread(band,.031,0x8b141d,1,7)
   wire.thread(band.map(([x,y])=>[x,y+.009,.092]),.008,lite,1,5)
 }
 leaf(0)
 for(const v of sides){
   g.at(v*(w*.5+s*.5*cos(angle)+.027),0,s*.5*sin(angle),v*angle,()=>leaf(v))
   if(fine)for(const y of [.462,1.323,1.816])g.post(v*(w*.5+.013),y,.036,.031,.116,amber,G,8)
 }
}
function baoheScreen(g,l){
 const w=1.662,s=.926,angle=.185
 const cloth=0xffe6ba,col=rose
 function leaf(v){
   const W=v?s:w
   const base=.317
   const height=2.185
   const outline=v?[.022,.021,.029,.025,.017,-.014,-.052,-.047,-.079,-.153,-.248]:[.024,.016,.003,0,0,0,0,0,.003,.016,.024]
   field(g,l,0,W,base,height,outline,v,col,cloth)
   if(!v){
     const Y=2.593
     const curve=[-.097,-.042,-.011,-.021,-.039,-.014,.029,.067,.029,-.014,-.039,-.021,-.011,-.042,-.097]
     field(g,l,0,W,2.171,Y,curve,1,col,cloth,true)
     carving(g,l,7,0,Y-.146,.032,2.41,.68)
   }else{
     const y=1.842
     carving(g,l,8,v*.032,y,.016,1.126,.502,-v)
   }
   const paint=lake
   g.box(0,.025,-.028,W+.042,base-.024,.221,paint,B)
   if(l){
     for(const Y of [.047,.132,base-.071,base-.012])g.box(0,Y,.083,W+.04,.024,.036,Y===.132?col:gold,G)
     panel(g,13,0,.087,.105,W-.05,.162,gold)
   }
 }
 leaf(0)
 for(const v of sides){
   const x=v*(w*.5+s*.5*cos(angle)+.013)
   g.at(x,0,s*.5*sin(angle),v*angle,()=>leaf(v))
   if(l)for(const y of [.541,1.624])g.post(v*w*.5,y,.032,.029,.174,amber,G,8)
 }
}

// The low dark seat has a separate yellow mattress, bolster, arched
// back and exposed rosewood apron. The taller gilt seat has an open
// frame, three back panels, a square centre medallion and a carved foot.
function seat(g,l,mid){
 const w=mid?1.567:1.301,h=mid?.387:.632,d=mid?.824:.805
 const edgeCol=mid?edge:gold,body=mid?black:amber,mat=mid?B:G
 const {thread,sweep}=sculpt(g,1,min(2,l),mat)
 for(const v of sides)for(const t of sides){
   const x=v*(w/2-.103),z=t*(d/2-.089)
   g.box(x,.022,z,.103,h-.045,.107,body,mat)
   g.box(x,.018,z,.171,.055,.141,edgeCol,mat)
   if(l){
     sweep([[x,.046,z,.052],[x+.053*v,h*.288,z+.02*t,.068],[x+.012*v,h*.381,z,.047],[x,h*.475,z,.089]],edgeCol,7)
     g.oval(x+.041*v,h*.209,z+t*.063,.039,.027,.031,edgeCol,mat,6)
   }
 }
 g.box(0,.106,0,w-.072,h-.118,d-.059,body,mat)
 for(const [Y,b,off] of [[h*.29,.045,.012],[h*.738,.032,.027],[h*.857,.046,.02],[h-.055,.055,.044]]){
   g.box(0,Y,0,w+off,b,d+.016,edgeCol,mat)
 }
 panel(g,mid?4:12,0,h*.307,d*.5+.017,w-.015,h*.469,edgeCol)
 const W=mid?.836:.758
 g.box(0,.006,d*.733,W,.061,.35,edgeCol,mat)
 g.box(0,.055,d*.733,W-.061,.117,.326,body,mat)
 g.box(0,.151,d*.733,W+.041,.031,.37,edgeCol,mat)
 if(!mid)panel(g,14,0,.052,d*.733+.171,W,.102,gold)
 if(mid){
   const yellow=0xf7c72d
   if(l){
     const carving=sculpt(g,1,1,B)
     for(const v of sides){
       const p=[[0,h*.421,d*.5+.012],[.128*v,h*.406,d*.5+.012],[.262*v,h*.544,d*.5+.018],[.436*v,h*.46,d*.5+.018],[.599*v,h*.505,d*.5+.012],[.677*v,h*.311,d*.5+.012]]
       carving.thread(p,.023,0x573c23,.73,6,2)
       carving.thread(p.map(([x,y,z])=>[x,y+.055,z]),.009,0x805b34,.68,5,2)
       for(const z of [-1,1]){
         const x=v*(w*.5-.08)
         carving.sweep([[x,.071,z*.357,.045],[x-.026*v,.122,z*.37,.066],[x+.018*v,.238,z*.39,.069],[x,h-.07,z*.369,.077]],0x462d1d,8,2)
         carving.scroll(x,.188,z*.447,.038,1,.009,0x735538,.117,v)
       }
       carving.scroll(v*.326,.136,d*.733+.154,.034,1,.009,0x866341,.761,v)
     }
   }

   g.box(0,h,-.021,w-.142,.088,d-.094,yellow,M.silkGold)
   g.box(0,h+.077,-.314,w-.159,.341,.171,body,B)
   // Three padded pieces sit in the opening. Flatten their middle
   // sections and round the sewn corners. Curved surfaces carry their
   // own weave so there is no hard-edged patch in front of the bolster.
   for(const [Y,Z,A,T,D,k] of [[h+.077,.01,w*.468,.083,d*.486,6],[h+.269,-.186,w*.441,.137,.159,5],[h+.371,-.201,.266,.146,.14,5]]){
     if(!l){g.box(0,Y-T,Z,2*A,2*T,2*D,yellow,M.silkGold);continue}
     const pow=x=>Math.sign(x)*(abs(x)**.429)
     const N=l>1?20:12,H=l>1?9:5
     function surface(i,j){
       const lat=(j/H-.5)*PI,az=(i/N-.5)*TAU
       const bend=pow(cos(lat)),X=pow(sin(az))*bend,U=pow(cos(az))*bend,V=pow(sin(lat))
       const wrinkle=.041*sin(18*X+V*.168)*(1-abs(V))
       return {p:[A*X,Y+T*(V-.068*X*X),Z+D*U*(1+wrinkle)],uv:inset(k,.501+.489*X,.5-.476*V)}
     }
     for(let j=0;j<H;j++)for(let i=0;i<N;i++){
       const a=surface(i,j+1),b=surface(i+1,j+1),c=surface(i+1,j),d=surface(i,j)
       if(i>=N*.25&&i<N*.75){
         g.quad(a.p,b.p,c.p,d.p,yellow,K,[...a.uv,...b.uv,...c.uv,...d.uv])
       }else g.quad(a.p,b.p,c.p,d.p,yellow,M.silkGold)
     }
     if(l>1){
       const fine=sculpt(g,1,1,G)
       for(const row of [1,H-1])fine.thread(Array.from({length:N+1},(_,i)=>surface(i,row).p),.006,0xffce57,.66,5,1)
     }
   }
   relief(g,l,3,0,h+.407,-.376,.831,.412)
   for(const v of sides){
     const X=w*.456*v
     g.post(X,h+.033,-.313,.044,.448,body,B,7)
     g.post(X,h+.135,.287,.044,.263,edgeCol,B,7)
     thread([[0,h+.421,-.374],[X*.744,h+.398,-.369],[X,h+.442,-.337],[X,h+.397,.037],[X,h+.357,.314],[X,h+.144,.307]],.042,body,.935,7)
     g.oval(X,h+.452,-.334,.059,.049,.043,body,B,7)
     if(l){
       const P=Array.from({length:16},(_,i)=>{
         const a=.451*i,r=.071-.0033*i
         return [X+r*cos(a),h+.506+r*sin(a),-.318+.019*sin(a*2)]
       })
       thread(P,.017,edgeCol,.611,5)
       thread([[X,h+.388,.3],[X+.027*v,h+.318,.337],[X-.025*v,h+.246,.316],[X,h+.208,.307]],.02,edgeCol,.86,6,3)
     }
   }
 }else{
   const z=-.315
   g.box(0,h-.005,z,w-.128,.348,.081,amber,G)
   g.box(0,h+.049,z,.417,.674,.099,gold,G)
   panel(g,11,0,h+.191,z+.052,.379,.449,gold)
   panel(g,16,0,h+.037,z+.057,.339,.122,amber)
   carving(g,l,9,0,h+.597,z+.017,1.321,.465)
   for(const v of sides){
     const X=v*.544
     g.box(v*.402,h+.035,z,.382,.169,.107,gold,G)
     g.box(v*.474,h+.125,z,.293,.451,.095,amber,G)
     panel(g,10,v*.468,h+.183,z+.058,.314,.393,amber,v)
     g.post(X,h,.284,.044,.345,gold,G,8)
     g.post(X,h,z,.05,.686,edgeCol,G,8)
     sweep([[X,h+.276,.286,.054],[X+.03*v,h+.428,.286,.048],[X+.04*v,h+.51,.093,.039],[X,h+.547,z,.058],[X*.758,h+.723,z,.048],[X*.364,h+.819,z,.039],[.083*v,h+.711,z,.031]],amber,l?9:6)
     if(l){
       thread([[X,h+.444,.325],[X+.027*v,h+.523,.255],[X,h+.518,-.068],[X,h+.579,z],[X*.657,h+.771,z],[X*.357,h+.841,z]],.014,bright)
       for(let t=0;t<5;t++){
         const r=.077,Y=h+.205+t*.061
         thread([[X,Y,z],[X+.02*v,Y+r,.018],[X-.025*v,Y-r*.344,.205],[X,Y+.018,.288]],.012,amber,.81,5)
       }
       g.oval(X,h+.411,.306,.051,.066,.063,gold,G,8)
     }
   }
 }
}
// Narrow-footed stands with curved legs. The two front vessels in the
// Zhonghe plate stand before the carpet, the other two outside its edges.
function brazier(g,l,mid,x,y,z,s=1){
 const count=l>1?16:l?12:6
 const metal=mid?0xe0b058:0x80a7af,glaze=mid?G:M.enamelware
 const red=mid?0x983332:0x33212b,rim=mid?gold:0x51424a
 g.at(x,y,z,0,()=>{
   if(!l&&mid){
     const turn=(p,c,m)=>g.lathe(0,0,0,p.map(([h,r])=>[h*s,r*s]),c,m,7)
     turn([[0,.264],[.07,.271],[.116,.235],[.157,.178]],red,B)
     turn([[.035,.276],[.043,.271],[.073,.257]],rim,G)
     for(let j=0;j<5;j++){
       const a=j*TAU/5,r=(k,h)=>[k*s*cos(a),h*s,k*s*sin(a)]
       const m=r(.294,1.106)
       g.rod(r(.161,.108),m,.035*s,red,B,4)
       g.rod(m,r(.238,1.222),.044*s,red,B,4)
     }
     turn([[1.149,.27],[1.209,.303],[1.258,.237],[1.438,.221]],red,B)
     turn([[1.254,.251],[1.28,.245],[1.324,.242]],rim,G)
     turn([[1.436,.096],[1.664,.13],[1.928,.164],[2.041,.173]],metal,glaze)
     turn([[2.032,.177],[2.112,.152],[2.203,.044],[2.264,0]],old,G)
     return
   }
   if(!l){
     g.lathe(0,0,0,[[0,.246],[.108,.23],[.114,.13],[.223,.114],[1.122,.202],[1.189,.285],[1.336,.225],[1.444,.163]].map(([h,r])=>[h*s,r*s]),red,B,6)
     g.lathe(0,0,0,[[1.437,.096],[1.664,.13],[1.928,.164],[2.041,.173],[2.213,.026],[2.229,0]].map(([h,r])=>[h*s,r*s]),metal,glaze,7)
     return
   }
   const turn=(profile,col,mat=B,n=count)=>g.lathe(0,0,0,profile.map(([h,r])=>[h*s,r*s]),col,mat,n)
   turn([[0,.27],[.033,.272],[.05,.238],[.137,.222],[.18,.209]],red)
   turn([[.034,.268],[.049,.269],[.07,.241],[.103,.24],[.12,.229],[.127,.218]],rim,mid?G:B)
   const support=sculpt(g,s,min(l,2),B),wire=sculpt(g,s,min(l,2),G)
   for(let j=0;j<5;j++){
     const a=j*TAU/5,c=cos(a),t=sin(a)
     const leg=[[.171,.103,.055],[.151,.231,.031],[.187,.533,.024],[.289,.961,.036],[.302,1.112,.052],[.244,1.215,.057],[.161,1.211,.061]]
     support.sweep(leg.map(([r,h,d])=>[r*c,h,r*t,d,d*1.35]),red,l?8:5,1)
     if(l&&mid)wire.thread(leg.map(([r,h,d])=>[(r+d)*c,h,(r+d)*t]),.008,bright,.974,4)
   }
   if(mid&&l)for(let j=0;j<5;j++){
     const a=(j+.5)*TAU/5
     g.at(0,0,0,PI*.5-a,()=>{
       const trim=[[-.174,1.148,.246],[-.141,1.187,.266],[-.081,1.19,.294],[0,1.154,.309],[.081,1.19,.294],[.141,1.187,.266],[.174,1.148,.246]]
       support.thread(trim,.043,red,1,7,2)
       wire.thread(trim.map(([x,y,z])=>[x,y-.021,z+.033]),.008,bright,.96,5,2)
       for(const t of sides)wire.thread([[.009*t,1.212,.313],[.032*t,1.193,.312],[.061*t,1.199,.307],[.083*t,1.219,.302]],.008,bright,.57,4)
     })
   }
   turn([[1.162,.246],[1.194,.309],[1.24,.31],[1.266,.241],[1.318,.227],[1.371,.233],[1.416,.224],[1.466,.198],[1.467,0]],red)
   for(const Y of [1.21,1.285,1.381]){
     const d=Y<1.27?.307:.236
     turn([[Y,d],[Y+.016,d+.003],[Y+.022,d]],rim,mid?G:B)
   }
   if(l&&mid)for(let j=0;j<10;j++){
     const a=j*TAU/10
     wire.bead(.239*cos(a),1.337,.239*sin(a),.034,.017,.034,bright,6)
   }
   for(let j=0;j<3;j++){
     const a=j*TAU/3+(mid?1:-1)*PI/2,c=cos(a),t=sin(a)
     if(mid){
       wire.bead(.119*c,1.641,.119*t,.061,.067,.055,old,8)
       wire.thread([[.137*c,1.68,.137*t],[.181*c,1.633,.181*t],[.17*c,1.58,.17*t],[.161*c,1.55,.161*t]],.018,gold,.8,6)
     }
     wire.sweep([[c*.114,1.434,t*.114,.019],[c*.129,1.459,t*.129,.032],[c*.11,1.571,t*.11,.021],[c*.145,1.643,t*.145,.047],[c*.119,1.728,t*.119,.055]],mid?amber:0x746454,6)
   }
   const wall=mid?[[1.54,.054],[1.591,.099],[1.648,.121],[1.794,.129],[1.963,.156],[2.064,.163],[2.079,.147]]:
       [[1.584,.086],[1.673,.122],[1.737,.164],[1.854,.185],[1.965,.192],[2.016,.167],[2.07,.143]]
   turn(wall,metal,glaze)
   turn([[2.021,mid?.166:.187],[2.041,mid?.171:.188],[2.064,.159],[2.083,.16]],mid?old:0x99806b,G)
   turn([[2.084,.167],[2.108,.161],[2.164,.099],[2.192,.045],[2.204,0]],mid?0x69634b:0x6998a8,mid?M.bronze:glaze)
   wire.bead(0,2.213,0,.042,.047,.042,old,7)
   if(mid){
     for(const [y,r] of [[2.105,.161],[2.133,.144],[2.158,.111],[2.197,.048]])turn([[y,r],[y+.011,r+.001],[y+.016,r-.006]],0x998355,G)
     turn([[2.211,.034],[2.234,.047],[2.27,.017],[2.292,0]],0xa47c38,G,9)
   }
   if(l)for(let v of sides){
     const shapes=mid?[[.145,1.866,0],[.192,1.882,0],[.205,2.001,0],[.189,2.047,0]]:
       [[.136,1.769,0],[.249,1.853,0],[.261,2.029,0],[.234,2.069,0],[.215,2.03,0]]
     wire.thread(shapes.map(([r,h,z])=>[v*r,h,z]),.014,mid?old:0x699397,.914,6)
   }
 })
}
// A narrow embossed pillar carries a four-sided lantern with
// sloping hipped cap, dark seams, small volutes and gilt standing ribs.
function lantern(g,l){
 const metal=0x7c715d,lit=0xc4b28d
 const {thread,sweep}=sculpt(g,1,l,G)
 const n=l?12:6
 g.lathe(0,0,0,[[0,.226],[.055,.24],[.089,.217],[.125,.189],[.195,.141],[.213,.164],[.249,.108],[1.524,.092],[1.565,.126],[1.588,.147],[1.645,.171],[1.669,.133]],metal,M.bronze,n)
 g.box(0,1.676,0,.269,.224,.269,lit,B)
 for(let v of sides)for(let t of sides)g.post(.137*v,1.666,.137*t,.018,.276,gold,G,6)
 for(const [y,w] of [[1.648,.351],[1.683,.316],[1.879,.333],[1.912,.364]])g.box(0,y,0,w,.031,w,metal,G)
 g.at(0,1.921,0,PI/4,()=>g.lathe(0,0,0,[[0,.273],[.029,.256],[.044,.198],[.133,.079],[.149,.064],[.154,0]],0x837969,M.bronze,4))
 g.oval(0,2.097,0,.047,.055,.047,amber,G,7)
 if(!l)return
 for(const y of [.293,.348,.371,1.479,1.498,1.534]){
   g.lathe(0,y,0,[[0,.11],[.012,.121],[.025,.112]],y>.34?bright:metal,G,10)
 }
 for(let j=0;j<4;j++){
   g.at(0,0,0,j*PI/2,()=>{
     for(const v of sides)g.rod([v*.126,1.697,.136],[-v*.126,1.877,.136],.006,amber,G,5)
     g.oval(0,1.782,.141,.044,.055,.018,gold,G,7)
     g.oval(0,1.782,.156,.022,.028,.012,metal,G,6)
     g.rod([0,2.061,.042],[0,1.947,.189],.013,gold,G,5)
   })
 }
 // Close-fitting relief with mane, a rising ridged body and
 // projecting claws following the shaft without floating rings.
 const P=(t,r=.108,f=0)=>{
   const a=t*TAU*2.419+f-1.07
   return [r*cos(a),.387+1.008*t,r*sin(a)]
 }
 sweep(Array.from({length:39},(_,i)=>[...P(i/38,.11),.008+.023*sin(i/48*PI),.015]),0xb39b70,6,1)
 for(let j=0;j<4;j++){
   const a=.224+.182*j
   for(const v of sides)thread([P(a),P(a+.013,.126,.34*v),P(a+.056,.129,.621*v),P(a+.043,.132,.783*v)],.011,bright,.273,5,1)
 }
 const [x,y,z]=P(1,.125)
 g.oval(x,y,z,.053,.064,.052,0xba9d6a,G,9)
 if(l>1)for(let i=0;i<23;i++){
   const t=.121+.037*i
   thread([P(t,.129,-.219),P(t-.013,.135),P(t-.005,.131,.179)],.005,bright,.31,5,1)
 }
}
function vessels(g,l,v){
 const x=v*2.751,z=-1.687
 const {thread}=sculpt(g,1,l,G)
 // Tall standing lantern by the column and a dark pierced dome within.
 g.at(x,0,z,0,()=>lantern(g,l))
 g.at(v*2.199,0,z-.126,0,()=>{
   g.lathe(0,0,0,[[0,.283],[.089,.281],[.135,.184],[.233,.159],[.296,.242],[.457,.221],[.505,.307],[.548,.316],[1.083,.31],[1.203,.274],[1.278,.143],[1.309,.019],[1.356,0]],0x393533,M.bronze,l?18:9)
   if(l)for(let j=0;j<12;j++){
     const a=j*TAU/12
     thread([[.318*cos(a),.527,.318*sin(a)],[.317*cos(a),1.118,.317*sin(a)],[.258*cos(a),1.222,.258*sin(a)],[.032*cos(a),1.285,.032*sin(a)]],.009,0x665b44,.861,5)
   }
 })
}
// At the dais edge the tall dark pierced standards are separate from
// the four red lacquer stands. The low flanking tables sit further back.
function zhongheSides(g,l,v){
 const wire=sculpt(g,1,min(1,l),G)
 g.at(v*2.945,.205,1.546,0,()=>{
   const metal=0x75634a
   g.lathe(0,0,0,[[0,.151],[.051,.153],[.091,.127],[.203,.131],[.237,.109],[.253,.089],[1.582,.088],[1.627,.137],[1.659,.134],[1.681,.125],[1.726,.104],[1.753,.063],[1.769,.015]],metal,M.bronze,l?12:7)
   if(!l)return
   for(const y of [.051,.209,1.623,1.687])g.lathe(0,y,0,[[0,.14],[.016,.145],[.019,.139]],0xbb9652,G,11)
   for(let i=0;i<6;i++){
     const a=i*TAU/6
     wire.thread([[.136*cos(a),1.633,.136*sin(a)],[.11*cos(a),1.725,.11*sin(a)],[.034*cos(a),1.761,.034*sin(a)]],.007,amber,1,4)
   }
   wire.bead(0,1.791,0,.025,.042,.025,amber,7)
 })
 g.at(v*1.594,.21,-1.896,0,()=>{
   g.box(0,.321,0,.551,.064,.568,0x881c16,B)
   g.box(0,.014,0,.58,.052,.602,0x632517,B)
   for(const t of sides)for(const p of sides){
     const x=.211*t,z=.216*p
     g.rod([x*.92,.052,z],[x,.332,z],.031,0x842218,B,6)
   }
   g.lathe(0,.383,0,[[0,.102],[.026,.099],[.043,.133],[.11,.164],[.172,.151],[.19,.125],[.205,.151],[.219,.111],[.28,.084],[.307,.019],[.33,0]],0x645038,M.bronze,l?12:6)
   if(!l)return
   for(const y of [.063,.346])g.box(0,y,0,.581,.009,.605,gold,G)
   for(const t of sides)wire.thread([[.132*t,.523,0],[.193*t,.562,0],[.184*t,.621,0],[.139*t,.615,0]],.014,old,.87,6)
   wire.bead(0,.722,0,.039,.036,.042,old,6)
 })
}
export function stateThrone(g,l,id,y){
 const mid=id===4
 g.at(0,y+.018,mid?-2.749:-2.987,0,()=>mid?zhongheScreen(g,l):baoheScreen(g,l))
 g.at(0,y+.015,mid?-1.541:-1.784,0,()=>seat(g,l,mid))
 for(const v of sides){
   if(mid){
     zhongheSides(g,l,v)
     brazier(g,l,true,v*1.291,.027,2.924,.824)
     brazier(g,l,true,v*3.826,.031,2.816,.816)
   }else{
     for(const x of [1.619,3.448])brazier(g,l,false,v*x,.045,2.52,.878)
     g.at(0,y+.019,0,0,()=>vessels(g,l,v))
     if(l)brazier(g,l,false,v*1.091,y+.018,-1.748,.432)
   }
 }
}
export function rearGold(g){
 panel(g,15,0,4.285,-3.769,6.472,1.864,0x693b23)
 g.box(0,.283,-3.766,6.473,3.787,.036,0x805b39,B)
 for(const v of sides)g.box(v*1.812,.267,-3.741,.036,3.815,.063,0x613723,B)
}
