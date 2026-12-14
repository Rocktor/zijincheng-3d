import {C,M,TAU,sides,norm,cross,sub,add,mul,clamp,tip} from './geometry.js'
import {centreFixings,springBorder} from './tablet-finish.js'
import {profiledFrame} from './tablet-profiles.js'
import {mounts,carvingScale} from './tablet-mounts.js'
import {uvAt} from './domains.js'
import {resource} from './resource.js'
import {bandGold,readForms,installInk} from './brush.js'
import {carvedBorder} from './scrollframe.js'
import {sculpt} from './ceramic.js'
import {tianyiFrame,mark} from './tianyi-frame.js'

// Indices are persistent and independent of route order. The area outside
// Shenwumen has a separate, horizontal five-character inscription.
export const signs=['午門','','太和門','太和殿','中和殿','保和殿','乾清門','乾清宮','交泰殿','坤寧宮','欽安殿','神武門',
  '東華門','西華門','體仁閣','弘義閣','武英殿','文華殿','文淵閣','養心殿','慈寧宮','皇極殿','寧壽宮','奉先殿',
  '昭德門','貞度門','景運門','隆宗門','協和門','熙和門','坤寧門','順貞門','天一門','慈寧門','養性殿','位育齋',
  '建極綏猷','正大光明','允執厥中','皇建有極','無為','養心門','中正仁和','仁德大隆','武英門','文華門','澄瑞亭','浮碧亭','德洽六宮','寧壽門','養性門','承光門','延和門','集福門','本仁殿','集義殿','摛藻堂','萬春亭','千秋亭','御景亭','玉翠亭','四神祠','延暉閣','絳雪軒','養性齋','中左門','中右門','後左門','後右門']
