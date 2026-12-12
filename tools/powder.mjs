// Offline, original 360-degree height field for the six central Taihe posts.
// All coordinates are mm in one unrolled *interpretation*. Reference views,
// author/subject and which features are inferred are listed in CREDITS.html.
// npm install --no-save sharp@0.34.5 ; node tools/powder.mjs assets
import sharp from 'sharp'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

const W=3142,H=10450,TAU=Math.PI*2
let seed=23876
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const {sin,cos,PI,hypot,abs}=Math
const r=x=>Math.round(x*10)/10
const pts=p=>p.map(r).join(' ')
const grey=n=>n==null?'none':'#'+Math.round(n).toString(16).padStart(2,'0').repeat(3)
let linework='',defs='',id=0
function path(d,stroke=190,w=8,fill=null){
  linework+='<path d="M'+d+'" fill="'+grey(fill)+'" stroke="'+grey(stroke)+'" stroke-width="'+w+'"/>'
}
const relief=(d,fill=90,top=206,w=9)=>{
  path(d,66,w+10,fill);path(d,top,w)
}
function dot(x,y,radius,h=192,border=0,edge=209){
  linework+='<circle cx="'+r(x)+'" cy="'+r(y)+'" r="'+r(radius)+'" fill="'+grey(h)+'"'+(border?' stroke="'+grey(edge)+'" stroke-width="'+border+'"':'')+'/>'
}
function at(x,y,a,k,fn,t=k){
  linework+='<g transform="translate('+pts([x,y])+') rotate('+r(a)+') scale('+[k,t].map(v=>Math.round(v*1000)/1000).join(' ')+')">'
  fn();linework+='</g>'
}
function define(fn){
  const old=linework,n='h'+id++
  linework='';fn();defs+='<g id="'+n+'">'+linework+'</g>'
  linework=old;return n
}
function use(name,x=0,y=0){linework+='<use xlink:href="#'+name+'" x="'+x+'" y="'+y+'"/>'}
function wrap(fn){
  const n=define(fn)
  for(let x=-W;x<=W;x+=W)use(n,x,0)
}
function spiral(x,y,radius,a,turns=1.6,weight=7,top=208){
  let d=[]
  for(let j=0;j<76;j++){
    const u=j/75,q=a+turns*TAU*u,R=radius*(1-.918*u)
    d.push(pts([x+R*cos(q),y+R*sin(q)]))
  }
  path(d.join('L'),top,weight)
}
function curls(x,y,theta,k,sign=1){
  at(x,y,theta,k,()=>{
    relief('-96 -14C-98 -88 -31 -124 30 -104C87 -122 153 -90 147 -41C227 -70 254 15 341 -14Q300 23 220 22C160 131 75 50 39 84C-35 134 -97 69 -81 36Q-106 25 -96 -14Z',69,191,8)
    path('-79 -8C-85 -84 -22 -93 28 -85C76 -103 132 -77 123 -24C202 -58 211 13 287 -1M15 73C68 26 173 107 199 14',182,6)
    path('-78 36Q-37 1 -4 9T45 -38M115 -56Q89 -5 168 -12Q213 -9 186 22',186,6)
    spiral(3,-28,59,-2.9,1.56)
    spiral(137,20,39,2.1,-1.32)
    spiral(-40,47,30,-2,-1.2,6)
    path('71 4Q52 30 21 28Q27 57 -3 65M207 26Q251 55 306 22',157,5)
  },k*sign)
}
const smallCloud=define(()=>curls(0,0,0,1))
const largeCloud=define(()=>{
  path('-414 7C-338 -7 -338 74 -276 28C-130 -73 -115 -58 -6 -42C148 -33 157 -201 286 -129C317 -110 356 -136 421 -177Q362 -91 294 -88Q210 -44 173 7C120 81 8 69 -103 46C-197 27 -249 197 -414 7Z',177,7,72)
  path('-372 26C-290 139 -183 -55 -66 -19C188 50 160 -186 282 -105Q307 -94 363 -126M-284 55C-135 -57 -152 49 -64 54',181,6)
  curls(61,-34,-16,.81,1);curls(-62,0,-8,-.72,1)
  curls(12,-27,145,1,-1)
})
wrap(()=>{
  for(let j=0;j<28;j++){
    const n=4+(j%3)
    for(let i=0;i<n;i++){
      let x=W*(i+random()*.5+.22*(j%2))/n,y=118+j*351+random()*120
      if(y>9310)continue
      const k=(.75+.48*random())*(i%2?-1:1)
      at(x,y,-26+random()*60,k,()=>use((i+j)%5<3?largeCloud:smallCloud),k*(random()<.57?1:-1))
    }
  }
})
// The hem disappears into overlapping combers, cloud spandrels and three
// vertical mountains. Keep the lowest run of the sea clear of the plinth.
wrap(()=>{
  for(let j=0;j<9;j++){
    let q=[],b=[],t=9942+58*j
    for(let x=-84;x<W+101;x+=14){
      const a=x*TAU/W
      const y=t+39*sin(8*a+j*.29)+23*sin(19*a-j*.21)+9*sin(34*a)
      q.push(pts([x,y]));b.push(pts([x,y+16]))
    }
    path(q.join('L'),192,7);path(b.join('L'),140,5)
  }
  const mountain=define(()=>{
    relief('-140 0L-126 -465L-83 -555L-69 -680L22 -859L71 -669L95 -558L128 -478L146 0Z',84)
    path('-112 0L-101 -432L-65 -531L-42 -680L16 -772L11 -432L-2 -240L-4 0M21 -756L75 -534L100 -487L119 0',183,7)
    for(let i=0;i<13;i++)path('-80 '+(-32-i*35)+'l82 -73l88 69',165,5)
    for(let i=0;i<6;i++)path('-45 '+(-484-i*34)+'l59 -59l51 48',164,5)
    for(const s of [-1,1])at(124*s,8,0,.67*s,()=>{
      relief('-26 0L-32 -429L86 -689L90 -532L168 -360L166 0Z',84)
      path('16 0L13 -412L58 -531L125 -344L124 0M78 -428L66 0',179,9)
    },.74)
  })
  for(let k=0;k<5;k++){
    const x=1565+k*W/5-W*2/5
    at(x,10110,0,1,()=>use(mountain),k===2?1.23:.89+random()*.22)
    for(const s of [-1,1])at(x+67*s,10015,0,s,()=>{
      relief('-107 161C161 226 50 -275 216 -523C267 -581 386 -550 377 -469C360 -530 281 -489 298 -436C208 -426 328 -210 177 -22Q98 88 199 108Z',80)
      for(let j=0;j<5;j++)path((-70+18*j)+' '+(144+10*j)+'C'+(178+11*j)+' 154 '+(68+26*j)+' -334 '+(231+9*j)+' -459',194,6)
      spiral(283,-439,73,-PI*.91,1.28,10)
      curls(218,-479,155,.81,1)
      curls(17,75,-12,.82,-1)
    },1)
  }
})
// A single centre-line is traced, *in its own arc length*. The fins,
// staggered rows of scallops, pearl borders and ventral scutes follow
// its changing tangent instead of being tiled in flat rectangles.
function curve(fn,length,delta=8){
  let last,arc=0,nodes=[]
  for(let a=0;a<=length;a+=delta){
    const pos=fn(a)
    arc+=last?hypot(pos[0]-last[0],pos[1]-last[1]):0
    nodes.push([arc,...pos]);last=pos
  }
  function sample(v,h=0){
    let i=0,j=nodes.length-1
    while(j-i>1){const m=(i+j)>>1;if(nodes[m][0]<v)i=m;else j=m}
    const [s,x,y,R]=nodes[i],[z,X,Y,S]=nodes[j],d=z-s,u=(v-s)/d
    const off=h*(R+(S-R)*u)
    return [x+(X-x)*u+(Y-y)/d*off,y+(Y-y)*u-(X-x)/d*off]
  }
  return [arc,sample]
}
const scale=define(()=>{
  path('-12 0Q8 -39 51 -43Q28 1 51 43Q8 37 -12 0Z',null,0,107)
  path('58 -43C16 -42 -10 -28 -10 0C-10 28 16 42 58 43',75,14)
  path('58 -43C16 -42 -10 -28 -10 0C-10 28 16 42 58 43',217,8)
  path('48 -24Q22 -18 7 0Q22 18 48 24M8 0L49 -2',183,5)
})
const scute=define(()=>{
  relief('-25 -34Q-2 -45 22 -33Q39 -3 22 34Q-4 39 -25 32Q-12 -2 -25 -34Z',113,210,7)
  for(const x of [-6,11])for(const y of [-19,0,19])dot(x,y,4.8,182)
})
const fin=define(()=>{
  relief('-39 3Q-34 -45 21 -78Q42 -72 43 -54Q11 -42 10 4Z',83,211,7)
  path('-23 1Q-19 -46 28 -65M-9 0Q-5 -39 26 -54',169,5)
})
function skin(pair,spacing=84,rows=5,rich=true){
  const [len,P]=pair
  function point(a,v){return pts(P(a,v))}
  function track(v){
    let h=[]
    for(let s=0;s<len;s+=14)h.push(point(s,v))
    return h
  }
  function place(s,v,nominal,key){
    const [x,y]=P(s,v),[a,b]=P(s-4,v),[c,d]=P(s+4,v)
    const [e,f]=P(s,v-.5),[g,h]=P(s,v+.5)
    if(x< -830||x>W+830)return
    at(x,y,Math.atan2(b-d,a-c)*180/PI,nominal*hypot(a-c,b-d)/8,()=>use(key),hypot(e-g,f-h)/(rows*43+(rich?64:0)))
  }
  if(rich)for(let s=0;s<len-40;s+=54)place(s,-.877,.94,fin)
  const edge=track(-.89).concat(track(.979).reverse()).join('L')+'Z'
  relief(edge,102,192,8)
  const n=Math.ceil(len/spacing)
  for(let j=0;j<rows;j++)for(let i=n-1;i>=0;i--){
    const s=len*(i+.2+.5*(j%2))/n
    if(s>len)continue
    const v=rich?-.601+j*.315:-.668+j*.667
    place(s,v,spacing*.012,scale)
  }
  if(rich){
    for(let s=len-25;s>0;s-=49)place(s,.829,.96,scute)
    for(const h of [-.913,-.782,-.714,.688,.948])path(track(h).join('L'),211,7)
    for(let s=3;s<len;s+=20)for(const v of [-.86,-.81]){
      const [x,y]=P(v<-.84?s:s+10,v)
      if(x> -16&&x<W+16)dot(x,y,5.8,198)
    }
  }
}
// Extend the strip through the back seam without breaking its pitch.
const length=20352
function beast(d){
  const u=d/W*TAU
  const x=1565-d
  const y=3162+d*.272+79*sin(u+.22)+57*sin(u*1.62-.24)-72*cos(.44*u)
  const w=267+14*sin(u*1.67)+9*sin(.57*u)-171*Math.pow(d/length,6)
  return [x,y,w]
}
for(let i=6;i>=0;i--){
  // The curve and its sampling origin stay identical in all seven turns.
  // Clip the generated interval using the same arc and phase, including
  // one off-screen overlap for the last tangents at x = 0 and x = W.
  skin(curve(d=>{
    const [x,y,R]=beast(d)
    return [x+W*i,y,R]
  },length))
}
function ribbons(x,y,a,k,s=1){
  at(x,y,a,k,()=>{
    relief('0 0C102 81 179 -159 333 -158C462 -160 491 -56 620 -151Q553 -26 418 -62C283 -109 325 25 148 100Q56 118 0 0Z',94,207,8)
    path('8 11C134 100 203 -191 382 -134C453 -117 496 -74 586 -123M20 24C123 155 211 -154 384 -109Q488 -63 557 -93M42 43C151 147 201 -111 369 -88M55 62C162 149 268 -117 329 -68M77 77Q158 93 247 -5',181,6)
  },k*s)
}
{
  const [x,y]=beast(length)
  wrap(()=>{
    const t=(x%W+W)%W
    for(let j=0;j<6;j++)ribbons(t,y,122+16*j,.79+.26*sin(j*.7),j%2?1:-1)
    curls(t+304,y+193,25,1.07,1)
  })
}
// The palm behind the crane has a broad scaled wrist. The pebbled area
// *continues into the toes*. There is no ring between palm and fingers.
function foot(x,y,a,k,sgn){
  at(x,y,a,k,()=>{
    ribbons(-469,144,154,.82,1);ribbons(-425,161,181,.64,-1)
    const P=curve(d=>[-67-d*656,23+d*74+74*sin(d*TAU)-35*sin(1.5*d*TAU),118+11*cos(5*d)],1,1/150)
    skin(P,75,3,false)
    path('-88 106C-402 357 -427 -89 -687 107M-61 111C-361 386 -411 -32 -642 162',184,7)
    // Each root is a separate piece of linework. Tips bend toward the ball.
    relief('-232 -40Q-154 -117 -128 -144Q-169 -158 -166 -187Q-216 -204 -198 -234Q-211 -274 -173 -291Q-157 -303 -139 -284L-114 -270Q-72 -272 -89 -228Q-46 -225 -59 -192Q-33 -174 5 -181Q31 -198 37 -223Q12 -240 40 -267Q18 -291 58 -306Q64 -344 102 -324Q123 -313 106 -284Q139 -259 107 -225Q125 -201 89 -186C83 -130 118 -117 152 -82Q160 -107 188 -99Q199 -135 223 -114Q251 -148 268 -109Q282 -76 249 -67Q226 -29 200 -49Q201 -19 165 -26Q139 -11 134 17Q148 34 175 49Q197 25 221 59Q246 42 256 73Q291 73 284 108Q277 143 236 128Q221 153 192 116Q173 131 152 101Q108 96 87 144Q119 173 95 196Q125 218 92 249Q96 283 57 284Q14 283 26 243Q-12 230 12 190Q-22 175 -6 136Q-61 81 -134 126Q-217 138 -252 92L-214 41Z',90,218,7)
    // Five long crescent claws, independently oriented and tapered.
    for(const [x,y,a,s,k] of [[-157,-267,-25,1,.82],[86,-293,17,1,1],[239,-88,63,-1,.93],[247,97,111,1,.92],[59,249,201,-1,.85]]){
      at(x,y,a,k*s,()=>{
        relief('-28 -6C-52 -64 -3 -117 76 -141Q10 -87 20 -14Q1 -24 -28 -6Z',114,202,7)
        path('-15 -21Q-30 -81 55 -127M6 -24Q-6 -67 24 -96',185,6)
        path('-46 27Q-29 -9 -9 9Q21 24 29 -14M-31 32Q-11 47 13 34',191,6)
      },k)
    }
    const toes=[[-98,-113,-163,-263],[69,-119,71,-284],[124,-38,217,-78],[111,80,226,90],[34,103,57,226]]
    for(const [x,y,X,Y] of toes){
      const m=hypot(X-x,Y-y),c=(X-x)/m,s=(Y-y)/m
      for(let i=0;i<m;i+=16)for(let j=-1;j<=1;j++){
        const off=(i/m-.3)*14+18*j,t=i+4*j
        dot(x+c*t-s*off+random()*5,y+s*t+c*off+random()*4,4.7,205)
      }
      for(const k of [.4,.69])path(pts([x+(X-x)*k+21*s,y+(Y-y)*k-21*c])+'q'+pts([-36*s-9*c,36*c-9*s,-48*s,48*c]),169,5)
    }
    relief('-279 -40C-177 -55 -88 -174 1 -136C142 -99 102 -7 73 53C17 151 -112 26 -198 96Q-226 56 -279 -40Z',109,184,7)
    for(let j=0;j<4;j++)for(let i=2;i>=0;i--){
      const ang=-36+j*14
      at(-201+67*j+10*i,-68+61*i+21*cos(j*2.04),ang,.87,()=>use(scale),.771)
    }
    path('-310 -27C-114 -45 -90 -215 59 -131Q159 -97 118 40Q108 75 46 117Q-136 41 -201 111M-176 -85Q-79 -160 6 -142Q117 -103 100 -27',191,7)
    for(const [x,y,t] of [[-128,-102,0],[15,-119,.32],[73,-56,1.98],[98,11,1.24],[32,72,.07],[-45,70,-.4],[-129,85,-.2]]){
      for(let j=0;j<4;j++)for(let i=0;i<3;i++)dot(x+cos(t)*j*16-sin(t)*i*14,y+sin(t)*j*16+cos(t)*i*14,4.5,181)
    }
    curls(-370,258,161,.73,-1)
  },k*sgn)
}
// Coils intermittently pass behind the clouds and the legs.
wrap(()=>{
  for(const [x,y,a,k,s] of [[2440,3930,-2,.69,1],[351,4258,196,.81,-1],
    [1537,4802,-20,.69,-1],[2757,5460,11,1.15,1],[489,5933,-29,.79,1],
    [1832,6547,148,.77,1],[1049,7336,-11,.9,-1],[2900,7938,159,.71,1],
    [2057,8533,-17,.87,-1],[76,9093,150,.7,1]])at(x,y,a,k,()=>use(largeCloud),k*s)
  foot(2441,2565,-27,1,1)
  foot(924,3502,118,.924,1)
  foot(1897,6098,184,.921,-1)
  // Cloud curls above the claw that adjoins the enamel crane.
  at(1900,5660,-17,.874,()=>use(largeCloud),-.943)
  curls(1991,5678,-7,1.032,-1)
  foot(678,7558,128,.841,-1)
})
// Flaming pearl. Its descending double spiral is visible from the south.
wrap(()=>{
  const x=1591,y=1929
  ribbons(x-136,y-82,-134,.89,1);ribbons(x-136,y-53,-161,.73,-1)
  ribbons(x+109,y-80,-64,1.03,-1);ribbons(x+107,y-110,-34,.79,1)
  relief('1350 1760C1220 1504 1510 1573 1488 1433C1581 1518 1477 1596 1533 1657Q1479 1709 1350 1760Z',89)
  spiral(x-26,y-446,149,2.38,2,9)
  dot(x,y,327,108,9,213);dot(x,y,309,113,6,177)
  spiral(x,y-7,292,1.72,2.37,10,229)
  path('1548 2208C1347 2074 1262 2328 1446 2378C1714 2453 1792 2204 1601 2097C1451 2019 1471 1962 1496 1903',196,8)
  spiral(1512,2270,103,1.22,-1.51,8)
  curls(1536,2443,12,1)
  curls(1842,2322,154,.59,-1)
})
// Main mask is seen turned on its side. Common eye datum shared by mesh
// and shader: x 1608, y 3144 +/- 112. Everything below is hand drawn.
at(1608,3144,0,1,()=>{
  for(const s of [-1,1]){
    at(0,0,0,1,()=>{
      // Tapered fire locks follow the jaw and extend beyond the wrist.
      for(const [x,y,a,k] of [[-93,196,126,.845],[-191,81,159,.88],[-144,174,147,1.03],
        [11,189,96,.811],[76,186,71,.97],[178,165,57,.91],[271,168,28,.659]]){
        ribbons(x,y,a,k,1)
      }
      relief('-105 127C-242 147 -195 436 -466 411Q-557 438 -589 539Q-457 453 -365 474C-231 484 -187 339 -127 378Q-95 290 -105 127Z',109,214,8)
      path('-123 186C-105 355 -283 499 -418 444M-151 296C-257 461 -466 426 -529 478',181,6)
      // Branching antler, spotted with small beads at the roots.
      relief('-69 137Q-129 276 -285 276C-546 271 -380 488 -633 530Q-702 553 -677 514C-578 464 -532 438 -562 398Q-593 345 -563 336Q-527 325 -505 387C-445 278 -389 294 -425 207C-447 143 -412 123 -399 186Q-378 254 -311 244Q-286 245 -298 173C-304 134 -260 124 -253 165C-247 239 -191 237 -149 116Z',123,221,9)
      path('-109 149Q-157 260 -275 259C-524 265 -471 462 -622 505',190,6)
      for(let j=0;j<9;j++)dot(-121-j*16,174+59*sin(j*.25),5.1,196)
    },s)
  }
  relief('-296 0Q-252 -205 -71 -193L173 -175Q307 -242 430 -116L514 0Q420 193 271 164L-92 211Q-318 186 -296 0Z',111,195,9)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)at(-277+i*52+(j%2)*21,(j-1)*58,180,.67,()=>use(scale))
  // Curled lower lip, tongue, uneven tooth line and recessed corners.
  relief('31 0Q112 -143 323 -190C424 -204 511 -142 506 -96Q576 -45 507 0Q529 62 452 143C361 205 209 156 31 0Z',129,215,10)
  relief('172 -35C303 -193 417 -165 462 -94C523 2 452 157 340 128Q196 93 172 -35Z',72,213,11)
  relief('205 -27C250 -96 443 -55 453 4C387 -26 389 116 290 79Q208 61 205 -27Z',112,188,7)
  path('250 11Q329 -33 407 0',196,8)
  for(const s of [-1,1])at(0,0,0,1,()=>{
    path('280 148Q450 183 495 15M306 155Q429 184 486 78',182,6)
    for(let j=0;j<4;j++)relief((326+j*31)+' '+(133-j*j*3)+'q-7 -35 -36 -56q22 -4 53 6l9 33Z',147,210,6)
    relief('286 140Q305 109 277 52Q317 53 330 132Z',156,219,7)
    relief('65 88Q12 187 77 202C133 225 156 159 225 199Q225 153 274 135Q227 37 65 88Z',109)
    path('74 130Q122 179 155 135T253 134M88 153Q113 192 163 155T231 146',188,6)
    spiral(167,117,37,-2,.96,6)
    // Eye sockets and the high flowing eyebrow.
    relief('-90 131C-56 210 33 194 63 141Q97 77 49 43Q-61 -11 -90 131Z',98,218,9)
    dot(0,112,67,105,7,179);dot(0,112,52,152,9,228)
    dot(0,112,40,145,6,208)
    relief('52 99C-59 -31 -128 105 -126 218C-154 156 -143 118 -148 79Q-191 72 -205 112Q-175 -12 -86 0Q11 -42 52 99Z',122,227,9)
    path('29 57C-88 -49 -126 58 -136 134M37 80C-43 -17 -93 59 -122 96M-93 25Q-155 19 -185 72',173,6)
    // Long whisker curling back under the flame-like beard.
    relief('178 98C335 232 621 216 514 429C434 552 296 476 344 381C315 535 538 438 493 327C449 212 262 271 145 118Z',106,219,8)
    path('197 142C350 251 570 212 504 406C475 475 382 503 353 437',192,6)
    spiral(399,413,66,-2.69,-1.36,8)
  },s)
  // The bridge of the nose and the ruyi nostrils overlap at the midline.
  relief('11 5C54 -78 140 -16 180 -101C244 -194 331 -110 286 -19Q349 40 261 119Q187 153 139 65Q73 51 11 5Z',127,211,10)
  path('39 0Q88 -36 181 0Q94 41 39 0ZM128 -10Q155 -39 185 -36M149 34Q183 12 203 33',177,7)
  for(const s of [-1,1])at(0,-s*3,0,1,()=>{
    spiral(231,70,58,2.86,-1.34,9)
    path('142 71Q182 150 259 103M159 65Q182 22 218 19M213 0Q277 28 291 64',192,7)
  },s)
})
const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2464" height="8192" viewBox="0 0 '+W+' '+H+'" stroke-linejoin="round" stroke-linecap="round" preserveAspectRatio="none"><defs>'+defs+'</defs><rect width="100%" height="100%" fill="#353535"/>'+linework+'</svg>'
const out=await sharp(Buffer.from(svg)).resize(1232,4096,{fit:'fill'}).greyscale().webp({quality:86,effort:5}).toBuffer()
writeFileSync(join(process.argv[2]||'assets','post-relief.webp'),out)
const mini=await sharp(out).resize(385,1280).greyscale().webp({quality:81,effort:6}).toBuffer()
writeFileSync(join(process.argv[2]||'assets','post-study.webp'),mini)
console.log('Post height fields',out.byteLength,mini.byteLength,'bytes')
