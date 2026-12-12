import {M,TAU,sides,norm} from './geometry.js'
import {sculpt,amber,honey,groove,clay,cavity} from './ceramic.js'

// The two ends of the main ridge face one another. This profile is drawn in
// vertical sections, the raised scales and relief are modelled on both faces.
// Coordinates of the workshop drawing grow downward from the top.
export function chiwen(g,x,y,size,dir){
  const angle=dir<0?Math.PI:0
  if(!g.level){
    // Still show the turned tail, rather than a cone, in the city view.
    g.at(x,y,0,angle,()=>makeEnd(g,size,-1))
    return
  }
  g.piece('正脊大吻',x,y,0,size*1.16,angle,(m,l)=>makeEnd(m,size,l),size*.689)
}
function makeEnd(g,size,l){
  const s=size/478,aspect=.822
  const {sweep,bead,thread,scroll,fine,ultra}=sculpt(g,s,l)
  const x=n=>(n-542)*aspect,y=n=>648-n
  const point=(a,b,c)=>[s*x(a),s*y(b),s*c]
  const path=(a,v=1)=>a.map(([X,Y,Z,r,t])=>[x(X),y(Y),Z*v,r,t])
  const f=(a,col,n,steps,v)=>sweep(path(a,v),col,n,steps)
  const B=(a,b,c,w,h,d,col,n)=>bead(x(a),y(b),c,w*aspect,h,d,col,n)
  const T=(a,w,col=amber,v=1,ends=.5,n,steps)=>thread(path(a,v),w,col,ends,n,steps)
  const sections=[
    [299,398,701,24],[305,389,734,25],[321,388,761,25],[342,396,772,25],
    [385,406,776,25],[442,411,776,25],[471,397,776,25],[488,370,776,25],
    [499,346,776,25],[516,350,775,25],[529,381,775,26],[541,412,771,26],
    [555,411,758,26],[580,409,737,27],[620,394,721,27],[653,370,716,27],[672,357,716,28]]
  for(let j=1;j<sections.length;j++){
    const [h,a,b,w]=sections[j-1],[H,A,D,W]=sections[j]
    for(const v of sides){
      const normal=[0,0,v]
      g.quad(point(a,h,w*v),point(b,h,w*v),point(D,H,W*v),point(A,H,W*v),clay,M.enamel,undefined,.936,normal)
      const j1=v>0?b:a,j2=v>0?D:A
      g.quad(point(j1,h,-w),point(j1,h,w),point(j2,H,W),point(j2,H,-W),amber,M.enamel,undefined,.94,norm([v,(j2-j1)*aspect*v/(H-h),0]))
    }
  }
  g.quad(point(398,299,24),point(701,299,24),point(701,299,-24),point(398,299,-24),amber,M.enamel,undefined,.92,[0,1,0])
  // Curl of the tail, upright handle and rolled lip over the ridge.
  f([[480,352,0,32,22],[443,312,0,46,25],[405,256,0,47,25],[414,221,0,45,25],[448,224,0,36,24],[472,251,0,6,17]],amber,l<1?7:14,l<1?1:3)
  f([[614,314,0,37,23],[617,278,0,29,20],[617,249,0,38,24],[617,212,0,42,26],[617,195,0,37,27],[617,172,0,2,4]],amber,l<1?7:12,l<1?1:2)
  f([[434,535,0,42,38],[403,498,0,34,37],[379,505,0,23,36],[350,503,0,20,34],[332,504,0,18,31],[322,507,0,3,13]],amber)
  f([[451,531,0,18,41],[439,568,0,23,43],[410,601,0,19,41],[377,628,0,14,37],[354,635,0,0]],amber)
  if(l<0)return
  const dark=0x9f5321,bisque=0xecab4b,edge=0xf8be60,shadow=0xb76a2a
  // Fish-scale plates, each with curved shoulders and a low, bevelled rim.
  function plate(X,Y,Z,r,a,v,tint){
    const c=Math.cos(a),sn=Math.sin(a)
    const pt=(i,j,h)=>point(X+r*(i*c-j*sn),Y+r*(i*sn+j*c),v*(Z+r*h))
    const N=(i,j,h)=>norm([i*c-j*sn,-(i*sn+j*c),v*h])
    const at=(p,t)=>{
      const i=.793*Math.cos(t),j=.883*Math.sin(t)
      return [pt(i*p,j*p,.39-(.339*p*p)),N(i*p*.84,j*p*.84,.94)]
    }
    const count=ultra?8:6
    const origin=pt(0,-.22,.48)
    let lo,old
    for(let i=0;i<=count;i++){
      const t=i*Math.PI/count,mid=at(.854,t),outer=at(1,t)
      if(i){
        g.tri(origin,old[0],mid[0],tint,M.enamel,undefined,1,[N(0,0,1),old[1],mid[1]])
        g.quad(old[0],mid[0],outer[0],lo[0],shadow,M.enamel,undefined,[.931,.93,.806,.805],[old[1],mid[1],outer[1],lo[1]])
      }
      old=mid;lo=outer
    }
  }
  for(const v of sides){
    const z=q=>q*v
    const line=(a,w,c,ends=.66,n,steps)=>T(a,w,c,v,ends,n,steps)
    const form=(a,c,n,steps)=>f(a,c,n,steps,v)
    const curl=(X,Y,Z,r,w,col,a=0,sense=1)=>scroll(x(X),y(Y),Z,r,v,w,col,a,sense)
    const tail=[[407,456,27],[398,387,27],[367,308,27],[348,248,26],[357,208,25],[395,183,25],[440,182,24],[479,204,24],[487,228,25],[464,252,26],[423,260,27],[404,245,29],[409,225,29],[429,219,29],[438,230,30],[428,234,30]]
    line(tail,5.6,amber,.81,l?9:5,l?3:1)
    line([[380,651,28],[472,649,28],[600,648,28],[711,644,28]],6,honey)
    // Brow, snout, open mouth, lower jaw.
    form([[337,517,24,11],[356,510,32,11],[390,516,33,9],[426,513,38,17],[451,533,33,16],[430,570,31,5]],amber)
    form([[368,528,29,4],[399,533,30,10],[431,532,32,11],[451,549,31,10],[415,580,30,4]],cavity)
    form([[368,632,27,7],[393,610,33,13],[411,590,35,15],[435,577,37,14],[453,562,33,9]],clay)
    B(410,489,z(37),30,16,13,dark)
    B(408,490,z(44),23,11,11,bisque)
    B(400,489,z(54),7,10,3,cavity)
    form([[382,486,32,1],[394,473,44,6],[421,477,54,7],[454,482,45,5],[500,469,31,0]],shadow)
    line([[419,466,41],[424,440,35],[424,422,34],[412,403,29]],4,edge)
    if(!l)continue
    // Ridge straps, rounded turned tail, fluted pommel and narrow mouldings.
    line([[475,303,24],[558,301,25],[707,300,24],[764,323,25],[774,355,25],[774,508,25],[765,543,26]],3.7,bisque)
    line(tail.map(([a,b,c])=>[a+1,b-2,c+5.45]),1.53,honey)
    line([[485,287,24],[492,303,25],[508,355,26],[509,467,27],[509,583,28],[509,651,29]],1.68,shadow)
    for(const Y of [381,468,558]){
      line([[Y<450?404:421,Y,25],[523,Y-1,26],[628,Y,26],[Y<557?773:739,Y,27]],1.22,groove)
    }
    for(let i=-2;i<3;i++){
      const bend=i*22,X=617+bend,Y=186+8*Math.abs(i)
      form([[617+17*i,262,15,7,8],[617+19*i,245,20,9,7],[617+20*i,214,22,10,7],[X,Y,20,10,7],[X,Y-7,17,1]],bisque,7)
      curl(X,Y-1,28,8.35,2.95,honey,.17,i<0?-1:1)
    }
    for(const d of sides)curl(617+16*d,262,26,12,3.1,bisque,Math.PI/2,d)
    line([[580,231,26],[598,230,27],[617,230,28],[646,230,27],[654,230,26]],1.47,groove)
    // Nose, tusks, cheek and flame scrolls cast shadows on the face.
    B(344,496,z(31),8,5,4,groove)
    line([[328,507,30],[337,491,35],[355,496,37],[367,500,35]],3.44,bisque)
    for(let i=0;i<6;i++){
      const a=374+8*i,h=i===1?21:13
      form([[a,519,38,4],[a-1,527,39,3.9],[a+1,519+h,37,0]],edge,6)
    }
    line([[383,502,39],[410,511,42],[429,526,46],[443,547,44],[423,567,42],[393,580,35]],3.1,honey)
    form([[444,510,32,13],[471,495,33,13],[488,482,34,8],[495,466,33,3],[489,457,30,0]],bisque)
    form([[407,471,34,12],[419,451,32,11],[425,423,33,9],[420,409,34,4],[408,401,33,0]],bisque)
    for(let j=0;j<5;j++)line([[396,471-j*6,41],[411,469-j*6,49],[424,472-j*6,41]],2.1,j%2?dark:clay)
    for(const [a,b,r] of [[485,530,16],[474,556,17],[464,581,15],[441,593,11],[500,504,9]])
      curl(a,b,32,r,3.8,bisque,1.89,-1)
    for(let j=0;j<8;j++){
      const h=j*9
      line([[389+h*.58,632-h*.22,31],[449+h*.49,613-h*.47,31],[481+h*.41,602-h*.92,31],[544+h*.51,593-h*1.25,32],[613+h*.41,558-h*1.45,31]],j%2?2.58:3.9,j%2?bisque:shadow)
      line([[652,482-h*.48,31],[694,465-h*.5,31],[713,436-h*.56,31],[748,411-h*.46,31]],2.53,j%2?honey:amber)
    }
    if(fine){
      // Lay broken joints the way rows of overlapping scales follow the curl.
      for(let j=0;j<14;j++){
        const Y=629-j*24
        const left=Y>544?464:Y>466?493:Y>394?430:420
        const right=Y>580?709:Y>539?724:759
        for(let i=0;i<15;i++){
          const X=left+i*27+(j%2)*13
          if(X>right)break
          if(X<635&&Y>476&&Y<600||X>656&&Y>383&&Y<485)continue
          plate(X,Y,26,18,-.43+(X-546)*.001,v,(i*3+j)%5?amber:bisque)
        }
      }
      for(let j=0;j<4;j++){
        const r=18+j*11
        const count=6+j*4
        for(let i=0;i<count;i++){
          const a=-3.73+4.08*(i+j%2*.31)/count
          plate(422+1.05*r*Math.cos(a),228+.736*r*Math.sin(a),24,10.41,a+.53,v,(i+j)%3?bisque:amber)
        }
      }
    }
    // The small dragon in high relief winds around the handgrip. Its body
    // returns towards the tail, while the head points back down the ridge.
    const body=[[417,278,34,1],[434,285,38,6],[481,302,38,8],[518,316,39,10],[585,312,42,13],[631,317,43,14],[647,340,46,13],[633,380,43,14],[596,402,42,15],[563,397,41,13],[555,372,40,12],[567,356,40,10],[533,350,47,13],[511,352,51,10]]
    form(body,clay,l===3?13:9,3)
    line(body.map(([a,b,c,r])=>[a,b-r*.58,c+r*.7]),2.63,bisque)
    if(fine)for(let i=1;i<body.length;i++){
      const [X,Y,Z,R]=body[i-1],[a,b,c,r]=body[i]
      const n=Math.max(1,Math.floor(Math.hypot(X-a,Y-b)/6)),angle=Math.atan2(b-Y,a-X)
      for(let j=0;j<n;j++){
        const t=(j+.31)/n,w=R+(r-R)*t
        for(let d=-1;d<=1;d++){
          const k=d*w*.626
          plate(X+(a-X)*t-Math.sin(angle)*k,Y+(b-Y)*t+Math.cos(angle)*k,Z+(c-Z)*t+w*(d?.698:.89),w*.391,angle-1.3,v,d?amber:honey)
        }
      }
    }
    const limbs=[
      [[542,316,40,8],[503,325,43,8],[479,319,42,8],[438,333,43,7],[429,345,43,6]],
      [[643,363,43,8],[665,355,43,8],[682,340,41,8],[701,344,42,7],[716,358,43,6]],
      [[634,384,42,8],[607,415,42,11],[629,446,44,10],[683,482,45,9],[705,518,43,8]],
      [[628,397,42,8],[597,425,41,9],[551,432,40,7],[531,427,42,7]]]
    for(let [i,row] of limbs.entries()){
      form(row,bisque,8,3)
      const [a,b]=row.at(-1)
      for(let j=-2;j<=2;j++){
        const u=j*.696+(i===0?1.05:i===1?-.56:i===2?.05:1.87)
        const w=i===2?1.62:.93
        const pt=(r,q)=>[a-w*r*Math.sin(q),b+w*r*Math.cos(q),44]
        form([[a,b,44,3.8],[...pt(11,u),3.52],[...pt(19,u),2.45],[...pt(23,u-.27),0]],honey,5)
      }
      if(ultra)for(let j=1;j<row.length;j++){
        const [A,D,Z]=row[j-1],[X,Y,W]=row[j]
        for(let k=0;k<6;k++)plate(A+(X-A)*k/6,D+(Y-D)*k/6,Z+(W-Z)*k/6+6.3,4,Math.atan2(Y-D,X-A)-1.57,v,amber)
      }
    }
    B(504,354,z(51),22,15,14,bisque)
    form([[507,361,51,10],[487,369,52,8],[462,370,50,5],[454,367,53,3]],amber)
    line([[520,345,51],[541,332,45],[558,337,46]],4.2,honey)
    line([[515,349,52],[542,346,49],[557,341,43]],2.1,amber)
    line([[471,362,55],[453,362,52],[438,377,49],[424,373,43]],1.93,honey)
    B(490,353,z(62),5,5,4,cavity)
    B(469,366,z(53),7,6,7,honey)
    // Handle binding and loop under the pommel.
    form([[614,301,49,8,11],[612,339,65,9,7],[609,376,70,14,6],[609,381,70,2,6]],0xf3c567,8,1)
    if(ultra){
      for(let i=0;i<7;i++){
        const X=610+i*1.37,Y=386+i*9.2
        g.at(...point(X,Y,z(70)),i%2?0:Math.PI/2,()=>{
          const loop=[]
          for(let j=0;j<=10;j++)loop.push([Math.cos(TAU*j/10)*3.5,Math.sin(TAU*j/10)*6.17,0])
          thread(loop,1.12,0x996326,1,4,1)
        })
      }
    }
  }
  if(l){
    // The knob projects from the outer back; the front remains clear of the slope.
    f([[759,502,0,21,22],[794,499,0,18,19],[813,493,0,12,15],[828,482,0,2,5]],clay)
    T([[788,490,0],[796,465,0],[794,449,0],[807,441,0],[819,443,0]],4.5,honey)
    for(const v of sides){
      B(797,486,12*v,6,7,6,honey)
      B(799,485,17*v,3,4,2,cavity)
      T([[775,488,16],[804,499,17],[825,486,11]],3,amber,v)
    }
  }
}

