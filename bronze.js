import {C,M,sides,TAU,rng,norm,sub,cross,mul,add} from './geometry.js'
const dark=0x405043,moss=0x5c7260,edge=0xaf8c56,black=0x352c22,glint=0xc99c4c
// A continuous sweep along a Catmull–Rom curve. Adjacent rings share
// transported normals, keeping the bronze smooth on long, curved parts.
function sweep(g,controls,col=moss,n=10,subdivisions=4,material=M.bronze){
  const path=[]
  for(let i=1;i<controls.length;i++){
    const p=controls[i-2]||controls[0],q=controls[i-1],r=controls[i],s=controls[i+1]||r
    for(let j=0;j<subdivisions;j++){
      const t=j/subdivisions
      path.push(q.map((x,k)=>.5*(2*x+(-p[k]+r[k])*t+
        (2*p[k]-5*x+4*r[k]-s[k])*t*t+(-p[k]+3*x-3*r[k]+s[k])*t*t*t)))
    }
  }
  path.push(controls.at(-1))
  let previous,e
  for(let k=0;k<path.length;k++){
    const p=path[k],t=norm(sub(path[k+1]||p,path[k-1]||p))
    if(!e)e=Math.abs(t[0])<.879?[1,0,0]:[0,1,0]
    const f=norm(cross(t,e))
    e=norm(cross(f,t))
    const section=[]
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,c=Math.cos(a),s=Math.sin(a),r=Math.max(.0001,p[3])
      const N=add(mul(e,c),mul(f,s)),P=add(p,mul(N,r))
      section.push([P,N])
      if(k&&i){
        const [A,aN]=previous[i-1],[B,bN]=previous[i],[C,cN]=section[i],[D,dN]=section[i-1]
        g.quad(A,B,C,D,col,material,[(i-1)/n,(k-1)/path.length,i/n,k/path.length],1,[aN,bN,cN,dN])
      }
    }
    previous=section
  }
}
function plumes(g,controls,radius,col){
  sweep(g,controls.map((p,k)=>[...p,radius*(k===controls.length-1?.09:k===0?.68:1)]),col,5,3)
}