export const tabletKey=a=>a.inside?'motto':({51:'chengguang',52:'yanhe',53:'jifu',54:'benren',55:'jiyi'})[a.i]||'plaque'
const {sin,cos,PI,abs,sqrt,hypot,min,max}=Math
const gilt=0xffd069,amber=0xc58338,rose=0xb72921,midnight=0x13234b
const forms=new Map()
export const layer=i=>i>=65?M.courtGate+i-65:i>=56?M.parkText+i-56:i>=54?M.readingRoom+i-54:i>=51?M.innerGate+i-51:i===50?M.natureText:i===49?M.sign+1:i<=32?M.sign+i:i>45?M.gardenText+i-46:M.extra+i-33
export function decodeLetters(buffer){
 const found=readForms(buffer,true)
 if(!found.get(315)?.length||!found.get(316)?.length)throw Error('中和殿御笔款或钤印缺失')
 if(signs.some((v,i)=>v&&!found.get(i)?.length))throw Error('题字数据不全')
 installInk(found)
 const count=found.size-2
 forms.clear()
 for(const [id,paths] of found)forms.set(id,paths)
 return count
}
export const letterFile='./assets/calligraphy.bin?v=0b0a40f13ff4'
export const letters=()=>resource(letterFile,async res=>decodeLetters(await res.arrayBuffer()))
const pierced=i=>[19,21,22,23,34,35,49,50,59].includes(i)
const isPanel=i=>i>=36&&i<=43&&i!==41||i===48
// Separate finishes avoid painting every entry gold. Each group is field,
// letter, wood. Values interpret photographs under different exposures.
const finish={
 4:[0x3b6cb9,0x25483c,0xb86959],6:[0x113d9a,0xffdf8b,0xa62c21],
 9:[0xc1aa95,0x43261a,0x966754],11:[0x1e438f,0xe3b65d,0x972c1e],
 12:[0x193688,0xe4ad55,0x8d2b1f],
 14:[0x212961,0xbd914f,0x8f352b],15:[0x494b85,0xc99649,0x8b3126],
 16:[0x151f58,0xd7ae55,0x732f23],17:[0x183ab0,0xf5d176,0xa52b22],
 21:[0x1c3da6,0xe5b951,0xc48a35],22:[0x506a8a,0xe0bd78,0x957551],
 23:[0x103d9d,0xdeae49,0xc18a38],24:[0x1d3367,0xe6bc6f,0x9b3323],
 25:[0x1d3566,0xe0b366,0x963224],26:[0x264da9,0xffeaac,0x9c3021],
 28:[0x103bc1,0xe7ac4e,0xb62b1d],29:[0x052889,0xd39644,0x9a281d],
 30:[0x1148bb,0xf7da87,0x983126],44:[0x0846a9,0xfff3c0,0x922e20],
 45:[0x2145b6,0xf9dc87,0xac3025],46:[0x13398d,0xdeb66e,0x8b2d20],
 47:[0x394782,0xf1d694,0x8f392b],48:[0x181920,0xc6a15c,0x512f25],
 49:[0x87a6d3,0x644623,0x947343],
 51:[0x1a3b86,0xffd489,0x9d241a],52:[0x232e54,0xe9b76e,0x9d241a],
 53:[0x232e54,0xe9b76e,0x9d241a],54:[0x4b75a5,0x301e15,0x6d3023],55:[0x5175a0,0x2f2017,0x6d3023],
 56:[0x153778,0xebc774,0x9f3022],57:[0x192f72,0xe9c273,0x97261d],
 58:[0x1c377a,0xe4b768,0xa63424],59:[0x0c3173,0xe0b35d,0x913020],
 60:[0x162f78,0xefd084,0x832d24],61:[0x173583,0xf8d58f,0x8b2f24],
 62:[0x1a3878,0xd0a462,0x762921],63:[0x143cac,0xffdf86,0xac2c1c],
 64:[0x7286ad,0x34361f,0x735244]
}
// Fraction of field width occupied by the seal, then centre u and v.
// Both the distant mark and its close-up timber counterpart use the same
// registration. No guessed seal text is painted into a blank square.
const upperMarks={21:[.08,.5,.09],22:[.1,.5,.08],49:[.12,.51,.08]}
const topSeal=i=>!!upperMarks[i]||[32,34,36,39,50].includes(i)
export function pigment(i){
 if(finish[i])return finish[i]
 if(i>=65)return [i===66?0x212944:0x1c2844,0xe6b976,0x8c2b21]
 if(i===32)return [0x123da9,0xc8a055,0x772419]
 if(i===50)return [0x183b86,0xe6bd6c,0xa02b1b]
 if(i===19)return [0x3d414f,0xd6aa6a,0x713c32]
 if(i===41)return [0x303c6d,0xe5ba67,0x894637]
 if(i===10)return [0x1c2e78,0xd8a64e,0xa43625]
 if(i===37)return [0x151c23,0xdec186,0x583820]
 if(i===42)return [0xba693c,0x221311,0x712e20]
 if(i===40)return [0xe4c896,0x211e19,0x965038]
 if(i===43)return [0xb98d5f,0x221b1a,0x764328]
 if(i===38)return [0xeab43b,0x24191a,0x792924]
 if(isPanel(i))return [0xffbf42,0x251a15,0x8d3120]
 const b=[0x1c4081,0x1c3270,0x172e76,0x143a8f,0x284682,0x1a3271]
 const panel=i===33||i===20?0x193574:i===18?0x152e5c:b[i%6]
 return [panel,[5,18,20].includes(i)?0xe2aa4f:gilt,[8,33].includes(i)?0xab3428:rose]
}
// The tiny square above 六 and 洽 has a faded vermilion outline.
// Its outline is a separate path in the same sheet as the four glyphs.
const springMark=(i,xy)=>i===48&&xy.length===8&&xy.every(([u,v])=>u>.47&&u<.52&&v<.225)
// From the same outline data as the relief, generate the small mipmapped
// version used at a distance. No fonts or transliterated labels over it.
export function paintBoard(ctx,i){
 const [blue,lit]=pigment(i),hex=c=>'#'+c.toString(16).padStart(6,'0')
 ctx.fillStyle=hex(blue);ctx.fillRect(0,0,256,256)
 for(const key of i===38?[38,315,316]:[i]){
 ctx.fillStyle=key===315?'#5c3223':key===316?'#a83926':hex(lit)
 for(const {rings,xy} of forms.get(key)||[]){
   const mark=springMark(i,xy)
   if(mark)ctx.fillStyle='#a75b41'
   let n=0;ctx.beginPath()
   for(const count of rings){
     for(let j=0;j<count;j++){
       const [u,v]=xy[n++]
       if(!j)ctx.moveTo(256*u,256*v);else ctx.lineTo(256*u,256*v)
     }
     ctx.closePath()
   }
   ctx.fill('evenodd')
   if(mark)ctx.fillStyle=hex(lit)
 }
 }
 if(topSeal(i)&&i!==36){
   const spec=upperMarks[i]
   if(spec){
      const [a,u,v]=spec,m=mounts[i],w=256*a,h=w*m.w/m.h
      ctx.fillStyle=i===49?'#a07641':'#cf983c'
      ctx.fillRect(256*u-w/2,256*v-h/2,w,h)
      return
   }
   if(i===32){
      ctx.fillStyle='#926935';ctx.fillRect(104,5.4,48,42.4)
      ctx.fillStyle='#4f3f33';ctx.fillRect(107,8.2,42,36.8)
      return
   }
   ctx.fillStyle=i===36||i===39?'#9c3223':'#d9a34f'
   const w=isPanel(i)?11:34,h=isPanel(i)?32:23
   ctx.fillRect(128-w*.5,8,w,h)
 }
}
// Each string has rings for both the exterior and the counters. Open edges
// and tiny holes remain visible at oblique angles. Caps, bevels and the
// darker vertical returns respond to the same sun as the building.
function relief(g,i,w,h,l){
 const count=forms.get(i)
 if(!count)return
 const gold=pigment(i)[1],ink=gold<0x800000,d=min(w,h)
 const z=min(.032,d*(i===38?.0039:isPanel(i)?.012:i===32?.0123:.018))
 const shade=i===4||i===64?0x122620:ink?0x1a100e:i===32?0x624124:0x9c5d1f,side=i===4?0x4b6955:i===64?0x635332:ink?0x372619:i===32?0xae7935:0xe7a449
 const material=ink?M.ink:M.foil
 for(const {rings,xy,triangles:T} of count){
   const mark=springMark(i,xy)
   const points=xy.map(([u,v])=>[w*(u-.5),h*(.5-v),mark?.003*d:z])
   for(let j=0;j<T.length;j+=3)g.tri(points[T[j]],points[T[j+1]],points[T[j+2]],
     mark?0xa75b41:gold,mark?M.ink:material,undefined,1.083,[0,0,1])
   if(mark)continue
   let start=0
   for(const N of rings){
     const rim=[],slope=[]
     for(let j=0;j<N;j++){
       const prev=points[start+(j+N-1)%N],P=points[start+j],next=points[start+(j+1)%N]
       const [x,y]=sub(next,prev),len=hypot(x,y)||.00001,n=[-y/len,x/len,0]
       const dist=min(d*(i===38?.00087:i===32?.00195:.0036),.44*hypot(...sub(next,P)),.44*hypot(...sub(P,prev)))
       rim.push([P[0]+dist*n[0],P[1]+dist*n[1],l===3?z-dist*1.21:-.001])
       slope.push(n)
     }
     for(let j=0;j<N;j++){
       const k=(j+1)%N,A=points[start+j],B=points[start+k],a=rim[j],b=rim[k]
       const p=slope[j],q=slope[k],v=norm([p[0],p[1],.88]),u=norm([q[0],q[1],.88])
       g.quad(A,B,b,a,side,material,undefined,1.01,[v,u,u,v])
       if(l===3)g.quad(a,b,[b[0],b[1],-.002],[a[0],a[1],-.002],shade,material,undefined,[.94,.94,.66,.66],[p,q,q,p])
     }
     start+=N
   }
 }
}

