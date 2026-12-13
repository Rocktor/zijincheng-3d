// A pair outside Tianyi Gate and a forked cypress north of the gate.
// The two places have different silhouettes and tree beds.
// The lateral view (panorama 3774) establishes the sequence of objects.
// The path crossing anchors this fit. Tree positions are estimates.
import {M,TAU,sides,clamp,mix,add,sub,mul,norm,cross,rng,lerp} from './geometry.js'
import {bole,roots,rad,spray,tree} from './arbor.js'
import {sculpt} from './ceramic.js'
const {sin,cos,PI,hypot,max,abs}=Math
const cypressZ=-356.712
const bronze=M.bronze,stone=M.marble,wood=M.bark
const chalk=0xd6cabb,white=0xe9ded0,edge=0xc9bca9
const trunkShade=[0x706052,0x8d7762,0x695548,0x897361,0x8b8070,0x645040,0x937f69,0x625144]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const trunk=[
 [[-.969,.081,.047,.337],[-.919,.401,.057,.28],[-.894,.868,.042,.242],[-.889,1.273,.078,.219],
  [-.839,1.88,.03,.209],[-.798,2.087,.07,.214],[-.829,2.311,-.013,.179],
  [-.898,2.437,-.104,.176],[-.857,2.713,-.125,.16],[-.732,3.251,-.021,.154],
  [-.622,3.862,.014,.147],[-.584,4.498,.108,.141],[-.581,5.62,.156,.153],
  [-.879,7.583,.214,.098],[-1.305,8.912,-.279,.054],[-1.162,10.285,-.566,.023]],
 [[1.062,.06,-.046,.426],[1.067,.31,-.036,.345],[.979,.756,-.028,.286],[.941,1.203,.014,.253],
  [.881,1.636,-.025,.233],[.79,2.012,-.004,.253],[.646,2.297,.011,.262],[.535,2.485,.125,.213],
  [.486,2.737,.104,.207],[.499,3.267,.065,.194],[.527,4.085,-.037,.189],[.57,4.617,-.02,.178],
  [.438,5.985,-.308,.16],[.802,7.597,-.408,.115],[.82,9.122,-.007,.069],[.623,10.338,.116,.021]]
]
const crossed=[
 [[-.829,1.915,.045,.204],[-.679,2.179,.137,.161],[-.459,2.391,.189,.132],
  [-.184,2.618,.202,.117],[.053,2.831,.198,.109],[.25,2.928,.193,.087],
  [.465,2.987,.215,.067],[.609,3.122,.247,.048],[.649,3.276,.204,.012]],
 [[.802,1.889,-.015,.207],[.639,2.267,-.013,.151],[.387,2.503,-.072,.12],
  [.096,2.715,-.066,.109],[-.142,2.975,-.047,.085],[-.259,3.262,-.048,.063],
  [-.314,3.53,-.057,.067],[-.46,3.698,-.089,.052],[-.553,4.052,-.06,.038]]
]
const grain=(a,b,c,d,t)=>b.map((s,i)=>s+.5*t*(c[i]-a[i]+t*(2*a[i]-5*s+4*c[i]-d[i]+t*(3*(s-c[i])+d[i]-a[i]))))
function grooved(g,path,l,seed){
 const R=rng(seed)
 const n=l===3?78:l===2?42:l===1?17:7
 const rows=[],steps=l>1?5:l?2:1
 if(!l){
   bole(g,path,0x766453,n,1,seed*.17,.116)
   return
 }
 for(let i=0;i<path.length-1;i++)
   for(let j=0;j<steps;j++)rows.push(grain(path[i-1]||path[i],path[i],path[i+1],path[i+2]||path[i+1],j/steps))
 rows.push(path.at(-1))
 const rings=[],start=seed*.118
 let u=[0,0,1],d=0
 const mottle=Array.from({length:n},()=>R()-.5)
 for(let i=0;i<rows.length;i++){
    const a=rows[i],r=a[3],t=i/(rows.length-1)
    const f=norm(sub(rows[i+1]||a,rows[i-1]||a))
    const v=norm(cross(f,u))
    u=norm(cross(v,f))
    if(i)d+=hypot(...sub(a,rows[i-1]))
    const ring=[]
    for(let j=0;j<n;j++){
       const h=TAU*j/n
       const phi=h+start+.42*sin(d*1.741+start)+.159*cos(d*3.184-.268)+t*.715+.07*sin(4*h+3.1*d)+.026*sin(7*h-6.16*d)
       const swell=.078*sin(3*h+start+d*3.14)+.076*sin(h*5+sin(d*2.449+t)*1.587)+.035*cos(h*8-d*1.607)
       const split=.5+.5*cos(h*13+sin(d*2.78)*.853)
       const twin=.5+.5*sin(h*23-d*.75)
       const wrinkle=.035-.096*split**3-.041*twin**3+.053*mottle[j]
       const bump=sin(h*7.0+d*3.51)*.115*max(.014,1-t*2.126)
       const normal=add(mul(v,cos(phi)),mul(u,sin(phi)))
       const point=add(a,mul(normal,r*(1+swell+bump+wrinkle)))
       const lum=clamp(.862+.18*swell+wrinkle*2.714+mottle[j]*.134,.51,1.14)*(.786+.219*clamp(d*2.3,0,1))
       ring.push({point,normal,d,lum})
    }
    rings.push(ring)
 }
 for(let i=0;i<rows.length;i++){
   const row=rings[i],a=rings[i-1]||row,b=rings[i+1]||row
   for(let j=0;j<n;j++){
     const p=row[j],r=p.normal
     let q=norm(cross(sub(row[(j+1)%n].point,row[(j+n-1)%n].point),sub(b[j].point,a[j].point)))
     p.N=norm(add(mul(r,.36),mul(q,dot(q,r)<0?-.64:.64)))
   }
   if(!i)continue
   for(let j=0;j<n;j++){
      const k=(j+1)%n
      const A=row[j],B=row[k],C=a[k],D=a[j]
      const tone=cos(j/n*TAU*3+start+.387*sin(A.d*2.451)+.463*mottle[j])
      const col=tone>.827?0x92816d:tone<-.744?0x6c5a49:0x7a6858
      g.quad(A.point,B.point,C.point,D.point,col,wood,[j*3/n,-A.d/1.667,(j+1)*3/n,-C.d/1.667],
         [A.lum,B.lum,C.lum,D.lum],[A.N,B.N,C.N,D.N])
   }
 }
 if(l<2)return
 // Thin deadwood seams run with the twisted live fibres. Lift the
 // ridges fractionally above the base to avoid flat coplanar streaks.
 for(let i=0;i<n;i+=3){
    const a=rings.map((row,j)=>{
      const s=rows[j][3],t=j/rows.length
      const p=row[i]
      return [...add(p.point,mul(p.normal,s*.014)),.057*s*(.75+.41*sin(14*t+i)+.12*cos(43*t-i))]
    })
    const begin=Math.floor(rows.length*R()*.136)
    const end=rows.length-Math.floor(rows.length*R()*.431)
    bole(g,a.slice(begin,end),trunkShade[i%8],l===3?6:4,1,i,.069)
 }
}
function vintage(g,l,idx){
 const v=idx?1:-1
 const P=trunk[idx]
 grooved(g,P,l,34+idx)
 grooved(g,crossed[idx],l,183+idx)
 const col=idx?0x89745e:0x71604f
 if(l){
   g.at(P[0][0],.152,P[0][2],0,()=>roots(g,idx?.262:.231,.713*v,col,7,l>1))
   const snag=idx?[[.637,2.011,-.025,.153],[.847,2.228,-.039,.145],[.925,2.377,-.004,.082],
     [.891,2.494,.019,.074],[.841,2.522,.031,.042]]:
     [[-.798,1.868,.069,.106],[-.995,2.112,.173,.113],[-1.012,2.303,.188,.078],[-.944,2.409,.205,.043]]
   bole(g,snag,col,l>1?13:7,l>1?4:1,.271,.224)
   const knot=(x,y,z,w,h,a)=>{
      g.at(x,y,z,a,()=>{
         g.oval(0,0,0,w,.919*h,.043,0x3c3028,wood,l>1?14:6)
         if(l<2)return
         for(let k=0;k<3;k++){
           const q=Array.from({length:24},(_,i)=>{
              const a=i*TAU/23,r=.868+k*.237+.124*sin(a*3+k)+.078*cos(a*5+.47)
              return [w*r*cos(a),h*r*sin(a),.018-.014*k+.015*sin(a*3-.348),.012+k*.007]
           })
           bole(g,q,k===1?0x93816c:0x655142,6,2,k*4.73,.14)
         }
      })
   }
   if(idx){
     knot(1.267,.927,.011,.092,.117,-1.094)
     knot(.823,2.266,.212,.062,.081,-.69)
     knot(.645,2.074,-.225,.081,.167,2.817)
     if(l>1){
       g.at(.646,2.709,.338,-.532,()=>{
         g.box(0,-.019,-.058,.027,.038,.118,0x4d4b37,bronze)
         g.box(0,-.038,0,.123,.081,.011,0x316553,bronze)
         for(let k of sides)g.box(0,k*.029,.006,.097,.003,.002,0xa9b9a1,bronze)
         // No invented individual inventory number.
         g.oval(0,.014,.009,.009,.01,.002,0xb8cdaf,bronze,6)
       })
     }
   }else{
     knot(-.833,2.291,.168,.067,.042,.076)
     knot(-.653,2.895,.023,.068,.092,-.83)
     knot(-.775,1.369,-.147,.076,.141,3.305)
   }
 }
 const random=rng(9802+idx*33)
 for(let i=0;i<17;i++){
    const t=i/17,A=2.398*i+.378*random()+v*.486
    const j=10+Math.floor(4.53*t)
    const p=lerp(P[j],P[j+1],(i%4)/4)
    const r=(2.373+1.47*random())*(1.028-.525*t)
    const u=add(p,rad(A,r*.32,.485+.347*random()))
    const b=add(p,rad(A+.222*v,r*.67,.898+.531*random()))
    const e=add(p,rad(A,r,1.053+.846*random()))
    const w=.093-.057*t
    if(l)bole(g,[[...p.slice(0,3),w],[...u,w*.728],[...b,w*.503],[...e,.015]],col,l>1?7:5,2,A,.171)
    const s=(.651+.604*random())*(1-.303*t)
    const tone=max(2,Math.min(6,Math.floor(1.639+2.59*t+random()*2.52)))
    if(!l){if(!(i%2))spray(g,e,s*1.86,s*1.48,A,tone,true,l);continue}
    spray(g,e,s*1.187,s*.934,A,tone,true,l)
    const rng2=rng(9743+i*37+idx)
    for(let j=0;j<6;j++){
       const t=.213+.136*j,x=t<.5?lerp(u,b,t*2):lerp(b,e,t*2-1),a=A+j*2.618
       const y=add(x,rad(a,.587+rng2()*.674,.713-.888*rng2()))
       const h=add(y,rad(a+.383,.361,.187))
       const m=s*(.582+.346*rng2())
       g.rod(x,y,.032,col,wood,5,.009)
       if(l>=2)g.rod(y,h,.012,col,wood,4,.004)
       spray(g,h,m,m*.871,a,tone+(j%3===2?1:0),true,l)
    }
 }
}
// The six posts enclose four panels along the two long edges
// and one on each short side. The pierced frieze sits above a solid dado.
function post(g,l){
 g.box(0,0,0,.208,1.001,.208,white,stone,.718)
 const bands=[[.956,.049,.218],[1.003,.032,.19],[1.034,.14,.232],[1.171,.034,.247],[1.202,.029,.211],[1.23,.024,.168],[1.251,.016,.124]]
 for(const [b,h,w] of bands)g.box(0,b,0,w,h,w,chalk,stone)
 if(!l)return
 for(let k=0;k<4;k++)g.at(0,0,0,k*PI/2,()=>{
    const {thread:t,scroll:c}=sculpt(g,1,l,stone)
    for(let v of sides){
       g.box(v*.066,.139,.106,.011,.68,.011,chalk,stone)
       if(l>1){
          t([[v*.066,.817,.107],[v*.062,.844,.105],[v*.036,.856,.108],
            [v*.02,.879,.105],[0,.883,.107]],.006,chalk,.95,4,1)
          c(v*.051,1.127,.121,.051,v,.009,white,.546,v)
          c(v*.059,1.067,.119,.036,v,.008,white,.037,-v)
          t([[v*.097,1.082,.12],[v*.062,1.1,.125],[v*.023,1.082,.129],
             [0,1.099,.127],[-v*.022,1.12,.121]],.01,white,.783,5,1)
       }
    }
 })
}
function bottle(g,l){
 const {sweep:f,thread:t,scroll:c}=sculpt(g,1,l,stone)
 g.lathe(0,0,0,[[0,.047],[.018,.054],[.053,.039],[.099,.065],[.139,.072],
    [.161,.054],[.19,.041],[.224,.079]],white,stone,l>1?12:6)
 for(let s of sides){
    f([[.001,.179,0,.038,.034],[s*.08,.189,0,.045,.039],[s*.123,.166,0,.031,.048],
       [s*.145,.207,0,.034,.041],[s*.121,.267,0,.049,.045],
       [s*.062,.276,0,.053,.051],[0,.281,0,.064,.054]],white,l>1?9:5,l>1?2:1)
    if(l<2)continue
    for(let a of sides){
      c(.09*s,.236,a*.045,.047,a,.0065,white,.23,s)
      t([[.027*s,.15,.034*a],[.073*s,.174,.039*a],[.1*s,.151,.042*a],
        [.128*s,.142,.043*a],[.15*s,.161,.041*a]],.008,chalk,.94,4,2)
    }
 }
}
function surround(g,w,d,count){
 const l=g.level
 const dim=[w,d]
 g.box(0,.098,0,w,.058,d,0x85664c,M.grass,1.791)
 for(let i=0;i<4;i++)g.at(0,.099,0,i*PI/2,()=>{
    const span=dim[i%2],z=dim[1-i%2]/2
    const n=count[i%2],width=span/n
    g.box(0,0,z,span,.083,.194,chalk,stone,1.45)
    g.box(0,.082,z,span,.382,.115,white,stone,1.91)
    g.box(0,.461,z,span,.04,.149,white,stone)
    g.box(0,.817,z,span,.048,.131,chalk,stone)
    g.box(0,.863,z,span,.071,.148,white,stone)
    for(let j=0;j<n;j++){
       const x=-span/2+j*width,q=x+width*.5
       if(l)g.piece('树池云纹望柱',x,0,z,1.31,0,post,.812,5.714,44)
       else g.box(x,0,z,.214,1.244,.214,white,stone,1.31)
       if(!l){g.box(q,.5,z,width-.206,.316,.067,edge,M.rail,.647);continue}
       const k=Math.min(3,Math.round((width-.223)/.506))
       for(let a=0;a<k;a++){
         const u=x+.109+(a+.5)*(width-.218)/k
         g.piece('树池如意净瓶',u,.501,z,.351,0,bottle,.267,4.1,44)
       }
       const b=width/2-.199
       for(const v of sides){
          g.box(q,.277+.125*v,z+.061,width-.331,.011,.014,edge,stone)
          g.box(q+v*(b+.028),.149,z+.061,.013,.252,.013,edge,stone)
          if(l>1)for(let s of sides){
            const p=(x,y)=>[q+v*x,.277+s*y,z+.067]
            g.line([p(0,.085),p(b-.148,.085),p(b-.131,.061),p(b-.092,.057),p(b-.071,.033),p(b-.071,0)],.008,white,stone,5)
          }
       }
    }
 })
}
function avenue(g,z0,z1){
 const n=max(1,Math.round((z1-z0)/1.643))
 for(let j=0;j<n;j++){
    const d=(z1-z0)/n,z=z0+(j+.5)*d
    g.box(0,.096,z,1.282,.014,d-.006,j%2?0xe2d9c5:0xddd5c1,stone,1.396)
    const f=g.level?4:0
    for(let i=0;i<f;i++){
      const Z=z+d*((i+.5)/4-.5)
      g.box(0,.109,Z,1.284,.003,.085,0x67554b,M.stone,1.128)
      if(g.level>1)for(let v of sides)g.box(0,.111,Z+v*.042,1.287,.002,.005,0xad9a82,bronze)
    }
    for(let v of sides){
       const x=v*2.527
       g.box(x,.098,z,.325,.01,d-.008,0xded7c7,stone,1.573)
       if(g.level)for(let k of sides)g.box(x+.084*k,.107,z,.041,.003,d-.006,0x674f43,M.stone)
    }
 }
}
function paving(g){
 const l=g.level
 // Flagstones beneath the figures and around the old cypresses.
 g.box(0,.037,-366.797,21.655,.031,12.726,0xa9a18e,M.pave,3.288)
 g.box(0,.046,-350.509,6.438,.043,20.185,0x978c7d,M.pave,2.821)
 g.box(0,.069,-355.532,5.794,.026,29.677,0x817669,M.pave,2.83)
 const tile=.32
 if(l)for(let s of sides){
   // Cut a rotated paving grid at the two uninterrupted inlaid edging
   // strips. The diagonal bond is continuous past the incense burner.
   const u=.641,v=2.361,z=-370.252,q=-340.977
   const quad=(x,z)=>[s*x,.096,z]
   const y=tile/Math.SQRT2
   const line=(x,z,d,h)=>{
     const a=max(0,u-x,d>0?-Infinity:z-q)
     const b=Math.min(h,v-x,d>0?q-z:z-(-370.252))
     if(a>=b)return
     const A=quad(x+a,z+d*a),B=quad(x+b,z+d*b)
     g.quad(A,B,[B[0],.096,B[2]+.009],[A[0],.096,A[2]+.009],0x5f554d,M.stone,undefined,.944,[0,1,0])
   }
   for(let i=-2;i<73;i++){
      const z0=z+i*y*2
      if(z0>z&&z0<q)line(u,z0,1,v-u)
      for(let j=0;j<8;j++){
         const x=u+j*y,z1=z0+y*((j%2)-1)
         if(z1>z+.236&&z1<q)line(x,z1,-1,y)
      }
   }
 }
 g.box(0,.095,-361.72,1.499,.011,1.517,0xb7ae9e,stone,1.644)
 avenue(g,-370.306,-362.478)
 avenue(g,-360.963,cypressZ-1.046)
 avenue(g,cypressZ+1.046,-340.713)
 g.box(0,.077,cypressZ,4.055,.021,2.284,0xbcae98,M.stone,1.484)
}
function guards(g,x,z,w){
 const l=g.level
 const col=0x845225
 g.at(x,.069,z,0,()=>{
   g.box(0,0,0,w+.207,.082,w+.207,chalk,stone,1.67)
   g.box(0,.075,0,w+.097,.018,w+.097,0x917c59,M.grass)
   for(let i=0;i<4;i++)g.at(0,.083,0,i*PI/2,()=>{
      const h=w/2,N=Math.floor(w/.117)
      for(let y of [.051,.855,1.67])g.box(0,y,h,w+.045,.058,.068,col,M.wood,.535)
      if(!l)return
      for(let j=0;j<N;j++){
        const X=w*(j/N-.5)
        g.rod([X,.017,h],[X+.011*sin(j*1.4),1.713,h],.029,j%3?0xa36930:0x724320,M.wood,6,.027)
      }
   })
 })
}
function hedge(g,x,z,size,H,seed){
 const l=g.level,R=rng(seed)
 g.box(x,.063,z,size,H*.741,.612,0x3a542b,M.grass,1.416)
 if(!l)return
 const n=Math.floor(size/.443)
 for(let i=0;i<n;i++){
    const X=x-size/2+size*(i+.5)/n
    spray(g,[X,H*.781,z+R()*.174],.498,.315,R()*TAU,Math.floor(1+R()*4),false,l)
 }
}
export function plantTianyi(world){
 const a=world.add('门外连理柏',0,cypressZ,8.382,44,g=>g.at(0,0,cypressZ,0,()=>{
    surround(g,3.838,2.068,[2,1])
    vintage(g,g.macro?3:g.level,0)
    vintage(g,g.macro?3:g.level,1)
 }),{leaves:true,y:5.946,range:.535})
 a.annexWood=true
 world.add('天一门御路',0,-355.93,18.002,-1,paving,{y:.243,range:.493,cast:false})
 for(let s of sides){
   const row=world.add('天一门侧柏',7.921*s,-362,16.621,-1,g=>{
      const x=7.895*s,z=s>0?-366.696:-366.44
      g.at(x,0,z,0,()=>surround(g,3.719,3.619,[2,2]))
      tree(g,x,z,3.883,s>0?658:979,'square',{inner:s>0?.529:.223,limit:1.478})
      for(const [px,pz,r,w,seed] of [[6.108,-360.849,3.559,1.119,1312],[6.335,-356.341,3.485,1.283,1510],[6.369,-351.22,3.187,1.159,1411]]){
        tree(g,s*px,pz,r*(s===1?.944:1.026),seed+s,'square',{limit:w*.408,stem:.789,inner:.142})
        guards(g,s*px,pz,w)
      }
      hedge(g,s*12.976,-371.377,7.391,.914,s>0?513:792)
      hedge(g,s*14.683,-363.423,6.145,.617,s>0?711:428)
   },{leaves:true,y:5.977,range:.313,detail:1})
   row.trunks=true
 }
}

