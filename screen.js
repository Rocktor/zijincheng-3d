import {C,M,TAU,sides,clamp,norm,add,sub,lerp,mul,rng} from './geometry.js'
import {sculpt} from './ceramic.js'
import {roof} from './roof.js'

// North-facing polychrome screen outside Huangjimen. Local x runs left to
// right for a visitor looking south. Coordinates of the two thresholds
// come from the OpenStreetMap objects replaced in district.js.
export const WX=294.47,WZ=-30.5,wallAngle=Math.PI-.00518
const SX=.0292,SY=.0323,SZ=.03,lower=1.171,face=lower+1.674
const lapis=0x398fc3,sky=0x56bbe0,teal=0x208f82,green=0x2b7862,foam=0xffedc7
const glaze=M.enamel,gold=0xfdb449,ochre=0xc57526,cream=0xfff1cf,black=0x3a2f2d,iron=0x714025
export const positions=[-12.586,-9.77,-6.197,-3.328,0,3.328,6.197,9.77,12.586]
// At a phone's full-wall scale a dragon is only a few dozen CSS pixels
// across. Include its recessed backing tiles in the hit area. Keep the
// reverse face, roof and pedestal available for opening the building card.
export function dragonView(point){
  const [x,y,z]=point,dx=x-WX,dz=z-WZ
  const s=Math.sin(wallAngle),c=Math.cos(wallAngle)
  const u=dx*c+dz*s,w=dz*c-dx*s
  if(y<1.139||y>4.604||w<.18||Math.abs(u)>14.24)return -1
  return 2+positions.reduce((best,center,i)=>Math.abs(u-center)<Math.abs(u-positions[best])?i:best,0)
}
const hues=[
  [0xffb539,0xc6731b,0xffdc7d],[0x8a5b76,0x593853,0xb08394],
  [0xfff0d2,0xc3a784,0xfffcf1],[0x35499e,0x1a3369,0x7995d5]
]
// A spine goes from the back of the skull towards the flame at the tail.
// Limb anchors correspond to specific bends of that spine. Each head
// has a separate inclination. The paired dragons share one pearl.
const drawings=[
  [0,1,.13,[[53,14],[39,20],[54,33],[67,41],[61,53],[40,49],[29,59],[18,49],[14,34],[6,30]],
    [[1,29,26,14,14,3.7],[2,67,24,86,36,.48],[4,63,70,80,62,-.21],[5,36,73,17,82,2.41]]],
  [1,-1,-.04,[[38,18],[56,12],[67,26],[58,44],[62,66],[47,77],[31,67],[19,70],[10,58]],
    [[1,69,14,87,8,-.39],[3,40,46,29,30,3.88],[4,79,61,87,75,.51],[5,34,80,20,68,3.37]]],
  [2,1,.18,[[45,21],[32,14],[22,29],[28,40],[44,39],[45,53],[31,62],[39,78],[58,73],[61,57],[77,52],[88,41]],
    [[2,15,29,10,45,2.08],[4,59,40,76,30,-.47],[6,19,61,15,83,2.08],[8,69,82,87,73,.05]]],
  [3,-1,.115,[[43,44],[56,37],[66,48],[65,68],[53,78],[34,72],[31,56],[23,40],[30,22],[45,14],[70,16],[81,9]],
    [[1,62,27,79,34,-.12],[3,77,75,87,58,-.79],[5,21,74,14,86,2.42],[8,23,24,12,34,2.72]]],
  [0,0,0,[[49,38],[62,31],[58,15],[43,12],[36,25],[42,40],[63,45],[68,60],[50,74],[33,68],[21,65],[8,56]],
    [[5,29,39,15,24,3.99],[1,69,22,85,30,-.36],[8,33,79,17,89,2.57],[7,72,78,86,67,-.34]]],
  [3,-1,.11,[[37,53],[47,64],[60,55],[68,34],[57,29],[42,33],[35,24],[40,15],[24,12],[10,19]],
    [[0,27,72,13,63,3.7],[1,40,79,57,87,.26],[2,78,64,86,79,.46],[4,66,21,82,26,-.26]]],
  [2,1,-.054,[[57,22],[43,14],[31,27],[38,43],[53,52],[61,67],[54,78],[33,75],[20,62],[21,45],[10,36]],
    [[2,19,18,12,33,2.91],[3,55,32,75,35,-.14],[5,73,54,88,61,.53],[7,29,87,14,79,2.86]]],
  [1,1,.16,[[65,42],[53,50],[54,63],[46,76],[26,69],[23,57],[37,42],[40,30],[32,22],[38,12],[55,8]],
    [[1,66,54,76,68,.75],[3,36,87,20,81,2.74],[5,17,48,8,62,2.11],[7,55,25,69,12,-.61]]],
  [0,-1,-.098,[[43,20],[61,18],[69,36],[54,48],[45,58],[52,73],[71,76],[78,62],[69,54],[86,53],[93,43]],
    [[1,69,15,78,31,-.341],[3,73,37,87,42,-.34],[4,33,72,16,62,3.5],[5,44,86,29,83,2.58]]]
]
function samplePath(points,count){
  const out=[]
  for(let i=0;i<points.length-1;i++){
    const a=points[i-1]||points[i],b=points[i],c=points[i+1],d=points[i+2]||c
    for(let j=0;j<count;j++){
      const t=j/count
      out.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k])))))
    }
  }
  out.push(points.at(-1));return out
}
function dragon(g,l,index){
  const [colour,side,roll,spine,limbs]=drawings[index]
  const [main,shade,shine]=hues[colour],fine=l>=2,close=l===3
  const brush=sculpt(g,1,l),u=a=>[(a[0]-50)*SX,(50-a[1])*SY,a[2]*SZ]
  const line=(points,r,c=main,n=close?7:5,steps=fine?2:1)=>{
    brush.sweep(points.map(([x,y,z,w=r,h=w])=>[...u([x,y,z]),w*SX,h*SZ]),c,n,steps)
  }
  const bead=(x,y,z,a,b,h,c=main,n=close?11:fine?8:5)=>brush.bead(...u([x,y,z]),a*SX,b*SY,h*SZ,c,n)
  // A slightly flattened cross-section builds the high relief, with the
  // lower half let into the blue ground. Scales follow the curve locally.
  const rows=spine.map(([x,y],i)=>{
    const f=i/(spine.length-1),z=1.63+.32*Math.sin(i*1.81+index)
    const radius=6.46+.74*Math.sin(i*.78)-4.75*f**3
    return [x,y,z,radius,Math.min(2.26,radius*.49)]
  })
  line(rows,5,main,close?17:fine?12:8,close?5:fine?4:3)
  const path=samplePath(rows,close?5:fine?3:2)
  for(let j=1;j<path.length-1;j++){
    const [x,y,z,r,t]=path[j],q=path[j+1],a=path[j-1]
    const d=norm([q[0]-a[0],q[1]-a[1],0])
    const P=(w,b,h=0,width=.29)=>[x+d[0]*w-d[1]*b*r,y+d[1]*w+d[0]*b*r,z+t*Math.sqrt(Math.max(.0,1-b*b))+h,width]
    if(fine){
      const nc=close?2:1
      for(let k=-nc;k<=nc;k++){
        const b=k*(close?.326:.533),t0=k%2?-.73:.59,m=close?.184:.279
        const n=close?.257:.35
        line([P(t0-1.31,b-m,0,.09),P(t0+.067,b-m*.56,.08,n),P(t0+.59,b,.136,n),P(t0+.02,b+m*.56,.071,n),P(t0-1.31,b+m,.0,.09)],n,shade,4,1)
        if(close)line([P(t0-.81,b-m,.015,.05),P(t0+.744,b,.14,.162),P(t0-.71,b+m,.03,.04)],.11,shine,4,1)
      }
    }
    if(j%(close?2:1)===0)line([P(-1.84,-.76,-.23,.77),P(.29,-1.08,.49,1.44),P(2.02,-1.196,.75,.835),P(3.37,-1.351,.68,.04)],1.17,cream,5,1)
    line([P(-2.11,.86,-.62,.224),P(-.29,.96,.07,.842),P(1.93,.938,.14,.21)],.76,shine,5,1)
  }
  const [X,Y]=spine.at(-1),[X0,Y0]=spine.at(-2)
  const v=norm([X-X0,Y-Y0,0])
  for(let k=-2;k<=2;k++){
    const T=(w,b,h)=>[X+w*v[0]-b*v[1],Y+w*v[1]+b*v[0],2.45,h]
    line([T(-6,0,.85),T(-1,k*1.36,1.59),T(2.33,k*1.98,1.14),T(5.91-Math.abs(k)*.8,k*2.13-.65,.06)],1,k%2?shine:cream)
  }
  for(const [i,b,c,x,y,angle] of limbs){
    const [a,d]=spine[i]
    const ex=.933*b+.042*a+.025*x,ey=.933*c+.042*d+.025*y
    const u=(x-b)*.105,v=(y-c)*.105
    line([[a,d,1.73,4.31,1.56],[(a+ex)*.5-v*.58,(d+ey)*.5+u*.58,1.95,4.08,1.411],[ex,ey,2.36,3.56,1.59],[(ex+x)*.5+v*.63,(ey+y)*.5-u*.63,2.59,2.724,1.47],[x,y,2.94,2.89,1.89]],2.51,main,9,4)
    if(fine){
      line([[a,d,3.45,.21],[ex,ey,3.73,1.01],[(ex+x)*.5+v*.63,(ey+y)*.5-u*.63,4.03,.54],[x,y,4.37,.15]],.706,shine)
      if(close)for(let k=1;k<6;k++){
        const f=k/6,t=Math.sin(f*Math.PI),ox=ex+(x-ex)*f+v*.63*t,oy=ey+(y-ey)*f-u*.63*t
        line([[ox-v,oy+u,3.42+.51*f,.053],[ox+u*.65,oy+v*.65,3.98+.32*f,.264],[ox+v,oy-u,3.42+.51*f,.063]],.27,shade,5,2)
      }
      for(let j=0;j<3;j++)line([[b,c,2.12,.65],[b-1+j*1.59,c+2,2.66,.956],[b-6+j*2.33,c+5+j*.941,2.89,.037]],.75,cream)
    }
    bead(x,y,3.13,3.89,3.52,1.46,shine)
    // Five flexed digits end in individually tapered pale claws.
    for(let j=-2;j<=2;j++){
      const a=angle+j*.807,w=Math.cos(a),b=Math.sin(a)
      const f=(r,k,o,z=3.19)=>[x+w*r-b*k,y+b*r+w*k,z,o]
      line([f(1,0,1.39),f(4.2,.61,1.299),f(6.51,.21,1.068),f(7.64,-.31,.711,3.44)],1.18,main,6)
      line([f(6.47,.216,.829,3.25),f(7.77,-.52,.731,3.73),f(7.97,-2.5,.041,3.32)],.734,cream,6)
      if(fine)bead(...f(4.42,.41,.941,3.73).slice(0,3),1.174,1.088,.7,shine,6)
    }
  }
  const [A,H0]=spine[0],H=H0+2
  if(side){
    const Q=([x,y,z,...r])=>[A+side*(x*Math.cos(roll)-y*Math.sin(roll)),H+y*Math.cos(roll)+x*Math.sin(roll),z,...r]
    const t=(ps,r,c,n=7)=>line(ps.map(Q),r,c,n,close?3:2)
    const o=(x,y,z,w,h,d,c)=>bead(...Q([x,y,z]),w,h,d,c)
    // The dragon descends or rises in profile with a long lower jaw.
    o(.6,0,3.089,10.85,7.26,1.78,main)
    for(let j=-3;j<=3;j++){
      const y=1.6*j
      t([[.5,y,3.69,.91],[-6.1,y,4.03,2.25,1.17],[-11.2,y*1.54-1.4,3.43,1.72],[-15.56,y*1.86,3.23,.91],[-19.72,y*1.8-2.211,2.66,.025]],1.23,j%2?shine:cream)
    }
    t([[1.2,5.4,3.01,3.3,1.17],[8.6,6,3.37,3.41,1.2],[16,6.54,3.41,2.66,1.61],[20,4.3,3.26,1.13]],2.73,main)
    t([[2.33,2.5,3.36,2.51],[8,3.13,3.42,2.72],[17.53,4.46,3.82,.67]],2.344,black)
    t([[-3.1,-1.42,3.36,4.73,1.83],[6,-.52,4.15,4.3,1.77],[12,.08,4.01,2.443,1.88],[18.33,-1.44,3.9,2.84,1.48],[22,-2.68,3.75,.21]],3.27,main,11)
    o(17.59,-1.85,4.71,3.49,2.37,1.157,shine)
    o(18.196,-1.984,5.43,1.32,1.035,.576,black)
    t([[-3.19,1.421,4.76,.15],[.65,3.05,5.12,1.32],[4.51,2.15,5.87,.914],[12,2.74,5.21,.731],[19.7,1.07,4.43,.044]],.984,shine)
    t([[3.21,6.25,4.11,.28],[9.37,7.26,4.59,.889],[15.8,7.41,4.48,.766],[20.52,4.13,4.12,.066]],1.02,shine)
    for(let j=0;j<4;j++){
      const x=6.1+3.3*j
      t([[x,2.42,4.46,.9],[x+.46,j===3?5.99:4.89,4.74,.143]],.781,cream)
    }
    t([[-.316,-3.842,3.71,1.849],[-7,-8.445,3.01,1.234],[-13.89,-8.89,2.66,.91],[-19.4,-12.427,2.22,.056]],1.11,cream)
    t([[-8,-8.473,3.14,.77],[-11.076,-12.47,3.5,.49],[-16.116,-13.66,3.19,.018]],.8,cream)
    t([[1.29,-2.18,4.64,2.04],[-4.02,-5.583,4.75,2.61,1.04],[-9.12,-9.2,4.72,.054]],1.81,main)
    o(4.85,-2.45,5.26,3.276,2.21,.85,black)
    o(5.718,-2.05,5.711,2.061,1.733,.637,cream)
    o(6.632,-2.05,6.12,1.001,1.16,.261,black)
    t([[-4.6,-7.2,4.773,.091],[1.371,-5.178,5.711,1.611,.63],[6.64,-5.22,5.763,1.117,.58],[9.207,-4.2,5.27,.163]],.85,shine)
    if(fine)for(let j=0;j<3;j++){
      t([[2+j*2.61,6.33,3.9,.63],[4.4+j*2.56,9.03,4.71,1.06],[3.25+j*2.92,12.3,4.76,.762],[7+j*2.95,13.21,4.36,.04]],1,cream)
      t([[13+j*1.043,-1,4.55,.53],[17+j*.98,-5.027,4.73,.492],[21+j*1.451,-5.251-j*1.7,3.94,.404],[23.14+j*1.208,-7.761-j*1.821,2.71,.012]],.61,shine)
    }
  }else{
    // Frontal mask: a heavy ruff, paired antlers and a flaming pearl held
    // under the mouth distinguish the central yellow dragon.
    bead(50,37,3.57,12.28,10.676,1.72,main)
    for(const v of sides){
      const T=(ps,r,c=main,n=7)=>line(ps.map(([x,...args])=>[50+x*v,...args]),r,c,n,close?3:2)
      for(let j=0;j<6;j++){
        const s=3.31*j
        T([[5,31+s*.491,3.74,1.73],[13,32+s*.59,3.65,2.55,1.13],[17,30+s*.94,3.52,1.46],[20.33,24+s*1.461,3.04,.083]],1.82,j%2?cream:shine)
      }
      T([[4,33,4.47,1.73],[7,26,4.12,1.36],[9,23,3.56,.86],[12,18,3.17,.112]],1.49,cream)
      T([[8,25,3.87,.89],[12,24,3.65,.78],[15,21,3.19,.129]],1.21,cream)
      T([[3,35,4.59,1.06],[7.98,31,4.56,2.92,1.26],[17,29,4.35,.12]],2.326,main)
      bead(50+v*5.17,36,5.096,3.595,2.318,1.07,iron)
      bead(50+v*5.161,36.44,5.65,2.459,1.697,.63,cream)
      bead(50+v*4.515,36.37,6.081,1.313,1.246,.51,black)
      if(fine){
        T([[1.371,35.618,5.91,.311],[4.37,34.578,6.212,.774],[8.73,33.636,6.011,.864],[11.531,32.005,5.04,.114]],.87,main)
        T([[1.791,37.323,5.728,.317],[4.59,38.477,5.771,.612],[8.51,37.966,5.596,.571],[12.63,36.33,4.73,.09]],.747,shine)
        T([[2.32,41.721,6.435,.601],[9.32,42.9,5.977,.55],[16.843,40.165,5.357,.477],[21.31,38.77,5.129,.362],[24.732,40.82,4.63,.04]],.6,shine)
        T([[3.17,40.672,6.331,.53],[8.973,40.34,5.91,.716],[11.357,39.1,5.21,.037]],.8,ochre)
        bead(50+v*4.237,36.005,6.57,.343,.328,.17,cream,6)
      }
      T([[1.33,34.21,5.09,.89],[4.13,32.74,5.824,1.47,.57],[8.57,32.61,5.868,1.27,.53],[11.39,30.01,4.99,.318]],1.199,shine)
      T([[2.112,38,5.66,.689],[7.241,40.67,5.53,.988],[10.1,37.94,5.08,.777],[17.2,39.26,4.35,.243]],.89,shine)
      T([[3,41,5.01,.811],[12.28,43,5.024,.808],[21.3,41,4.52,.58],[25.3,44.43,4.13,.47],[22.53,47,3.81,.02]],.87,cream)
      for(let j=0;j<4;j++)T([[3+j*1.94,44,4.72,.39],[6+j*1.48,48.16,4.85,1.387],[9.33+j*1.845,51+j,3.911,.055]],1,j%2?main:shine)
    }
    bead(50,44,5.12,6.805,2.601,1.316,black)
    bead(50,39,5.056,3.386,5.352,.941,main)
    bead(50,41,5.743,6.884,2.35,.868,shine)
    for(let v of sides){
      bead(50+v*3.74,41,6.23,1.29,1.017,.39,iron)
      line([[50+v*4.25,43,5.973,.88],[50+v*4.41,46,6.13,.044]],.91,cream)
    }
    bead(50,47,5.42,5.92,1.688,.618,main)
  }
}

