import {bronzeMesh} from './garden-cast.js'
import {smallHead,smallCollar,wovenBall} from './study-lion.js'
import {seatFiligree} from './gate-inlay.js'
// Palace guardians, modelled in metres. The two front paws carry quite
// different loads. East (+X) has a ball, west a cub. The bronze casting,
// stepped stone base and textile motifs have separate materials and LODs.
import {M,C,TAU,sides,clamp,norm,cross,add,sub,mul,lerp,tip} from './geometry.js'
import {sculpt} from './ceramic.js'
const {sin,cos,abs,sqrt,pow,PI}=Math
const patina=[0x746e60,0x9c957d,0x50504a,0x332c23,0xc8b586]
const gilt=[0xb17a31,0xd99a3b,0x805522,0x583c1a,0xfcd573]
const black=0x100e0b
const cat=(rows,v)=>{
  const t=clamp(v*(rows.length-1),0,rows.length-1.000001),j=t|0,u=t-j
  const a=rows[j-1]||rows[j],b=rows[j],c=rows[j+1],d=rows[j+2]||c
  return b.map((x,k)=>x+.5*u*(c[k]-a[k]+u*(2*a[k]-5*x+4*c[k]-d[k]+u*(3*(x-c[k])+d[k]-a[k]))))
}
// Paired rings, ribbons and relief patches share differential normals. Build
// normals after calculating each section so that the edges stay continuous.
function surface(g,s,mat,col,n,m,point,closed=true,reverse=false,ao=1,U=1,V=1){
  const grid=[]
  for(let i=0;i<=m;i++)grid.push(Array.from({length:n+1},(_,j)=>mul(point(j/n,i/m),s)))
  let last
  for(let i=0;i<=m;i++){
    const a=grid[i],b=grid[Math.max(i-1,0)],c=grid[Math.min(i+1,m)]
    const ns=a.map((p,j)=>{
      const l=a[j?j-1:closed?n-1:0],h=a[j<n?j+1:closed?1:n]
      const d=norm(cross(sub(h,l),sub(c[j],b[j])))
      return reverse?mul(d,-1):d
    })
    if(i)for(let j=1;j<=n;j++)g.quad(b[j-1],b[j],a[j],a[j-1],col,mat,
      [U*(j-1)/n,V*(1-(i-1)/m),U*j/n,V*(1-i/m)],ao,[last[j-1],last[j],ns[j],ns[j-1]])
    last=ns
  }
}
const stone=[0xb4a993,0xd8c9ac,0x8e826f,0x625846,0xe3d7be]
export function stoneMask(g,l,scale){
  const o=clay(g,scale,l,false,true)
  mask(o,true)
  mane(o,true)
}
export function stonePaw(g,l,v,x,y,z,s){
  paws(clay(g,1,l,false,true),v,x,y,z,s)
}
function clay(g,s,l,gilded,carved=false){
  const mat=carved?M.marble:gilded?M.gilded:M.copper
  const [base,light,shadow,dark,burnished]=carved?stone:gilded?gilt:patina
  const fine=l>1,high=l>2
  const {thread,sweep,bead}=sculpt(g,s,l,mat)
  const grid=(col,n,m,func,closed=true,rev=false,ao=1)=>surface(g,s,mat,col,n,m,func,closed,rev,ao)
  const line=(p,r,col=base,n=high?6:4,steps=fine?2:1,ends=.21)=>thread(p,r,col,ends,n,steps)
  function body(rows,col=base,n=high?32:fine?24:15,steps=fine?3:1,shape=null,ao=1){
    // [height, z-axis, width, depth towards viewer, depth away from viewer]
    const a=rows.map(([y,z,w,f,b=f])=>[y,z,w,f,b])
    const m=(rows.length-1)*steps
    const rings=Array.from({length:m+1},(_,i)=>cat(a,i/m))
    grid(col,n,m,(u,v)=>{
      const [y,z,w,f,b]=rings[Math.round(v*m)],t=u*TAU
      const F=cos(t),X=w*sin(t),Z=z+F*(F<0?b:f)
      return shape?shape(X,y,Z,t,v):[X,y,Z]
    },true,false,ao)
    // The reflected chin of the cub is seen from below the upturned
    // muzzle. Close both ends along exactly the same sculpted outline.
    for(const i of [0,m]){
      const [y,z,w,f,b]=rings[i]
      const at=a=>{
        let x=w*sin(a),Y=z+cos(a)*(cos(a)>0?f:b)
        return mul(shape?shape(x,y,Y,a,i/m):[x,y,Y],s)
      }
      const O=mul([0,y+(i?.001:-.001),z],s)
      for(let j=0;j<n;j++)g.tri(at(j*TAU/n),O,at((j+1)*TAU/n),col,mat,undefined,ao,[0,i?1:-1,0])
    }
  }
  function loop(origin,X,Y,rx,ry,r,col=light,n=fine?22:12){
    const p=[]
    for(let i=0;i<=n;i++){
      const a=i*TAU/n
      p.push([...add(origin,add(mul(X,rx*cos(a)),mul(Y,ry*sin(a)))),r])
    }
    sweep(p,col,high?7:5,1,norm(cross(X,Y)))
  }
  // A volute raised from a folded disk. The furrows wind outwards from
  // the eye rather than being concentric rings or a stack of beads.
  function lock(origin,normal,r,dir=1,col=base,curl=1,ratio=1,scale=1){
    const Z=norm(normal)
    const X=norm(cross(abs(Z[1])>.915?[0,0,-1]:[0,1,0],Z)),Y=cross(Z,X)
    const q=(x,y,z)=>add(origin,add(mul(X,r*x),add(mul(Y,r*ratio*y),mul(Z,r*scale*z))))
    const p=(a,t)=>{
      const d=.824-.663*t*t-.51*t**5,phi=dir*a-TAU*t*1.136+.27
      const crimp=t*(1-t)*(.65*cos(phi)-.18*cos(phi*2))
      return q(t*cos(a),t*sin(a),d+crimp)
    }
    if(!fine){
      grid(col,7,3,(u,v)=>p(u*TAU,.001+v),true,true)
      return
    }
    surface(g,s,carved?M.marble:M.volute,col,high?16:11,high?9:5,(u,v)=>p(u*TAU,.001+v),true,true,1,dir,1)
    const hair=(da,radius,paint,depth)=>{
      const path=[],n=high?19:12
      for(let i=0;i<=n;i++){
        const t=i/n,k=.044+.787*t,a=dir*(TAU*k*1.136-.27+da)
        const v=add(p(a,k),mul(Z,depth*r))
        path.push([...v,r*radius*(.053+sin(PI*pow(t,.7))*.94)])
      }
      sweep(path,paint,high?5:4,1,Z)
    }
    if(curl){
      hair(-.174,.113,col,.039)
    }
  }
  function petal(o,x,y,z,w,h,col){
    const pts=[]
    for(let i=0;i<5;i++){
      const t=i/4
      pts.push([...add(o,add(mul(y,h*t),mul(z,w*.61*sin(PI*t)))),w*(.025+.975*sin(PI*t)),w*(.048+.306*sin(PI*t))])
    }
    sweep(pts,col,high?6:4,1,z)
  }
  function blossom(o,n,r,k=8){
    const x=norm(cross(abs(n[1])>.9?[0,0,1]:[0,1,0],n)),y=cross(n,x)
    bead(...add(o,mul(n,r*.186)),r*.25,r*.25,r*.25,light,6)
    for(let i=0;i<k;i++){
      const a=i*TAU/k
      const v=add(mul(x,cos(a)),mul(y,sin(a)))
      petal(add(o,mul(v,r*.16)),cross(n,v),v,n,r*.278,r*.847,i%2?base:light)
    }
  }
  return {g,s,l,fine,high,gilded,mat,base,light,shadow,dark,burnished,body,sweep,bead,grid,line,loop,lock,blossom}
}