function base(g,x,y,z,w,h,d=w){
  g.box(x,y,z,w,h*.17,d,C.marble,M.marble)
  if(g.level){
    g.box(x,y+h*.17,z,w*.92,h*.14,d*.92,0xe7decc,M.cloud)
    g.box(x,y+h*.31,z,w*.84,h*.38,d*.84,C.marble,M.carving)
    g.box(x,y+h*.69,z,w*.93,h*.15,d*.93,0xe8d9c3,M.cloud)
    g.box(x,y+h*.84,z,w,h*.16,d,C.marble,M.marble)
  }else g.box(x,y+h*.17,z,w*.87,h*.83,d*.87,C.marble,M.marble)
}
function turned(g,x,y,z,profile,col,s=1,quality=22){
  g.lathe(x,y,z,profile.map(([a,b,c])=>[a*s,b*s,c]),col,M.bronze,g.level===2?quality:g.level?11:5)
}
export function vat(g,x,y,z,gilt=false,s=1){
  const c=gilt?0xc68b43:moss
  g.at(x,y,z,0,()=>{
    g.post(0,0,0,.86*s,.2*s,0xe0d3bd,M.marble,g.level?12:6)
    if(!g.level){g.oval(0,.79*s,0,.9*s,.63*s,.9*s,c,0,6);return}
    turned(g,0,.2*s,0,[[0,.51],[.12,.62],[.31,.76],[.69,.836],[.98,.805],[1.13,.71],[1.17,.71],[1.19,.785],[1.25,.785],[1.26,.68],[1.12,.65],[.71,.75,black],[.28,.59,black],[.25,0]],c,s)
    for(const sign of sides){
      g.at(sign*.82*s,.98*s,0,sign<0?Math.PI/2:-Math.PI/2,()=>{
        g.oval(0,0,0,.2*s,.2*s,.11*s,c,M.bronze,9)
        if(g.level===2){
          for(let a of sides)g.oval(a*.084*s,.049*s,.104*s,.056*s,.042*s,.028*s,edge,M.bronze,7)
          const p=[]
          const fine=g.macro&&x===-30.9,n=fine?42:14
          for(let j=0;j<=n;j++){
            let a=TAU*j/n
            p.push([.181*s*Math.cos(a),(-.22+.182*Math.sin(a))*s,.15*s])
          }
          g.line(p,.032*s,c,M.bronze,fine?10:6)
          if(fine){
            const patina=0x805025
            for(let u of sides){
              g.oval(.082*u,.051,.127,.024,.024,.019,patina,M.bronze,9)
              g.oval(.06*u,-.022,.119,.051,.052,.067,glint,M.bronze,10)
              g.oval(.129*u,.132,.053,.041,.056,.036,edge,M.bronze,8)
              plumes(g,[[.009*u,.046,.099],[.051*u,.098,.134],[.114*u,.087,.127],[.167*u,.042,.079],[.147*u,.016,.073]],.021,glint)
              for(let j=0;j<3;j++){
                const t=.021*j
                plumes(g,[[u*.056,-.03-t,.134],[u*.103,-.053-t,.104],[.145*u,-.027-t,.079],[.177*u,.012-t,.061]],.012,edge)
              }
              g.oval(.033*u,-.011,.187,.018,.012,.015,patina,M.bronze,7)
            }
            for(let j=0;j<13;j++){
              const t=j*TAU/13
              g.oval(.178*Math.sin(t),.176*Math.cos(t),.048,.046,.041,.036,edge,M.bronze,9)
            }
          }
          g.oval(0,-.029*s,.131*s,.08*s,.073*s,.078*s,c,M.bronze,8)
        }
      })
    }
  })
}
export function ding(g,x,y,z,s=1){
  base(g,x,y,z,1.54*s,.4*s)
  g.at(x,y+.4*s,z,0,()=>{
    if(!g.level){g.post(0,0,0,.45*s,1.66*s,dark,0,6);return}
    turned(g,0,0,0,[[0,.63],[.09,.66],[.16,.48],[.17,0]],dark,s)
    for(let j=0;j<3;j++){
      let a=TAU*j/3,u=Math.sin(a)*s,v=Math.cos(a)*s
      g.rod([u*.39,.13*s,v*.39],[u*.31,.68*s,v*.31],s*.063,moss,M.bronze,6,s*.096)
    }
    turned(g,0,0,0,[[.56,.18],[.61,.32],[.71,.46],[.87,.51],[1.03,.53],[1.11,.5],[1.17,.52],[1.2,.57],[1.28,.57],[1.29,.43],[1.36,.41],[1.44,.45],[1.47,.39],[1.61,.29],[1.68,.14],[1.78,.085],[1.83,.14],[1.94,.115],[2.01,.045],[2.02,0]],dark,s)
    for(let v of sides){
      const path=[[.46*v*s,.87*s,0],[.58*v*s,1.1*s,0],[.66*v*s,1.425*s,0],[.647*v*s,1.511*s,0],[.56*v*s,1.49*s,0],[.527*v*s,1.38*s,0]]
      if(g.macro&&x===-15.3)sweep(g,path.map(q=>[...q,.042*s]),moss,12,6)
      else g.line(path,.045*s,moss,M.bronze,6)
    }
    if(g.macro&&x===-15.3){
      for(let j=0;j<18;j++){
        const a=TAU*j/18
        const pt=(r,h,t=a)=>[s*r*Math.sin(t),s*h,s*r*Math.cos(t)]
        plumes(g,[pt(.399,1.47),pt(.289,1.593),pt(.155,1.681)],.012*s,moss)
        g.oval(...pt(.296,1.559),.031*s,.04*s,.035*s,0x233632,M.bronze,6)
        const spiral=[]
        for(let q=0;q<=12;q++){
          const t=TAU*q/12
          spiral.push(pt(.532,.936+Math.sin(t)*.096,a+Math.cos(t)*.13))
        }
        g.line(spiral,.011*s,moss,M.bronze)
      }
    }
    if(g.level===2){
      for(const h of [.78,1.067,1.22,1.39])turned(g,0,h*s,0,[[0,h<.8?.5:h<1.1?.53:h<1.3?.58:.438],[.042,h<.8?.506:h<1.1?.535:h<1.3?.58:.439]],moss,s)
      for(let j=0;j<10;j++){
        const a=TAU*j/10
        g.oval(.508*s*Math.sin(a),.913*s,.508*s*Math.cos(a),.065*s,.088*s,.067*s,moss,M.bronze,6)
      }
    }
  })
}
function crane(g,x,y,z,v){
  base(g,x,y,z,1.63,.99)
  g.at(x,y+.99,z,-v*.87,()=>{
    const fine=g.macro
    const ell=(x,y,z,a,b,c,col=moss,n=9)=>g.oval(x,y,z,a,b,c,col,M.bronze,n)
    ell(0,.093,0,.61,.133,.39,moss,fine?22:9)
    for(const a of sides){
      const ankle=a*.119
      g.line([[ankle,.194,a*.19],[ankle,.682,-.05+a*.16],[a*.126,1.025,.08+a*.10]],.037,moss,M.bronze,9)
      ell(ankle,.682,-.05+a*.16,.049,.067,.052,moss,8)
      if(fine){
        ell(ankle,.192,a*.19,.067,.052,.086,dark)
        for(let j=-1;j<=1;j++){
          const z=a*.19
          sweep(g,[[ankle,.211,z,.019],[ankle+.05*j,.216,z+.06,.019],[ankle+.127*j,.174,z+.17,.013],[ankle+.167*j,.135,z+.223,.003]],moss,6,3)
        }
        for(let j=0;j<=5;j++){
          const k=j/23
          const t=(.281+k-.194)/(.682-.194)
          g.post(ankle,.281+k,a*.19+(-.05-.03*a)*t,.041,.008,dark,M.bronze,8)
        }
      }
    }
    ell(0,1.119,0,.27,.257,.58,moss,fine?28:10)
    g.rod([0,1.17,-.32],[0,.935,-.78],.198,dark,M.bronze,11,.055)
    if(g.level===2){
      sweep(g,[[0,1.08,.261,.195],[0,1.221,.43,.143],[0,1.401,.484,.088],[0,1.66,.379,.069],
        [0,1.902,.28,.061],[0,2.069,.276,.062],[0,2.189,.344,.071],[0,2.239,.425,.088]],moss,fine?14:9,fine?5:3)
    }else g.line([[0,1.16,.36],[0,1.35,.47],[0,1.67,.36],[0,1.89,.27],[0,2.09,.27],[0,2.23,.41]],.071,moss,M.bronze,8)
    ell(0,2.255,.47,.108,.116,.165,moss,fine?17:9)
    g.rod([0,2.25,.571],[0,2.211,1.046],.058,edge,M.bronze,10,.003)
    if(g.level!==2)return
    for(const a of sides){
      ell(a*.19,1.14,-.076,.133,.19,.465,dark,fine?20:11)
      ell(a*.102,2.264,.51,.021,.024,.023,edge)
      if(!fine)continue
      ell(a*.114,2.268,.516,.013,.015,.014,black)
      g.rod([.054*a,2.236,.606],[a*.003,2.206,1.039],.007,black,M.bronze,5,.001)
      plumes(g,[[.065*a,2.31,.42],[.092*a,2.304,.51],[.042*a,2.274,.61]],.012,edge)
      for(let i=0;i<10;i++){
        const k=i/10
        const u=a*(.26+.049*Math.sin(k*3.14159))
        const y=1.256-.233*k
        plumes(g,[[.102*a,y+.054,.262-.11*k],[u,y,.11],[u*1.014,y-.013,-.109],[u*.85,y-.052,-.394],[u*.306,y-.078,-.803+.293*k]],
          .026,k>.71?0x355043:i%3?0x617357:0x516554)
      }
      for(let i=0;i<8;i++){
        const k=i/8
        plumes(g,[[a*.092,1.341-.291*k,.215],[a*.252,1.282-.231*k,.108],[a*.339,1.212-.17*k,-.084]],.022,moss)
      }
      for(let i=0;i<6;i++){
        const k=i/6
        plumes(g,[[a*.102,1.225-.176*k,-.259],[a*.183,1.276-.156*k,-.585],[a*(.206-.094*k),1.13-.12*k,-.823],[a*.124,.861-.074*k,-.88+.198*k]],.045,dark)
      }
    }
    if(fine){
      ell(0,2.344,.45,.074,.041,.119,0x80533b)
      ell(0,2.209,.626,.035,.018,.093,black)
      for(let i=0;i<18;i++){
        const a=i*TAU/18
        ell(.427*Math.sin(a),.119,.273*Math.cos(a),.087,.093,.079,moss,6)
      }
    }
  })
}
// Voronoi scutes in the parameter disk, then drape them across an elliptical
// domed shell. The close model has concentric grooves cut into each plate.
function carapace(g,fine){
  const bronze=0x627062,verdigris=0x718176,ink=0x35423b
  const seeds=[[0,0],[0,.358],[0,-.358],[0,.696],[0,-.696]]
  for(const a of sides)for(const b of sides)seeds.push([a*.372,b*.183],[a*.339,b*.521],[a*.617,b*.146])
  for(let j=0;j<22;j++){
    const t=(j+.5)*TAU/22
    seeds.push([Math.cos(t)*.935,Math.sin(t)*.935])
  }
  function lift([x,z],H=0){
    const len=Math.sqrt(x*x+z*z),r=len*1.549,j=len?Math.sin(r)/len:1.549
    const X=x*j,Z=z*j,d=Math.cos(r),Y=d*(.80+.2*d)
    const N=norm([X*.936,d*1.15,Z*.774-.134])
    return [add([X*.63,.414+.599*Y+.105*Z-.049*X*X*Z,-.087+Z*.762],mul(N,H)),N]
  }
  const circle=Array.from({length:fine?84:36},(_,i)=>[Math.cos(TAU*i/(fine?84:36)),Math.sin(TAU*i/(fine?84:36))])
  const bridge=(a,b,c,d,color)=>g.quad(a[0],b[0],c[0],d[0],color,M.bronze,undefined,1,[a[1],b[1],c[1],d[1]])
  for(let i=0;i<seeds.length;i++){
    const P=seeds[i],x=P[0],z=P[1]
    let poly=circle
    for(let Q of seeds){
      if(P===Q)continue
      const X=Q[0],Z=Q[1],f=(X*X+Z*Z-x*x-z*z)*.5
      const side=([a,b])=>(X-x)*a+(Z-z)*b-f
      const part=[]
      for(let k=0;k<poly.length;k++){
        const A=poly[k],B=poly[(k+1)%poly.length],h=side(A),l=side(B)
        if(h<=0)part.push(A)
        if((h<=0)!==(l<=0))part.push([A[0]+(B[0]-A[0])*h/(h-l),A[1]+(B[1]-A[1])*h/(h-l)])
      }
      poly=part
      if(!poly.length)break
    }
    const ring=[]
    for(let k=0;k<poly.length;k++){
      const [a,b]=poly[k],[c,d]=poly[(k+1)%poly.length]
      const n=fine?Math.max(1,Math.ceil(Math.hypot(c-a,d-b)*14)):1
      for(let j=0;j<n;j++)ring.push([a+(c-a)*j/n,b+(d-b)*j/n])
    }
    const sample=(r,h)=>ring.map(([a,b])=>lift([x+(a-x)*r,z+(b-z)*r],h))
    let prev=sample(1,-.012)
    const stages=fine?[[.967,.002],[.936,.009],[.899,.009],[.865,.006],[.811,.012],[.774,.008],[.721,.012],
      [.673,.008],[.622,.014],[.566,.01],[.513,.015],[.461,.011],[.409,.014],[.337,.014],[.18,.015],[0,.016]]:
      [[.939,.006],[.55,.013],[0,.016]]
    const cast=i%4?bronze:0x69796e
    for(const [j,[r,h]] of stages.entries()){
      const next=sample(r,h)
      for(let k=0;k<ring.length;k++){
        const l=(k+1)%ring.length
        bridge(prev[k],prev[l],next[l],next[k],j===0?ink:j===1||j%2&&r>.36?verdigris:cast)
      }
      prev=next
    }
  }
  const rim=circle.map(p=>lift(p)[0]);rim.push(rim[0])
  g.line(rim,.021,0x748475,M.bronze,6)
  for(let k=1;k<rim.length;k++){
    const a=rim[k-1],b=rim[k],pull=([x,y,z])=>[x*.89,y-.079,z*.879]
    g.quad(a,b,pull(b),pull(a),0x3d473e,M.bronze)
  }
}

