// Wenyuan Ge. Dimensions are visual fits except where a published
// measurement is explicitly cited in the register. X=0 is the doorway,
// not the centre of the outer walls. Z is positive towards the bridge.
import {M,C,sides,TAU,clamp,rng,norm,lerp} from './geometry.js'
import {part,plinth} from './wings.js'
import {plaque} from './tablet.js'
import {stair} from './stone.js'
import {roof} from './roof.js'
import {tree} from './arbor.js'
import {rockery} from './lake-stone.js'
import {library as p,pond} from './library-plan.js'
const {min,max,PI,abs,cos,sin,hypot}=Math
const lime=0xe8ddc9,grey=0x938a7f,pearl=0xf8f1db,sand=0xb69e7d,washed=0xc19775,ink=0x363e3d
const green=0x446b55,deep=0x284939,leaf=0x598067,pale=0x729070,vermilion=0x823428
const W=M.wood,S=M.marble,Q=M.stone
const line=(g,x,y,z,w,h,d,c=green,m=W)=>g.box(x,y,z,w,h,d,c,m,0,true)
const picture=(g,x,y,z,w,h,col,mat,u=1,v=1,k=1)=>g.quad(
 [x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y,z],[x-w/2,y,z],col,mat,[0,0,u,v],k,[0,0,1])
