import {M,TAU,clamp,rng,norm,mix,sides} from './geometry.js'

// The carving is modelled as a continuous height surface. Both the stone
// mesh and its fine normal map sample the same raised dragon, claws, clouds,
// waves, edge mouldings and scale marks. Units in the drawing are 1/1000
// of the width. No photograph, billboard, font or pictogram is used here.
const extent=1000
const cubic=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
export function field(size,rows=size,range=extent){
  const height=new Float32Array(size*rows),scale=(size-1)/extent,vertical=(rows-1)/range
  function spot(x,y,r,peak,aspect=1,fall=0){
    x*=scale;y*=vertical;r*=scale;aspect*=vertical/scale
    const R=Math.max(.693,r),S=Math.max(.62,r*aspect)
    const j0=Math.max(0,Math.ceil(y-S)),j1=Math.min(rows-1,Math.floor(y+S))
    const i0=Math.max(0,Math.ceil(x-R)),i1=Math.min(size-1,Math.floor(x+R))
    const p=1/(S*S),q=1/(R*R)
    for(let j=j0;j<=j1;j++){
      const h=1.-(j-y)*(j-y)*p
      if(h<0)continue
      let a=j*size+i0
      for(let i=i0;i<=i1;i++,a++){
        const d=h-(i-x)*(i-x)*q
        if(d<=0)continue
        const value=peak*Math.sqrt(d)
        if(fall)height[a]=Math.min(height[a],fall-value)
        else if(value>height[a])height[a]=value
      }
    }
  }
  function stroke(rows,r=5,high=12,fall=0,aspect=1){
    const pts=rows.map(([x,y,k,u])=>[x,y,k??r,u??high])
    for(let j=0;j<pts.length-1;j++){
      const a=pts[j-1]||pts[j],b=pts[j],c=pts[j+1],d=pts[j+2]||c
      const steps=Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])/Math.min(Math.max(1.19,Math.min(c[2],b[2])*.24),3.32))
      for(let i=0;i<=steps;i++){
        const t=i/Math.max(1,steps)
        const samp=k=>cubic(a[k],b[k],c[k],d[k],t)
        spot(samp(0),samp(1),samp(2),samp(3),aspect,fall)
      }
    }
  }
  function spiral(x,y,size,k,v,angle,h){
    const p=[]
    for(let i=0;i<=26;i++){
      const f=i/26,A=angle+v*f*TAU*1.19,r=size*(1-.918*f)
      p.push([x+r*Math.cos(A),y+.81*r*Math.sin(A),k*(1.-f*.342)])
    }
    stroke(p,k,h)
  }
  return {size,rows,height,spot,stroke,spiral}
}
export function mist(F,x,y,s,v,h){
  const curve=rows=>rows.map(([a,b,r=4])=>[x+v*a*s,y+b*s,r*s])
  F.stroke(curve([[-63,9,1],[-47,3,11],[-27,-4,16],[-11,-11,19],[5,-14,23],[21,-2,18],[43,1,13],[53,5,9],[39,13,12],[3,13,15],[-29,21,9],[-57,32,1]]),4,h*.645)
  F.stroke(curve([[-68,7,1],[-47,-6,5],[-31,-18,6],[-18,-19,4],[-4,-32,6],[12,-31,5],[22,-23],[24,-13,3],[43,-11],[55,2],[48,10],[34,11],[28,4],[36,1,2]]),3,h)
  F.spiral(x+1*s*v,y-8*s,19*s,4.8*s,v,v>0?-.4:3.54,h*1.16)
  F.stroke(curve([[59,14,1],[38,18,4],[4,16],[0,21],[-28,26],[-56,34,2],[-77,36,.3]]),3,h*.914)
  F.stroke(curve([[-38,-2,1],[-31,-9],[-22,-7],[-24,1],[-32,1,2]]),2,h*.897)
}
function sea(F){
  // Repeated ridges of water break around three rocks.
  for(let j=0;j<8;j++){
    const y=943-j*12
    const a=[]
    for(let i=0;i<=64;i++){
      const x=51+i*898/64
      a.push([x,y+7*Math.sin(x*.037+j*.22)+3.1*Math.cos(x*.089+j*.54)])
    }
    F.stroke(a,5.36,11+.62*j)
  }
  for(let j=-4;j<=4;j++){
    const x=j*96+500,y=861+Math.abs(j)*4+(j%2)*10
    const v=j%2?1:-1
    for(let i=0;i<4;i++){
      const t=i*8
      F.stroke([[x-52*v,y+45],[x-18*v,y+8-t*.68],[x+8*v,y-21-t*.9],[x+33*v,y-9-t*.9],[x+24*v,y+5-t*.57],[x+12*v,y+3-t*.41]],5.1,17.7-i*.43)
    }
    F.spiral(x+19*v,y-6,17,4.5,v,1.4,17.5)
  }
  for(let j=-2;j<=2;j++){
    const x=500+j*94,d=j%2===0?1:-1,h=822+Math.abs(j)*29
    F.stroke([[x+17*d,h-80,5],[x-5*d,h-44,23],[x-15*d,h-22,35],[x+2*d,h+24,58],[x+2*d,h+59,43]],25,20)
    for(let k=-2;k<=2;k++){
      F.stroke([[x+16*d,h-75,1],[x-4*d+6*k,h-42,5.5],[x-11*d+11*k,h-23,7],[x+19*k,h+15,9],[x+21*k,h+46,1]],4,21+Math.sin(k*5)*3)
    }
  }
}
function frame(F){
  const {spot,stroke}=F
  for(let j=0;j<4;j++){
    const map=(x,y)=>j===0?[x,y]:j===1?[1000-y,x]:j===2?[1000-x,1000-y]:[y,1000-x]
    for(let [n,r,h] of [[7,6.9,12],[40,6,13],[48,2.79,8]])stroke([map(n,n),map(1000-n,n)],r,h)
    for(let i=0;i<14;i++){
      const k=34+66*i
      const p=(x,y)=>map(k+x,y)
      stroke([p(0,24),p(15,14),p(29,19),p(40,29),p(54,27),p(54,20),p(46,19)],3.55,9.3)
      stroke([p(29,19),p(27,31),p(16,33),p(19,25)],3.61,9.91)
      spot(...p(11,23),4.48,10.3)
    }
  }
}