function turtle(g,x,y,z,v){
  base(g,x,y,z,1.9,1.06,2.05)
  g.at(x,y+1.06,z,-v*.76,()=>{
    const fine=g.macro&&v<0,b=0x49554c,shade=0x35423f,green=0x768073
    const ell=(x,y,z,r,h,d,c=b,n=9)=>g.oval(x,y,z,r,h,d,c,M.bronze,fine?n:Math.min(n,8))
    ell(0,.36,-.068,.568,.228,.719,shade,17)
    if(g.level===2)carapace(g,fine)
    else ell(0,.531,-.082,.616,.474,.724,moss,12)
    for(const a of sides)for(const u of sides){
      const s=u>0
      const dx=(s?.453:.427)*a,dz=s?.586:-.413
      if(!fine){ell(dx,.186,s?.391:-.471,.143,.189,.228);ell(dx,.072,dz,.112,.066,.198,b);continue}
      const leg=s?
        [[.371*a,.458,.307,.157],[.422*a,.278,.226,.126],[.434*a,.155,.209,.119],[dx,.092,.39,.088],[dx,.061,dz,.084]]:
        [[.335*a,.389,-.494,.164],[.411*a,.199,-.638,.121],[.44*a,.094,-.673,.113],[dx,.076,-.489,.089],[dx,.067,dz,.077]]
      sweep(g,leg,0x536359,14,4,M.scales)
      ell(dx,.059,dz,.133,.063,.16,b,11)
      for(let j=-2;j<=2;j++){
        const X=dx+.045*j,Z=dz+.094-Math.abs(j)*.014
        ell(X,.061,Z,.032,.042,.088,moss,8)
        plumes(g,[[X,.075,Z+.046],[X,.059,Z+.106],[X,.018,Z+.14]],.025,green)
      }
      // Cloud-scroll bands over the bent shoulders.
      const A=a*(s?.543:.5),K=s?.343:-.489
      plumes(g,[[dx,.119,dz+.021],[A,.159,K],[A,.211,K-.12],[A,.36,K-.112],[A*.978,.516,K-.041],
        [A*.939,.579,K+.055],[A*.91,.623,K+.011],[A*.928,.603,K-.013]],.022,green)
      plumes(g,[[A,.357,K-.112],[A*1.084,.483,K-.214],[A*1.081,.56,K-.314],[A*1.031,.63,K-.262],[A*1.062,.61,K-.208]],.017,moss)
      ell(A,.329,K-.089,.03,.033,.033,shade,6)
    }
    sweep(g,[[0,.438,.291,.199],[0,.466,.532,.184],[0,.582,.743,.178],
      [0,.786,.834,.171],[0,1.057,.812,.147],[0,1.171,.816,.153]],0x536457,fine?22:9,5,M.scales)
    // Two jaws, notches below the eyes, a rolled nose and downturned beard.
    ell(0,1.227,.795,.187,.192,.206,b,17)
    ell(0,1.303,.93,.165,.122,.173,moss,14)
    ell(0,1.36,1.085,.129,.077,.108,b,14)
    ell(0,1.148,1.002,.159,.063,.168,b,15)
    if(!fine)return
    ell(0,1.21,.974,.122,.061,.099,black,13)
    ell(0,1.199,1.082,.102,.014,.092,0x725a42,10)
    for(const a of sides){
      const V=l=>l.map(([x,y,z])=>[a*x,y,z])
      ell(a*.074,1.407,1.083,.052,.047,.061,moss,10)
      ell(a*.079,1.429,1.122,.023,.015,.029,shade,9)
      ell(a*.147,1.329,.909,.051,.049,.044,shade,10)
      ell(a*.18,1.332,.925,.026,.029,.026,green,10)
      ell(a*.201,1.332,.929,.013,.016,.014,0x2c332c,8)
      ell(a*.161,1.232,.879,.064,.072,.086,b,10)
      for(let j=0;j<5;j++){
        const z=1.017+.032*j
        g.rod([a*.091,1.303,z],[a*.09,1.271-(j===3?.048:0),z+.012],.015,green,M.bronze,7,.003)
        g.rod([a*.104,1.181,z],[a*.091,1.213+(j===2?.032:0),z+.01],.014,green,M.bronze,7,.003)
      }
      plumes(g,V([[.076,1.367,.999],[.149,1.382,.933],[.185,1.397,.808],[.118,1.425,.696]]),.027,green)
      plumes(g,V([[.106,1.337,1.153],[.13,1.313,1.041],[.166,1.251,.988],[.193,1.224,.924],
        [.213,1.17,.943],[.21,1.132,1.008],[.163,1.182,1.138]]),.019,green)
      for(let j=0;j<4;j++){
        const h=j*.032
        plumes(g,V([[.145,1.237-h,.986],[.193,1.201-h,.903],[.199,1.179-h,.801],[.193,1.121-h,.666],[.141,1.045-h,.609]]),.016,j%2?moss:green)
        plumes(g,V([[.101,1.387,.815-h],[.154,1.343,.701-h*.5],[.183,1.278,.664-h*.5],[.159,1.175,.629-h*.5],[.107,1.063,.593-h*.45]]),.016,moss)
        plumes(g,V([[.033+h,1.155,1.136-h],[.025+h,1.092,1.135-h],[.033+h,1.023,1.102-h],[.047+h,.997,1.115-h]]),.017,moss)
      }
    }
    // Beaded upper edge of the stone plinth.
    for(let k=0;k<4;k++)g.at(0,0,0,k*Math.PI*.5+v*.76,()=>{
      const L=k%2?2.05:1.9,Z=k%2?.887:.953
      for(let j=0;j<28;j++){
        const x=(j-13.5)*L*.0316
        g.oval(x,-.21,Z,.031,.034,.037,C.marble,M.marble,6)
        if(j%2)g.oval(x,-.291,Z-.043,.059,.063,.062,C.stone,M.marble,7)
      }
    })
  })
}
export function sunClock(g,x,y,z){
  base(g,x,y,z,1.69,1.18)
  g.at(x,y+1.18,z,-.12,()=>{
    // The inclined slab is cradled at its lower edge. Leave the front face clear.
    const p=(a,r,V=0)=>[r*Math.cos(a),.812+.66*r*Math.sin(a)+.75*V,-.75*r*Math.sin(a)+.66*V]
    const n=g.level===2?96:g.level?36:12
    g.box(0,0,0,1.452,.104,1.421,C.marble,M.marble)
    g.box(0,.104,0,1.347,.086,1.289,C.stone,M.marble)
    g.oval(0,.192,.424,.583,.201,.278,C.marble,M.cloud,13)
    for(let j=0;j<n;j++){
      const a=j*TAU/n,b=(j+1)*TAU/n
      const normal=[0,.75,.66],color=C.stone
      g.tri(p(0,0),p(a,.89),p(b,.89),color,M.marble,[.5,.5,.5+.5*Math.cos(a),.5+.5*Math.sin(a),.5+.5*Math.cos(b),.5+.5*Math.sin(b)],1,normal)
      g.tri(p(0,0,-.135),p(b,.89,-.135),p(a,.89,-.135),color,M.marble,undefined,1,[0,-.75,-.66])
      g.quad(p(a,.89),p(b,.89),p(b,.89,-.135),p(a,.89,-.135),0xe5dfcf,M.marble)
      if(g.level===2){
        g.rod(p(a,j%8===0?.584:j%4===0?.674:.779,.003),p(a,.852,.003),.00265,0xbbac97,0,4)
        if(j>=54&&j<=90){
          const q=p(a,.885,-.063)
          g.oval(q[0],q[1],q[2],.064,.121,.131,C.marble,M.cloud,6)
          if(j%3===0){
            const o=p(a,.823,.031)
            g.oval(o[0],o[1],o[2],.086,.084,.074,C.marble,M.marble,7)
          }
        }
      }
    }
    g.rod(p(0,0,-.927),p(0,0,.947),.016,black,M.bronze,9)
    if(g.level===2){
      for(let r of [.127,.391,.576,.858]){
        g.line(Array.from({length:97},(_,i)=>p(TAU*i/96,r,.002)),.0027,0xbcae9e,0,4)
      }
      for(let j=0;j<12;j++)g.rod(p(j*TAU/12,.12,.003),p(j*TAU/12,.39,.003),.002,0xbcae96,0,4)
    }
  })
}
function measure(g,x,y,z){
  base(g,x,y,z,1.54,.99)
  turned(g,x,y+.99,z,[[0,.56],[.11,.56],[.2,.32],[.61,.36],[.89,.4],[1.09,.42],[1.09,.335],[.2,.213],[.1,0]],moss)
  for(let dir of sides)turned(g,x+dir*.468,y+1.32,z,
    [[0,.12],[.056,.146],[.419,.146],[.438,.159],[.466,.159],[.466,.12],[.067,.115],[.067,0,black]],dark,1,14)
  if(g.level===2){
    for(const [Y,R] of [[1.245,.347],[1.304,.35],[1.794,.413],[1.98,.432]])
      turned(g,x,y+Y,z,[[0,R],[.031,R+.001]],edge)
    for(let n=0;n<16;n++){
      const a=n*TAU/16,c=Math.cos(a),s=Math.sin(a)
      g.rod([x+.36*c,y+1.391,z+.36*s],[x+.391*c,y+1.761,z+.391*s],.009,dark,M.bronze,5)
    }
  }
}
export function paraphernalia(g){
  for(const v of sides){
    for(let j=0;j<9;j++){
      const x=j<4?15.3+4.7*j:31.58,z=j<4?147.43:142.6-(j-4)*5.0
      ding(g,v*x,8.13,z,.937)
    }
    if(g.level){
      crane(g,9.8*v,8.13,113.27,v)
      turtle(g,14.74*v,8.13,113.14,v)
      vat(g,30.9*v,8.13,110.51,true)
      vat(g,33.2*v,8.13,79.82,true)
      vat(g,13.4*v,8.13,29.61,true)
      vat(g,25.7*v,8.13,-12.47,true)
    }
  }
  sunClock(g,29.04,8.13,116.14)
  measure(g,-29.04,8.13,116.14)
}

