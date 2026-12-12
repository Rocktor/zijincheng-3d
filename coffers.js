// The skylike field, the crossed squares, octagon, circular well and
// suspended mirror have independent depths. See CREDITS.html#gold.
// Carving domains derived from 秋水平湖 (CC BY-SA 3.0).
import {C,M,TAU,mix,sides,norm} from './geometry.js'
import {sculpt} from './ceramic.js'
import {TW,TH,tiles} from './domains.js'
import {reliefAt} from './seat.js'

const G=M.gold,carve=M.chased,old=0x82502d,bright=0xeabb70,copper=0xac733b,ginger=0xc9914c,ash=0x52341f,green=0x305648
const down=[0,-1,0]
function bounds(which){
  const [x,y,w,h]=tiles[which],b=1.45
  return [(x+b)/TW,(y+b)/TH,(x+w-b)/TW,(y+h-b)/TH]
}
function under(g,id,x,y,z,w,h,k=1){
  const X=x+w/2,L=x-w/2,Z=z+h/2,B=z-h/2
  g.quad([L,y,Z],[X,y,Z],[X,y,B],[L,y,B],C.white,carve,bounds(id),k,down)
}
// Cover only the central field. Secondary bays retain the small repeated
// ceiling material. Keep the borders centred on the column grid.
export function cofferField(g,l,aisle,wellZ){
  if(!l)return
  const w=(2*aisle-1.057)/10,h=.724,top=8.071
  for(let i=-5;i<5;i++)for(let j=-7;j<7;j++){
    if(i>=-4&&i<4&&j>=-4&&j<4)continue
    const x=(i+.5)*w,z=wellZ+(j+.5)*h
    under(g,'coffer',x,top,z,w+.003,h+.003,.88)
  }
  for(let i=-5;i<=5;i++){
    g.box(i*w,7.983,wellZ,.058,.094,h*14,green,M.wood,0,true)
    if(l>1)g.box(i*w,7.979,wellZ,.023,.008,h*14,old,G,0,true)
  }
  for(let i=-7;i<=7;i++){
    g.box(0,7.979,i*h+wellZ,10*w,.094,.052,green,M.wood,0,true)
    if(l>1)for(let j=-5;j<=5;j++){
      if(Math.abs(i)<4&&Math.abs(j)<4)continue
      const x=j*w,z=i*h+wellZ
      g.box(x,7.962,z,.085,.022,.084,copper,M.wood,0,true)
      g.box(x,7.951,z,.041,.02,.041,bright,G,0,true)
    }
  }
  for(const v of sides){
    under(g,'beam',0,6.473,v*5.607,7.661,.568,.916)
    for(const k of sides)g.box(0,6.458,v*5.607+k*.289,7.66,.025,.017,ginger,G,0,true)
  }
}