// Centre at the axis of the jaw. The forehead is flattened in front,
// the eyes sit inside recessed orbits, and the mouth is open at both sides.
function mask(o,cub=false){
  const {g,s,l,mat,base:B,light:L,shadow:S,dark:D,burnished:H,body,sweep:f,bead:b,
    grid,line:t,loop,lock,high,fine,gilded}=o
  const A=gilded&&!cub
  const N=high?34:fine?24:15
  // Nape, cheeks and muzzle: the bottom surface turns upwards at both
  // ends, leaving a real gap between the upper and lower rows of teeth.
  body([[-.476,-.121,.065,.039,.039],[-.386,-.062,.405,.305,.371],
    [-.173,-.054,.53,.42,.451],[.106,-.081,.582,.528,.474],
    [.316,-.064,.536,.501,.446],[.466,-.042,.401,.422,.323],
    [.532,-.027,.254,.302,.235],[.554,-.04,.106,.151,.132],[.56,-.04,.005,.008]],B,N,3)
  body([[-.173,.225,.018,.054],[-.154,.31,.196,.351,.17],
    [-.099,.367,.317,.378,.221],[-.014,.353,.406,.359,.293],
    [.071,.319,.457,.321,.292],[.165,.305,.445,.288,.323],
    [.29,.241,.405,.329,.321],[.378,.196,.332,.313,.246],
    [.463,.139,.192,.249,.206],[.481,.111,.005,.006]],B,N,high?4:2,
    (x,y,z,a,v)=>{
      const front=Math.max(0,cos(a)),k=abs(x)
      const orbit=Math.exp(-((k-.221)**2/.021+(y-.118)**2/.006))
      const fold=.027*cos(x*36)*Math.exp(-((y-.29)**2/.016))*pow(front,4)
      return [x,y+.077*(1-v)**3*sin(a)**2,z-orbit*front*.088+fold]
    })
  // The wall of the mouth darkens towards the throat.
  body([[-.345,.365,.077,.131],[-.298,.422,.249,.242,.249],
    [-.201,.376,.311,.234,.137],[-.121,.372,.315,.26,.22],[-.064,.348,.204,.224]],D,N,2,null,.55)
  body([[-.418,.391,.127,.139],[-.368,.45,.259,.208,.354],
    [-.309,.461,.305,.24,.33],[-.274,.464,.279,.235,.32],[-.257,.438,.144,.138]],B,N,2,
    (x,y,z,a)=>[x,y+.073*sin(a)**2-.018*pow(cos(a),6),z])
  if(fine){
    // A curved tongue is visible beyond the incisors.
    f([[0,-.274,.329,.077,.045],[0,-.255,.482,.185,.042],[0,-.235,.548,.17,.04],[0,-.243,.616,.113,.024],[0,-.26,.653,.015,.005]],S,13,3,[0,1,0],.76)
    t([[0,-.219,.488],[0,-.198,.555],[0,-.222,.613]],.007,D)
  }
  for(const v of sides){
    const m=pts=>pts.map(([x,...r])=>[x*v,...r])
    const P=(rows,col,n=high?12:8,st=high?3:2,axis=[0,0,1],shade=1)=>f(m(rows),col,n,st,axis,shade)
    const T=(rows,r,c,n,st)=>t(m(rows),r,c,n,st)
    const O=(x,y,z,...p)=>b(x*v,y,z,...p)
    // Meaty jaw, the cheek plates, their fluted, returning lip.
    P([[.155,-.336,.548,.092],[.277,-.266,.485,.086],[.345,-.168,.355,.092],[.417,-.018,.285,.097],[.395,.153,.286,.099],[.359,.29,.268,.041]],B)
    P([[.404,.046,.28,.07],[.421,.005,.366,.104],[.36,-.034,.514,.081],
       [.289,-.045,.629,.091],[.166,-.047,.676,.089],[.018,-.073,.682,.065]],B)
    P([[.015,-.124,.741,.018],[.149,-.131,.733,.029],[.269,-.125,.662,.027],
      [.356,-.074,.554,.033],[.401,-.035,.421,.031],[.403,-.043,.344,.036],
      [.359,-.143,.374,.033],[.302,-.237,.521,.035],[.237,-.31,.642,.029],
      [.151,-.308,.687,.027],[.002,-.312,.705,.021]],L,8,3)
    if(fine){
      for(let j=0;j<3;j++){
        let d=j*.023
        T([[.032,-.126+d,.753],[.118,-.115+d,.765],[.206,-.09+d,.738],[.281,-.089+d,.694],
           [.348,-.058+d*.74,.596],[.389,-.024+d*.72,.507]],.014,j===1?B:L,high?8:5,3)
        T([[.038,-.115+d,.755],[.167,-.089+d,.752],[.264,-.081+d,.702],[.352,-.052+d,.588]],.005,S)
      }
      for(let j=0;j<4;j++){
        const x=.028+j*.051,d=x*x*.74
        P([[x,-.303,.681-d,.023,.019],[x,-.282,.677-d,.026,.016],[x,-.259,.671-d,.022,.012],[x,-.254,.665-d,.016,.007]],j%2?B:L,7,1)
        if(j<3)P([[x,-.132,.701-d,.027,.022],[x,-.158,.693-d,.025,.023],[x,-.181,.69-d,.017,.012]],S,6,1)
      }
    }
    P([[.18,-.118,.701,.047],[.19,-.155,.703,.034],[.189,-.204,.688,.02],[.179,-.231,.668,.002]],A?H:B,10)
    P([[.233,-.293,.616,.04],[.224,-.25,.626,.031],[.219,-.213,.61,.012],[.221,-.198,.599,.003]],L,8)
    // Model the orbit and the shadow lip first, then the convex eyeball.
    P([[.049,.119,.541,.027],[.127,.121,.553,.081,.052],[.235,.11,.535,.098,.056],
      [.313,.12,.463,.078,.046],[.391,.164,.369,.021]],D,12)
    P([[.075,.091,.541,.019],[.129,.071,.571,.035],[.222,.056,.542,.028],
      [.317,.082,.469,.036],[.366,.143,.418,.008]],B,9)
    O(.231,.101,.544,.108,.069,.065,S,high?18:11)
    if(fine){
      O(.188,.103,.599,.049,.046,.018,D,high?13:8)
      O(.185,.101,.607,.021,.026,.014,B,8)
      T([[.096,.129,.599],[.165,.056,.605],[.226,.043,.572],[.317,.069,.499],[.37,.143,.426]],.008,D,6,3)
      T([[.101,.133,.59],[.164,.151,.608],[.212,.149,.613],[.29,.16,.577],[.349,.209,.49]],.009,S,6,3)
    }
    // Heavy brows on the bronze pair, drooping volutes on inner court casts.
    if(o.ning&&!cub){
      // A broad human-like brow and layered whisker tufts in the
      // Ningshou casts. The nose sits further out than the teeth.
      P([[.059,.169,.574,.058],[.128,.225,.577,.112],[.217,.235,.531,.131],[.314,.211,.492,.079],[.372,.171,.448,.023]],L,12)
      for(const [k,x0,y0,z0] of [[1,.142,.136,.658],[1,.241,.138,.612],[.841,.316,.127,.533]]){
        lock([v*x0,y0,z0],[v*.184,.169,1],.072*k,-v,L,1,.91,.647)
      }
      if(fine)for(let j=0;j<13;j++){
        const u=j/12,X=.078+.265*u
        T([[X,.145+.05*cos(PI*u),.665-.127*u],[X+.052,.212,.67-.166*u],
        [X+.022,.294,.637-.105*u],[X-.027,.338,.513-.065*u]],.0058,j%2?S:B,4,2)
      }
      P([[.008,-.085,.778,.017],[.117,-.051,.804,.036],[.191,-.071,.782,.042],
       [.279,-.056,.723,.038],[.396,.021,.6,.058],[.405,.082,.473,.029]],B,12)
      for(let j=0;j<(fine?5:2);j++){
        const k=j*.021
        T([[.002,-.083-k,.805],[.119,-.057-k,.823],[.213,-.085-k,.799],[.275,-.078-k,.755],
        [.391,-.011-k,.654],[.434,.029-k,.522]],.014,j%2===0?L:S,7,3)
      }
    }else if(A){
      P([[.044,.174,.584,.037],[.123,.217,.575,.05],[.211,.209,.566,.068],
        [.305,.213,.516,.061],[.364,.16,.46,.031]],B)
      lock([v*.149,.223,.566],[v*.15,.27,1],.088,v,L,1,.97,.77)
      lock([v*.264,.188,.531],[v*.44,.16,1],.104,v,B,1,1.1,.87)
    }else{
      P([[.027,.226,.554,.018],[.101,.186,.593,.066,.048],[.177,.171,.588,.061,.058],
        [.263,.216,.554,.09],[.348,.254,.484,.079],[.398,.289,.369,.052]],B,15,4)
      lock([v*.132,.187,.621],[v*.15,0,1],.057,v,B,1,1,.6)
      lock([v*.256,.225,.591],[v*.46,.13,1],.092,v,B,1,.976,.83)
      lock([v*.337,.282,.497],[v*.56,.219,1],.081,v,B,1,.956,.799)
      if(fine)for(let j=0;j<(high?12:5);j++){
        const u=j/(high?11:4)
        const x=.184+.153*u
        T([[x-.018,.144+u*.053,.621-u*.096],[x+.023,.188+u*.049,.649-u*.1],
          [x+.014,.242+u*.032,.602-u*.114],[x-.031,.276+u*.051,.566-u*.088]],.0043,j%3?B:S,4,2)
      }
    }
    // Nostril scroll and recessed opening. No light-coloured mammal sclera.
    O(.131,.022,.716,.082,.075,.074,L,high?18:10)
    O(.087,-.028,.773,.042,.028,.028,D,11,.8)
    T([[.179,.035,.751],[.145,.084,.774],[.087,.079,.764],[.042,.036,.789]],.012,B,7,3)
    P([[.07,-.056,.782,.009],[.044,-.025,.796,.021],[.06,.016,.793,.023],
       [.101,.035,.792,.021],[.137,.009,.779,.022],[.125,-.029,.787,.011]],B,8)
    if(fine)T([[.017,.076,.745],[.087,.119,.688],[.108,.09,.663],[.163,.084,.634],[.209,.069,.625]],.009,S)
    if(!A&&!cub){
      O(.048,.151,.628,.05,.048,.056,B,high?15:8)
      P([[.121,-.363,.547,.059,.047],[.155,-.446,.534,.063,.046],
         [.198,-.466,.523,.059,.041],[.266,-.476,.572,.037],[.335,-.479,.621,.009]],B)
      if(fine)for(let j=-5;j<=5;j++)T([[.128+j*.011,-.375,.59],
        [.163+j*.011,-.447,.573],[.213+j*.01,-.464,.565],[.294+j*.005,-.459,.596]],.004,j%2?B:S)
    }
    if(A){
      lock([v*.318,-.304,.33],[v*.764,-.08,.825],.118,-v,B,1,1,.8)
      P([[.211,-.302,.627,.044],[.299,-.323,.551,.035],[.38,-.265,.407,.061],[.334,-.198,.302,.023]],B)
    }
  }
  f([[0,.151,.562,.043,.048],[0,.073,.657,.104,.082],[0,.03,.736,.102,.07],[0,-.024,.771,.07,.056],[0,-.061,.775,.023,.026]],B,high?20:13,3)
  if(fine)t([[0,-.107,.741],[0,-.078,.77],[0,-.047,.802],[0,-.02,.817]],.007,S)
  if(o.ning&&!cub){
    // The almost flat, folded ear shows a wide, abraded face. Use a
    // closed sheet with a separate rolled rim, front and back.
    for(const v of sides){
      const pt=(u,w,z)=>{
        const spread=(.076+.09*sin(PI*w)**.55)
        const x=.314+.292*w+.782*spread*u
        const y=.478-.212*w-.087*w*w-.084*u-.048*u*u
        return [v*x,y,.299+.082*w-.055*u+.019*Math.sin(w*PI)+z]
      }
      const strips=fine?11:6
      grid(L,strips,strips,(u,w)=>pt(u*2-1,w,.021),false,v<0)
      grid(B,strips,strips,(u,w)=>pt(u*2-1,w,-.027),false,v>0)
      for(let k of sides)t(Array.from({length:strips+1},(_,j)=>pt(k,j/strips,0)),.026,H,7,1,.831)
      const end=Array.from({length:strips+1},(_,j)=>pt(2*j/strips-1,1,0))
      t(end,.029,L,7,1,.906)
      if(fine)for(let i=0;i<4;i++)
        t(Array.from({length:9},(_,j)=>pt(-.9+i*.038,j/9,.027)),.0037,i%2?S:B,5,2)
    }
    return
  }
  // Folded ears are two-sided swept lobes with a recessed flute.
  for(const v of sides){
    const p=A?
      [[.28,.41,.238,.04],[.36,.47,.284,.09,.064],[.449,.435,.331,.117,.05],
        [.515,.335,.354,.126,.055],[.575,.251,.372,.103,.048],[.649,.214,.389,.013]]:
      [[.376,.079,.182,.044],[.456,.153,.214,.087,.056],[.478,.279,.312,.099,.067],
        [.48,.37,.352,.074,.05],[.491,.471,.373,.035,.023],[.492,.502,.394,.002]]
    f(p.map(([x,...a])=>[v*x,...a]),B,high?16:10,3)
    if(fine){
      const path=p.map(([x,y,z,r])=>[x*v,y,z+r*.409])
      t(path,.019,L,8)
      t(path.map(([x,y,z],j)=>[x+v*.035*sin(PI*j/5),y,z+.003]),.012,S)
      if(A)for(let j=0;j<3;j++)t(path.map(([x,y,z],k)=>[x-v*(.025+j*.029)*sin(PI*k/5),y,z+.013]),.006,j===2?L:S)
    }
  }
}