// Bronze guardians. Front right paw on an embroidered ball on the east, cub to the west.
export function lion(g,x,y,z,v=1,s=1,gilded=false){
  const c=gilded?0xeab54c:0x50644f,a=gilded?0xfec95f:0x74856a,b=gilded?0x91642b:0x374939
  base(g,x,y,z,2.38*s,1.48*s,3.05*s)
  g.at(x,y+1.48*s,z,-v*.088,()=>{
    const p=(x,y,z)=>[s*x,s*y,s*z]
    const ell=(x,y,z,w,h,d,C,n=11)=>g.oval(x*s,y*s,z*s,w*s,h*s,d*s,C,M.bronze,g.level===2?n:6)
    const rod=(P,Q,u,t=u,C=c)=>g.rod(p(...P),p(...Q),u*s,C,M.bronze,g.level===2?9:5,t*s)
    g.box(0,0,0,1.99*s,.17*s,2.6*s,b,M.bronze)
    ell(0,.86,-.25,.754,.7,.94,c)
    ell(0,1.34,.24,.671,.83,.64,c)
    for(const u of sides){
      ell(.558*u,.751,-.45,.384,.55,.517,c)
      ell(.571*u,.338,-.077,.305,.211,.45,b)
      rod([.423*u,1.41,.45],[.509*u,.385,.822],.241,.165)
      ell(.513*u,u===-v?.722:.311,.926,.237,.163,.362,a)
    }
    ell(0,1.984,.399,.87,.801,.72,b)
    ell(0,1.994,.861,.699,.602,.493,c)
    ell(0,1.816,1.317,.421,.173,.12,black)
    ell(0,1.717,1.235,.423,.14,.225,a)
    ell(0,2.076,1.298,.33,.159,.18,b)
    if(v===1)ell(-.572,.467,.905,.369,.36,.385,c)
    else {ell(.513,.346,.95,.346,.199,.296,c);ell(.587,.496,1.11,.217,.189,.174,a)}
    if(!g.level)return
    for(const u of sides){
      ell(.49*u,2.42,.48,.264,.345,.206,c)
      ell(.336*u,2.15,1.197,.185,.153,.159,a)
      ell(.335*u,2.139,1.328,.067,.061,.044,b)
      ell(.213*u,1.972,1.276,.236,.115,.138,a)
      rod([u*.216,1.945,1.391],[u*.225,1.794,1.396],.045,.013,a)
      rod([u*.146,2.252,1.391],[u*.591,2.35,1.06],.049,.086,a)
      for(let j=0;j<3;j++)ell(.51*u+(j-1)*.125,u===-v?.706:.304,1.183,.087,.092,.114,c,7)
    }
    for(let j=0;j<(g.level===2?4:2);j++){
      const rad=.71-.115*j
      for(let i=0;i<13;i++){
        const th=i*TAU/13+.18*j
        const X=rad*Math.cos(th),Y=1.99+rad*Math.sin(th),Z=.69-j*.3
        ell(X,Y,Z,.145,.159,.148,c,7)
        if(g.level===2&&j===0)ell(X+.024,Y+.015,Z+.125,.073,.085,.042,a,6)
      }
    }
    for(let j=0;j<13;j++){
      const th=(j/12-.5)*2.825
      ell(.73*Math.sin(th),1.335+.269*(1-Math.cos(th)),.265+.71*Math.cos(th),.087,.103,.086,a,6)
    }
    ell(0,1.17,1.022,.134,.157,.089,a)
    g.line([p(.15,.71,-.96),p(.393,1.22,-1.011),p(.052,1.307,-1.153),p(-.5,1.58,-.927)],.094*s,a,M.bronze,7)
    if(v===1&&g.level===2)for(let i=0;i<9;i++){
      const a=i*TAU/9
      ell(-.57+.274*Math.cos(a),.467+.264*Math.sin(a),1.161,.065,.065,.029,edge,5)
    }
  })
}