function curve(controls,n){
 if(n===1)return controls
 const path=[]
 for(let k=0;k<controls.length-1;k++){
   const a=controls[k-1]||controls[k],b=controls[k],c=controls[k+1],d=controls[k+2]||c
   for(let j=0;j<n;j++){
     const t=j/n
     path.push(b.map((v,i)=>v+.5*t*(c[i]-a[i]+t*(2*a[i]-5*v+4*c[i]-d[i]+t*(-a[i]+3*v-3*c[i]+d[i])))))
   }
 }
 return [...path,controls.at(-1)]
}
function moulding(g,l,w,h,i){
 if(profiledFrame(g,l,w,h,i,mounts[i],pigment(i)[2],curve))return
 const top=[ [0,.709],[.081,.701],[.195,.67],[.253,.641],[.279,.641],[.315,.657],[.352,.656],[.393,.636],[.429,.631],
      [.487,.651],[.566,.68],[.636,.699],[.714,.7],[.775,.689],[.814,.668],[.857,.657],[.885,.635],[.883,.609],
      [.852,.594],[.8,.588],[.719,.581],[.683,.578] ]
 const edge=[ [.68,.576],[.643,.556],[.632,.525],[.659,.504],[.678,.476],[.664,.449],[.624,.429],
      [.657,.389],[.674,.311],[.711,.244],[.735,.176],[.729,.147],[.751,.116],[.762,.065],[.775,0] ]
 const bottom=[[.678,.577],[.69,.593],[.693,.633],[.675,.683],[.641,.722],[.614,.778],[.598,.789],
    [.582,.795],[.565,.792],[.553,.775],[.522,.727],[.501,.681],[.445,.646],[.386,.644],
    [.343,.627],[.296,.631],[.225,.654],[.165,.662],[.113,.676],[0,.703]]
 const stub=[[.682,.57],[.729,.598],[.744,.653],[.735,.712],[.701,.75],[.667,.782],[.644,.819],[.619,.834],
   [.585,.836],[.552,.818],[.534,.759],[.498,.688],[.458,.668],[.385,.667],[.357,.655],[.335,.633],[.278,.635],
   [.226,.654],[.177,.663],[.124,.672],[.072,.694],[0,.704]]
 const worn=[4,8,9,10,14,15,18,30,54,55].includes(i),sharp=[3,6,11,13,27,28,29,31,32,33,51,52,53].includes(i)
 const ox=i===27?1.068:i===8?1.061:i===10?1.104:1
 const oy=i===3?.892:.981,Z=min(w,h),a=pigment(i)[2],mount=mounts[i]
 const aged=i===4||i===9
 const gold=i===4?0x58322c:i===9?0x926d53:worn?0xd4a568:0xffcc61
 const {thread}=sculpt(g,1,l,M.foil)
 const brush=(path,r,col=gold)=>thread(path,r*Z,col,.61,l===3?9:6,1)
 // A projecting wing at each upper corner, canted sides, raised returns
 // and a curved skirt. Brace the projection at the back, not over the text.
 for(let v of sides)for(let t of sides){
   const raw=t===1?top:(sharp?bottom:stub).slice().reverse()
   const anchors=raw.map(([x,y],idx)=>{
     if(worn)y+=sin(idx*1.84)*.009
     return [x,y,min(x,idx===0?0:.494),.494]
   })
   const sidestrip=edge.map(([x,y],idx)=>{
     if(t<0&&idx<3)x+=.019
     if(worn)x+=.023*sin(idx*1.61)
     return [x,y,.494,min(.494,y)]
   })
   const Q=(x,y,d)=>{
     if(mount){
       const [u,r]=carvingScale(mount,x,y,t,sharp)
       return [v*w*u,t*h*r,Z*d]
     }
     return [v*w*(x+max(0,x-.499)*(ox-1)),t*h*(y+max(0,y-.499)*(oy-1)),Z*d]
   }
   if(!l&&!mount){
     g.quad([0,0,-.034*Z],[v*.706*w,0,-.034*Z],[v*.654*w,t*.677*h,-.034*Z],[0,t*.677*h,-.034*Z],a,M.vermilion,undefined,.9,[0,0,1])
     continue
   }
   const path=curve(anchors,l===3?4:l===2?2:1).slice(0,-1).concat(curve(sidestrip,l===3?4:l===2?2:1))
   const at=([x,y,u,r],f,z)=>Q(x+(u-x)*f,y+(r-y)*f,z)
   const line=(k,d)=>path.map(p=>at(p,k,d))
   const band=(f,a,F,A,col,mat,k)=>{
     let p=line(f,a),q=line(F,A)
     for(let j=0;j<p.length-1;j++){
       const N=norm(cross(sub(q[j],p[j]),sub(p[j+1],p[j])))
       g.quad(p[j],p[j+1],q[j+1],q[j],col,mat,undefined,k,N[2]<0?mul(N,-1):N)
     }
   }
   // A close URL first displays this low-poly mesh. Follow the same
   // contour and gilt reveal used by the main renderer at every distance.
   if(!l){
     band(0,.009,.093,.016,aged?0xb99276:gold,M.foil,1)
     band(.093,.016,1,-.02,a,M.vermilion,1)
     continue
   }
   band(.006,-.131,0,.009,aged?0x724634:0x782319,M.vermilion,.86)
   band(0,.009,.058,.029,a,M.vermilion,1)
   band(.058,.029,.162,.029,i===4?0xcb9175:i===9?0x936b56:worn?0x9d4d32:a,M.vermilion,.99)
   band(.162,.029,.247,.011,aged?0x7f5345:0x8c241f,M.vermilion,.8)
   band(.247,.011,.912,-.02,a,M.vermilion,1.04)
   band(.912,-.02,1,-.037,aged?0x623f35:0x791e1b,M.vermilion,.9)
   if(l<2)continue
   brush(line(.052,.032),.0086,aged?0xb8947a:gold)
   if(l===3)brush(line(.23,.016),.0048,aged?gold:worn?0xb1774d:0xe9a237)
   // Corner ribs and inward-turning cloud tips.
   const spike=t>0?.659:.635
   const A=Q(.487,.487,.024),B=Q(spike,t>0?.683:.649,.082)
   g.rod(A,B,.018*Z,aged?0x774536:amber,M.foil,7)
   brush([A,add(B,[0,0,.009*Z])],.009,aged?gold:0xffda87)
   const curl=[[.563,.51],[.568,.47],[.606,.442],[.642,.45],[.652,.477],[.628,.493],[.609,.48],[.617,.465]]
   brush(curve(curl,4).map(([x,y])=>Q(x,y,.042)),.009)
   if(t===1)brush(curve([[.509,.608],[.421,.617],[.364,.636],[.322,.629],[.315,.606],[.341,.596],[.364,.607],[.347,.617]],4).map(([x,y])=>Q(x,y,.042)),.009)
   else{
     const tips=[[.495,.574],[.419,.581],[.367,.603],[.303,.597],[.275,.574],[.291,.557],[.326,.554],[.355,.568],[.336,.578]]
     brush(curve(tips,3).map(([x,y])=>Q(x,y,.039)),.0082)
   }
 }
}