function mane(o,cub=false){
  const {grid,lock,line,fine,high,base:B,light:L,shadow:S,gilded}=o
  // Seat the locks on the actual asymmetric skull. Each centre follows
  // a matching section of the nape, so even the crown meets the brow.
  const rows=[
    [-.402,-.059,.398,.328,.37,-.45,11,1.09],
    [-.264,-.043,.496,.381,.443,-.29,14,1.12],
    [-.094,-.069,.551,.477,.461,-.03,16,1.14],
    [ .078,-.081,.573,.518,.466,.19,17,1.16],
    [ .231,-.066,.558,.517,.463,.37,16,1.07],
    [ .358,-.048,.499,.49,.418,.52,14,.762],
    [ .461,-.038,.407,.427,.327,.71,11,.295],
    [ .538,-.035,.221,.283,.193,.876,7,.01],
    [ .557,-.032,.029,.04,.013,.997,1,0]
  ]
  for(let j=0;j<rows.length;j+=fine&&!cub?1:2){
    const [y,Z,W,D,F,e,n0,limit]=rows[j]
    const N=Math.max(1,Math.round(n0*(fine&&!cub?1:.732)))
    for(let k=0;k<N;k++){
      const a=TAU*(k+(j%2?.475:.064))/N+.029*cos(3.214*k+1.65*j)
      const u=Math.min(a,TAU-a)
      if(u<limit-.033||o.ning&&j>3&&u<.944&&j<8)continue
      const w=sqrt(1-e*e),c=cos(a)
      const normal=norm([w*sin(a),e,w*c])
      const point=[W*sin(a),y+.006*cos(k*7.5+j*3),Z+c*(c<0?F:D)]
      const r=(.135+.012*cos(4.2*k+j*1.9))*(cub?1.61:fine?1:1.44)*(j<5?1:.91)
      lock(point,normal,r,k<N/2?-1:1,B,high||u<1.9,.923,j<6?.835:.756)
    }
  }
  for(let v of sides){
    const count=cub?4:gilded?5:6
    for(let j=0;j<count;j++){
      const u=j/(count-1)
      const y=-.284+.553*u,x=.437+.081*sin(PI*u),z=.222+.081*(1-u)
      const normal=[v*.731,-.257+.54*u,.713]
      const r=(.087-.011*u)*(cub?1.17:1)
      lock([v*x,y,z],normal,r,v,B,1,1.045,.953)
      if(fine){
        for(let h=0;h<(high?6:2);h++){
          const k=(h-2)*.009
          line([[v*(x+.058),y+.021+k,z+.004],
             [v*(x+.03),y+.007+k,z+.064],[v*(x-.02),y+.009+k,z+.116],
             [v*(x-.114),y-.082+k,z+.178]],.005,h%2?B:S,4,2)
        }
      }
    }
  }
}
function paws(o,v,x,y,z,scale=1,raised=false){
  const {g,s,high,fine,mat,base:B,light:L,shadow:S,dark:D,gilded,bead:b,sweep:f,line:t}=o
  // The large toe sits medially. Each digit has an arched knuckle, a
  // split cuticle, and a receding, faceted point. No spheres on stalks.
  const d=scale
  b(x,y+.147*d,z-.079*d,.218*d,.151*d,.214*d,B,fine?13:7)
  for(let j=0;j<4;j++){
    const u=j-1.5,r=(.065-.008*(abs(u)-.5))*d,X=x+u*v*.116*d
    const Z=z+(.011-.024*u*u)*d,Y=y+(.091+.013*(1.5-abs(u)))*d
    f([[x+u*v*.079*d,Y+.068*d,Z-.169*d,r*1.14,r*1.22],
       [X,Y+.051*d,Z-.012*d,r*1.152,r*1.49],
       [X,Y+.051*d,Z+.061*d,r*1.061,r*1.299],
       [X,Y-.002*d,Z+.112*d,r*.752,r*.841],
       [X,Y-.053*d,Z+.091*d,r*.483,r*.335]],B,fine?12:7,fine?3:1,[0,1,0])
    const q=(a,h,z,r)=>[X+a*v*d,Y+h*d,Z+z*d,r*d]
    const k=(raised?.085:.081)*(gilded?1.31:1)
    f([q(0,.095,.074,.041),q(.004,.047,.12,.057),q(.005,-.005,.146,.038),
      q(-.001,-k*.667,.166,.02),q(-.017,-k,.166,.0009)],gilded?L:B,high?11:6,2)
    if(fine){
      t([q(-.053,.022,.116,.005),q(-.031,.067,.111,.007),q(0,.086,.115,.008),
        q(.039,.079,.109,.008),q(.053,.034,.11,.002)],.007,L)
      if(high){
        t([q(-.03,.063,.133,.002),q(-.013,.02,.166,.005),q(-.01,-k*.61,.186,.002),q(-.014,-k*.861,.175,.001)],.004,L)
        t([q(-.061,.107,.023,.006),q(-.058,.092,.071,.007),q(-.054,.029,.105,.002)],.006,S)
      }
    }
  }
}
function physique(o,side){
  const {g,s,l,mat,base:B,light:L,shadow:S,dark:D,body,sweep:f,bead:b,grid,line:t,lock,high,fine,gilded:A}=o
  body([[-.024,-.452,.097,.161],[-.019,-.464,.482,.41,.498],[.157,-.402,.575,.531,.653],
    [.422,-.339,.599,.646,.762],[.59,-.247,.53,.747,.829],
    [.74,-.201,.513,.903,.791],[.947,-.04,.605,.865,.847],
    [1.152,.024,.681,.845,.815],[1.351,.033,.666,.782,.741],
    [1.436,.006,.579,.676,.631],[1.565,-.029,.464,.56,.514],[1.616,.0,.11,.184]],B,high?40:fine?26:13,fine?3:1,
    (x,y,z,a,u)=>[x,y,z-.017*pow(cos(a),16)*sin(PI*u)])
  for(let v of sides){
    const P=(rows,col,n=high?16:fine?12:7,m=high?3:fine?2:1,axis=[0,0,1],ao=1)=>f(rows.map(([x,...q])=>[v*x,...q]),col,n,m,axis,ao)
    // Folded haunch and the long curved hock are separate from the toes.
    P([[.407,.072,-.598,.125,.276],[.476,.116,-.646,.24,.379],
      [.501,.274,-.716,.268,.435],[.546,.467,-.566,.265,.391],
      [.578,.615,-.385,.268,.303],[.499,.811,-.345,.218,.253],
      [.436,.936,-.436,.12,.159],[.384,.962,-.526,.031,.044]],B,high?22:14)
    P([[.532,.192,-.771,.201,.136],[.611,.179,-.507,.15,.136],[.68,.117,-.297,.15,.107],[.664,.095,-.185,.098,.066]],B,11,2,[0,1,0])
    paws(o,v,v*.667,.01,-.161,.779)
    if(fine&&!o.study){
      for(let j=0;j<3;j++){
        const x=.744+.031*j,y=.259+.178*j,z=-.711+.167*j
        lock([v*x,y,z],[v*.98,.062,-.337],.113-.016*j,-v,B,1,1.21,.874)
        t([[v*(x-.129),y-.136,z+.352],[v*(x+.02),y-.049,z+.219],[v*(x+.042),y,z+.069]],.028,B)
      }
    }
    const raised=v===-side
    const x=raised?.446:.576,z=raised?.866:.773
    const lift=raised?(side>0?.406:.361):-.018
    if(raised)P([[.41,1.316,.341,.116,.192],[.531,1.199,.361,.208,.253],
      [.546,1.016,.358,.182,.193],[.564,.854,.418,.151,.178],[.552,.779,.556,.207,.212],
      [.528,.692,.67,.189,.19],[.456,.556,.79,.159,.137],[x,lift+.136,z+.02,.112,.09]],B,high?22:13)
    else P([[.425,1.367,.303,.097,.104],[.534,1.234,.31,.222,.256],
      [.556,1.056,.302,.182,.217],[.573,.841,.411,.155,.174],[.576,.694,.458,.183,.207],
      [.573,.527,.549,.178,.22],[.567,.32,.641,.151,.174],[x,.184,z,.161,.151],[x,.123,z+.082,.096,.11]],B,high?22:13)
    paws(o,v,x*v,lift,z+.119,1,raised)
    if(fine){
      lock([v*.673,raised?.836:.715,raised?.431:.349],[v,.11,0],.077,v,B,1,1.09,.82)
      if(A&&!o.study){
        // Articulated plate pattern on the gilt lower legs.
        const arm=raised?
          [[.554,.924,.358,.132,.19],[.549,.781,.528,.157,.208],[.515,.671,.694,.158,.188],[.46,.574,.805,.145,.118]]:
          [[.57,.824,.414,.128,.175],[.576,.657,.474,.141,.211],[.573,.528,.549,.129,.213],[.567,.314,.647,.109,.172]]
        const P=(u,k,p=0)=>{
          const [X,y,z,w,d]=cat(arm,u)
          return [v*(X+w*k),y,z+(d+.017+p)*sqrt(1-.535*k*k)]
        }
        surface(g,s,mat,B,9,14,(k,u)=>P(u,k*2-1,.002+.006*sin(7*PI*u)),false,v===1)
        for(let j=0;j<8;j++){
          let y=j/7
          t([-1,-.63,0,.63,1].map(k=>P(y,k,.004)),.0085,S)
          t([-1,-.63,0,.63,1].map(k=>P(y+.009,k,.008)),.0066,L)
        }
        for(let a of sides)t([0,.13,.5,.9,1].map(y=>P(y,a,.004)),.01,L)
      }else if(!o.study){
        for(let j=0;j<2;j++){
          const u=raised?.636:.357,k=raised?.94:.788
          t([[v*(x+.025),u+.086,k-.02],[v*(x-.036),u+.105,k-.026],
            [v*(x-.043),u+.057,k-.001],[v*(x+.016),u+.051,k+.008],
            [v*(x+.025),u+.074,k]],.005,j?B:L,4)
        }
      }
    }
  }
  // Flattened tail, knotted and combed over the rump.
  f([[.109,.261,-.911,.06],[.127,.436,-1.078,.134,.058],
    [.194,.655,-1.031,.148,.065],[.209,.928,-.882,.156,.079],[.117,1.123,-.815,.133,.073],
    [-.112,1.204,-.757,.169,.068],[-.176,1.31,-.646,.121,.044],[-.294,1.301,-.512,.008]],B,12,3)
  if(fine)for(let j=-5;j<=5;j++){
    const a=j*.024
    t([[.12+a,.364,-1.114],[.179+a,.641,-1.096],[.205+a,.928,-.961],
      [.114+a,1.123,-.888],[a-.093,1.221,-.825],[-.232,1.33,-.591]],.008,j%2?L:S)
  }
}