export function cloudDragon(F,tx=500,ty=454,sx=1,sy=1,hand=1,turn=0,bodyOnly=false){
  const c=Math.cos(turn),s=Math.sin(turn)
  const transform=(x,y)=>{
    const a=(x-500)*hand*sx,b=(y-454)*sy
    return [tx+c*a-s*b,ty+s*a+c*b]
  }
  const k=Math.sqrt(sx*sy),p=k**.61
  const stroke=(pts,r=5,h=33,carve=0)=>F.stroke(pts.map(([x,y,w=r,e=h])=>[...transform(x,y),w*k,e*p]),r*k,h*p,carve*p)
  const dot=(x,y,r,h,f=1,carve=0)=>F.spot(...transform(x,y),r*k,h*p,f,carve*p)
  function claw(x,y,v,f){
    const a=(i,j,w)=>[x+i*v,y+j*f,w]
    dot(x,y,22,34,.92)
    // Five long fingers on the spread paw. Hooked, progressively tapered nails.
    for(let j=0;j<5;j++){
      const t=j*1.22-2.6,dx=Math.cos(t),dy=Math.sin(t)
      const q=(u,n,r)=>a(u*dx-n*dy,u*dy+n*dx,r)
      stroke([q(6,0,11),q(28,1,10.9),q(42,6,8.9),q(53,2,7.65),q(59,-7,4.2),q(58,-16,.61)],6,32)
      for(let u of [27,43])dot(...q(u,u===27?1:6,9.9),35,.92)
      stroke([q(18,-3,2),q(26,-2,3),q(36,3,2)],2,37)
    }
  }
  // Forelegs and hind legs emerge at different angles around the coils.
  for(let [rows,x,y,v,f] of [
    [[[381,239,29],[274,220,27],[220,289,24],[167,275,17],[148,222,15]],148,222,-1,-1],
    [[[602,145,28],[719,210,25],[775,159,18],[832,155,15]],832,155,1,-1],
    [[[382,540,25],[259,509,25],[224,449,20],[173,473,13]],173,473,-1,-1],
    [[[596,535,26],[711,545,26],[773,502,16],[850,550,16]],850,550,1,1]
  ]){
    stroke(rows,18,35)
    stroke(rows.map(([a,b])=>[a+6*v,b+4*f]),5,39)
    for(let i=1;i<rows.length;i++){
      const [a,b,w]=rows[i-1],[A,B,z]=rows[i]
      const len=Math.hypot(A-a,B-b),nx=(b-B)/len,ny=(A-a)/len
      for(let j=5;j<len;j+=10){
        const t=j/len,x=mix(a,A,t),y=mix(b,B,t),r=mix(w,z,t)*.547
        stroke([[x-nx*r,y-ny*r,2.1,32],[x+ny*4,y-nx*4,2.8,39],[x+nx*r,y+ny*r,2.1,32]])
      }
    }
    const [u,j]=rows[1]
    for(let d=0;d<3;d++)stroke([[u,j,9],[u+v*(13+d*6),j-f*(25+d*4),9],[u+v*(41+d*5),j-f*(29+d*9),6],[u+v*(68+d*5),j-f*(23+d*13),.7]],5,26)
    claw(x,y,v,f)
  }
  const spine=[[508,342,45,52],[401,275,45,46],[336,167,43,45],[447,117,42,45],[609,152,42,44],[713,265,40,43],[800,347,40,42],[735,429,40,42],[545,533,39,41],[348,532,38,40],[208,603,36,38],[268,713,35,36],[442,750,33,35],[657,671,31,34],[757,682,26,32],[788,738,23,30],[714,775,19,28],[617,745,14,25],[578,775,9,21]]
  const tailX=578,tailY=775
  for(let j=0;j<6;j++){
    stroke([[tailX+36,tailY-24,11],[tailX-7,tailY-10,13],[tailX-38+j*8,tailY+8,9.6],[tailX-89+j*9,tailY+14+j*3,.8]],6,24)
  }
  stroke(spine)
  let q=null,next=0,index=0
  // Scale rows are placed by arc length in the tangent frame of the spine.
  // Equidistant marks stay perpendicular to the body through tight bends.
  for(let j=0;j<spine.length-1;j++){
    const A=spine[j-1]||spine[j],B=spine[j],D=spine[j+1],E=spine[j+2]||D
    for(let i=0;i<=56;i++){
      const t=i/56,at=(h,u=t)=>cubic(A[h],B[h],D[h],E[h],u)
      const x=at(0),y=at(1),r=at(2),height=at(3)
      if(q)next-=Math.hypot(x-q[0],y-q[1])
      q=[x,y]
      if(next>0)continue
      next+=Math.max(8.1,r*.327)
      const a=Math.atan2(at(1,t+.01)-at(1,t-.01),at(0,t+.01)-at(0,t-.01))
      const dx=Math.cos(a),dy=Math.sin(a)
      const coord=(u,v,w,h)=>[x+r*(u*dx-v*dy),y+r*(u*dy+v*dx),w,h??height*Math.sqrt(Math.max(.144,1.-v*v))+4.85]
      for(let i=-2;i<=2;i++){
        const u=i%2?-.173:0,v=i*.327
        stroke([coord(u-.1,v-.188,1.8),coord(u+.096,v-.089,2.32),coord(u+.144,v,2.4),coord(u+.096,v+.089,2.32),coord(u-.1,v+.188,1.8)])
      }
      if(index++%2===0)stroke([coord(-.46,-.82,6),coord(-.11,-1.21,5,19),coord(.57,-1.44,.31,16)])
    }
  }
  if(bodyOnly)return
  const sy0=333
  // Symmetric antlers, eyebrows, deep eye sockets, ruff, nose, whiskers, mouth.
  const line=(v,rows,r,h,f)=>stroke(rows.map(([x,y,w,e])=>[500+v*x,sy0+y,w,e]),r,h,f)
  const spot=(v,x,y,r,h,a=1,f=0)=>dot(500+v*x,sy0+y,r,h,a,f)
  dot(500,sy0+4,92,63,1.07)
  dot(500,sy0+60,65,60,1.021)
  for(const v of sides){
    const pen=(...a)=>line(v,...a)
    const mark=(...a)=>spot(v,...a)
    for(let i=0;i<=5;i++){
      const j=i*19
      pen([[42,-52+j,21],[89,-66+j,22],[122,-104+j*1.27,13],[151,-92+j*1.39,9],[183,-128+j*1.59,1]],11,47-i*1.3)
    }
    pen([[26,-56,17],[62,-99,15],[58,-131,11],[90,-153,8],[105,-178,2]],9,53)
    pen([[59,-108,11],[93,-117,8],[102,-139,1]],7,52)
    pen([[62,-129,9],[56,-158,8],[63,-174,2]],4,51)
    pen([[48,-43,14],[84,-69,15],[124,-75,3],[107,-46,14],[63,-36,13]],13,57)
    pen([[45,-40,10],[98,-63,3]],7,62)
    mark(37,2,42,57)
    mark(39,3,32,25,.92,74)
    mark(38,7,22,66,.911)
    mark(35,10,11,71,.99)
    mark(36,9,9.12,23.7,.92,71)
    mark(33,8,3.13,69,.89)
    pen([[14,-2,8],[25,-21,15],[47,-27,13],[65,-21,10],[91,-38,3]],12,68)
    pen([[5,-43,6],[33,-55,8],[48,-77,2]],6,66)
    pen([[15,21,6],[33,33,10],[58,25,12],[77,1,7],[86,-7,.9]],6,63)
    pen([[58,30,12],[85,3,15],[119,6,12],[124,29,8],[105,42,7],[99,25,4],[109,21,.9]],7,53)
    pen([[34,57,21],[58,59,21],[62,89,16],[50,106,9]],8,64)
    pen([[47,52,7],[93,77,7],[148,76,6],[179,47,5],[205,49,5],[215,73,4],[196,80,4],[190,66,.9]],6,50)
    for(let j=0;j<4;j++){
      pen([[15+j*12,96,10],[24+j*18,121,10.6],[22+j*21,151,7],[45+j*20,165-j*11,1]],7,47-j*1.8)
    }
  }
  dot(500,sy0+40,23,72,1.72)
  dot(500,sy0+66,52,78,.464)
  dot(500,sy0+92,50,39,.396,77)
  dot(500,sy0+112,43,57,.332)
  dot(500,sy0+99,26,49,.26)
  for(const v of sides){
    spot(v,25,60,22,80,.85)
    spot(v,27,62,11,21,.642,80)
    line(v,[[36,75,8],[36,91,6],[29,102,.41]],8,69)
    for(let j=0;j<2;j++)spot(v,5+j*12,81,6.8,66,1.16)
    line(v,[[4,122,7],[9,143,8],[3,160,7],[17,186,.56]],8,49)
  }
  // Pearl with a curling flame.
  const px=461,py=632
  for(let v of sides)for(let j=0;j<3;j++)stroke([[px,py+25,10],[px+43*v,py+5+j*7,9],[px+51*v,py-32+j*10,5],[px+77*v+j*9*v,py-43+j*14,.68]],6,23)
  dot(px,py,37,45,1)
}