function vault(g,l,r){
  const [u,v,U,V]=bounds('vault')
  // The body undulates in the field of the vault. Forehead and snout
  // project farther than the coils. Fine relief is sampled after decoding.
  const n=l===3?88:l===2?60:l?32:9
  const bump=(x,y,a,b)=>Math.exp(-x*x/(a*a)-y*y/(b*b))
  const lines=[]
  for(let j=0;j<=n;j++){
    const row=[]
    for(let i=0;i<=n;i++){
      const a=2*i/n-1,b=2*j/n-1
      const x=a*Math.sqrt(1-.5*b*b),y=b*Math.sqrt(1-.5*a*a)
      const s=mix(u,U,x*.5+.5),t=mix(v,V,y*.5+.5),rr=Math.hypot(x,y)
      const relief=l?reliefAt(s,t):0
      const A=Math.abs(x),ridge=.045+.091*bump(rr-.704,0,.17,1)
      const nose=.424*bump(x,y-.455,.15,.178)+.166*bump(x,y-.261,.226,.286)
      const brows=.116*bump(A-.143,y-.292,.083,.092)
      const coil=.099*bump(A-.33,y-.174,.226,.091)+.111*bump(A-.549,y-.366,.246,.152)
              +.132*bump(A-.693,y+.216,.164,.289)
      const h=.162+.151*rr*rr+(ridge+coil+brows+nose+relief*.094)*Math.min(1,(1-rr)*19)
      row.push({p:[x*r,-h,-y*r],s,t})
    }
    lines.push(row)
  }
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const p=lines[j][i],x=lines[j][Math.max(0,i-1)].p,X=lines[j][Math.min(n,i+1)].p
    const z=lines[Math.max(0,j-1)][i].p,Z=lines[Math.min(n,j+1)][i].p
    const a=X[0]-x[0],b=X[1]-x[1],c=X[2]-x[2],d=Z[0]-z[0],e=Z[1]-z[1],f=Z[2]-z[2]
    p.normal=norm([e*c-f*b,f*a-d*c,d*b-e*a])
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const A=lines[j][i],B=lines[j][i+1],D=lines[j+1][i],E=lines[j+1][i+1]
    g.quad(A.p,B.p,E.p,D.p,C.white,carve,[A.s,A.t,B.s,B.t,E.s,E.t,D.s,D.t],1,[A.normal,B.normal,E.normal,D.normal])
  }
  if(!l)return
  const {thread,sweep}=sculpt(g,1,l,G)
  // Horns and trailing whiskers cross the relief in front of the coils.
  for(const sign of sides){
    const curve=(pts,w,c)=>thread(pts.map(([x,y,z])=>[sign*x,y,z]),w,c,.42,6,3)
    curve([[.076,-.687,-.505],[.231,-.593,-.307],[.339,-.488,-.191],[.491,-.443,-.227],[.834,-.491,-.086],[1.051,-.513,-.103]],.018,ginger)
    curve([[.061,-.662,-.331],[.122,-.521,-.098],[.254,-.44,.074],[.285,-.404,.271],[.37,-.369,.476],[.47,-.342,.607]],.021,copper)
    curve([[.278,-.398,.209],[.443,-.381,.327],[.611,-.405,.332]],.018,copper)
    curve([[.066,-.82,-.565],[.169,-.792,-.592],[.183,-.736,-.486],[.42,-.604,-.417],[.679,-.542,-.526],[.866,-.541,-.471]],.011,bright)
    if(l>1){
      for(let k=0;k<4;k++){
        const x=sign*(.192+.053*k),z=-.421+k*.042
        sweep([[x,-.467,z,.032],[x*1.61,-.473,z+.028,.041],[x*1.996,-.426,z-.018,.031],[x*2.344,-.432,z-.004,.003]],k%2?copper:old,6,3)
      }
      for(let k=0;k<5;k++){
        const a=sign*(.629+k*.065),z=-.425+.077*Math.abs(k-2)
        sweep([[a,-.426,z+.132,.043],[a*1.081,-.48,z,.031],[a*1.076,-.469,z-.085,.014],[a*1.014,-.455,z-.119,.001]],ginger,6,3)
      }
    }
  }
}