// Carved openwork. The frame here is deliberately pierced, with a
// scrolling ground behind the swimming bodies, turned heads and claws.
function cloudFrame(g,l,w,h,id){
 const Z=min(w,h),walnut=id===19,giltOld=id===22||id===49||walnut
 const inner=giltOld?0x544234:0x834217,light=walnut?0xad6e46:giltOld?0xb3986f:0xf6be57
 const gold=walnut?0x83432a:giltOld?0x997b58:0xd8953c
 const [W,H]=[w*.5,h*.5]
 const {sweep,thread,bead}=sculpt(g,1,l,M.foil)
 const mount=mounts[id]
 const thick=mount?(mount.cheek-1)/2.5:id===50?.309:id===19||id===34?.249:id===35?.231:.183
 const D=Z*thick
 for(let side=0;side<4;side++){
   const sign=side<2?1:-1,across=side%2===0,top=side===0
   const A=(across?W:H)+D*.53
   const line=(u,v,d)=>{
     const bow=sin(PI*u)*.119-cos(PI*4*u)*.07+.048*cos(8*PI*u)
     return [(across?A*u:W+(v+.5+bow)*D)*sign,
       (across?H+(v+.5+bow)*D:-u*A)*sign,d*D]
   }
   const dots=(path,r,c,n=6)=>thread(path.map(a=>line(...a)),D*r,c,.5,n,1)
   const edge=Array.from({length:l>1?43:11},(_,i)=>i/(l>1?21:5)-1)
   if(mount&&top){
     const X=w*mount.wing*.5
     for(const v of sides)g.quad([v*W,H+.12*D,-.03*D],[v*X,H+.53*D,-.03*D],
       [v*.966*X,H+.89*D,-.03*D],[v*W,H+.87*D,-.03*D],gold,M.foil,undefined,.96,[0,0,1])
   }
   if(l<=1){
     for(let k=1;k<edge.length;k++)g.quad(line(edge[k-1],-.69,.005),line(edge[k],-.69,.005),
       line(edge[k],.542,.005),line(edge[k-1],.542,.005),gold,M.foil,undefined,.95,[0,0,1])
     continue
   }
   dots(edge.map(u=>[u,.529,-.05]),.137,0xb52f18,8)
   dots(edge.map(u=>[u,.515,.057]),.059,light)
   dots(edge.map(u=>[u,-.011,-.19]),.064,inner)
   dots(edge.map(u=>[u,-.345,-.08]),.047,gold)
   const n=Math.round(A/D*2.37)
   // Interlocking tendrils cut out of the timber.
   for(let j=0;j<n;j++){
     const f=(j+.5)/n*2-1,v=j%2?1:-1,pts=[]
     for(let k=0;k<16;k++){
       const u=k/15,a=TAU*1.28*u-.39
       pts.push([f+(.92-.719*u)*cos(a)/n,v*(.42-.358*u)*sin(a)+v*.11,.008+.056*sin(2*a)])
     }
     dots(pts,.043,j%2?gold:light,5)
     dots([[f-.5/n,-.312,.044],[f-.01/n,-.454,.091],[f+1.19/n,-.301,.058]],.042,gold,5)
     if(l>2){
       dots(pts.map(([x,y,z])=>[x,-y,z-.08]),.038,amber,4)
       bead(...line(f,-v*.352,.152),.046*D,.061*D,.052*D,light,5)
     }
   }
   for(const hand of sides){
     const path=(s,v,d)=>line(hand*s,v,d)
     const draw=(pts,r,c=gold,n=5)=>thread(pts.map(a=>path(...a)),r*D,c,.18,n,1)
     const sn=(s,y,z,r,c)=>bead(...path(s,y,z),r*D,r*D*.81,r*D*.87,c,l>2?10:7)
     const body=[]
     const m=l>2?41:24
     for(let j=0;j<=m;j++){
       const k=j/m,a=k*TAU*(across?1.17:1.43),x=.139+k*.87,y=.236*sin(a)+.028,z=.203+.052*cos(a*1.7)
       body.push([...path(x,y,z),(.019+.106*(1-k**2))*D])
       if(l===3&&j%2===0){
         const f=.034*D/A
         draw([[x-.007,y+.084,z+.041],[x+.004,y+.179,z+.065],[x+f*2,y+.21,z+.04]],.033,light,4)
         draw([[x-.01,y-.071,z+.047],[x,y,z+.124],[x+.014,y+.079,z+.068]],.016,inner,4)
       }
     }
     sweep(body,gold,l>2?9:6,1)
     for(let j=0;j<2;j++){
       const u=j?.628:.254,v=j?1:-1
       draw(curve([[u-.046,-v*.13,.168],[u-.063,v*.097,.251],[u+.027,v*.243,.275],[u+.014,v*.39,.293]],3),.062)
       for(let k=-2;k<=2;k++)draw([[u+.015,v*.39,.284],[u+.017+k*.015,v*.461,.304],[u-.009+k*.027,v*.406,.326]],.024,light,4)
     }
     sn(.146,.013,.266,.201,gold)
     sn(.088,-.072,.321,.119,light)
     sn(.104,.091,.393,.051,inner)
     sn(.098,.105,.427,.023,light)
     draw([[.079,-.117,.312],[.116,-.164,.369],[.178,-.104,.351]],.029,inner)
     for(let v of sides){
       const s=v*.106
       draw(curve([[.16,s,.341],[.208,s*1.9,.331],[.29,s*2.09,.241],[.36,s*3.69,.201]],3),.038,light)
       draw(curve([[.068,s,.323],[.12,s*2.55,.33],[.192,s*3.51,.292],[.243,s*3.29,.272],[.231,s*2.71,.281]],3),.026,light)
     }
   }
   bead(...line(0,0,.272),D*.127,D*.131,D*.149,light,9)
   if(top)for(const v of sides){
     const p=curve([[W+.38*D,H+.279*D],[W+.8*D,H+.702*D],[W+1.239*D,H+.861*D],[W+1.632*D,H+.734*D],[W+1.258*D,H+.472*D],[W+.81*D,H+.434*D]],4)
     if(mount)for(const pt of p)pt[0]=W+(pt[0]-W)*(mount.wing-1)*W/(1.712*D)
     for(let j=0;j<4;j++){
       const q=p.map(([x,y])=>[v*x,y-j*.057*D,.13*D-j*.032*D])
       thread(q,D*.081,j%2?light:gold,.91,6,1)
     }
   }
 }
}

