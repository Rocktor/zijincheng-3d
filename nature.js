// Ning Shou Gong, rear court. Datum at the centre of Yangxingdian's
// three structural bays, shifted north of the complete OSM envelope.
// The east and west bays do not repeat the main door. In the middle
// nine openings are read as 3 + 3 + 3. Widths are a photographic fit.
import {C,M,sides,TAU} from './geometry.js'
import {hall,plaque} from './halls.js'
import {deck,stair} from './stone.js'
import {squareGuard} from './furnishings.js'
import {rolledRoof} from './mind.js'
import {lacebark} from './arbor.js'

const {PI,cos,sin,abs}=Math
const W=M.wood,S=M.marble,B=M.bronze
const timber=0x952d1b,ruby=0xa83420,shade=0x571c15,gilt=0xe5b85d,bronze=0x75502b
const plaster=0xcabdae,chalk=0xe6dbc8,green=0x425844
const terrain=.057,platform=.962,Y=.073,front=6
export const natureX=292.72,natureZ=-296.49
export const natureAxes=[-14.94,-11.644,-8.276,-4.918,-2.251,2.251,4.918,8.276,11.644,14.94]
export const porticoAxes=[-9.378,...natureAxes.slice(3,7)]
export const openings=[0,0,0,2,4,2,0,0,0]
const join=(g,x,y,z,w,h,d,c=timber,m=W)=>g.box(x,y,z,w,h,d,c,m,0,true)
function rim(g,x,y,z,w,h,b=.076,col=timber,d=.13,m=W){
 for(const v of sides){
   join(g,x+v*(w-b)/2,y,z,b,h,d,col,m)
   join(g,x,y+(h-b)*(1+v)*.5,z,w-2*b,b,d,col,m)
 }
}
// A flat window pane is recessed on four sides. The sky, roofline and
// trees move in it with the viewing angle, using the shared glass shader.
function pane(g,x,y,w,h,z=-.026){
 const a=x-w*.5,b=x+w*.5
 g.quad([a,y+h,z],[b,y+h,z],[b,y,z],[a,y,z],
   0x344553,W,[0,0,1,1],[.924,.959,.835,.818],[0,0,1])
}
function cornerPlate(g,x,y,z,d,t){
 const A=(a,b,f=0)=>[x+d*a,y+t*b,z+f]
 const path=[[0,0],[.198,0],[.209,.023],[.182,.039],[.097,.039],[.076,.05],[.051,.079],[.039,.121],[.013,.141],[0,.134]]
 for(let i=2;i<path.length;i++)g.tri(A(0,0),A(...path[i-1]),A(...path[i]),0xc89a54,B,undefined,.984,[0,0,1])
 if(!g.macro)return
 g.line([[.181,.017],[.072,.017],[.022,.049],[.019,.105]].map(([a,b])=>A(a,b,.005)),.0048,gilt,M.foil,4)
 for(let [a,b] of [[.027,.026],[.125,.014],[.022,.096]])g.oval(...A(a,b,.005),.008,.008,.004,0x855732,B,6)
}
function gildedStiles(g,l,w,h){
 for(const d of sides){
   const x=(w*.5-.042)*d
   // Gilt corner mounts. Leave red paint visible between mortises.
   for(let k of [.085,.316*h,.399*h,h-.086])
     for(let t of sides){
       if(k<.14&&t<0||k>h-.14&&t>0)continue
       cornerPlate(g,x+d*.035,k-t*.044,.084,-d,t)
     }
   const p=(a,b)=>[x+d*.011,a,.083+b]
   if(l>=2){
     for(const [y,b] of [[.134,.281*h],[.46*h,h-.16]]){
       const n=Math.round((b-y)/.127),path=[]
       for(let i=0;i<=n;i++){
         const q=p(y+(b-y)*i/n,.003)
         q[0]+=d*(i%2?-.008:.008)
         path.push(q)
       }
       g.line(path,.0036,bronze,B,4)
     }
   }
 }
 for(const d of sides)for(const t of sides){
   const x=d*(w*.5-.031),a=t<0?.026:h-.022
   g.oval(x,a,.083,.013,.013,.009,gilt,B,6)
 }
}
function glassDoor(g,w,h,count){
 const height=h-.024,b=height*.32,t=height*.405
 // The projecting centre frame overlays only the two middle leaves.
 const half=(w-.115)/count
 join(g,0,0,-.171,w+.031,h+.054,.154,0x261717)
 join(g,0,.013,0,w,.132,.311,0x702218)
 rim(g,0,.028,.015,w,h-.027,.082,shade,.249)
 if(g.level)rim(g,0,.063,.153,w-.046,h-.107,.012,gilt,.017,B)
 for(let i=0;i<count;i++){
   const X=half*(i+.5-count*.5)
   g.at(X,.002,0,0,()=>{
     const a=half*.5
     rim(g,0,.071,.018,half-.011,height-.126,.084,ruby,.118)
     for(let y of [height*.126,b,t])join(g,0,y-.045,.022,half-.029,.092,.113,ruby)
     for(let [y,k] of [[.159,height*.126-.047],[height*.126+.044,b-.046],[b+.049,t-.053],[t+.049,height-.116]])pane(g,0,y,half-.139,k-y)
     if(g.level){
       for(let d of sides)join(g,d*(a-.043),.133,.079,.026,height-.248,.01,0xd7a259,B)
       for(const y of [.106,height*.126,b,t,height-.097])join(g,0,y-.01,.079,half-.084,.021,.01,gilt,B)
       const n=i<count/2?1:-1
       if(i===count/2||i===count/2-1){
         const x=(a-.079)*n
         join(g,x,b-.14,.084,.047,.407,.028,bronze,B)
         g.oval(x,b+.068,.119,.046,.06,.025,bronze,B,9)
         if(g.level>1)g.line(Array.from({length:15},(_,j)=>[x+.033*sin(TAU*j/14),b+.016+.051*cos(TAU*j/14),.151-.012*cos(TAU*j/14)]),.008,0x624224,B,5)
       }
       if(g.level>1)g.piece('门扇铜包角',0,height/2,0,height*.54,0,(m,l)=>m.at(0,-height/2,0,0,()=>gildedStiles(m,l,half,height)),.529,7.68,39)
     }
   })
 }
 const span=half*2+.063
 for(let v of sides){
    join(g,v*span*.5,.012,.139,.061,height+.043,.141,ruby)
    if(g.level)join(g,v*span*.5,.052,.216,.013,height-.067,.013,gilt,B)
 }
 const y=height*.785
 rim(g,0,y,.142,span+.064,height-y,.079,timber,.148)
 if(g.level)rim(g,0,y+.026,.224,span-.018,height-y-.068,.011,gilt,.014,B)
}
function casement(g,x,w,h){
 const b=.837,middle=b+(h-b)*.48
 join(g,x,0,.019,w+.013,b,.317,plaster,M.bond)
 join(g,x,b-.09,.047,w+.034,.108,.426,0xc4b6a1,S)
 join(g,x,b+.008,.038,w+.014,.097,.229,ruby)
 join(g,x,b,-.134,w,h-b+.109,.159,0x241b17)
 const dx=w*.5
 for(let i of sides){
   const a=x+i*dx*.5
   rim(g,a,b+.105,.033,dx-.016,h-b-.091,.092,timber,.153)
   join(g,a,middle,.098,dx-.062,.077,.096,shade)
   pane(g,a,b+.157,dx-.15,middle-b-.104)
   if(!g.level){
     join(g,a,middle+.033,.018,dx-.114,h-middle-.089,.085,0xbb8465,M.fangyan)
     continue
   }
   for(let j=1;j<11;j++)join(g,a+dx*(j/11-.5),middle+.044,.052,.026,h-middle-.113,.04,0x874132)
   for(let j=1;j<10;j++)join(g,a,middle+(h-middle)*j/10,.059,dx-.104,.026,.041,0x803629)
   if(g.level>1){
      rim(g,a,middle+.085,.087,dx-.172,h-middle-.156,.022,0xb17056,.043)
      join(g,a,b+.094,.107,dx,.028,.046,0xbd5940)
   }
 }
}
function elevation(g,{W:w,D,X,Z,plinth:y,H,h,r},post){
 g.box(0,0,0,w+1.226,y,D+1.044,0xd6c9b7,M.stone,1.53)
 for(let v of sides){
   for(let x of X)post(g,x,front*v,y,h+.161,r,g.level,ruby)
   for(let z of Z.slice(1,-1))post(g,v*w*.5,z,y,h+.156,r,g.level,timber)
   join(g,v*(w*.5-.118),y,0,.398,h+.093,D-.041,C.wall,M.plaster)
   join(g,v*(w*.5-.118),y,0,.432,.627,D-.045,plaster,M.bond)
 }
 const cover=h+1.809
 join(g,0,y+.02,front-.587,w-.439,cover,.04,0x3a2017)
 if(g.level===1)(g.blocks??=[]).push([natureX,platform+y+.02+cover*.5,natureZ+front-.587,w*.5-.253,cover*.5-.022,.013])
 for(let i=0;i<natureAxes.length-1;i++){
   const L=natureAxes[i],R=natureAxes[i+1],x=(L+R)*.5,span=R-L
   if(i%3){
     for(let v of sides){
       join(g,L,y,v*front,.283,h+.12,.279,timber)
       join(g,L,y,v*front,.376,.116,.368,chalk,S)
     }
   }
   const N=openings[i],height=h+.058
   g.at(x,y,front-.039,0,()=>{
     if(!N)casement(g,0,span-.092,height)
     else{
       const a=N===4?3.716:1.93
       join(g,0,.019,-.289,span+.014,height+.056,.335,0x81261c)
       join(g,0,.024,-.018,span-.106,height+.039,.157,timber)
       g.at(0,0,.116,0,()=>glassDoor(g,a,height,N))
     }
   })
   // The north door is documented, the lesser rear bays are provisional.
   g.at(x,y,-front+.03,PI,()=>{
     if(i===4)glassDoor(g,4.043,height,4)
     else casement(g,0,span-.108,height)
   })
 }
 plaque(g,34,0,H+.095,front+.556,.718,.908,.197)
}