const {deck:H,depth:D,offset,lower,upper,crown}=p
const axis=[offset-16.3]
for(const width of p.spans)axis.push(axis.at(-1)+width)
// Dark glaze and a narrow green border continue over the chiwen, round
// tiles and moulded corner figures, including independently culled pieces.
function celadon(g,fn){
 const k=g.n,j=g.pieces.length
 fn()
 for(let i=k*4+20;i<g.n*4;i+=28){
   const b=g.bytes,m=b[i+3]
   if(m===M.tiles||m===M.roll)continue
   if(m===M.wood||m===M.plank){
     const y=(b[i]+b[i+1])*.5
     b[i]=y*.611;b[i+1]=y*.799;b[i+2]=y*.581
   }else if(m===M.ridge||m===M.enamel||m===M.plaster||m===M.plain||m===M.tileFace){
     const y=.569*b[i]+.431*b[i+1]
     b[i]=y*.332;b[i+1]=y*.684;b[i+2]=y*.513
   }
 }
 for(let r=j;r<g.pieces.length;r++){
   const old=g.pieces[r].make
   g.pieces[r].make=(mesh,l)=>celadon(mesh,()=>old(mesh,l))
 }
}
function screen(g,x,y,z,w,h,n,top=false,door=false){
 const dye=top?washed:vermilion,wm=top?0xd2a383:0x9a402c
 const c=top?0xb48569:0x64231c,inner=top?0xf5e0cc:0xe1bfb0
 const margin=door?.38:top?.146:.104,L=h-margin-.087
 line(g,x,y,z-.069,w,h,.136,0x352a27)
 for(let j=0;j<n;j++){
   const pitch=w/n,X=x+(j-(n-1)*.5)*pitch,U=pitch-(top?.151:.122)
   picture(g,X,y+margin,z+.022,U,L,inner,top?(g.level?M.copperSash:M.linghua):M.linghua,U/1.104,L/1.07,.963)
   line(g,X,y,z+.037,pitch-.013,margin,.082,dye)
   if(g.level){
     for(const a of sides){
       line(g,X+a*(U/2+.027),y,z+.059,(pitch-U)*.498,h,.099,dye)
       line(g,X+a*U/2,y+margin,z+.095,.019,L,.029,wm)
     }
     for(const a of [margin-.021,h-.077])line(g,X,y+a,z+.052,pitch-.023,.073,.11,dye)
     if(door){
       const sign=j%2?-1:1
       line(g,X,y+.051,z+.086,U-.033,margin-.144,.051,c)
       line(g,X,y+.074,z+.108,U-.084,margin-.19,.023,wm)
       line(g,X,y+margin+.719,z+.092,pitch-.062,.079,.048,dye)
       if(g.level>1)g.oval(X+sign*(U/2-.057),y+margin+.778,z+.136,.05,.066,.034,0xc6a25b,M.bronze,7)
     }
   }
 }
 for(const s of sides)line(g,x+s*(w/2+.059),y-.073,z+.026,.125,h+.156,.173,c)
 for(const t of [-.087,h])line(g,x,y+t,z+.033,w+.244,.096,.205,dye)
}
// Thin, genuinely open geometric fretwork. Horizontal split rails return
// around a small rectangular knot at the middle of each hanging panel.
function fretwork(g,x,y,z,w,h,hang){
 const l=g.level
 const t=hang?.051:.069,c=hang?0x41624d:green
 const bar=(X,Y,W,T,k=c,d=.085)=>line(g,x+X,y+Y,z,W,T,d,k)
 bar(0,0,w,t*1.38);bar(0,h-t*1.6,w,t*1.6,leaf,.142)
 const n=max(1,Math.round(w/(hang?1.013:.894))),u=w/n
 for(let i=0;i<=n;i++)bar(-w/2+u*i,t,t,h-2*t,i===0||i===n?deep:c)
 if(!l){
   bar(0,h/2,w,t,green,.057)
   return
 }
 for(let i=0;i<n;i++){
   const X=(i+.5)*u-w/2,V=h-3.6*t
   for(let a of sides){
     bar(X+a*(u*.391),1.9*t,t*.683,V)
     bar(X+a*.211*u,h*.5-t*.331,.276*u,t*.627)
     bar(X+a*u*.092,h*.346,t*.658,h*.319)
     bar(X, h*(.5+a*.201)-.021,u*.22,t*.826,leaf)
     if(!hang)for(let b of sides){
       bar(X+b*.212*u,h*(.5+a*.297)-t*.41,.268*u,t*.652,c)
       bar(X+b*.151*u,h*(.5+a*.223)-.098,t*.617,.184)
     }
   }
   if(l>1)bar(X,.5*h-.036,.076,.076,leaf,.109)
 }
 if(hang&&w>1.531){
   // Open scroll-shaped spandrels swept through both lower corners.
   for(let s of sides){
     const X=x+s*(w/2-.096),Y=y-.021
     g.rod([X,Y-.242,z],[X-s*.369,Y,z],.042,c,W,6)
     g.rod([X,Y-.042,z],[X,Y-.332,z],.058,c,W,6,.026)
     if(l===2){
       const q=[]
       for(let j=0;j<14;j++){
         const a=j*.477,r=.105-j*.0059
         q.push([X-s*(.149+r*cos(a)),Y-.203+r*sin(a),z])
       }
       g.line(q,.024,leaf,W,5)
     }
   }
 }
}
function beam(g,x,y,z,w,h){
 line(g,x,y,z-.124,w,h,.413,deep)
 const mat=g.level?M.books:M.beam
 const L=min(1.306,w*.436)
 for(let v of sides){
   const a=x+v*w/2,b=x+v*L
   picture(g,(a+b)/2,y+.068,z+.105,abs(a-b),h-.117,0xded2b6,M.xuanWing,1,1,.785)
 }
 picture(g,x,y+.061,z+.109,L*2,h-.121,0xeee1c2,mat,1,1,.899)
 for(const t of [y,y+h-.062])line(g,x,t,z+.062,w,.063,.149,leaf)
}
function body(g){
 const e=D/2,l=g.level
 plinth(g,offset,0,36.463,15.756,H)
 stair(g,0,H,7.878,5.954,H-.052,2.823,{step:.151,s:.612})
 // The concealed storey occupies the depth behind the lower roof.
 line(g,offset,H,-1.316,32.348,upper-H-.347,11.652,green,M.plaster)
 line(g,offset,lower-.903,0,33.259,2.348,14.655,deep)
 line(g,offset,lower-.712,0,34.315,.13,16.547,deep)
 line(g,offset,8.919,0,32.752,upper-9.287,14.249,green,M.plaster)
 for(let v of sides){
   const u=offset+v*16.821
   // The masonry ends stand outside the timber frame on both levels.
   g.box(u,H,0,.841,lower-H-.61,14.978,0xb0a495,M.bond,1.611)
   g.box(u,lower-.61,0,.871,.144,15.127,0xbdafa2,Q,1.817)
   g.box(u-v*.119,lower-.466,0,.666,upper-lower-.391,14.36,0xb3aa9d,M.bond,1.633)
   for(let t of sides){
     g.box(u,H,t*7.51,.716,4.563,.157,0xc4b7a8,M.bond,1.827)
     if(l)for(let i=0;i<5;i++)g.box(u,H+4.55+.074*i,t*(7.543+.038*i),.866+.078*i,.078,.339+.057*i,i%2?0x588060:0x756a53,Q)
   }
   g.box(u,H-.092,0,1.051,.318,15.39,0xd6cdb8,S)
 }
 for(let v of sides)g.at(0,0,0,v>0?0:PI,()=>{
   const F=v===1,front=F?4.597:7.227
   line(g,offset*v,upper-.957,0,33.439,.387,15.754,deep)
   for(const X of axis){
     const x=X*v
     if(F){
       g.lathe(x,H+.017,e,[[0,.36],[.049,.373],[.081,.309],[.11,.323],[.173,.236],[.196,.247]],lime,S,l?12:6)
       g.post(x,H+.204,e,.287,lower-H-.554,green,W,l?13:6)
       g.post(x,H+.136,front,.243,4.676,deep,W,l?9:6)
       line(g,x,5.697,e+.031,.594,.678,.632,leaf)
     }else line(g,x,H,front,.502,5.026,.346,green)
     line(g,x,8.623,e-.084,.486,4.69,.354,0x5e805e)
     if(l)for(const y of [lower-.798,upper-.826]){
       for(let k=0;k<4;k++)line(g,x,y+k*.086,7.411+k*.104,.329+k*.093,.089,.798+k*.237,k%2?0x475c46:0x60543c)
     }
   }
   for(let j=0;j<6;j++){
     const w=p.spans[j],x=v*(axis[j]+w/2),doors=j===3,n=j?6:2
     // Upper centre: a four-light unit flanked by two wider single sashes.
     if(doors){
       screen(g,x,9.616,7.315,3.941,2.013,4,true)
       for(let s of sides)screen(g,x+s*2.862,9.616,7.315,.915,2.013,1,true)
     }else screen(g,x,9.616,7.315,w-(j?1.531:1.026),2.013,n,true)
     for(let u of [lower-1.412,upper-1.969])beam(g,x,u,e+.16,w,.617)
     if(!F){
       g.box(x,H,7.134,w,4.428,.17,0x61745a,M.plaster,2.641)
       if(j)screen(g,x,H+1.195,7.343,w-1.164,2.414,n)
       continue
     }
     if(j===0)line(g,x,H,front,w-.231,4.091,.161,0x4d604c)
     else if(doors){
       screen(g,x,H+.098,front,4.521,3.464,4,false,true)
       for(const t of sides){
         const X=x+t*2.332
         line(g,X,H,e,.176,4.228,.203,green)
         line(g,X,H,front,.167,4.087,.197,deep)
         screen(g,x+t*3.107,H+1.05,front,.927,2.47,1)
       }
     }else{
       line(g,x,H,front-.067,w-.247,3.648,.14,0x627362)
       screen(g,x,H+1.136,front,w-1.362,2.413,j===1||j===5?5:6)
     }
     const bay=(X,a,opening=false)=>{
       if(!opening)fretwork(g,X,H+.093,e+.014,a,1.318,false)
       fretwork(g,X,5.152,e+.083,a,.504,true)
     }
     if(!doors)bay(x,w-.452)
     else{
       const w0=(w-.552-4.838)/2
       bay(0,4.541,true)
       for(let t of sides){
         bay(t*(2.413+w0*.5),w0)
         fretwork(g,t*1.67,H+.092,e+.014,1.182,1.315,false)
       }
     }
     if(l){
       const N=max(1,Math.round(w/1.647))
       for(let k=0;k<N;k++){
         const X=x+((k+.5)/N-.5)*w
         for(const y of [lower-.735,upper-.836]){
           line(g,X,y,7.775,.245,.307,1.125,deep)
           line(g,X,y+.172,8.013,.455,.139,.558,green)
           line(g,X,y+.238,8.293,.717,.094,.119,0xb49466)
         }
       }
     }
   }
 })
 // The back edge of each shallow canopy is tucked into its masonry.
 celadon(g,()=>g.at(offset,0,0,0,()=>{
   roof(g,{w:38.849,d:18.625,y:lower,h:1.887,topW:33.616,topD:14.133,kind:'apron',
     beasts:5,scale:.589,colour:0x393f5c,edging:0x50865d,lift:.623})
   roof(g,{w:39.635,d:18.979,y:upper,h:crown-upper,kind:'gable',beasts:7,ornament:1.429,
     scale:.612,colour:0x393f5c,edging:0x50865d,lift:.743})
 }))
 // The plaque follows the doorway axis rather than the roof centre.
 plaque(g,18,0,12.631,8.945,1.124,1.389,.089)
}
// Carved panels are modelled on both sides. The low heads along the bank
// and the taller cylindrical ones across the bridge use different profiles.
// Shallow stonework. Bend the body along a centreline, then put each
// scale and ray on its own local elevation. Never spend the close-up
// cost on a rail seen from the opposite bank.
function fish(g,l,s,variant=0){
 const light=0xf1e7d1,pale=0xe9dfcb,mid=0xd2c6b1,shade=0xb2a590
 const k=variant%3,b=k===0?.025:k===1?.041:-.026
 const X=t=>-.263+t*.396,Y=t=>.023*cos(t*3.72)+b*t*t*(2.131*sin(5.443*t)+.38)
 const up=t=>.006+.087*Math.pow(max(0,sin(PI*(t**.697))),.74)*(1.087-.246*t)+.009*t
 const at=(t,a,h=0)=>{
   const v=Math.sqrt(max(0,1-a*a)),r=up(t)
   return [s*X(t),Y(t)+a*r,.006+v*(.013+.343*r)+h]
 }
 const n=l===2?22:l?11:6,m=l===2?9:l?5:3
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){
   const a=j/n,c=(j+1)/n,r=sin(PI*(i/m-.5)),t=sin(PI*((i+1)/m-.5))
   const N=norm([s*(a-.41),r*.85,.72])
   g.quad(at(a,r),at(c,r),at(c,t),at(a,t),i===0?mid:pale,S,undefined,.971,N)
 }
 const pt=(x,y,z)=>[s*x,y,z]
 const curve=(a,b,c,d,t)=>{
   const u=1-t
   return a.map((q,i)=>q*u*u*u+3*b[i]*u*u*t+3*c[i]*u*t*t+d[i]*t*t*t)
 }
 function leaf(a,b,c,d,e,f,n,tint=light){
   const q=t=>curve(a,b,c,d,t),r=t=>curve(a,e,f,d,t)
   const mid=t=>{const p=lerp(q(t),r(t),.51);p[2]+=.018*sin(t*PI);return p}
   for(let j=0;j<n;j++){
     const t=j/n,u=(j+1)/n
     g.quad(q(t),q(u),mid(u),mid(t),tint,S,undefined,.961,[0,.482,.876])
     g.quad(mid(t),mid(u),r(u),r(t),tint,S,undefined,.943,[0,-.524,.852])
   }
   if(l>1){
     g.line(Array.from({length:n+1},(_,j)=>mid(j/n)),.0038,light,S,5)
   }
 }
 const t=Y(1),N=l>1?9:4
 // Bifurcated, trailing tail with rays and a folded dorsal fin.
 for(let d of sides){
   const q=pt(.094,t+.005,.025),p=pt(.342,t+d*.099+.008,.009)
   const a=pt(.216,t+d*.119,.031),c=pt(.254,t+d*.013,.024)
   leaf(q,a,c,p,pt(.189,t-.024*d,.021),pt(.207,t+d*.004,.016),N)
   if(l>1)for(let i=0;i<3;i++){
     const u=.124+i*.248
     const line=Array.from({length:9},(_,j)=>curve(q,lerp(a,pt(.199,t,.042),u),c,p,j/8))
     g.line(line,.0036,mid,S,4)
   }
 }
 if(!l)return
 leaf(at(.298,.67),pt(-.062,.187,.023),pt(-.037,.071,.026),at(.817,.607),pt(-.093,.083,.029),pt(-.049,.043,.02),N)
 leaf(at(.374,-.241,.007),pt(-.113,-.059,.065),pt(-.085,-.142,.029),pt(.009,-.109,.019),pt(-.098,-.064,.042),pt(.017,-.046,.029),N)
 const eye=at(.109,.341,.002)
 g.oval(...eye,.019,.02,.009,light,S,10)
 g.oval(...[eye[0],eye[1],eye[2]+.008],.009,.01,.005,shade,S,9)
 g.line(Array.from({length:8},(_,i)=>at(.177+.065*sin(i*PI/7),.88-i*.231,.003)),.007,light,S,6)
 if(l===2){
   // Individual scalloped rows, barrels thinner towards the caudal fin.
   for(let i=-2;i<=2;i++)for(let j=0;j<(i?8:9);j++){
     const t=.287+.073*j+.035*(i&1)
     if(i===-1&&t<.47)continue
     const q=Array.from({length:6},(_,v)=>at(t+sin(PI*v/5)*.042,.272*i+.188*cos(PI*v/5),.0025))
     g.line(q,.0037,light,S,4)
   }
   g.line([pt(-.258,.015,.017),pt(-.244,.014,.029),pt(-.213,.025,.039)],.0036,shade,S,4)
   for(const sign of sides){
     const q=Array.from({length:12},(_,j)=>curve(at(.029,-.11),pt(-.361,.137*sign,.028),pt(-.311,-.074,.027),pt(-.369,-.026,.017),j/11))
     g.line(q,.004,light,S,4)
   }
 }
 // Aquatic leaves turn with the fish and taper to a point.
 for(let v of sides){
   const X=v*.522
   for(let j=0;j<4;j++){
     const u=j*.276,T=pt(X+v*(u-.497)*.324,.019+.103*sin(PI*u),.009)
     const root=pt(X+.044*v,-.119,.016)
     leaf(root,pt(X+v*(u-.495)*.32,-.032,.025),pt(X+v*(u-.266)*.25,.047,.019),T,
      pt(X+v*(u-.162)*.277,-.035,.025),pt(X+v*(u-.09)*.299,.014,.012),l===2?6:3,pale)
   }
   if(l===2)for(let j=0;j<2;j++){
     const r=Array.from({length:18},(_,i)=>pt(v*(.083+i*.033),-.12+.019*cos(i*.569+j*.7)+j*.026,.012))
     g.line(r,.0047,light,S,4)
   }
 }
}
function waterPost(g,x,y,z,bridge){
 const l=g.level,c=0xeee4d3
 const h=bridge?.957:.846
 line(g,x,y,z,.226,h,.238,lime,S)
 line(g,x,y+h-.076,z,.267,.084,.268,pearl,S)
 if(bridge){
   const p=[[0,.111],[.045,.127],[.068,.12],[.078,.146],[.372,.132],[.412,.119],[.427,0]]
   g.lathe(x,y+h,z,l?p:[[0,.135],[.395,.13],[.425,0]],c,S,l?12:6)
   if(l)g.piece('石桥望柱',x,y+h+.25,z,.263,0,(q,n)=>{
     for(let i=0;i<(n===2?4:2);i++)q.at(0,0,0,i*PI/2,()=>{
       const P=[]
       for(let j=0;j<17;j++){
         const a=j*.591,r=.106-j*.0052
         const x=r*cos(a),v=r*sin(a)-.018
         P.push([x,v,.139-.471*x*x])
       }
       q.line(P,.014,pearl,S,5)
     })
   },.276,1.484)
 }else{
   line(g,x,y+h+.006,z,.213,.062,.207,c,S)
   line(g,x,y+h+.068,z,.184,.041,.178,c,S)
 }
}
// Thin stone plates with pierced lights, no alpha cut-out planes.
// Slopes and end segments interpolate in world metres along the ramp.
function waterRail(g,start,end,n,bridge=false,first=true,last=true){
 let [a,h,b]=start,[x,H,z]=end
 const angle=Math.atan2(z-b,x-a),d=hypot(z-b,x-a),pitch=d/n,v=(H-h)/n
 const tall=bridge?.922:.776
 const l=g.level
 for(let j=0;j<=n;j++){
   const [X,y,Z]=lerp(start,end,j/n)
   if((j||first)&&(j!==n||last))waterPost(g,X,y,Z,bridge)
   if(j===n)break
   g.at(X,y,Z,angle,()=>{
     const beam=(a,b,level,h,w,c)=>{
       const za=a*v/pitch+level,zb=b*v/pitch+level
       for(let s of sides){
         const k=w*s*.5
         g.quad([a,za,k],[b,zb,k],[b,zb+h,k],[a,za+h,k],c,S,[0,0,(b-a)/1.027,h/1.027],1,[0,0,s])
         const t=s>0?h:0
         g.quad([a,za+t,-w/2],[b,zb+t,-w/2],[b,zb+t,w/2],[a,za+t,w/2],c,S,[0,0,(b-a)/1.237,w/1.237],s>0?1:.811,norm([-v*s,pitch*s,0]))
       }
     }
     beam(0,pitch,0,.128,.393,pearl)
     beam(.027,pitch-.027,.127,bridge?.38:.224,.158,lime)
     beam(.021,pitch-.021,tall-.138,.138,.19,pearl)
     const w=(pitch-.214)/2,MID=pitch/2,bottom=bridge?.492:.328
     for(let k=0;k<=2;k++){
       const x=.107+k*w
       const H=tall-.111-bottom
       if(l){
         g.lathe(x,v*x/pitch+bottom,0,[[0,.156],[.041,.121],[H*.422,.074],[H*.613,.101],[H*.734,.075],[H,.174]],lime,S,7,.704)
       }else line(g,x,v*x/pitch+bottom,0,.174,H,.132,lime,S)
     }
     if(l&&bridge)for(let s of sides)g.at(MID,.317+v/2,0,s<0?PI:0,()=>{
       g.piece('鱼藻纹',0,0,.076,.768,0,(q,n)=>fish(q,n,(Math.round(y*61)+s)%2?1:-1,Math.round(y*61)),.643,14.4)
     })
   })
 }
}
function fishPool(g){
 const {a,b,step}=pond,c=step+.059,A=step+.244
 // The global water plane runs through the opening in the ground.
 // Wet courses are slightly darker than the dry capstones.
 for(let side of sides){
   for(const turn of [0,1])g.at(0,0,0,(side<0?PI:0)+turn*PI/2,()=>{
     const W=turn?b:a,K=turn?a:b
     g.box(0,-1.362,K+.112,2*W+.314,1.378,.37,0xb5a692,M.bond,2.319)
     g.box(0,-1.142,K-.061,2*W,.289,.044,0x87795a,Q,2.004)
     g.box(0,-.042,K+.153,2*W+.621,.169,.535,lime,S,1.718)
     if(turn)waterRail(g,[-W-.157,.126,K+.145],[W+.151,.126,K+.145],6,false,false,false)
     else for(let t of sides)waterRail(g,[t*(A+.059),.126,K+.156],[t*(W+.141),.126,K+.156],10,false,false,true)
   })
 }
 const top=t=>.121+.391*Math.sin(PI*t)
 const y=t=>-1.31+1.578*Math.sqrt(max(0,1-((t-.5)/.485)**2))
 const L=2*b+.373,N=g.level?22:8
 for(let j=0;j<N;j++){
   const q=j/N,Q=(j+1)/N,l=L*(q-.5),r=L*(Q-.5)
   const low=y(q),high=y(Q),u=top(q),v=top(Q)
   for(const s of sides){
     const x=A*s
     g.quad([x,u,l],[x,v,r],[x,high,r],[x,low,l],0xcac0ab,S,[0,q*6,1,Q*6],1,[s,0,0])
     if(g.level)g.rod([x,low+.078,l],[x,high+.078,r],.084,lime,S,6)
   }
   g.quad([-A,low,l],[A,low,l],[A,high,r],[-A,high,r],0xab9f8f,S,[0,l/1.221,3.17,r/1.221],.793,norm([0,l-r,high-low]))
   g.quad([-A,u,l],[A,u,l],[A,v,r],[-A,v,r],0xe9dfcc,S,[0,l/2.103,3.925,r/2.103],.974,norm([0,r-l,u-v]))
 }
 for(let s of sides){
   for(let i=0;i<6;i++){
     const point=t=>[s*c,top(t),L*(t-.5)]
     waterRail(g,point(i/6),point((i+1)/6),1,true,true,i===5)
   }
   for(const t of sides){
     const Z=L/2
     waterRail(g,[s*c,.12,t*Z],[s*(c+1.807),.082,t*(Z+1.767)],1,false,false)
   }
 }
}
// A square helmet roof. Each face is lofted to the same circular neck;
// return the eave upward at the four corners. The yellow tile courses
// and the diagonal cover ridges follow those exact curves.
function kiosk(g){
 const D=3.574,N=g.level?14:4,T=g.level?8:4,fine=g.level===2
 plinth(g,0,0,7.979,7.423,.955)
 for(const v of sides){
   stair(g,0,.955,v*3.713,2.907,.898,1.818,{rot:v===1?0:PI,s:.526,step:.129})
   for(const w of sides){
     g.post(v*2.838,.961,w*2.838,.198,4.876,0x8c281e,W,g.level?10:6)
     g.lathe(v*2.838,.962,w*2.838,[[0,.353],[.17,.333],[.259,.243]],lime,S,10)
   }
   g.box(v*2.904,.955,0,.633,3.574,6.291,0xcc5739,M.plaster,1.826)
   g.box(v*2.904,.953,0,.725,.579,6.443,0xe3cfb3,S,1.371)
   g.box(v*2.91,4.509,0,.744,.433,6.47,0xc4af90,M.stone,1.373)
   g.box(v*2.904,4.924,0,.797,.838,6.407,0x8f8068,M.beam)
   for(const t of sides){
     g.box(v*2.386,.962,t*2.895,1.41,3.611,.572,0xcb563e,M.plaster,2.134)
     g.box(v*2.386,.957,t*2.895,1.472,.596,.674,0xd2bfaa,S,2.051)
     g.box(v*1.585,.951,t*2.898,.237,4.116,.396,0x912f21,W)
   }
   g.box(0,4.451,v*2.931,6.284,.517,.629,0xb69f80,M.bond,1.881)
   g.box(0,4.954,v*2.986,6.37,.845,.857,0xb8ac84,M.beam)
 }
 // The stone block stands free inside. Its front and back calligraphy
 // is not legible in the available view, so neither face gets filler text.
 g.box(0,.97,0,2.471,.286,1.064,0xc1b8ac,S,1.77)
 g.box(0,1.238,0,2.272,.331,.736,grey,M.cloud,1.424)
 g.box(0,1.523,0,1.832,3.155,.39,0xa19f96,Q,1.843)
 g.oval(0,4.592,0,.984,.586,.237,0xb5a896,M.carving,13)
 for(const v of sides)for(const t of sides)
    g.box(v*.868,1.538,t*.213,.105,3.117,.081,0xc4b6a2,M.cloud,1.138)
 g.box(0,5.52,0,7.756,.316,7.739,0x6d5241,W,2.689,true)
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   const pt=(u,t,dy=0)=>{
     const r=.469+4.534*(1-t)
     return [r*u,6.097+.291*t+2.258*t*t*t+.396*Math.pow(abs(u),4)*(1-t)**2+dy,r]
   }
   for(let i=0;i<N;i++){
     const u=i/N*2-1,v=u+2/N
     for(let k=0;k<T;k++){
       const a=k/T,b=(k+1)/T
       g.quad(pt(u,b),pt(v,b),pt(v,a),pt(u,a),C.tile,M.tiles,[(u+1)*2.593,3*(1-b),(v+1)*2.593,3*(1-a)],1,norm([0,4.53,.291+6.776*a*a]))
       if(fine)for(let s=0;s<3;s++){
         const z=u+s*2/(3*N)
         g.rod(pt(z,a,.036),pt(z,b,.036),.073*(1-.715*a),C.tile,M.roll,6,.073*(1-.715*b))
       }
     }
     const q=pt(u,0),r=pt(v,0)
     g.rod(q,r,.087,C.tile,M.enamel,7)
     g.rod(pt(u,0,-.157),pt(v,0,-.157),.139,0x865634,W,6)
     if(g.level)for(let i=0;i<3;i++){
       const [X,Y,Z]=lerp(q,r,(i+.5)/3)
       g.rod([X,Y,Z],[X,Y,Z+.092],.091,0xffc35e,M.tileFace,fine?11:6)
     }
   }
   for(let i=0;i<T;i++)g.rod(pt(-1,i/T,.112),pt(-1,(i+1)/T,.112),.142,0xffb153,M.enamel,7)
   if(g.level)for(let k=-4;k<=4;k++)line(g,k*.758,5.673,3.783,.136,.193,1.394,0x72452d)
 })
 g.lathe(0,8.632,0,[[0,.658],[.211,.716],[.303,.532],[.477,.451],[.572,.512],[.783,.347],[1.047,.439],[1.536,.467],[1.73,.313],[1.788,.01]],0xf0a344,M.enamel,g.level?18:9)
}
// Irregular strata, weathered ribs and separate crowns let daylight
export function wenyuan(world){
 part(world,18,'文渊阁',p.x,p.z,26.934,9.61,body,0,.946)
 part(world,18,'文渊阁方池',pond.x,pond.z,19.731,.386,g=>{
   fishPool(g)
   for(const t of sides)g.box(0,.073,t*(pond.b+1.558),4.781,0,2.81,0xe1d9cc,S,2.291)
 },0,.784)
 part(world,18,'御碑亭',210.91,223.61,9.933,5.514,kiosk,0,.735)
 part(world,18,'阁后湖石',185.211,207.32,31.21,3.72,rockery,0,.395)
 for(let [x,z,r,k] of [[162.834,218.54,4.228,528],[159.831,228.814,3.87,137],[171.164,207.485,3.54,834],
    [182.697,210.921,3.567,812],[192.415,206.54,3.515,725],[198.393,205.491,4.539,364],
    [207.465,208.144,4.772,27],[213.57,211.226,3.922,767],[215.485,235.225,1.578,141],[216.833,233.871,2.324,226]])
   part(world,18,'湖石松柏',x,z,r*2.931,r*1.58,g=>tree(g,0,0,r,k,'square'),0,.463,{leaves:true})
}