function collar(o){
 const {g,s,base:B,shadow:S,dark:D,light:L,burnished:H,mat,gilded:A,bead:b,sweep:f,line:t,loop,lock,blossom,high,fine}=o
 const band=(a,q,d=0)=>{
   const c=cos(a),w=sin(a),out=Math.acos(clamp(c,-1,1))
   const rear=Math.max(-c,0),h=A?.062:.099,cy=1.355-.143*c-.086*rear
   const width=.682+.013*w*w-.035*q-.081*rear+d+.096*Math.exp(-(((out-1.09)/.338)**2))*(1-q)*.5
   return [w*width,cy+q*h,.025+c*(.831-.043*q-.143*rear+d)]
 }
 const n=high?72:fine?42:22
 // The lower bevel rolls into the shoulder on all four sides.
 const path=[[-.96,-.112],[-1,-.01],[-.94,.013],[-.59,.023],[.44,.019],[.95,.01],[1,-.004],[.91,-.079]]
 for(let j=0;j<path.length-1;j++){
   const [u,d]=path[j],[v,e]=path[j+1]
   if(j>=2&&j<=4)continue
   surface(g,s,mat,j===0||j===6?S:B,n,1,(a,b)=>band(a*TAU,b?v:u,b?e:d),true,false,.932)
 }
 surface(g,s,A?M.sunflower:M.guardBand,L,n,4,(u,v)=>band(u*TAU,v*1.89-.944,.013+.012*sin(v*PI)),true,false,1,13)
 for(let k of sides){
   t(Array.from({length:n+1},(_,i)=>band(i*TAU,k,.022)),.012,L,6,1,1)
   t(Array.from({length:n+1},(_,i)=>band(i*TAU,k*.9,.025)),.005,S,4,1,1)
 }
 if(fine)for(let j=0;j<21;j++){
    if(j===10&&!A)continue
    const a=(j-10)*.211,nn=norm([sin(a),.35,cos(a)]),c=band(a,0,.028)
    if(A||j%2){
      blossom(c,nn,A?.042:.067,A?6:10)
      if(!A&&high)blossom(add(c,mul(nn,.013)),nn,.044,8)
    }
    else{
      for(let v of sides)for(let i=0;i<3;i++)t([
        band(a,-.58*v,.026),band(a+.066*v,(i-1)*.25,.035),band(a+.081*v,(i-1)*.46+.146*v,.027),
        band(a+.056*v,.57*v,.04),band(a+.018*v,.54*v,.038)],.008,i===1?B:L)
    }
 }
 // Side rings and the tassels under them.
 for(let v of sides){
   const a=v*1.134,p=band(a,.111,.067)
   const X=[cos(a),0,-sin(a)],Y=[0,.859,-.518]
   if(fine){
     loop(p,X,Y,.074,.084,.0165,S)
     b(...add(p,[0,.071,0]),.039,.024,.031,B,8)
     const q=add(p,[.048*v,-.069,.031])
     loop(q,X,[0,1,0],.036,.06,.013,L,13)
     for(let j=0;j<2;j++)b(q[0]+.025*v,q[1]-.047-j*.031,q[2],.082+j*.008,.039,.087,j?L:B)
     const x=q[0]+.025*v,y=q[1]-.081,z=q[2]
     f([[x,y,z,.056],[x+.027*v,y-.069,z,.123],[x+.034*v,y-.158,z,.08],[x+.018*v,y-.224,z,.009]],B,12,3)
     for(let j=0;j<(high?25:12);j++){
       const a=TAU*j/(high?25:12),w=sin(a),h=cos(a)
       t([[x+.079*w,y-.016,z+.08*h],[x+.025*v+.122*w,y-.084,z+.115*h],
         [x+.037*v+.088*w,y-.146,z+.091*h],[x+.018*v+.017*w,y-.219,z+.024*h]],.005,j%2?B:S)
     }
   }
 }
 const bell=(x,y,z,w,drop=false)=>{
   const path=drop?[[-.164,.003],[-.111,.041],[-.041,.089],[.004,.095],[.051,.087],[.069,.036],[.091,.026],[.101,.01]]:
     [[-.116,.019],[-.102,.058],[-.077,.09],[-.047,.1],[-.009,.106],[0,.111],[.013,.111],[.014,.104],[.053,.093],[.086,.066],[.099,.035],[.115,.019]]
   g.lathe(x*s,y*s,z*s,path.map(([a,b])=>[w*a*s,w*b*s]),B,mat,high?28:fine?18:9)
   if(!fine)return
   if(!drop){
     loop([x,y-.012,z],[1,0,0],[0,0,1],.107*w,.107*w,.006*w,L,22)
     loop([x,y-.033*w,z+.103*w],[1,0,0],[0,1,0],.019*w,.012*w,.005*w,S,12)
     t([[x,y-.035*w,z+.105*w],[x,y-.063*w,z+.105*w],[x,y-.115*w,z+.037*w]],.007*w,D)
   }
   for(let j=0;j<10;j++){
     const a=TAU*j/10,u=sin(a),v=cos(a),Q=(h,d)=>[x+w*u*d,y+h*w,z+w*v*d]
     t([Q(.092,.05),Q(.069,.081),Q(.04,.103),Q(.015,.106)],.005,B)
     if(drop)t([Q(.012,.096),Q(-.056,.086),Q(-.125,.037),Q(-.16,.006)],.005,S)
     if(high)b(...Q(.044,.099),.012*w,.009*w,.012*w,L,6)
   }
 }
 if(A){
   for(let i of [-1,0,1]){
     const [x,y,z]=band(i*.34,-.85,.045)
     if(fine)loop([x,y-.046,z],[1,0,0],[0,1,0],.026,.046,.011,B)
     bell(x,y-.166,z+.022,i?.88:1.09,true)
   }
 }else{
   // A dragon-mask clasp with whiskers, fangs and a single hollow bell.
   g.box(0,1.093*s,.9*s,.176*s,.194*s,.076*s,S,mat)
   if(fine){
     b(0,1.219,.943,.094,.072,.047,L,11)
     for(let v of sides){
       lock([v*.076,1.255,.932],[v*.357,0,1],.045,v,B,1,.87)
       t([[.018*v,1.264,.965],[.059*v,1.315,.946],[.109*v,1.329,.934],[.141*v,1.351,.896]],.017,B)
       b(.054*v,1.249,.985,.025,.018,.016,S,10)
       b(.052*v,1.249,.994,.012,.013,.011,H,7)
       for(let j=0;j<3;j++){
          const y=1.221+j*.031
          t([[v*.047,y,.978],[.129*v,y+.032,.954],[.181*v,y+.002,.923],[.221*v,y-.025,.89]],.013,j===1?L:B)
       }
       f([[v*.038,1.178,.98,.013],[v*.039,1.133,.977,.004]],L,7)
     }
     b(0,1.203,.986,.048,.034,.025,B,11)
     t([[-.068,1.156,.963],[0,1.147,.981],[.068,1.156,.963]],.013,L)
     loop([0,1.102,.967],[1,0,0],[0,1,0],.034,.049,.012,L,12)
   }
   bell(0,.996,.925,1.147)
 }
}