function square(g,s,d,i,l){
 if(i===32)return mark(g,s,d,l)
 const col=isPanel(i)?0xab3420:i===49?0xa07641:0xd79836,m=isPanel(i)?M.ink:M.foil
 g.box(0,-s/2,0,s,s,d,col,m,0,true)
 if(l<2)return
 // Worn border. No imitation imperial legend where the tiny seal is
 // below the source resolution.
 for(let a of sides){
   const r=s*.448*a
   g.box(r,-s*.457,d,s*.027,.917*s,.053*d,0x814523,m)
   g.box(0,r,d,.921*s,s*.029,.053*d,0x814523,m)
 }
}
function panel(g,l,i,w,h){
 const [ground,ink,red]=pigment(i),Z=min(w,h),inside=isPanel(i),open=pierced(i)
 const high=l>=2&&forms.has(i)
 const rim=(a,b,y0,y1,col,mat=M.foil,ao=1)=>{
   const X=w*.5+a*Z,Y=h*.5+a*Z,U=w*.5+b*Z,V=h*.5+b*Z,z=y0*Z,t=y1*Z
   const P=[[-X,Y,z],[X,Y,z],[X,-Y,z],[-X,-Y,z]],Q=[[-U,V,t],[U,V,t],[U,-V,t],[-U,-V,t]]
   for(let j=0;j<4;j++){
     const k=(j+1)%4
     g.quad(Q[j],Q[k],P[k],P[j],col,mat,undefined,ao)
   }
 }
 // Separate substrate, wood sides and gilded lip. The angle applies
 // to the whole assembly, including the lettering and the back braces.
 const rear=inside?-.066:-.136
 g.box(0,-h*.5,i===32?rear*Z*.5:rear*Z,w,h,-rear*Z-.002,red,M.vermilion,0,true,.874)
 const p=(u,v)=>[w*u,h*v,0]
 // Reuse an existing neutral, mottled material for the faded fields, so
 // wear is visible in raking light without reserving another atlas layer.
 const patina=i===4||i===9||i===64
 g.quad(p(-.5,.5),p(.5,.5),p(.5,-.5),p(-.5,-.5),high?ground:C.white,high?patina?M.plaster:M.board:layer(i),[0,0,1,1],high&&patina?1.095:1.034,[0,0,1])
 if(high)relief(g,i,w,h,l)
 if(i===4)centreFixings(g,w,h,l)
 if(i===48)return springBorder(g,l,w,h,rim,rear)
 if(i===36){
   // Four small characters and the superimposed mark follow the
   // photograph without inferring the seal script under the overprint.
   const s=w*.03644,T=h*.486,B=h*.245,D=.0041
   g.quad([-s,T,D],[s,T,D],[s,B,D],[-s,B,D],C.white,M.chased,uvAt('seal'),1,[0,0,1])
 }else if(topSeal(i)&&high){
   const spec=upperMarks[i]
   const d=spec?w*spec[0]:inside?h*.172:i===32?h*.164:min(h*.115,w*.152)
   g.at(spec?w*(spec[1]-.5):0,spec?h*(.5-spec[2]):h*.5-d*(i===32?.619:.641),.0006,0,()=>{
     const t=min(.007,.01*Z)
     square(g,d,t,i,l)
     if(i===34){
       const a=d*.447,r=t+.0019
       g.quad([-a,a,r],[a,a,r],[a,-a,r],[-a,-a,r],0xe5ae4f,M.surround,[497/1024,332/1248,541/1024,375/1248],1,[0,0,1])
     }
   })
 }
 if(i>=65){
   // Narrow stained border, twin scratch lines and two foot pegs.
   rim(-.003,.016,.005,.014,0x924322,M.vermilion)
   rim(.016,.024,.014,.019,0xc2894d)
   rim(.024,.121,.019,.049,0x642219,M.vermilion)
   rim(.121,.142,.049,.023,0x6c271d,M.vermilion)
   rim(.142,.142,.023,rear,0x5b201d,M.vermilion,.93)
   for(const v of sides){
     g.rod([v*w*.346,-h*.57,-.194*Z],[v*w*.346,-h*.57,.071*Z],.023*Z,0x905b32,M.bronze,8)
     g.oval(v*w*.346,-h*.57,.073*Z,.031*Z,.033*Z,.015*Z,0xc58a49,M.bronze,9)
   }
   return
 }
 if(i===32)return tianyiFrame(g,l,w,h)
 const dark=i===4||i===9||i===64?0x624234:0x742421
 if(i===43){
   // The Ren De Da Long tablet has two narrow vermilion rules on
   // ochre. The round dark fixtures sit just below the lower rule.
   const rimTone=0xb4916f
   rim(-.003,.02,-.003,.007,0xa42b1d,M.vermilion)
   rim(.02,.076,.007,.008,rimTone,M.board)
   rim(.076,.112,.008,.012,0xad3320,M.vermilion)
   rim(.112,.152,.012,.009,rimTone,M.board)
   rim(.152,.172,.009,.006,0x7b6953,M.board)
   rim(.172,.172,.006,rear,0x563724,M.vermilion)
   for(const v of sides){
     g.rod([v*w*.358,h*.571,-.086*Z],[v*w*.358,h*.826,-.11*Z],.014*Z,0x695139,M.bronze,7)
     g.oval(v*w*.368,-h*.581,.06*Z,.079*Z,.06*Z,.043*Z,0x482b24,M.bronze,11)
   }
   return
 }
 if(i===38){
   // The ink passes behind the red impression. Do not replace the small
   // two-column inscription with a large square or invent seal characters.
   if(high)for(const k of [315,316])for(const {xy,triangles:T} of forms.get(k)){
     const z=k===315?.0039:.0053
     const P=xy.map(([u,v])=>[(u-.5)*w,(.5-v)*h,z])
     for(let n=0;n<T.length;n+=3)g.tri(P[T[n]],P[T[n+1]],P[T[n+2]],k===315?0x653523:0xa03421,M.ink,undefined,1.06,[0,0,1])
   }
   // Narrow vermilion fillets on a mitred, weathered wood surround.
   for(const [a,b,u,v,c,m] of [
     [-.002,.017,-.003,.012,0xbe4421,M.vermilion],[.017,.028,.012,.012,0xa62e16,M.vermilion],
     [.028,.035,.012,.019,0xcc9555],[.035,.074,.019,.035,0x90613c,M.board],
     [.074,.083,.035,.037,0x703e28,M.board],[.083,.099,.037,.04,0xba4226,M.vermilion],
     [.099,.105,.04,.041,0xe0a55c],[.105,.142,.041,.067,0x926540,M.board],
     [.142,.154,.067,.063,0x623726,M.board],[.154,.154,.063,rear,0x4c261a,M.board]
   ])rim(a,b,u,v,c,m)
   for(const side of sides){
     const x=side*w*.326
     g.rod([x,-h*.61,.071*Z],[x,-h*.61,-.082*Z],.031*Z,0x62402e,M.bronze,9)
     g.oval(x,-h*.596,.072*Z,.046*Z,.049*Z,.022*Z,0x906136,M.bronze,12)
     if(l)g.oval(x,-h*.596,.089*Z,.024*Z,.026*Z,.011*Z,0xbe8d50,M.foil,8)
   }
   return
 }
 if(i===37){
   // Photographed profile, from the painted reveal to the outer edge.
   // Two small rectangular retainers under the frame, no bosses.
   for(const [a,b,u,v,c,m] of [
     [-.003,.027,-.003,.014,0x6e391e,M.vermilion],
     [.027,.044,.014,.024,0xb78547],[.044,.056,.024,.017,0x744020,M.board],
     [.056,.122,.017,.054,0xd3b175],[.122,.148,.054,.036,0x95613b],
     [.148,.17,.036,.028,0x67351e,M.vermilion],[.17,.194,.028,.041,0x9a643d,M.board],
     [.194,.219,.041,.063,0xc8a068],[.219,.26,.063,.073,0xe1c489],
     [.26,.299,.073,.041,0xc3a270],[.299,.313,.041,.029,0x8b623d],
     [.313,.313,.029,rear,0x745326,M.board]
   ])rim(a,b,u,v,c,m)
   for(const v of sides){
     const x=v*w*(v<0?.339:.305)
     g.rod([x,-h*.703,.083*Z],[x*.994,-h*.839,.105*Z],.016*Z,0x7e3d20,M.vermilion,6)
     g.rod([x*.994,-h*.839,.105*Z],[x*.992,-h*.839,-.094*Z],.016*Z,0x764326,M.vermilion,6)
   }
   bandGold(g,305,0,-h*.5,.004,w,h,0xc4aa75,l)
   return
 }
 if(inside){
   const red=i===40?0xa6593a:0xb63d25
   const lip=i===40?0xefe1b6:0xe6ae5b
   rim(-.004,.014,-.002,.015,lip)
   rim(.014,.051,.015,.019,red,M.vermilion)
   rim(.051,.069,.019,.029,lip)
   rim(.069,.09,.029,.021,0x63352a,M.vermilion)
   rim(.09,.137,.021,.041,0x87321c,M.vermilion)
   rim(.137,.152,.041,.036,lip)
   rim(.152,.166,.036,.006,0x65371e,M.vermilion)
   rim(.166,.166,.006,rear,0x432018,M.vermilion,.86)
   for(let v of sides){
     g.rod([v*w*.382,h*.5+.12*h,-.086*Z],[v*w*.382,h*.866,-.11*Z],.013*Z,0x80511f,M.foil,7)
     if(i!==40&&i!==42){
       g.oval(v*w*.376,-h*.611,.057*Z,.067*Z,.068*Z,.035*Z,amber,M.foil,12)
       if(high)for(let j=0;j<8;j++){
         const a=j*TAU/8
         g.oval(v*w*.376+cos(a)*Z*.054,-h*.611+sin(a)*Z*.054,.071*Z,.021*Z,.023*Z,.014*Z,gilt,M.foil,7)
       }
     }
   }
   return
 }
 if(i===60||i===65){
   // A flush vermilion timber frame, square cut, with no cloud ends.
   for(const [p,q,d,D,col] of [[0,.013,0,.008,0x812d23],[.013,.075,.008,.035,0x913223],[.075,.092,.035,.041,0x6a2b21],[.092,.115,.041,.018,0x9c352a],[.115,.115,.018,-.124,0x691d14]])rim(p,q,d,D,col,M.vermilion)
   if(i===60)for(const v of sides)g.rod([v*w*.33,0,-.075],[v*w*.33,0,-mounts[i].reach],.021,dark,M.vermilion,6)
   return
 }
 const faded=i===19||i===4||i===9||i===64
 if(i===24||i===25){
   // A narrow, recessed red reveal. The bright trim follows the outer
   // scroll instead of forming another gold rectangle round the blue.
   rim(-.002,.008,-.002,.007,0x762119,M.vermilion)
   rim(.008,.018,.007,.005,red,M.vermilion)
   rim(.018,.023,.005,-.025,0x862719,M.vermilion)
 }else{
   rim(-.003,.009,-.002,.018,faded?0x715849:0x9d5a29)
   rim(.009,.016,.018,.028,faded?0x928575:gilt)
   rim(.016,.025,.028,.026,faded?0x84766b:0xf1b452)
   rim(.025,.039,.026,.009,faded?0x59493b:amber)
   rim(.039,.04,.009,-.114,dark,M.vermilion)
 }
 if(open){
   if(!carvedBorder(g,l,i,w,h))cloudFrame(g,l,w,h,i)
 }
 else moulding(g,l,w,h,i)
 for(let v of sides){
   for(let t of sides){
     const p=(x,y,z)=>[v*w*x,t*h*y,z*Z]
     const mount=mounts[i]
     if(mount){
       const reach=mount.reach
       const P=p(.39,.396,-.091)
       // Recess the diagonal braces into the actual beam. Keep their
       // rear ends inside the width of the painted field at every LOD.
       const T=[v*w*.366,t*h*.128,-reach]
       g.rod(P,T,.037*Z,dark,M.vermilion,6)
     }else g.rod(p(.39,.412,-.071),p(.41,.385,-.681),.041*Z,dark,M.vermilion,6)
   }
 }
 if(i===27&&l>0){
   // The small historic remnant on the left of the Longzongmen board.
   g.rod([-.548*w,.254*h,.011*Z],[-.532*w,.286*h,.081*Z],.0079*Z,0x302824,M.ink,6)
   g.oval(-.531*w,.288*h,.081*Z,.007*Z,.01*Z,.008*Z,0x715749,M.ink,6)
 }
}
// Width/height of the coloured field, not the projecting cloud silhouette.
const ratio=[.746,0,.613,.784,.661,.733,.747,.731,.677,.698,.796,.761,.731,.745,.826,.762,.74,.751,.76,
  .737,.76,.693,.695,.728,.73,.73,.737,.707,.761,.748,.728,.686,.886,.669,.791,2.714]
export function plaque(g,i,x,y,z,w,h,tilt=.097){
 if(!signs[i])return
 if(mounts[i])({w,h,tilt}=mounts[i])
 else if(!isPanel(i))w=h*(i>=65?.688:i>=56?([.785,.688,.615,.517,.613,.793,.657,.653,2.531,.611][i-56]||.644):i>=54?.541:i>=51?(i===51?.737:.869):ratio[i]??(i===50?.793:i===41?.812:i===46||i===47?.565:.683))
 const a=Math.atan(tilt)
 const key='匾额 · '+signs[i]
 const fit=mounts[i]
 const bound=fit?max(hypot(.5*fit.wing*w,max(fit.rise,fit.drop)*h,.11*w),hypot(.37*w,.13*h,fit.reach)):hypot(w,h)*.937
 g.piece(key,x,y,z,bound,0,(m,l)=>{
   tip(m,-a,()=>panel(m,l,i,w,h))
 },h,1.09)
 const p=g.pieces.at(-1)
 p.tablet={i,w,h,angle:a,yaw:-Math.atan2(g.tr[4],g.tr[3]),inside:isPanel(i)}
}