// One large, dark reflective ball, six pendant balls capped by smaller
// green finials, a chased apron and the slender suspension wires.
function mirror(g,l){
  const z=-.471,neck=-1.557,crown=-1.65,orb=-2.087,patina=0x8e7354
  const W=M.mirrorOrb
  const n=l>1?34:l?20:8
  g.rod([0,-.617,-.632],[0,neck,z],.013,ash,G,7)
  g.lathe(0,crown,z,[[0,.338],[.047,.374],[.071,.381],[.085,.36],[.132,.26],[.138,.019]],copper,G,n)
  g.lathe(0,crown-.187,z,[[0,0],[.001,.319],[.213,.304]],old,G,n)
  g.lathe(0,-1.918,z,[[0,.194],[.082,.218],[.149,.184]],ash,G,n)
  const [u,v,U,V]=bounds('veil')
  if(l)for(let j=0;j<4;j++)for(let i=0;i<7;i++){
    const a=(j+i/7)*TAU/4,b=(j+(i+1)/7)*TAU/4
    const point=(a,y,r)=>[Math.cos(a)*r,y,z+Math.sin(a)*r]
    g.quad(point(a,crown,.32),point(b,crown,.32),point(b,crown-.183,.322),point(a,crown-.183,.322),C.white,carve,
      [mix(u,U,i/7),v,mix(u,U,(i+1)/7),V],1,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)])
  }
  g.oval(0,orb,z,.287,.286,.287,0xa79a7d,W,n)
  for(let k=0;k<6;k++){
    const a=TAU*k/6,X=Math.cos(a),Z=Math.sin(a),x=.463*X,b=z+.463*Z
    const y=-1.954
    g.rod([.128*X,-.756,-.568+.115*Z],[x,-1.774,b],.0081,ash,G,6)
    g.oval(x,y,b,.107,.111,.107,0xada382,W,l>1?16:8)
    if(l){
      g.oval(x,y+.15,b,.069,.067,.069,0x7a9675,W,12)
      g.lathe(x,y+.067,b,[[0,.083],[.015,.098],[.037,.077],[.049,.048],[.06,.035]],patina,G,12)
      g.lathe(x,y+.19,b,[[0,.052],[.016,.066],[.042,.037],[.058,.013]],patina,G,10)
      g.rod([x*1.021,y+.089,z+Z*.469],[x*1.032,y-.147,z+Z*.478],.007,old,G,5)
    }
  }
}
export function canopy(g,l){
  const n=l>=2?56:l?32:14
  function mould(r,y,num,w,h,color,mat=G,offset=0){
    const d=2*r*Math.tan(Math.PI/num)+.019
    for(let i=0;i<num;i++)g.at(0,0,0,i*TAU/num+offset,()=>g.box(0,y,r,d,h,w,color,mat,0,true))
  }
  // Unbroken carving at the spring of the well. The inner shell is
  // open in the middle. Viewed sideways the dragon is recessed.
  g.box(0,-.025,0,5.804,.094,5.804,0x674129,M.fret,.366,true)
  mould(2.788,-1.041,4,.214,1.032,0x994f21,M.wood)
  mould(2.61,-.915,4,.356,.799,0x986239,M.fret)
  mould(2.317,-.835,4,.279,.788,0x987554,M.fret)
  mould(1.929,-.764,8,.437,.642,0x866744,M.fret)
  mould(1.599,-.684,8,.303,.49,old,G)
  g.lathe(0,-.772,0,[[0,1.503],[.051,1.48],[.112,1.405],[.239,1.369],[.348,1.348],[.512,1.328]],old,G,n)
  g.lathe(0,-.62,0,[[0,1.335],[.027,1.421],[.064,1.413],[.084,1.345],[.128,1.341],[.151,1.401]],ginger,G,n)
  if(l){
    for(let j=0;j<4;j++)g.at(0,0,0,j*TAU/4,()=>{
      // Recessed pierced panels close the corners behind the framing.
      for(let i=0;i<5;i++){
        const x=(i-2)*.994
        under(g,'facing',x,-.922,2.389,.999,.197)
        under(g,'facing',x,-.919,2.198,.999,.181)
        under(g,'facing',x,-.916,2.022,.999,.177)
        under(g,'facing',x,-.914,1.846,.999,.176)
      }
      for(const v of sides){
        under(g,'facing',v*1.566,-.887,1.603,.421,.266)
        under(g,'facing',v*1.641,-.884,1.306,.27,.294)
      }
    })
    for(const r of [2.854,2.719,2.563])mould(r,-1.074,4,.047,.114,r===2.719?bright:copper)
    for(let j=0;j<4;j++)g.at(0,0,0,j*TAU/4,()=>{
      for(let i=0;i<8;i++){
        const x=(i-3.5)*.675
        under(g,'facing',x,-1.052,2.711,.677,.223)
        under(g,'facing',x,-.929,2.509,.677,.117)
        for(let k=-1;k<=1;k++)g.box(x+k*.22,-1.08,2.656,.042,.044,.211,copper,G,0,true)
      }
    })
    for(let i=0;i<64;i++){
      g.at(0,0,0,i*TAU/64,()=>{
        g.box(0,-.749,1.549,.061,.173,.199,i%2?old:copper,G,0,true)
        if(l>1){
          g.box(0,-.787,1.532,.137,.051,.189,ash,M.wood,0,true)
          g.box(0,-.813,1.533,.106,.047,.058,ginger,G,0,true)
          g.box(0,-.616,1.396,.043,.159,.096,bright,G,0,true)
          g.box(0,-.833,1.562,.047,.105,.043,old,G,0,true)
        }
      })
    }
    for(const r of [1.712,2.229,2.352])mould(r,-.895,8,.042,.121,r===1.712?copper:old)
  }
  // Two concentric octagonal mouldings crossed by square frames 45°
  // apart. The differences in soffit height are intentional.
  for(const [r,y,k,rotation] of [[2.493,-1.026,8,0],[1.786,-1.103,4,0],[1.786,-1.119,4,TAU/8]]){
    mould(r,y,k,.083,.254,ginger,G,rotation)
    if(l){
      for(const v of sides)mould(r+v*.041,y-.003,k,.012,.049,copper,G,rotation)
      mould(r,y-.008,k,.016,.014,bright,G,rotation)
    }
  }
  vault(g,l,1.369)
  mirror(g,l)
}