function cub(o){
 const {g,s,fine,high,base:B,light:L,shadow:S,line:t,bead:b,sweep:f,gilded:A}=o
 const x=.448
 f([[x,.143,.487,.021],[x,.142,.554,.106,.132],[x,.158,.697,.157,.152],
    [x,.15,.786,.149,.159],[x,.189,.931,.141,.15],[x,.167,1.049,.134,.117],[x,.139,1.082,.023]],B,14,3,[0,1,0])
 for(let v of sides){
   const Q=(w,y,z,r)=>[x+w*v,y,z,r]
   f([Q(.079,.101,.579,.054),Q(.157,.142,.625,.069),Q(.16,.242,.694,.056),Q(.119,.258,.776,.051)],B,8,3)
   f([Q(.076,.154,.913,.068),Q(.144,.168,.908,.049),Q(.169,.265,.948,.046),
     Q(.161,.367,.957,.053),Q(.127,.411,.988,.042)],B,9,3)
   if(fine)for(let j=-1;j<=1;j++){
     f([Q(.171+j*.027,.357,.959,.019),Q(.145+j*.026,.405,.988,.02),Q(.112+j*.025,.425,1.008,.009)],L,6)
     f([Q(.156+j*.022,.234,.729,.018),Q(.103+j*.024,.281,.782,.018),Q(.091+j*.023,.263,.803,.003)],L,6)
   }
   t([Q(.072,.201,.55),Q(.084,.219,.508),Q(.065,.279,.478),Q(.032,.268,.491)],.013,L)
 }
 // The little lion rests on its nape. Tilt the muzzle out from
 // under the adult claws. Under the chin are paired curly locks.
 g.at((x-.023)*s,.183*s,1.107*s,.867,()=>tip(g,.974,()=>{
   const h=clay(g,s*.287,high?2:1,A)
   mask(h,true)
   if(fine){
     mane(h,true)
     for(let v of sides){
       h.lock([v*.174,-.361,.352],[v*.589,-.66,.479],.103,v,B,1,.83,.73)
       for(let j=0;j<4;j++){
         const a=j*.029+.022
         h.line([[v*a,-.356,.627],[v*1.15*a,-.417,.558],[v*(a+.09),-.407,.397],[v*(a+.131),-.349,.302]],.012,j%2?B:S)
       }
     }
   }
 }))
 if(fine){
   for(let k of sides)o.loop([x,.178,.89+k*.019],[1,0,0],[0,1,0],.152,.143,.008,L,18)
   if(high)for(let i=0;i<8;i++){
     const a=i*TAU/8
     o.blossom([x+cos(a)*.152,.178+sin(a)*.146,.89],[cos(a),sin(a),0],.019,6)
   }
   for(let v of sides)for(let j=0;j<6;j++){
     const a=v*j*.22
     t([[x+.133*sin(a),.126,.546],[x+.153*sin(a),.188,.522],[x+.161*sin(a),.201,.471],[x+.161*sin(a),.161,.431]],.009,j%2?L:S)
   }
 }
}
function ball(o){
 const {g,s,fine,high,base:B,light:L,shadow:S,line:t,bead:b,loop,lock,blossom,mat}=o
 const x=-.446,y=.24,z=.941,R=.245,n=high?32:fine?20:11
 const p=(a,b,r)=>[x+sin(a)*cos(b)*r,y+sin(b)*r,z+cos(a)*cos(b)*r]
 surface(g,s,M.flowerBall,B,n,Math.floor(.694*n),(u,v)=>p(u*TAU,(v-.5)*3.14,R),true,false,1,4,2)
 if(!fine)return
 // Hexagonal cells lie tangent to the sphere. Adjacent ranks are staggered.
 for(let row=-3;row<=3;row++){
   const a=row*.313,N=Math.round(17*cos(a))
   for(let i=0;i<N;i++){
     const q=TAU*(i+(row%2)*.5)/N
     if(cos(q)<-.64&&!high)continue
     const c=p(q,a,.246),Z=norm(sub(c,[x,y,z])),X=[cos(q),0,-sin(q)],Y=cross(Z,X)
     const slot=(r,k,d=0)=>add(c,add(mul(Z,d),add(mul(X,r*sin(k)),mul(Y,r*cos(k)))))
     t(Array.from({length:7},(_,i)=>slot(.048,i*TAU/6,-.004)),.0045,L,4,1,1)
     if(high){
       loop(c,X,Y,.025,.025,.004,S,8)
       const top=add(c,mul(Z,.006))
       b(...top,.011,.011,.011,L,6)
     }
   }
 }
 for(let v of sides){
   lock([x+v*.233,y-.073,z],[v,-.3,0],.067,v,L,1,.965,.84)
   for(let j=-3;j<=3;j++)t([[x+v*.219,.196,z+j*.004],[x+v*.26,.15,z+j*.012],
       [x+v*.237,.052,z+j*.016],[x+v*.285,.013,z+j*.021],[x+v*.342,.032,z+j*.024]],.009,j%2?S:L)
 }
}
function bronzeSeat(o){
 const {g,s,l,mat,base:B,shadow:S,dark:D,light:L,high,fine,sweep:f,bead:b,line:t,blossom}=o
 // The cast plinth under the tall Taihe pair. Recessed openwork faces,
 // ornamental rails, square corner stiles and the corner of the woven pad.
 const box=(x,y,z,w,h,d,col=B,m=mat,uv=0)=>g.box(x*s,y*s,z*s,w*s,h*s,d*s,col,m,uv*s)
 box(0,0,0,2.158,.123,2.464,S)
 box(0,.108,0,2.052,.481,2.374,D)
 box(0,.564,0,2.153,.093,2.469,B,M.guardBand,.214)
 box(0,.645,0,2.157,.044,2.558,B,M.guardSilk,.23)
 for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
   const w=i%2?2.418:2.1,z=i%2?1.043:1.197
   const q=(x,y,d)=>[x*s,y*s,(z+d)*s]
   const half=.5*w-.194
   if(!l&&!o.study)return
   if(o.study){seatFiligree(g,w,z,s);return}
   for(let v of sides){
     box(v*(w*.5-.088),.122,z,.177,.452,.066,L,M.guardBand,.223)
     for(let j=0;j<3;j++)if(fine)blossom([v*(.5*w-.088),.211+.131*j,z+.041],[0,0,1],.047,7)
   }
   g.quad(q(-half,.513,-.002),q(half,.513,-.002),q(half,.194,-.002),q(-half,.194,-.002),B,M.guardBand,[0,0,3.37,1],.745,[0,0,1])
   for(let y of [.135,.49]){
     box(0,y,z,w-.376,.081,.067,B,M.guardBand,.156)
     box(0,y+.055,z+.035,w-.355,.015,.018,L)
   }
   if(fine){
     const count=i%2?18:15
     for(let j=0;j<count;j++){
       const x=half*((j+.5)/count*2-1)
       b(x,.465,z+.002,.053,.048,.03,B,7)
       if(high)t([[x-.043,.46,z+.017],[x,.438,z+.036],[x+.042,.462,z+.017]],.006,L)
     }
     for(let j=0;j<6;j++){
       const x=half*((j+.5)/6*2-1)
       o.lock([x,.305,z-.015],[0,0,1],.084,j%2?1:-1,B,1,1,.51)
     }
   }
   // Folded triangular silk corner overhanging the seat.
   const X=.423,A=q(-X,.679,.048),C1=q(X,.679,.048),Q=q(0,.267,.108)
   g.tri(A,C1,Q,L,M.guardSilk,[0,0,3.4,0,1.7,1.7],1,[0,.088,1])
   for(let v of sides){
     const path=[[v*X,.678,z+.052],[v*.222,.476,z+.083],[0,.268,z+.106]]
     t(path,.014,L,5,1,1)
     t(path.map(([x,y,z])=>[x*.823,y+.059,z+.006]),.007,S)
     t(path.map(([x,y,z])=>[x*.76,y+.086,z+.008]),.007,L)
   }
   if(fine)blossom([0,.537,z+.086],[0,0,1],.069)
 })
}
function stoneSeat(g,s,l,short){
 const X=short?1.108:1.231,Z=short?1.28:1.434,h=short?.716:1.35
 const slab=0xd7ccb7
 const rows=short?[[0,.151,1],[.146,.235,.962],[.375,.23,.9],[.59,.126,.974]]:
  [[0,.142,1],[.137,.087,.976],[.219,.133,.94],[.344,.094,.908],[.425,.327,.88],[.746,.077,.906],
   [.816,.168,.922],[.981,.081,.947],[1.057,.12,.971],[1.17,.18,1]]
 for(const [y,H,a] of rows)g.box(0,y*s,0,X*a*2*s,H*s,Z*a*2*s,slab,M.marble,2.865*s)
 for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
   const w=i%2?Z:X,z=i%2?X:Z
   const strip=(t,a,b,m,U,c=slab)=>{
     const q=(x,y)=>[x*s*w*t,y*s,z*t*s]
     g.quad(q(-1,b),q(1,b),q(1,a),q(-1,a),c,m,[0,0,U,1],1,[0,0,1])
   }
   if(short){
     strip(.967,.164,.374,M.carving,4)
     strip(.909,.388,.58,M.carving,6,0xe9dfcd)
     if(l>1)for(let j=0;j<13;j++){
       const x=(j-6)*w*.142*s
       g.oval(x,.639*s,z*.979*s,.046*s,.042*s,.041*s,C.stone,M.marble,7)
     }
   }else{
     strip(.887,.431,.734,M.carving,3)
     strip(.942,.225,.339,M.carving,6,0xcebc9f)
     strip(.979,1.055,1.171,M.carving,5)
     strip(1.005,1.183,1.336,M.carving,6)
   }
   if(!l||short)return
   const count=2*Math.round(w/.164)+1
   for(let j=0;j<count;j++){
      const x=w*.924*((j+.5)/count*2-1)
      g.oval(s*x,s*.905,s*z*.921,s*.076,s*.077,s*.08,0xddd5c5,M.marble,l>1?8:5)
      if(l>1)g.oval(s*x,s*.907,s*(z*.921+.061),s*.044,s*.056,s*.028,slab,M.marble,7)
   }
 })
 return h
}