// Foaming water below, curling cumulus and upright, pierced rocks above.
// These are separate from the relief bodies, with lower projecting depth.
function cloudwater(g,l,x0,width,seed){
  const fine=l>=2,r=rng(seed*8291+1637)
  const {thread:T,bead:B,scroll:curl}=sculpt(g,1,l)
  for(let j=0;j<9;j++){
    const h=.718+j*.102+.044*r()
    const x=(r()-.5)*(width-.58),s=r()>.5?1:-1,a=.73+r()*.422
    const cloud=points=>points.map(([X,Y,Z=.014])=>[x+X*s*a,h+Y*a,Z])
    if(l>0)curl(x,h,.009,.077,1,.014,0x63c8d5,1.67,s)
    T(cloud([[-.316,-.086],[-.253,-.079],[-.169,-.037],[-.114,-.061],[-.086,-.044],[-.073,.061],[.028,.089],[.104,.039],[.193,.029],[.221,-.038],[.162,-.092],[.117,-.084]]),.018,lapis,.53)
    if(fine)T(cloud([[-.366,-.076],[-.238,-.056],[-.166,-.008],[-.131,.02],[-.079,.099],[.018,.131],[.114,.082],[.167,.076],[.226,.013],[.171,-.036]]),.008,0x92d3d4)
  }
  const water=(x,j)=>-.838-.245*j+.22*Math.sin(2.681*x+1.171*j)+.07*Math.cos(5.12*x-.351*j)
  const n=fine?48:19
  for(let j=0;j<4;j++){
    const edge=[]
    for(let i=0;i<=n;i++){
      const t=i/n,x=width*(t-.5),y=Math.max(-1.674,water(x+x0,j))
      const z=.0022+j*.006
      const a=[x,y,z]
      if(i){
        const q=edge.at(-1)
        g.quad(q,a,[x,-1.674,z],[q[0],-1.674,z],j%2?0x249078:0x329e83,glaze,[0,0,1,1],.937,[0,0,1])
      }
      edge.push(a)
    }
    T(edge.map(([x,y,z])=>[x,y,z+.009]),.021,foam,1,fine?6:4,1)
    if(fine)for(let u=1;u<=5;u++){
      const d=u*.032
      T(edge.map(([x,y,z])=>[x,Math.max(-1.674,y-d),z+.003]),.0078,u%2?0x64b595:teal,1,4,1)
    }
    for(let i=0;i<2;i++){
      const X=(r()-.5)*(width-.27),Y=water(X+x0,j)+.046
      if(Y<-1.531)continue
      const z=.0153+j*.006
      curl(X,Y,z,.074,1,.016,foam,-2.01)
      if(l)for(let k=-2;k<=2;k++)B(X+.032*k,Y+.063-.008*k*k,z+.003,.031,.043,.014,cream,5)
    }
  }
}
function pinnacle(g,l,seed){
  const {sweep:f,thread:T,bead:B}=sculpt(g,1,l)
  const r=rng(492183+seed*831)
  for(let j=0;j<7;j++){
    const X=(r()-.5)*.466,w=.058+r()*.091,a=.084*(j%3-1)
    const h0=-1.652+r()*.21,h=1.587-r()*.245
    const path=[[X,h0,.019,w,.041],[X+a,-.949,.024,w*.82,.047],[X+.014,-.388,.018,w*.492,.023],[X-a,.124,.03,w,.029],[X,.721,.016,w*.488,.031],[X+a,1.12,.017,w*.681,.041],[X+.049,h,.021,.044,.04]]
    f(path,j%2?sky:0x3299be,6,2)
    if(l){
      T(path.map(([x,y,z])=>[x-.021,y,z+.036]),.018,0x6aceca)
      T(path.map(([x,y,z])=>[x+.017,y,z+.035]),.014,0x176987)
      for(let k=0;k<3;k++){
        const b=path[1+Math.floor(r()*5)]
        B(b[0],b[1],.047,.043,.069,.032,0x166481,6)
      }
    }
  }
}
function fireball(g,l,r=.143){
  const {bead:B,thread:T,scroll:curl}=sculpt(g,r,l)
  B(0,0,.55,1,1,.56,cream,l>1?16:8)
  curl(.08,.004,1.096,.45,1,.065,ochre,.31)
  for(let i=0;i<6;i++){
    const a=TAU*i/6,c=Math.cos(a),s=Math.sin(a)
    const q=(x,y,w)=>[x*c-y*s,x*s+y*c,.411,w]
    T([q(.81,0,.061),q(1.19,.573,.115),q(1.566,.451,.081),q(1.958,.119,.089),q(2.25,.346,.037)],.118,gold,.2)
  }
}
export function band(g,w,y,z,h,depth,count,colour=green,dragonPanel=false){
  g.box(0,y,z,w,h,depth,colour,glaze)
  const step=w/count,f=z+depth*.5
  for(let v of sides)g.box(0,y+h*(.48+v*.451),f,w,.027,.051,gold,glaze)
  if(!g.level)return
  for(let j=0;j<count;j++){
    const x=(j+.5)*step-w*.5
    g.box(x-step*.486,y+.01,f+.002,.012,h-.018,.016,0x295443,glaze)
    if(dragonPanel){
      g.quad([x-step*.411,y+h*.806,f+.018],[x+step*.411,y+h*.806,f+.018],[x+step*.411,y+h*.193,f+.018],[x-step*.411,y+h*.193,f+.018],0xffeda7,M.hexiPanel,[0,0,1,1],1,[0,0,1])
    }else{
      const X=[-.441,0,.441,0,-.441],Y=[.5,.17,.5,.83,.5]
      for(let i=0;i<4;i++)g.rod([x+X[i]*step,y+h*Y[i],f+.009],[x+X[i+1]*step,y+h*Y[i+1],f+.009],.014,gold,glaze,5)
      g.oval(x,y+h*.5,f+.016,step*.132,h*.201,.022,0xffc362,glaze,6)
    }
  }
}
export function porcelain(g,w,y,z,k,count){
  const S=w/count
  for(let j=0;j<=count;j++){
    const x=(j/count-.5)*w
    g.box(x,y,z,.213*k,.145*k,.237*k,green,glaze)
    if(!g.level)continue
    for(const v of sides){
      g.rod([x,y+.071*k,z+.102*k],[x+.236*k*v,y+.23*k,z+.134*k],.055*k,0x258061,glaze,6)
      g.box(x+.188*k*v,y+.201*k,z+.123*k,.143*k,.098*k,.133*k,green,glaze)
    }
    g.box(x,y+.178*k,z+.122*k,Math.min(S,.57*k),.078*k,.15*k,0x2e926b,glaze)
    g.rod([x,y+.123*k,z],[x,y+.261*k,z+.367*k],.069*k,green,glaze,6,.056*k)
    g.box(x,y+.278*k,z+.307*k,.16*k,.096*k,.187*k,0x349570,glaze)
    g.box(x,y+.363*k,z+.228*k,.311*k,.089*k,.124*k,teal,glaze)
    g.oval(x,y+.209*k,z+.23*k,.039*k,.039*k,.059*k,gold,glaze,5)
  }
}
function panel(g,l){
  g.box(0,0,0,29.4,5.5,.45,0xac3d28,M.plaster,2.94)
  for(const [y,h,d,col,mat] of [
    [0,.193,1.19,0xc4b9ab,M.marble],[.188,.112,.996,0xe0d8c8,M.marble],[.291,.254,.799,0xd5d0bc,M.marble],[.52,.09,.936,0xeadbca,M.marble],[.603,.139,1.053,0xd9d1bf,M.marble],[.721,.098,.741,green,glaze],[.811,.28,.69,teal,glaze],[1.089,.13,.78,ochre,glaze],[4.542,.113,.746,ochre,glaze],[5.01,.097,.77,teal,glaze],[5.459,.111,.971,green,glaze],[5.568,.069,1.052,teal,glaze]]){
    g.box(0,y,0,29.56,h,d,col,mat,2.3)
  }
  for(const v of sides){
    g.box(v*14.466,1.127,.238,.471,3.51,.174,gold,glaze)
    g.rod([14.16*v,1.129,.309],[14.16*v,4.592,.309],.043,gold,glaze,8)
  }
  if(l){
    for(let j=0;j<91;j++){
      const x=(j-45)*.321
      g.oval(x,.496,.416,.142,.081,.053,0xd1c9b9,M.marble,6)
      if(l>1)g.oval(x,.341,.414,.142,.076,.053,0xe3dbca,M.marble,6)
    }
  }
  band(g,29.26,.809,.334,.296,.063,56)
  band(g,29.4,4.643,.29,.398,.063,62)
  band(g,29.38,5.074,.228,.41,.08,45,green,true)
  porcelain(g,29.38,5.069,.306,.942,45)
  const r=rng(231784)
  // 270 glazed blocks. The courses jog locally around the highest parts of
  // the heads and limbs, and their model joints are deliberately recessed.
  const width=28.36,h=3.407
  g.box(0,face-h*.5,.233,width,h,.043,0x286977,glaze)
  for(let j=0;j<6;j++){
    const step=width/45,Y=face-h*.5+j*h/6
    let u=-width*.5
    for(let i=1;i<=45;i++){
      let v=-width*.5+i*step
      for(const p of positions){
        if(Math.abs(v-p)<.083&&j>=3&&j<5)v=p+.135
      }
      const t=r()
      g.box((u+v)*.5,Y+.005,.26,v-u-.009,h/6-.008,.043,t<.239?0x46add0:t>.72?0x49b3c9:0x41b2d6,glaze)
      u=v
    }
  }
  if(l){
    const w=width/10
    for(let i=0;i<10;i++){
      const x=(i-4.5)*w
      g.piece('琉璃云水',x,face,.287,2.31,0,(m,k)=>cloudwater(m,k,x,w,i),w*.72,3.89)
    }
    for(let i of [-8.044,-1.586,1.586,8.044])g.piece('山崖奇石',i,face,.306,1.981,0,(m,k)=>pinnacle(m,k,i<0?2:3),1.21,5.5)
    for(const [x,y] of [[-11.176,3.91],[-4.784,3.621],[0,2.419],[4.784,3.509],[11.176,3.839]])
      g.piece('火焰宝珠',x,y,.367,.424,0,(m,k)=>fireball(m,k),.79,5)
  }
  for(let i=0;i<positions.length;i++){
    if(l)g.piece('琉璃蟠龙',positions[i],face,.288,2.37,0,(m,k)=>dragon(m,k,i),3.19,3.44)
    else g.at(positions[i],face,.289,0,()=>{
      const t=drawings[i][3].map(([x,y])=>[(x-50)*SX,(50-y)*SY,0])
      for(let j=1;j<t.length;j++)g.rod(t[j-1],t[j],.139,hues[drawings[i][0]][0],glaze,4)
    })
  }
  roof(g,{w:30.312,d:1.588,y:5.643,h:.596,scale:.514,lift:.168,ornament:0,beasts:0})
  if(l)for(let i=-4;i<=4;i++){
    // Low-relief paired arabesques on both faces of the ridge.
    g.piece('正脊龙纹',i*3.079,6.432,0,1.614,0,(m,k)=>{
      const {sweep,thread,bead}=sculpt(m,1,k)
      for(let v of sides){
        const strip=(x,y,r)=>[x*v,y,v*.092,r]
        const o=strip(0,0,.025)
        bead(...o.slice(0,3),.041,.044,.026,ochre,7)
        for(let a of sides){
          const q=(x,y,r)=>strip(x*a,y,r)
          sweep([q(.231,.019,.037),q(.354,.053,.045),q(.548,-.044,.041),q(.729,-.009,.041),q(.951,.057,.032),q(1.136,.023,.03),q(1.273,-.044,.021),q(1.42,.008,.005)],ochre,5,3)
          bead(...q(.174,.019,0).slice(0,3),.081,.055,.036,0xffda7b,7)
          for(let z of [.31,.664,.946])thread([q(z,.022,.014),q(z+.067,.067,.021),q(z+.211,.069,.002)],.018,0xffda7b)
          thread([q(.11,-.012,.013),q(.228,-.049,.019),q(.317,-.088,.004)],.021,0xffda7b)
        }
      }
    },.284,18)
  }
  // The hips here carry running dragons in place of a procession.
  if(l)for(const v of sides)g.piece('行龙',v*14.561,6.177,0,.915,v<0?Math.PI:0,(m,k)=>{
    const {sweep:f,thread:T,bead:B}=sculpt(m,1,k)
    f([[-.693,.321,0,.047],[-.376,.3,0,.136],[-.108,.507,0,.112],[.045,.476,0,.12],[.141,.283,0,.097],[.304,.268,0,.049]],green)
    B(.232,.321,0,.126,.086,.083,teal)
    for(let s of sides){
      T([[-.211,.423,.078*s],[-.128,.586,.09*s],[.02,.628,.06*s],[.18,.56,.093*s]],.023,gold)
      f([[-.017,.427,0,.076],[.192,.263,.197*s,.049],[.416,.101,.422*s,.064],[.523,-.03,.57*s,.023]],green)
    }
  },.94,8)
}
export function screen(world){
  world.add('九龙壁',WX,WZ,15.88,35,(g,l)=>g.at(WX,0,WZ,wallAngle,()=>panel(g,l)),{y:3.17})
}