// The arch at the north foot of the gate is one named specimen.
// The two beds and the red plaque are visible in panorama 3679.
// 3317 looks back at the knot on the east stem and the white paving.
// The dimensions below are photographic proportions. The tree platform
// lists two possible formation techniques, not the history of this tree.
const brokenStems=[
 [[-.814,.041,.01,.388],[-.764,.232,.054,.322],[-.697,.672,.107,.28],[-.674,1.112,.113,.267],
  [-.641,1.466,.11,.269],[-.558,1.742,.109,.249],[-.459,2.022,.087,.241],
  [-.186,2.352,.047,.253],[-.071,2.583,.029,.231],[.015,2.893,.009,.167]],
 [[.833,.021,-.084,.409],[.755,.291,-.099,.309],[.679,.772,-.117,.272],
  [.642,1.098,-.087,.282],[.601,1.412,-.097,.315],[.49,1.712,-.062,.314],
  [.27,2.027,.005,.293],[.084,2.314,.107,.303],[.031,2.643,.092,.275],
  [-.025,2.941,.078,.26],[-.021,3.26,.142,.238],[-.013,3.615,.145,.22],
  [-.092,3.872,.197,.233],[-.258,4.064,.23,.217],[-.367,4.343,.284,.212],
  [-.388,4.72,.286,.189],[-.494,5.31,.244,.167],[-.929,6.154,.169,.142],
  [-.813,6.859,-.041,.122],[-.437,7.795,-.251,.088],[-.438,8.572,-.263,.051],
  [-.127,9.103,.116,.009]]
]
const spurs=[
 [[-.076,2.523,-.037,.173],[-.475,2.549,-.021,.142],[-.816,2.589,-.014,.158],
  [-1.163,2.866,.003,.137],[-1.479,3.291,.076,.14],[-1.847,3.583,.155,.123],
  [-2.034,4.046,.184,.124],[-2.092,4.776,.296,.108],[-2.366,5.467,.177,.098],
  [-2.174,6.048,.112,.082],[-2.431,6.949,.196,.051],[-2.62,7.441,.292,.016]],
 [[.044,3.208,-.03,.137],[.413,3.389,.054,.155],[.741,3.528,.143,.135],
  [1.114,3.731,.158,.129],[1.416,4.171,.166,.142],[1.571,4.655,.094,.141],
  [1.777,4.98,.114,.127],[1.972,5.361,.089,.114],[2.091,5.957,.17,.115],
  [1.949,6.573,.233,.085],[2.304,7.406,.373,.048],[2.336,8.001,.369,.012]],
 [[-.589,1.858,.126,.146],[-.797,2.036,.228,.109],[-.81,2.179,.209,.082],
  [-1.182,2.139,.176,.079],[-1.713,2.11,.149,.068],[-2.538,2.141,.183,.069],
  [-3.364,2.234,.219,.071],[-3.824,2.292,.291,.076],[-4.667,2.312,.156,.065],
  [-5.239,2.437,.221,.054],[-5.939,2.659,.256,.029],[-6.621,2.648,.357,.01]],
 [[-.16,2.967,.048,.091],[-.492,3.286,.19,.088],[-.953,3.47,.282,.084],
  [-1.278,3.413,.309,.071],[-1.921,3.551,.357,.054],[-2.302,3.653,.319,.021]],
 [[-.286,3.256,-.053,.132],[-.518,3.667,-.101,.115],[-.753,3.944,-.111,.119],
  [-.881,4.181,-.176,.125],[-.788,4.655,-.22,.102],[-.775,5.249,-.346,.052],
  [-.591,5.784,-.148,.025],[-.616,6.035,.071,.009]]
]
function scar(g,l,x,y,z,w,h,a,dead=false){
 g.at(x,y,z,a,()=>{
    const col=dead?0xb9a181:0x2e2018
    g.oval(0,0,-.018,w*1.185,h*1.14,.074,0x66513b,wood,l>1?17:8)
    g.oval(0,0,.031,w*.881,h*.925,.038,col,dead?M.wood:wood,l>1?17:8)
    if(l<2)return
    const count=dead?6:4
    for(let i=0;i<count;i++){
      const s=dead?.116+i*.242:.714+i*.197
      const q=Array.from({length:31},(_,j)=>{
        const b=j*TAU/30,r=s*(1+.098*cos(3*b+i*.532)+.043*sin(8*b-i*.231))
        const lift=dead&&i<3?.075-.018*s:.061-.023*(i-count+2)+.01*sin(b*4+i)
        const cut=dead&&i<3?.0036+.001*sin(4*b):.017+.009*sin(b*3+i)+.002*(i-count+2)
        return [w*cos(b)*r+.009*sin(b*5),h*sin(b)*r+.007*cos(b*6),lift,cut]
      })
      bole(g,q,dead&&i<3?0x9b7959:i%2?0x594436:0x877566,l===3?7:5,l===3?2:1,.078,.187)
    }
    if(dead)for(let a of [3.37,1.24,5.308]){
      const line=[1,.724,.677,.374].map((r,i)=>[r*w*cos(a+i*.093),r*h*sin(a+i*.052),.078-r*.009,.005-r*.001])
      bole(g,line,0x554231,5,1)
    }
 })
}
function dividedCrown(g,l){
 const paths=[brokenStems[1],...spurs.slice(0,3)],limits=[14,5,3,6],ends=[20,10,10,10]
 const c=0x78624e
 for(let i=0;i<4;i++){
   const path=paths[i],n=[14,10,12,6][i],U=rng(203+i)
   for(let j=0;j<n;j++){
     const t=j/n,b=limits[i]+(ends[i]-limits[i])*t,k=Math.floor(b),f=b-k
     const p=lerp(path[k],path[k+1],f).slice(0,3)
     const a=i===3?2.267+j*2.197:i===0?j*2.394+.27:j*2.227+i
     const r=(1.269+1.687*U())*(1-t*.385)*(i===3?.49:1)
     const rise=(1.259+U()*.667)*(i===3?.41:1)
     const point=(s,t,q)=>{
       const P=add(p,rad(a+t,r*s,q*rise))
       // The open central sightline continues toward the front flight.
       const wide=Math.abs(P[0])>1.967
       P[2]=clamp(P[2],wide?-1.61:-.466,wide?2.86:2.357)
       return P
     }
     const A=point(.28,-.163,.42),C=point(.65,.196,.72),D=point(1,.047,1)
     const w=(i===3?.577:.937)*(.918+.42*U())*(1.-.323*t)
     const tint=clamp((i===3?2:3)+Math.floor(2.976*U()+.949*t),2,6)
     const R=.082*(1-t*.622)*(i===3?.477:1)
     if(!l){
        if(j%2===0)spray(g,D,w*1.794,w*1.423,a,tint,true,0)
        continue
     }
     bole(g,[[...p,R],[...A,R*.763],[...C,R*.477],[...D,.01]],c,l===1?5:8,2,a,.144)
     spray(g,D,w,w*.917,a,tint,true,l)
     const V=rng(i*31+j*4171+979)
     for(let q=0;q<6;q++){
        const b=a+q*2.199,G=lerp(A,D,.228+.135*q)
        const H=add(G,rad(b,(.419+.597*V())*w,V()*.834-.448))
        if(abs(H[0])<1.861)H[2]=max(H[2],-.613)
        g.rod(G,H,R*.392,c,wood,5,.009)
        const shade=clamp(tint+q%3-1,0,7)
        spray(g,H,w*(.412+V()*.413),w*.573,b,shade,true,l-1)
        if(l>=2)for(let v of sides){
          const F=add(H,rad(b+v*.773,.254+V()*.272,-V()*.344))
          g.rod(H,F,.012,c,wood,4,.004)
          spray(g,F,w*.272,w*.191,b+v*.611,shade,true,0)
        }
     }
   }
 }
}
// Match the inner white flagstones to the 1.282 m modelled outer
// course. The photographs do not establish an absolute trunk diameter.
const walkScale=1.282/.976
function units(g,xScale,yScale,zScale,dx,draw){
 const first=g.n,[x,y,z]=g.tr
 draw()
 const p=g.data
 for(let j=first;j<g.n;j+=7){
   p[j]=x+dx+(p[j]-x)*xScale
   p[j+1]=y+.113+(p[j+1]-y-.113)*yScale
   p[j+2]=z+(p[j+2]-z)*zScale
 }
}
export function splitCypress(g){
 units(g,walkScale,walkScale,walkScale,.042,()=>archTree(g))
}
function archTree(g){
 const l=g.macro?3:g.level
 for(let i=0;i<2;i++){
   const p=brokenStems[i]
   grooved(g,p,l,587+i)
   if(l)g.at(p[0][0],.116,p[0][2],0,()=>roots(g,.249,.743+1.449*i,0x5b4636,9,l>1,.443))
 }
 for(let i=0;i<spurs.length;i++)
   grooved(g,spurs[i],i>2?Math.min(1,l):Math.min(2,l),683+i)
 if(l){
    scar(g,l,.068,2.382,.363,.099,.119,.031,true)
    scar(g,l,-.626,1.489,.362,.058,.113,.151)
    scar(g,l,.783,1.327,-.32,.081,.067,2.666,true)
    scar(g,l,.586,1.71,.196,.074,.075,.432)
    scar(g,l,-.671,1.781,-.118,.069,.126,3.556)
    scar(g,l,1.712,4.89,.211,.072,.135,.622,true)
    // The low, nearly level branch bends up to meet the rest of the crown.
    const b=[[-3.313,2.177,.247,.048],[-3.5,2.421,.233,.056],[-3.731,2.519,.184,.048],
      [-4.232,2.554,.053,.044],[-4.464,2.919,.029,.034],[-5.113,3.241,-.059,.019],[-5.671,3.609,-.214,.007]]
    bole(g,b,0x6d5843,l>1?9:5,3,.154,.127)
    g.at(-.033,2.688,.377,-.046,()=>{
      g.box(0,-.017,-.047,.026,.062,.109,0x3a3329,bronze)
      g.box(0,-.057,0,.164,.114,.012,0x902223,bronze)
      if(l>1){
         for(let v of sides)g.box(.017,-.03+v*.018,.007,.079,.004,.003,0xc89573,bronze)
         g.oval(-.056,.016,.008,.012,.011,.002,0xe4cc9e,bronze,8)
         for(let v of sides)g.oval(v*.072,-.006,.007,.004,.003,.003,0x392619,bronze,6)
      }
    })
 }
 dividedCrown(g,l)
}
// Narrow inlaid walk through the arch. Insets sit level with the pavement,
// with neither rails nor the continuous soil bed found outside the gate.
export function forkPath(g){
 units(g,walkScale,1,1,0,()=>paveArch(g))
}
function paveArch(g){
 const l=g.level,a=-2.598,b=3.179,u=.488,v=1.391
 g.box(0,.078,(a+b)*.5,3.501,.014,b-a,0x998979,M.pave,1.236)
 for(let j=0;j<7;j++){
   const d=(b-a)/7,z=a+d*(j+.5)
   g.box(0,.091,z,2*u,.017,d-.005,j%2?0xd4cdc2:0xe1d9cb,stone,1.015)
   if(l)g.box(0,.108,z+d*.151,2*u+.001,.003,.072,0x675d56,M.stone)
   for(let s of sides){
     g.box(s*1.56,.091,z,.319,.016,d-.008,0xd7cdbb,stone,1.336)
     if(l)for(let v of sides)g.box(s*1.56+.078*v,.107,z,.034,.003,d-.009,0x746051,M.stone)
   }
 }
 for(let s of sides){
   const x=s*(v+u)/2
   g.box(x,.091,0,v-u-.004,.013,1.409,0x5d4b38,M.grass,1.291)
   if(!l)continue
   for(let m of sides){
     g.box(x,.093,m*.722,v-u-.003,.016,.044,0x827366,M.stone)
     const end=m<0?-a:b
     for(let i=0;i<12;i++){
       const z=.752+.364*i
       if(z>end+.862)break
       const k=max(.001,z-end),q=Math.min(v-u,z-.752)
       if(q-k<.025)continue
       const p=(t,dy=0)=>[s*(u+t),.098,m*(z-t+dy)]
       g.quad(p(k),p(q),p(q,.01),p(k,.01),0x4f4438,M.stone,undefined,.937,[0,1,0])
     }
   }
   const R=rng(113+s)
   for(let k=0;k<51;k++){
     const w=.011+R()*.015
     g.oval(x+.818*(R()-.5),.099,(R()-.5)*1.352,w,w*.596,w*1.476,k%3?0x5a4931:0x887057,M.stone,4)
   }
 }
}