function distant(g,s,side,a,gilded){
  const {body,base:B,shadow:S,bead:b,sweep:f}=clay(g,s,0,gilded)
  body([[0,-.416,.586,.61],[.44,-.25,.686,.789],[1.102,.015,.615,.787],[1.473,.031,.478,.489],[1.552,0,.146,.151]],B,8,1)
  for(let v of sides){
    const y=v===-side?.5:.08
    f([[v*.437,1.196,.31,.237],[v*.576,.794,.428,.186],[v*.526,y+.107,.803,.166],[v*.531,y,.972,.11]],B,6,1)
  }
  b(-side*.46,.23,.91,.234,.238,.277,B,6)
  g.at(0,s*1.774,s*.258,a,()=>{
    b(0,0,-.08,.634,.626,.597,S,8)
    b(0,.055,.33,.459,.41,.411,B,7)
    b(0,-.224,.507,.312,.139,.222,S,6)
  })
}
export function guardian(g,l,side,s,gilded=false,style='palace'){
 const study=style==='mind',short=gilded,stiff=style==='court'||study,seat=stoneSeat(g,s,l,short)
 const headYaw=side*(study?.025:gilded?.132:.258)
 const dais=!short||stiff
 if(dais)g.at(0,seat*s,0,0,()=>bronzeSeat({...clay(g,s,l,gilded),study}))
 else{
   g.box(0,seat*s,0,2.127*s,.047*s,2.479*s,0x836643,M.gilded)
   g.box(0,(seat+.042)*s,0,2.15*s,.022*s,2.485*s,0xc28d43,M.guardSilk,.216*s)
 }
 g.at(0,(seat+(dais?.689:.064))*s,0,0,()=>{
    if(!l){distant(g,s,side,headYaw,gilded);return}
    const o={...clay(g,s,l,gilded),study}
    physique(o,side)
    if(side===1){if(study)wovenBall(o);else ball(o)}else cub(o)
    if(study)smallCollar(o)
    else collar(stiff?{...o,gilded:false}:o)
    g.at(0,s*(study?1.832:gilded?1.753:1.756),s*(study?.33:.279),headYaw,()=>tip(g,study?.024:gilded?-.072:-.078,()=>{
      if(study){smallHead(o);return}
      const h=stiff?{...o,gilded:false}:style==='ning'?{...o,ning:true}:o
      mask(h)
      mane(h)
    }))
 })
}
export function lion(g,x,y,z,side=1,s=1,gilded=false,style='palace'){
 const offset=s*((gilded?.716:1.35)+(gilded&&!['court','mind'].includes(style)?.064:.689))
 const center=offset+s*.542
 g.piece((gilded?'鎏金':'青铜')+(side===1?'雄狮':'雌狮'),x,y+center,z,2.96*s,0,(m,l)=>{
   m.at(0,-center,0,0,()=>guardian(m,l,side,s,gilded,style))
 },s*1.815,1.6)
 g.pieces.at(-1).guardian={s,side,gilded,style,foot:-s*.542}
}