// The small pillar sundial is enclosed on the east. This one leans
// back from its base. The dial in Yangxindian stands on the west.
function hours(g,l){
 const stone=(y,w,h,d,c=chalk)=>join(g,0,y,0,w,h,d,c,S)
 const aged=0xada290
 stone(.01,.681,.121,.676)
 stone(.129,.517,.156,.532,plaster)
 stone(.27,.532,.062,.541)
 stone(.316,.374,.2,.367,aged)
 stone(.509,.429,.062,.399)
 stone(.566,.223,.106,.247,plaster)
 stone(.669,.184,.194,.198,aged)
 stone(.852,.253,.053,.242)
 stone(.902,.317,.113,.32)
 stone(1.009,.397,.046,.392,plaster)
 stone(1.05,.467,.15,.467)
 stone(1.191,.558,.066,.544,aged)
 stone(1.244,.626,.09,.626)
 if(l)for(let v=0;v<4;v++)g.at(0,0,0,v*PI/2,()=>{
   for(let y of [1.123,.381,.207]){
     let w=y<.3?.24:y<.7?.181:.22
     for(let j=-2;j<=2;j++)g.oval(w*.39*j,y,w,.046,.068,.036,y===.381?plaster:chalk,S,7)
     join(g,0,y-.029,w+.019,w*.569,.053,.035,chalk,M.cloud)
   }
   join(g,0,.676,.102,.109,.161,.021,plaster,M.cloud)
 })
 const P=(a,r,v=0)=>[r*cos(a),1.535+.791*r*sin(a)+.611*v,-.611*r*sin(a)+.791*v]
 const n=l>1?96:l?32:12
 g.rod(P(0,0,-.053),P(0,0,.046),.253,chalk,S,n)
 g.rod(P(0,0,.043),P(0,0,.05),.226,plaster,S,n)
 if(l)for(let i=0;i<96;i++){
   const a=TAU*i/96
   g.rod(P(a,i%4?.173:.123,.052),P(a,.201,.052),i%4?.0011:.002,0x5b5049,S,4)
   for(let r of [.207,.117])g.rod(P(a,r,.052),P(a+TAU/96,r,.052),.0016,aged,S,4)
   if(l>1&&i%12===0)g.rod(P(a,.019,.052),P(a,.11,.052),.0015,aged,S,4)
 }
 g.rod(P(0,0,-.197),P(0,0,.25),.008,0x413125,B,8)
 g.rod(P(0,0,.051),P(0,0,.069),.026,bronze,B,14)
}
// Thin copper guard straddling the stone, following the pitch of the
// stairs. Post feet land on the stone, not below the steps.
export function rampFence(g,H,z,drop,run,b,owner){
 const color=0x54452b,h=.714
 const a=H+.201,base=(u,t,k)=>[u*b,a-drop*t+k,z+t*run]
 for(let side of sides){
   for(let j=0;j<=4;j++){
     let p=k=>base(side,j/4,k)
     g.rod(p(-.028),p(h),j%2?.015:.023,color,B,6)
     if(g.level&&j%2===0)g.oval(...p(h+.054),.037,.079,.04,bronze,B,7)
   }
   for(let y of [.14,h-.099,h-.056])g.rod(base(side,0,y),base(side,1,y),.018,color,B,7)
 }
 for(let t of [0,1]){
   for(let y of [.14,.522,.639])g.rod(base(-1,t,y),base(1,t,y),.016,color,B,6)
   if(!g.level)continue
   for(let j of [-3,-2,-1,1,2,3])g.rod(base(j/4,t,.14),base(j/4,t,.53),.014,color,B,6)
   for(let j=0;j<4;j++){
     let p=(x,y)=>base((x*cos(j*PI/2)-y*sin(j*PI/2))/b,t,.335+x*sin(j*PI/2)+y*cos(j*PI/2))
     g.line([p(0,.016),p(-.049,.085),p(0,.146),p(.05,.085),p(0,.016)],.014,bronze,B,5)
   }
 }
}
// A faded band and small green coffers under the projecting canopy.
function painting(g,x0,x1,front,back,y){
 const w=x1-x0,x=(x0+x1)*.5,d=front-back,z=(front+back)*.5
 for(let v of sides){
   if(v<0&&x0!==porticoAxes[0])continue
   const X=x+w*v/2
   join(g,X,y-.141,z,.245,.409,d,0x7b6555,M.beam)
   if(g.level){
     join(g,X,y+.261,z,.306,.108,d,0x746151,M.hexiBand)
     for(let k of sides){
        const a=X+k*.11
        g.quad([a,y-.105,front+.172],[a+k*.774,y-.105,front+.172],[a+k*.38,y-.392,front+.172],[a,y-.514,front+.172],
          0xa59578,M.cornerPaint,[0,0,.912,0,.582,.709,0,.992],1,[0,0,1])
     }
   }
 }
 const dx=Math.max(3,Math.round(w/.492)),dz=9
 const col=0x8b8665
 g.quad([x0,y+.316,back],[x1,y+.316,back],[x1,y+.316,front],[x0,y+.316,front],0xaba989,M.agedCeiling,[0,0,dx*.5,dz*.5],.9,[0,-1,0])
 if(g.level){
   join(g,x,y-.091,front+.191,w-.31,.271,.037,0x988b73,M.hexiPanel)
   join(g,x,y-.123,front+.187,w-.263,.039,.056,0x9c917e)
   if(g.level===2){
     for(let i=1;i<dx;i++)join(g,x0+w*i/dx,y+.242,z,.036,.095,d,green)
     for(let i=1;i<dz;i++)join(g,x,y+.259,back+d*i/dz,w,.057,.036,green)
     for(let i=1;i<dx;i++)for(let j=1;j<dz;j++)
       join(g,x0+i*w/dx,y+.239,back+j*d/dz,.069,.065,.071,col,B)
   }
 }
}
function portico(g){
 const x0=porticoAxes[0],x1=porticoAxes.at(-1),x=(x0+x1)/2,w=x1-x0
 const H=platform+Y,depth=7.786,y=6.287,zc=8.874,z=11.725,end=12.22
 deck(g,31.212,13.679,platform)
 join(g,0,platform,.029,31.058,Y-.002,13.601,plaster,M.stone)
 join(g,x,.026,9.392,w+.834,H-.064,5.43,plaster,M.bond)
 join(g,x,H-.182,9.427,w+1.122,.179,5.579,0xd2c5b5,M.stone)
 join(g,x,.049,9.476,w+.979,.193,5.421,0xc1b6a4,M.stone)
 // A broad flight and a separate western approach. No stone balusters
 // along the outer edges. Only the sundial has a small white fence.
 stair(g,0,H,end,6.68,H-terrain,2.091,{center:1.364,s:.884,step:.168,owner:39})
 stair(g,-7.398,H-.002,end,2.886,H-.002-terrain,2.091,{s:.782,step:.168})
 stair(g,5.391,H-.003,9.736,3.1,H-.005-terrain,1.72,{rot:-PI/2,s:.827,step:.168})
 if(g.level)rampFence(g,H,end,H-terrain,2.091,.824,39)
 g.at(0,0,zc,0,()=>rolledRoof(g,porticoAxes,depth,H,y,0x993e2b,5))
 for(let i=1;i<porticoAxes.length;i++)painting(g,porticoAxes[i-1],porticoAxes[i],z,front+.12,y-.764)
 const endX=porticoAxes[1]
 const wind=(x,z,w,d)=>{
   join(g,x,H,z,w,1.752,d,0x9e2e1f)
   const horiz=w>d
   for(let y of [H+.062,H+1.628])join(g,x,y,z,w+.015,.021,d+.016,0xdca556,B)
   join(g,x,H+1.723,z,w+.083,.087,d+.082,ruby)
   for(let i=-2;i<=2;i++){
     const dx=horiz?i*w/5:0,dz=horiz?0:i*d/5
     join(g,x+dx,H+.095,z+dz,horiz?.008:.149,1.511,horiz?.149:.008,0x843225)
   }
 }
 wind((x0+endX)/2,z-.12,endX-x0,.138)
 wind(endX,(front+z)/2,.134,z-front)
 const a=4.955,Z=13.217
 g.piece('养性殿日晷',a,.988,Z,1.114,0,(m,l)=>m.at(0,-.914,0,0,()=>hours(m,l)),.766,4.41,39)
 squareGuard(g,a,.058,Z,2.834,2.642,false,39)
}
export function nature(world){
 const x=natureX,z=natureZ
 world.add('养性殿',x,z,22.33,39,g=>g.at(x,platform,z,0,()=>hall(g,{
   w:29.88,d:12,n:[10.022,9.836,10.022],m:[3,3,3,3],eave:6.198,height:11.817,edge:2.087,
   plinth:Y,radius:.227,scale:.652,kind:'gable',ornament:1.082,beasts:7,screen:elevation
 })),{range:.806,y:6.91})
 world.add('养性殿抱厦',x-1.717,z+8.415,19.36,39,g=>g.at(x,0,z,0,()=>portico(g)),{range:.883,y:4.617})
 for(let v of sides){
   const X=x+6.981*v,Z=z+19.062
   world.add(v>0?'东侧白皮松':'西侧松树',X,Z,v>0?10.61:8,39,g=>g.at(X,0,Z,0,()=>{
     lacebark(g,v)
   }),{range:.495,leaves:true,y:v>0?5.912:4.213})
 }
}