// One height field from the south edge to the five mountains. The nine
// dragons belong to the same piece of marble. The long slope is not a tile.
const scrollLength=5310
function nineDragonField(){
  const F=field(640,2048,scrollLength),{spot,stroke,spiral}=F
  const rand=rng(3724)
  for(let y=73;y<scrollLength-156;y+=59){
    for(let i=0;i<7;i++){
      const x=94+131*i+rand()*59,Y=y+rand()*45,v=rand()>.5?1:-1
      if(rand()<.71)mist(F,x,Y,.68+.34*rand(),v,8.4+rand()*7)
      else{
        spiral(x,Y,20,6.35,v,-.03,13)
        stroke([[x+13*v,Y-6,4],[x+37*v,Y-2,15],[x+68*v,Y+4,12],[x+109*v,Y,1.4]],7,11.9)
        stroke([[x,Y-14,6],[x+22*v,Y-20,7],[x+41*v,Y-11,7],[x+64*v,Y-8,3],[x+83*v,Y-3,1]],6,13.7)
      }
    }
  }
  // The middle dragon is larger. Each adjacent pair has a flying and a
  // turning pose with small differences in heel, brow and body orientation.
  for(const pose of [
    [277,581,.48,1.057,1,-.096],[726,552,.493,1.1,-1,Math.PI+.066],
    [253,1578,.464,1.09,-1,Math.PI-.088],[718,1548,.528,1.18,1,.106],
    [504,2533,.974,1.258,-1,.177],
    [281,3485,.493,1.126,-1,-.044],[727,3513,.504,1.187,1,Math.PI-.072],
    [294,4446,.512,1.132,1,Math.PI+.113],[728,4457,.466,1.083,-1,.12]
  ])cloudDragon(F,...pose)
  // Mountain faces emerge from curling breakers. Each peak has several
  // tapering edges with successively lighter incisions inside the ridge.
  const low=scrollLength-68
  for(let j=0;j<11;j++){
    const a=[]
    for(let i=0;i<=96;i++){
      const x=53+894*i/96
      a.push([x,low-11*j+11*Math.sin(.042*x+.23*j)+5.6*Math.cos(.083*x-.15*j)])
    }
    stroke(a,6.1,15.7+.52*j)
  }
  for(let j=-2;j<=2;j++){
    const x=500+j*177,h=low-147-[244,115,65][Math.abs(j)],v=j%2?1:-1
    for(let k=0;k<9;k++){
      const bow=6*Math.cos(k*1.49+j*2.4)
      const y=h+k*25
      if(y>low-89)break
      const r=21-k*.71
      stroke([[x-88,y+149,9],[x-53,y+108,r],[x-37,y+62,r],[x+bow,y+5,16],[x+47,y+80,r],[x+59,y+121,r],[x+91,y+157,6]],r,32+1.73*k)
      stroke([[x-78,y+151,2],[x-48,y+102,6],[x-32,y+64,6],[x+bow-1,y+8,5],[x+41,y+77,5],[x+55,y+120,6],[x+89,y+156,1]],5,37+1.73*k)
      for(const s of sides)for(let n=0;n<3;n++){
        const X=x+s*(29+n*7),Y=y+n*15+58
        stroke([[X,Y-7,2],[X+s*8,Y-14,4],[X+s*11,Y-28,2]],3,38+1.73*k)
      }
    }
    for(const s of sides){
      const X=x+s*87
      for(let i=0;i<5;i++)stroke([[X-54*v,low-48,2],[X-38*v,low-105-i*9],[X+3*v,low-146-i*9],[X+36*v,low-134-i*9],[X+25*v,low-127-i*9,2]],5.7,21.5-i*.68)
      spiral(X+19*v,low-136,26,7,v,1.48,23)
    }
  }
  // Cut a continuous floral scroll on the two long borders with no
  // transverse rails or intermediate landings through this stone.
  const {height,size,rows}=F
  for(let j=0;j<rows;j++)for(let i=0;i<size;i++)
    if(Math.min(i,size-1-i)<32||Math.min(j,rows-1-j)<20)height[j*size+i]=1.8
  for(const v of sides){
    const X=t=>v<0?t:1000-t
    for(const k of [7,41,49]){
      stroke([[X(k),k],[X(k),scrollLength-k]],k===49?3.1:6.1,15)
      const y=v<0?k:scrollLength-k
      stroke([[k,y],[1000-k,y]],k===49?3.1:6.1,15)
    }
    for(let j=0;j<75;j++){
      const y=31+69.18*j
      stroke([[X(29),y-6],[X(15),y+14],[X(21),y+29],[X(32),y+44],[X(22),y+58],[X(17),y+48],[X(23),y+43]],4.4,13.1)
      stroke([[X(22),y+28],[X(33),y+19],[X(29),y+9]],3.9,13.5)
      spot(X(22),y+20,5.17,14)
    }
    for(let j=0;j<13;j++){
      const x=72+66*j,Y=t=>v<0?t:scrollLength-t
      stroke([[x-3,Y(28)],[x+16,Y(15)],[x+33,Y(28)],[x+49,Y(32)],[x+55,Y(19)],[x+46,Y(21)]],4.75,13.19)
    }
  }
  return F
}
// A long-tailed bird opposite the coiled dragon. Layout inferred from
// the visible edge and the catalogue's dragon-and-phoenix identification.
// Separate terraces on the carved plumes leave a shadow in each channel.
export function flyingPhoenix(F){
 const {spot,stroke,spiral}=F
 const lines=(path,r,h)=>stroke(path,r,h)
 const plumage=(x,y,u,v,tx,ty,w,h,split=.38)=>{
   const point=(s,d=0,r=3,e=h)=>{
     const a=(1-s)*(u-x)+s*(tx-u),b=(1-s)*(v-y)+s*(ty-v),p=1/(Math.hypot(a,b)||1)
     const z=1-s
     return [x*z*z+2*z*s*u+tx*s*s-b*p*d,y*z*z+2*z*s*v+ty*s*s+a*p*d,r,e]
   }
   lines([point(0,0,w*.38),point(.29,0,w*.896),point(.55,0,w),point(.818,0,w*.51),point(1,0,.7)],w,h)
   lines([point(.08,0,2.4,h+3),point(.42,0,2.7,h+3),point(.87,0,.93,h+1)],1.7,h+3)
   for(let i=0;i<6;i++){
     const a=.169+i*.084
     for(const v of sides){
       const d=w*v*(a>.55?.55:.7)
       lines([point(a,0,1.35,h+1.7),point(a+.061,d*split,2.2,h+1),point(a+.089,d,1.17,h*.811)],2,h)
     }
   }
 }
 // Five curved tail feathers with pairs of raised eyes.
 for(let i=0;i<5;i++){
   const x=564+i*65,y=721+Math.cos(i*1.5)*58
   const b=684+i*11
   lines([[b,453,12],[768+i*24,548+i*7,11],[x-26,681+i,17],[x,y,19],[x+36,y+27,3]],10,26)
   lines([[b,453,3],[762+i*24,548+i*7,3],[x-27,681+i,4],[x,y,4],[x+36,y+27,.6]],3,29)
   spot(x,y,18,32,.731)
   spiral(x+2,y,13,2.4,1,1,36)
 }
 for(let j=0;j<9;j++){
   plumage(713,374,885-4*j,374-24*j,927-j*15,288-j*26,11+j*.344,24+j*.86)
   plumage(671,378,551-j*3,445+j*7,494+j*8,450+j*18,11,21+j*.873)
 }
 for(let j=0;j<8;j++){
   plumage(693,374,751+j*7,383,854-14*j,315-j*18,11.75,32)
   plumage(671,378,581,419,551+j*11,473+j*14,10,29)
 }
 lines([[725,499,26,29],[715,456,47,41],[676,394,57,45],[645,345,39,38],[653,285,26,37],[686,250,24,36],[668,208,18,36],[626,209,17,36]],42,39)
 for(let i=0;i<6;i++) for(let j=-2;j<3;j++){
   const x=655+i*11+17*j,y=345+18*i-j*8
   lines([[x-11,y,4],[x,y+6,3.4],[x+9,y-3,3.1]],3,47-2*Math.abs(j))
 }
 for(let i=0;i<6;i++)plumage(648,224+i*8,671+i*13,163+i*6,747+i*11,114+i*19,7,32)
 spot(626,206,31,43,.871)
 lines([[616,209,18],[592,212,11],[568,221,1]],12,43)
 lines([[605,222,9],[588,222,5],[579,229,.8]],6,39)
 lines([[605,195,6],[624,185,8],[657,193,1]],6,44)
 spot(617,204,11,49,.898)
 spot(615,202,4,54)
 for(let i=0;i<4;i++)plumage(629,227,686,271+i*9,624-i*9,303+i*10,6,35)
 for(let j of sides){
   const x=623+61*j,y=556-j*15
   lines([[676,421,14],[646+43*j,493,10],[x,y,8]],11,35)
   for(let i=0;i<3;i++)lines([[x,y,7],[x-24+i*28,y+21,6],[x-36+i*31,y+39,2],[x-24+i*31,y+41,.5]],4,34)
 }
 spot(500,217,24,35)
 for(let k=0;k<7;k++)plumage(500,208,482+(k-3)*12,177,515+(k-3)*17,133+Math.abs(k-3)*10,6,21)
}
// Qin'an Hall: a single stone, not nine dragons and not two tiled
// plaques. 《钦安殿综述》 figure 3. Three registers of opposing dragons.
// The figure documents composition. Depth and tool marks are inferred.
export const qinPairs=[
 [[267,703,.505,1.331,1,.084],[732,719,.492,1.296,-1,-.12]],
 [[271,2048,.483,1.336,1,-.093],[727,2036,.497,1.313,-1,.063]],
 [[271,3327,.496,1.249,1,.113],[728,3354,.485,1.28,-1,-.061]]
]
function opposing(F,x,y,v,index){
 // Coordinate frame follows the head. The snouts turn towards one
 // another. The tines branch away from the centre rather than through it.
 const slant=index===1?-.154:index===2?.11:-.059
 const tr=(u,w,r,h)=>[x+v*(u-w*slant),y+w+slant*u,r,h]
 const pen=(pts,r=6,h=42,cut=0)=>F.stroke(pts.map(([u,w,R,H])=>tr(u,w,R??r,H??h)),r,h,cut)
 const dot=(u,w,r,h,s=1,cut=0)=>{const [X,Y]=tr(u,w);F.spot(X,Y,r,h,s,cut)}
 pen([[-16,23,41,43],[16,-17,48,56],[59,-38,57,64],[116,-22,27,53],[149,-30,24,62]])
 pen([[45,-39,38],[39,-83,15],[26,-163,10],[57,-212,7],[54,-258,1]],9,48)
 pen([[31,-139,11],[-1,-152,9],[-29,-181,.7]],6,44)
 pen([[35,-183,8],[24,-206,7],[14,-238,.87]],5,46)
 pen([[22,-43,24],[-7,-88,12],[-59,-134,10],[-78,-197,7],[-63,-222,.5]],10,43)
 pen([[-53,-126,9],[-88,-124,7],[-109,-154,.6]],7,45)
 for(let i=0;i<5;i++){
   const k=i*23
   pen([[22,6-k*.59,21],[-24,18-k,20],[-56,63-k,13],[-91,90-k*1.05,10],[-118,135-k*1.21,.84]],8,44-i*1.58)
 }
 pen([[22,-72,17],[64,-85,15],[101,-73,11],[130,-92,.87]],11,62)
 dot(81,-51,27,71);dot(85,-50,20,31,.938,72)
 dot(85,-51,13,71);dot(87,-55,5.1,16,1,71)
 pen([[108,-17,18],[131,-31,18],[147,-42,13],[165,-44,9]],12,65)
 dot(152,-41,7,20,.72,72)
 pen([[31,-1,28,54],[68,27,28,51],[116,35,15,49],[151,22,8,47]])
 pen([[54,-9,7],[94,6,10],[144,7,5]],7,25,50)
 for(let i=0;i<7;i++){
    const u=71+11.83*i,Y=-5+4.1*Math.sin(i*.39)
    pen([[u,Y,4.7],[u+2,Y+(i===5?19:10),1.23]],4,58)
 }
 for(let j=0;j<3;j++){
    pen([[76+j*17,27,11],[89+j*16,58,8],[84+j*17,96,5],[107+j*16,134,.6]],7,55-j)
 }
 pen([[131,-19,5],[159,-8,4],[181,-43,4],[187,-118,4],[153,-152,4],[131,-129,2],[151,-117,.7]],5,58)
 pen([[148,-21,4],[190,-36,3],[208,-4,3],[176,57,2],[197,97,.31]],4,50)
}
function sixDragonField(){
 const length=4210,F=field(556,2016,length),{spot,stroke,spiral}=F
 const rand=rng(545119)
 for(let j=0;j<57;j++){
   const y=75+j*72
   for(let i=0;i<7;i++){
     const x=58+i*134+rand()*66,k=.837+rand()*.437
     mist(F,x,y+rand()*38,k,rand()>.5?1:-1,9+rand()*5.6)
     if(i%2)spiral(x+47,y-14,11+rand()*19,5,rand()>.5?1:-1,1,10.8)
   }
 }
 for(let j=0;j<3;j++){
   for(const [x,y,sx,sy,v,a] of qinPairs[j]){
     cloudDragon(F,x,y,sx,sy,v,a,true)
     opposing(F,x+Math.sin(a)*sy*118,y-Math.cos(a)*sy*118,v,j)
   }
   const Y=qinPairs[j][0][1]-169
   spot(500,Y,24,38,1.04)
   for(let v of sides)stroke([[500+v*7,Y-21,8],[500+v*14,Y-62,6],[500+v*7,Y-111,.76]],5,22)
 }
 // Thin continuous edging. Do not place seams between the three pairs.
 for(let d of [18,32]){
   const r=d===18?8:3.9
   stroke([[d,d],[1000-d,d],[1000-d,length-d],[d,length-d],[d,d]],r,17)
 }
 for(let i=0;i<6;i++){
    const pts=[]
    for(let j=0;j<91;j++){
      const x=46+j*10
      pts.push([x,4141-22*i+12*Math.sin(x*.026+i*.44)+6*Math.cos(x*.053-i*.69)])
    }
    stroke(pts,6+i*.41,14.1+i)
 }
 // Broad soft wear on an exposed tread. Avoid an artificially glossy white.
 for(let j=0;j<F.height.length;j++)F.height[j]*=.638
 return F
}