// Gate guardians at Tianyimen and Ciningmen. Both are cast in bronze,
// with a flame-like crest. The Xiezhi has claws and a single horn. The
// Qilin has paired antlers, a projecting jaw, long legs and split hooves.
function talismanSeat(g,l,s,k){
 const clayColour=0xebe1d1,edge=0xcdbda9
 const X=k?.769:.837,Z=k?.997:1.052
 const h=k?.279:.688
 const bands=[[0,.105,1],[.101,.186,.944],[.183,.309,.902],[.303,.562,.811],[.56,.654,.871],[.651,.722,.91],[.72,.808,.968],[.803,1,1]]
 for(const [a,b,w] of l?bands:[[0,1,.985]])g.box(0,s*a*h,0,X*w*2*s,(b-a)*h*s,Z*w*2*s,a<.56?edge:clayColour,M.marble,1.42*s)
 if(l)for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   const x=j%2?Z:X,z=j%2?X:Z
   const strip=(a,b,w,y,m,n)=>{
      const p=(u,v)=>[s*x*w*u,s*h*v,s*z*y]
      g.quad(p(-1,b),p(1,b),p(1,a),p(-1,a),edge,m,[0,0,n,1],1,[0,0,1])
   }
   strip(.82,.984,.989,1.006,M.carving,6)
   strip(.318,.531,.796,.819,M.carving,4)
   const N=Math.round(14*x)
   for(let i=0;i<N;i++){
     const u=(i/(N-1)*2-1)*x*.876
     g.oval(s*u,s*h*.71,s*z*.933,.073*s,.062*s,.055*s,clayColour,M.marble,l===3?11:7)
     if(l>1){
       g.oval(s*u,s*h*.243,s*z*.889,.066*s,.048*s,.061*s,edge,M.marble,7)
       g.rod([(u-.036)*s,h*.724*s,z*.986*s],[u*s,h*.684*s,z*.992*s],.008*s,edge,M.marble,5)
     }
   }
 })
 if(l){
   const p=(a,b,V)=>[X*s*a,s*h+.003,Z*s*b]
   g.quad(p(-.95,-.95),p(.95,-.95),p(.95,.95),p(-.95,.95),0xe1ddcf,M.marble,[0,0,1.028,1.121],1,[0,1,0])
 }
 return s*h
}
function chimera(o,k,side){
 const {g,s,fine,high,l,sweep:f,bead:b,loop,body,line:t,grid,lock}=o
 const B=k?0x866341:0x786443,S=k?0x574634:0x383630,D=0x201c19,L=k?0xbd9a5f:0xa6926a
 const N=high?36:fine?25:14
 const h=k?.194:.081
 const torso=[
  [-h+.023,-.398,.146,.331,.212],[.076-h*.91,-.267,.249,.434,.396],[.19-h*.69,-.196,.318,.619,.483],
  [.398-h*.49,-.11,.335,.662,.518],[.617,-.032,.419,.645,.489],[.871,.092,.39,.518,.518],
  [1.057,.177,.318,.377,.374],[1.134,.194,.19,.275,.254],[1.181,.224,.09,.102,.148]]
 // Overlapping belly plates travel around the ribcage, narrowing at
 // the breastbone. The edge of each scale has its own rolled lip.
 body(torso.map(([y,...v])=>[y+h,...v]),S,N,high?4:2)
 const breast=(a,u,r=.001)=>{
   const [y,z,w,d,c]=cat(torso,u)
   return [(w+r)*sin(a),y+h,z+((cos(a)>0?d:c)+r)*cos(a)]
 }
 const fish=(X,Y,i,j,p,w,h,width=.003)=>{
   const odd=i%2?.5:0
   const pt=(u,v,r=.0031)=>p(X+(j+u+odd)*w,Y+(i+v)*h,r)
   const row=[pt(-.56,.75),pt(-.4,.362),pt(0,.095),pt(.4,.361),pt(.56,.75)]
   t(row,width,k?L:S,4,1,.7)
   if(!k||high)t([pt(-.48,.724,.005),pt(-.33,.424,.005),pt(0,.152,.005),pt(.33,.424,.005),pt(.48,.724,.005)],width*.72,k?0x745435:L,4,1,.4)
 }
 if(l){
   if(!k)for(let i=0;i<9;i++){
     const u=.173+i*.074,a=.578+.278*sin(i*.43)
     const points=Array.from({length:15},(_,j)=>breast(a*(j/7-1),u+.019*(j/7-1)**2,.004))
     t(points,.0039,B,5,1,.28)
     if(fine)t(points.map(([x,y,z])=>[x,y-.008,z-.002]),.004,D)
   }
   t(Array.from({length:27},(_,i)=>breast(0,.162+.639*i/26,.003)),.0037,B,6,1)
   if(fine&&k)for(let i=0;i<14;i++){
     const angle=.346-i*.0041
     for(let j=-4;j<=4;j++){
       fish(0,.166,i,j,breast,angle,.0461,.00372)
     }
   }
   if(fine&&!k)for(let v of sides)for(let i=0;i<(high?16:10);i++){
     const w=high?16:10
     for(let j=0;j<(high?11:6);j++){
        fish(.902,.235,i,j,(x,y,d)=>breast(v*x,y,d),high?.176:.315,.541/w)
     }
   }
 }
 // The long tufts are cast together in an upward fan. Run a scored
 // seam on each fold. Folded tips overlap the next, shorter row.
 function plume(x,y,z,u,v,w,thick,hand,i,dark=false){
   const A=sin(3.618*i),B=cos(1.412*i)
   const profile=(t,k,j=0)=>{
     const h=thick*k
     const off=thick*(.72*sin(t*TAU-.512)+.371*B*sin(t*TAU*2))*(1-.11*t)
     return [x+u*t+hand*(off+.031*A*t)+h*j,
       y+v*t+.027*B*Math.sin(t*PI),
       z+w*t+.047*sin(2.33*PI*t+.51*i)*sin(PI*t)-thick*.52*j,
       h,h*.79]
   }
   const knots=[[0,.442],[.175,.842],[.386,1],[.59,.753],[.723,.664],[.883,.319],[1,.017]]
   const P=(row,n)=>row.map(([t,f])=>profile(t,f,n))
   f(P(knots,0),dark?S:B>-.584?0x927049:0xb08341,high?11:l?7:5,fine?3:1)
   if(!fine)return
   for(const v of [-1,1]){
     const ridge=P(knots,v*.253)
     t(ridge.map(([x,y,z,r],j)=>[x,y,z+r*(v<0?.61:.792),r*(v<0?.086:.095)+.00084]),.0063,v<0?S:L,4,high?2:1)
   }
 }
 function crownFlames(){
   // The head of the museum pair has a narrow muzzle but a broad,
   // smooth forehead. A row of dark embers fills the cast between locks.
   for(let k=0;k<(l?2:1);k++){
     const n=k?5:l?7:4
     for(let j=-n;j<=n;j++){
       const p=j/n,h=abs(p),side=p<0?-1:1
       plume(.293*p,.217-.231*h*h,-.151-k*.087,.256*p,
        .694-.365*h*h+.054*sin(11.1*j)+.131*k,-.231-.396*h,
        (.071-.016*h)*(k?.78:1),side,j+24*k,!!k)
     }
   }
   for(let v of sides){
     for(let j=0;j<(l?6:3);j++){
       const u=j/(l?5:2)
       plume(.237*v,-.298+.421*u,-.041+.072*u,.323*v*(.497+u*.434),.078+.226*u,-.409+.018*u,.055,v,j+19)
       if(fine){
         const p=(r,y,z)=>[v*r,y+.047*j,z-.006*j]
         t([p(.22,-.242,.18),p(.307,-.235,.105),p(.333,-.218,.066),p(.365,-.156,.021)],.014,j%2?S:B,5,2)
       }
     }
   }
 }
 function flame(X,Y,Z,xx,yy,zz,r,bright=false){
   const p=(i,u=0,v=0,a=0)=>[X+xx*i+.032*sin(-i*TAU)*sin(i*PI)+u*r,
     Y+yy*i+v*r,Z+zz*i+r*.529*sin(PI*2*i)+a*r]
   f([[...p(0),.622*r],[...p(.211),1.024*r],[...p(.479),r*.838],[...p(.766),r*.389],[...p(1),.001]],bright?L:B,high?12:7,fine?3:1)
   if(!fine)return
   for(let i of [-1,1]){
     const line=[p(.124,i*.521,-.06,.589),p(.333,i*.526,-.081,.844),p(.566,i*.366,0,.691),p(.779,i*.192,0,.294),p(.98,0,0,.012)]
     t(line,.008,i>0?L:S,4,2)
   }
 }
 for(const v of sides){
   function front(x,y,z,r,w){return [v*x,y,z,r,w===undefined?r:w]}
   const footX=k?.463:.457,footZ=k?.654:.642,U=footX
   const arm=[front(.243,.962+h,.144,.134,.186),front(.305,.866+h,.181,k?.149:.183,k?.183:.215),
      front(.349,.669+h,.276,k?.101:.119,k?.113:.15),front(.376,.525+h,.344,k?.088:.107,k?.097:.116),
      front(.393,.461+h*.955,.428,k?.085:.1,k?.096:.115),front(.409,.333+h*.54,.493,.083,.092),front(U,.145,footZ-.051,.072,.079)]
   f(arm,B,fine?19:9,fine?3:1)
   f([front(.269,.071,-.376,.164,.22),front(.311,.216,-.392,.182,.248),front(.353,.306,-.359,.171,.249),
     front(.332,.456,-.315,.134,.147),front(.288,.537,-.275,.062,.074)],B,fine?17:9,3)
   f([front(.321,.188,-.44,.128),front(.362,.142,-.318,.139),front(.362,.098,-.159,.092),
    front(.353,.076,-.074,.072)],B,11,2)
   if(k&&l){
     const p=(x,y,z)=>[v*x,y,z]
     f([[...p(.213,1.246,.226),.037],[...p(.261,1.221,.173),.139,.058],[...p(.322,1.19,.154),.172,.083],
        [...p(.397,1.143,.134),.146,.067],[...p(.476,1.147,.125),.013,.018]],0x976936,11,3,[0,1,0])
     t([p(.263,1.177,.33),p(.342,1.174,.328),p(.407,1.141,.292),p(.475,1.144,.145),p(.419,1.161,.035)],.016,L,7,3)
     for(let j=0;j<4;j++)plume(v*(.36-j*.04),1.1,.062,v*.103,.133+j*.019,-.253,.04,v,j+9)
     if(fine){
       for(let j=0;j<5;j++)t([p(.168+j*.034,1.242,.198),p(.186+j*.042,1.253,.251),p(.22+j*.038,1.213,.292)],.006,L,4,3)
     }
   }
   if(l){
     if(!k)t([front(.185,.964+h,.398),front(.317,.997+h,.411),front(.472,.859+h,.324),front(.476,.751+h,.168),front(.396,.701+h,.028)].map(p=>p.slice(0,3)),.017,L,7,3)
     flame(v*.378,.82+h,.017,v*.055,.261,-.147,.048)
     for(let j=0;j<4;j++){
       const n=.445-.041*j
       flame(v*(.443-j*.014),n,-.019-j*.044,v*.031,.263-j*.024,-.094,.041,j===1)
     }
     if(k||fine){
       // Foreleg scales are wrapped in the transported elliptical section.
       const wrap=(a,u,d)=>{
          const [x,y,z,r,T]=cat(arm,u),p=cat(arm,u+.01),q=cat(arm,u-.01)
          const U=norm(sub(p,q)),V=norm(cross([1,0,0],U)),W=norm(cross(U,V))
          return add([x,y,z],add(mul(V,-cos(a)*(T+d)),mul(W,sin(a)*(r+d))))
       }
       if(fine)for(let i=0;i<(k?15:7);i++)for(let j=-4;j<5;j++)
         fish(0,.105,i,j,wrap,.563,.057,.0036)
     }
     if(!k){
       const plate=(u,a,t=0)=>{
         const q=cat(arm,.628+u*.351)
         return [q[0]+sin(a)*(q[3]+t),q[1]+cos(a)*(q[4]+t)*.461,q[2]+cos(a)*(q[4]+t)*.9]
       }
       grid(L,10,9,(u,v)=>plate(v,2.42*(u-.5),.006),false,true)
       for(let j=0;j<=8;j++){
        let pts=Array.from({length:10},(_,i)=>plate(.058+j*.113,2.42*(i/9-.5),.01))
        t(pts,.006,S,4,1,1)
       }
       for(let i of sides)t(Array.from({length:10},(_,j)=>plate(j/9,i*1.127,.011)),.007,L)
     }
   }
   for(let j=0;j<2;j++){
     const x=v*(j?.367:footX),z=j?-.097:footZ,sp=j?.87:1
     if(k){
       // Separately cast tips meet at a dark central cleft.
       f([[x,.207,z-.068,.075],[x,.135,z,.077],[x,.058,z+.043,.101,.139],[x,.013,z+.053,.121,.145]],B,12,2)
       for(let i of sides){
         const X=x+i*.064
         f([[x+i*.041,.125,z+.052,.042,.064],[X,.065,z+.102,.069,.104],[X,.009,z+.109,.068,.112],[X,.003,z+.108,.063,.107]],i<0?B:S,10,2)
       }
       t([[x,.123,z+.098],[x,.085,z+.185],[x,.011,z+.225]],.007,D)
     }else{
       b(x,.114*sp,z,.129*sp,.088*sp,.116*sp,B,12)
       for(let m=0;m<4;m++){
         const c=(m-1.5),u=x+c*.093*sp,w=z+(.251-.04*c*c)*sp
         f([[x+c*.047*sp,.116*sp,z-.046,.055*sp],[u,.092*sp,w-.152*sp,.053*sp],
           [u+c*.014,.079*sp,w-.076*sp,.046*sp],[u+c*.021,.087*sp,w-.045*sp,.022*sp]],B,fine?13:7,2)
         f([[u+c*.012,.089*sp,w-.077*sp,.029*sp],[u+c*.018,.067*sp,w-.029*sp,.023*sp],[u+c*.024,.008,w,.002]],S,fine?9:6,2)
         if(fine)t([[u,.134*sp,w-.139*sp],[u+c*.017,.119*sp,w-.092*sp],[u+c*.025,.088*sp,w-.047*sp]],.007,L)
       }
     }
   }
 }
 f([[0,.102,-.576,.071],[0,.201,-.717,.11],[0,.451,-.716,.097],[0,.744,-.674,.063]],S,11,3)
 if(k){
   for(let j=-4;j<=4;j++){
     const u=j/4
     plume(u*.058,.374+.023*abs(j),-.713,.261*u,.85-.154*u*u,-.152+.029*abs(j),.065,j<0?-1:1,j+9)
     if(l&&j>-4&&j<4)plume(u*.119,.626,-.683,.261*u,.693-.176*u*u,-.096,.061,j<0?-1:1,j+7)
   }
 }else for(let i=-2;i<=2;i++){
   flame(.038*i,.354+.031*abs(i),-.674,i*.074,.709-.085*abs(i),.037*cos(i),.075)
   if(l)flame(.049*i,.596,-.596,i*.058,.693-.098*abs(i),-.077,.036)
 }

 g.at(0,(1.36+h)*s,.411*s,side*(k?.221:.059),()=>tip(g,k?-.051:-.027,()=>{
    body([[-.412,-.095,.157,.196],[-.317,-.056,.253,.238],[-.193,-.062,.309,.311],
      [.044,-.026,.33,.327],[.206,-.016,.291,.288],[.317,-.042,.173,.159],[.344,-.043,.016,.024]],B,N,3,
      (x,y,z,a)=>[x,y,z-.044*Math.exp(-((y-.044)**2/.012))*Math.max(cos(a),0)])
    if(k)crownFlames()
    // Bridge of the nose rising out of the orbital recesses.
    f([[0,.162,.151,.066,.078],[0,.046,.24,.113,.139],[0,-.008,.354,.098,.087],
      [0,-.09,.423,.14,.111],[0,-.133,.407,.158,.082],[0,-.192,.394,.167,.073]],B,fine?22:11,3)
    const gape=k?.039:0
    b(0,-.203-gape*.32,.374,.203,.036+gape,.106,D,15)
    f([[0,-.286-gape,.243,.175,.144],[0,-.274-gape,.349,.204,.096],[0,-.251-gape,.431,.171,.052],
      [0,-.224-gape,.469,.118,.032]],S,fine?18:9,2,[0,1,0])
    t([[-.204,-.288-gape,.383],[-.121,-.24-gape,.471],[0,-.219-gape,.488],[.121,-.24-gape,.471],[.204,-.288-gape,.383]],.024,L,9,3)
    for(let v of sides){
      const mirror=p=>p.map(([x,...a])=>[x*v,...a])
      const F=(p,c=B,n=fine?12:7,steps=fine?3:2,axis=[0,0,1])=>f(mirror(p),c,n,steps,axis)
      const T=(p,r,c=L,n,steps)=>t(mirror(p),r,c,n,steps)
      F([[.009,-.12,.476,.06,.071],[.086,-.12,.451,.071,.091],[.151,-.151,.444,.093,.1],
         [.203,-.19,.406,.069,.067],[.218,-.208,.364,.024,.029]],B)
      T([[0,-.161,.503],[.056,-.166,.512],[.157,-.194,.509],[.211,-.245,.461]],.018,S,7,3)
      F([[.08,-.072,.462,.037],[.105,-.03,.515,.058],[.137,-.029,.527,.034],
        [.142,-.068,.518,.033],[.119,-.091,.507,.011]],L,9)
      b(v*.092,-.061,.533,.039,.033,.028,k?D:S,12)
      if(fine){
        T([[.055,-.068,.538],[.074,-.039,.551],[.117,-.031,.547],[.137,-.064,.526],[.121,-.092,.533]],.009,L,7,3)
        for(let i=0;i<4;i++){
          const x=.018+i*.032
          F([[x,-.163-i*.003,.492,.017],[x,-.193-i*.006,.488,.016],[x,-.198-i*.006,.487,.011]],L,7)
        }
        if(k)F([[.153,-.175,.465,.027],[.157,-.229,.471,.014],[.162,-.266,.487,.002]],0xe4c381,8)
      }
      // Long moustaches and spiral ends of the beard.
      F([[.206,-.127,.38,.031],[.247,-.14,.325,.027],[.277,-.196,.257,.023],
         [.302,-.32,.185,.017],[.333,-.378,.081,.011],[.355,-.386,-.011,.003]],L)
      lock([v*.137,-.319-gape,.391],[v*.42,-.33,.843],.056,v,B,1,1,.895)
      if(fine)for(let i=0;i<6;i++){
         T([[.029+.01*i,-.269-gape,.466],[.021+.013*i,-.351-gape,.428],[.02+.019*i,-.369-gape,.34],[.045+.016*i,-.349-gape,.251]],.0065,i%2?B:S)
      }
      if(k){
        // Raised cheek whisker and the scalloped casting under the jaw.
        F([[.091,-.124,.465,.019],[.155,-.14,.472,.033],[.201,-.188,.443,.036],
          [.242,-.248,.396,.031],[.284,-.252,.324,.021],[.313,-.219,.263,.009]],0xc89748,11)
        T([[.046,-.263-gape,.466],[.128,-.267-gape,.441],[.199,-.251-gape,.404],[.223,-.198-gape,.349]],.021,0x846446,9,3)
        T([[.016,-.328-gape,.423],[.135,-.316-gape,.407],[.173,-.273-gape,.394],[.161,-.242-gape,.412]],.012,S,8,3)
        F([[.017,-.203,.489,.012],[.043,-.219,.503,.011],[.136,-.22,.468,.007]],0x8d7859)
        if(fine)for(let j=0;j<7;j++){
          const a=.008+j*.015
          T([[a,-.348-gape,.397],[a+.008,-.322-gape,.421],[a+.016,-.278-gape,.437]],.0048,j%2?0x836753:0x584a3c,4,2)
        }
      }
      // Deep eyes below the row of cast brow scrolls.
      b(v*.142,.064,.227,.122,.088,.082,k?S:D,15)
      b(v*.142,.048,.256,.069,.063,.064,k?0x584734:B,16)
      F([[.02,.13,.252,.04],[.099,.163,.277,k?.03:.054,k?.041:.061],[.187,.148,.238,.042],
        [.24,.119,.19,.032],[.27,.148,.15,.005]],L)
      T([[.059,.021,.283],[.129,-.024,.304],[.19,-.026,.275],[.251,.034,.222],[.261,.073,.178]],.021,B,8,3)
      if(l){
       for(let i=0;i<4;i++){
        const x=.047+.051*i
        lock([v*x,.146-.009*i,.316-.016*i],[v*.37,.09,.935],.044-i*.003,-v,B,1,1,.915)
       }
       b(v*.142,.048,.315,.035,.03,.009,k?D:B,12)
       b(v*.132,.056,.322,.011,.009,.003,L,7)
       T([[.043,.069,.272],[.09,.104,.312],[.164,.113,.312],[.225,.083,.259]],.017,S)
      }
      if(!k)F([[.195,.181,.061,.058],[.293,.256,.066,.083,.042],[.338,.346,.052,.057,.026],
        [.342,.396,.033,.009]],B)
      if(!k)T([[.227,.152,.073],[.301,.271,.11],[.34,.361,.068]],.014,L)
      lock([v*.141,.294,.092],[v*.342,.834,.432],.046,-v,S,1,1,.894)
      if(k){
        F([[.226,.092,.015,.046],[.29,.102,.022,.091,.025],[.378,.123,.09,.063,.031],[.391,.215,.118,.009]],0x6f5441,10)
        T([[.218,.093,.046],[.294,.116,.093],[.349,.153,.111],[.39,.213,.126]],.014,L,7,3)
        for(let j=0;j<2;j++)loop([v*.109,.327+j*.024,-.008],[1,0,0],[0,0,1],.067,.068,.0081,L,15)
        if(fine)for(let i=0;i<14;i++){
           const a=i*TAU/14
           T([[.108+.063*cos(a),.337,.064*sin(a)],[.113+.068*cos(a),.372,-.009+.064*sin(a)],[.124+.051*cos(a),.42,-.035+.052*sin(a)]],.0047,S,4,2)
        }
        F([[.096,.243,-.023,.056],[.118,.357,-.009,.065],[.124,.432,-.043,.046],
          [.126,.521,-.156,.036],[.111,.622,-.167,.023],[.094,.673,-.141,.009]],L)
        F([[.118,.421,-.043,.035],[.152,.467,.005,.034],[.177,.563,.02,.017],[.161,.583,.035,.005]],L)
      }
      if(!k)for(let j=0;j<(l?9:4);j++){
        const a=(j/(l?8:3)-.36)*1.841
        const X=.308*cos(a),Y=-.037+.31*sin(a)
        F([[X*.79,Y*.718,.129,.039],[X,Y,.092,.027],[X*1.319,Y*1.147,.064+j*.01,.006]],j%2?L:B,7)
      }
      // Swept and scalloped locks arranged in fans around the head.
      if(!k)for(let j=0;j<(l?8:4);j++){
        const a=(j/(l?7:3)-.526)*2.285,u=.287*cos(a),v1=.288*sin(a)
        flame(u*v,v1,-.057,v*u*.351,.221+.928*v1*.621,-.308,.057,j%3===1)
        if(fine)flame(u*v*.938,v1*.911,-.179,v*u*.376,.367+.49*v1,-.24,.054,j%2===0)
      }
    }
    b(0,-.019,.497,.086,.063,.085,B,fine?17:9)
    b(0,.197,.216,.048,.043,.072,L,10)
    if(!k){
      // A single, backward-curving horn with a chased ferrule.
      f([[0,.306,-.012,.066],[0,.374,.012,.057],[0,.428,-.021,.047],[0,.483,-.094,.037],[0,.549,-.157,.024],
        [0,.607,-.171,.014],[0,.641,-.156,.004]],L,high?19:10,3)
      for(let j=0;j<2;j++)loop([0,.329+j*.039,.007],[1,0,0],[0,0,1],.066,.066,.009,S,16)
      if(fine)for(let i=0;i<13;i++){
        const x=.068*sin(i*TAU/13),z=.068*cos(i*TAU/13)
        b(x,.35,z+.006,.009,.022,.009,L,8)
      }
    }
    if(!k)for(let i=-2;i<3;i++)flame(i*.068,.138,-.241,i*.053,.383-.065*abs(i),-.112,.056)
 }))
}
export function auspice(g,x,y,z,side,kind,s){
 const k=kind==='麒麟',base=(k?.279:.688)*s,cy=base+(k?.994*s:.667)
 g.piece('铜鎏金'+kind,x,y+cy,z,2.316*s,0,(m,l)=>{
   m.at(0,-cy,0,0,()=>{
     const H=talismanSeat(m,l,s,k)
     m.at(0,H,0,0,()=>{
       if(!k&&bronzeMesh(m,l,'xiezhi'))return
       chimera(clay(m,k?s:.591,k?l:0,true),k,side)
     })
   })
 },1.642*s,1.86)
 g.pieces.at(-1).auspice={side,kind,s}
 if(!k)g.pieces.at(-1).gardenCast='xiezhi'
}