const designs=[]
export const carvingSize=896,styles=2
export function engraving(style=0){
  if(designs[style])return designs[style]
  const F=style===4?sixDragonField():style===3?nineDragonField():field(carvingSize),{size,rows,height}=F
  if(style<3){
    const random=rng(991+style*3389)
    for(let row=0;row<16;row++){
      for(let j=0;j<7;j++){
        const x=103+129*j+random()*26+(row%2?23:-6),y=68+row*56+random()*29
        mist(F,x,y,.715+random()*.354,random()>.58?1:-1,10.1+random()*4.1)
        if(random()>.32)F.spiral(x+51,y-28,9+random()*11,3.6,1,1.25,9.1)
      }
    }
    sea(F);frame(F)
    if(style===2){
      cloudDragon(F,284,422,.491,.824,1,.038)
      flyingPhoenix(F)
    }else if(style===1){
      cloudDragon(F,272,422,.491,.744,1,.16)
      cloudDragon(F,728,422,.491,.744,-1,-.16)
    }else cloudDragon(F,500,454,.997,1,1,0)
  }
  // Centre differences plus short- and long-range inscattering in the cuts.
  // R,G encode the slope, B the relief depth and A the crevice occlusion.
  const pixels=new Uint8Array(size*rows*4)
  const byte=x=>clamp(Math.round(x),0,255)
  for(let y=0;y<rows;y++){
    for(let x=0;x<size;x++){
      const i=y*size+x
      height[i]*=clamp(Math.min(x,y,size-1-x,rows-1-y)/3,0,1)
    }
  }
  for(let y=0;y<rows;y++){
    for(let x=0;x<size;x++){
      const i=y*size+x,o=i*4,h=height[i]
      const r=Math.min(1,x,y,size-1-x,rows-1-y),b=r*size
      const dx=(height[i-r]-height[i+r])*size*.0005,dy=(height[i-b]-height[i+b])*rows*.0005/(style===4?4.21:style===3?5.31:1)
      let concave=0
      for(let offset=2;offset<=26;offset*=2){
        const a=Math.min(offset,x,y,size-1-x,rows-1-y),d=a*size
        const avg=(height[i-a]+height[i+a]+height[i-d]+height[i+d])*.25
        concave+=clamp((avg-h)/(offset+2),-.48,1.53)
      }
      pixels[o]=byte(128+dx*44);pixels[o+1]=byte(128+dy*44)
      pixels[o+2]=byte(h*3.1);pixels[o+3]=byte(218-concave*34)
    }
  }
  return installCarving(style,{size,rows,height,pixels})
}
export function installCarving(style,{size,rows,height,pixels}){
  // Vertices sample the same sculpt in a small low-pass footprint. Broad
  // contours cast real shadows; sub-grid tooling remains in the normal map.
  const sample=(u,v,width=0)=>{
    const x=clamp(Math.round(u*(size-1)),0,size-1),y=clamp(Math.round(v*(rows-1)),0,rows-1)
    const i=y*size+x,a=Math.min(width,x,y,size-1-x,rows-1-y),d=a*size
    return (height[i]*4+height[i-a]+height[i+a]+height[i-d]+height[i+d])*.125
  }
  return designs[style]={pixels,sample,size,rows,height}
}
export function reliefMesh(g,width,run,drop,level,style,reverse){
  const {sample,size}=engraving(style)
  const long=style>=3,cols=(style===4?[10,25,64,126]:long?[13,26,59,133]:[12,32,74,155])[level]
  const rows=Math.round(cols*(long?run/width:clamp(run/width,.86,1.61)))
  const radius=Math.round(size/cols*.262)
  const vertex=(i,j)=>{
    const u=i/cols,v=j/rows,t=reverse?1-u:u
    const h=sample(t,v,radius)
    const p=[width*(u-.5),-drop*(v-.5)+h*.001*width,run*(v-.5)]
    const a=(sample(t-1/cols,v,radius)-sample(t+1/cols,v,radius))*cols*.0005*(reverse?-1:1)
    const b=(sample(t,v-1/rows,radius)-sample(t,v+1/rows,radius))*rows*.0005*width/run
    return {p,n:norm([a,1,drop/run+b]),u:t+style*2,ao:.963+Math.min(.054,h*.0014)}
  }
  let last
  for(let j=0;j<=rows;j++){
    const row=[]
    for(let i=0;i<=cols;i++){
      const d=row[i]=vertex(i,j)
      if(!i||!j)continue
      const a=last[i-1],b=last[i],c=row[i-1]
      g.quad(a.p,b.p,d.p,c.p,0xf3e8d8,M.relief,[a.u,(j-1)/rows,b.u,j/rows],
        [a.ao,b.ao,d.ao,c.ao],[a.n,b.n,d.n,c.n])
    }
    last=row
  }
}
