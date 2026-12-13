// Taihe Hall. The seven leaves, arm rail, seat, footrest and support
// are separate solids. The screen is not a billboard of the chair.
// Local origin = top of the raised dais, immediately below the chair.
import {M,C,sides,TAU,mix} from './geometry.js'
import {sculpt} from './ceramic.js'
import {TW,TH,tiles} from './domains.js'
import {resource} from './resource.js'
import {plateRegion,loadBorder} from './scrollframe.js'
export const seatDimensions={height:1.725,width:1.585,seat:.49,foot:.30,depth:.79}
const burnish=0xe6a14c,iron=0x723818,umber=0x9c521f,copper=0xc98032,gold=0xf4bd61,pale=0xffdd87,black=0x371c15
const G=M.gold,L=M.chased
const CW=TW/4,CH=TH/4
let contours
export function reliefAt(u,v){
  return contours?contours[Math.floor(u*CW)+Math.floor(v*CH)*CW]/255:0
}
// Projected carving within an inset in the wood. Build a coarse 3-D
// surface in close views, then shade the fine relief in the fragment stage.
function plate(g,l,key,x,y,z,w,h,flip=0,col=C.white){
  let [a,b,c,d]=tiles[key]
  const u=(a+1.38)/TW,v=(b+1.38)/TH,U=(a+c-1.38)/TW,V=(b+d-1.38)/TH
  const dz=key==='rail'?.008:Math.max(.002,Math.min(.014,w*.024,h*.039))
  const mesh=contours&&l>1&&Math.min(w,h)>.147
  const columns=mesh?Math.min(31,Math.ceil(w*(l>2?37:14))):1,rows=mesh?Math.min(44,Math.ceil(h*(l>2?37:14))):1
  let prev
  for(let j=0;j<=rows;j++){
    const t=j/rows,texV=flip&2?mix(V,v,t):mix(v,V,t)
    const line=[]
    for(let i=0;i<=columns;i++){
      const f=i/columns,texU=flip&1?mix(U,u,f):mix(u,U,f)
      const q=mesh?reliefAt(texU,texV):0
      const pt=[x+w*(f-.5),y+h*(1-t),z+q*dz]
      line.push([pt,texU,texV])
      if(!(i&&j))continue
      const A=prev[i-1],B=prev[i],D=line[i-1]
      g.quad(A[0],B[0],pt,D[0],col,L,[A[1],A[2],texU,texV],1,[0,0,1])
    }
    prev=line
  }
}
function mould(g,x,y,z,w,h,r,col=burnish,mat=G){
  for(const s of sides){
    g.box(x+s*(w-r)*.5,y,z,r,h,r*1.43,col,mat,0,true)
    g.box(x,y+(h-r)*(.5+.5*s),z,w-r*2,r,r*1.43,col,mat,0,true)
  }
}
function fillet(g,y,z,w,h,grade){
  const r=Math.min(.062,.082*w)
  mould(g,0,y,z,w,h,r,umber)
  if(grade){
    mould(g,0,y+.005,z+r*.45,w-.008,h-.01,.0161,copper)
    mould(g,0,y+r-.012,z+r*.418,w-2*r+.024,h-2*r+.024,.013,burnish)
    mould(g,0,y+r+.002,z+r*.261,w-2*r-.004,h-2*r-.004,.007,pale)
  }
}
// A sinuous head with two independently swept horns. At viewing
// distance the silhouette remains, with fine chasing added on approach.
export {mask as goldMask}
function mask(g,l,x,y,z,scale,angle){
  g.at(x,y,z,angle,()=>{
    const {sweep,bead,thread}=sculpt(g,scale,l,G)
    const fine=l>1,n=fine?9:6
    if(!l){bead(0,.008,.117,.084,.063,.109,copper,6);return}
    sweep([[0,.021,-.1,.018],[0,.038,-.016,.069,.081],[0,.031,.047,.052,.079],[0,.006,.098,.034,.044],[0,.019,.154,.022,.067],[0,.026,.176,.011,.046]],copper,n,2,[1,0,0])
    bead(0,-.018,.116,.049,.027,.051,black,n)
    sweep([[0,-.005,-.032,.037],[0,-.038,.069,.025,.053],[0,-.038,.124,.012,.051],[0,-.021,.153,.006,.028]],burnish,n,1,[1,0,0])
    for(const s of sides){
      bead(.062*s,.048,.045,.021,.022,.022,iron,n)
      bead(.066*s,.051,.06,.017,.016,.014,gold,n)
      sweep([[.041*s,.085,-.018,.014],[.056*s,.14,-.066,.012],[.051*s,.172,-.123,.008],[.087*s,.202,-.168,.001]],burnish,5,2)
      thread([[.036*s,.065,.078],[.07*s,.081,.061],[.088*s,.074,.019],[.113*s,.091,-.022]],.014,gold,.21)
      if(!fine)continue
      bead(.069*s,.052,.068,.009,.011,.008,black,7)
      bead(.034*s,.029,.155,.024,.013,.019,gold,8)
      bead(.034*s,.038,.162,.012,.008,.009,iron,6)
      thread([[.055*s,.14,-.077],[.072*s,.139,-.104],[.098*s,.165,-.119]],.008,gold,.24)
      thread([[.039*s,.014,.121],[.102*s,.004,.146],[.147*s,.018,.074],[.174*s,-.006,.063]],.005,pale,.19,5,3)
      for(let k=0;k<4;k++){
        const t=k*.028
        thread([[.05*s,.055-t,.037],[.096*s,.064-t,-.01],[.123*s,.052-t,-.063],[.115*s,.093-t,-.136]],.013,k%2?umber:burnish,.211)
        sweep([[.044*s,-.008,.138-t*.662,.008],[.047*s,-.027,.144-t*.677,.0007]],pale,5)
      }
    }
    if(fine)for(let j=-2;j<=2;j++)thread([[.011*j,-.051,.082],[.022*j,-.077,.079],[.026*j,-.121,.041],[.024*j,-.147,.083]],.007,j%2?burnish:copper,.094)
  })
}
// Twenty-one independent panel inserts with stepped mouldings.
// The central leaf is broader and taller than the ones on either side.
function leaf(g,l,i,w,h){
  const k=Math.abs(i),v=Math.sign(i)||1,mid=k===0
  const body=h-.526,X=w*.5,Y=.497
  g.box(0,.001,0,w+.002,h,.123,iron,M.wood)
  g.box(0,Y,.054,w-.051,body-Y,.044,umber,G)
  fillet(g,0,.081,w-.021,h,l)
  fillet(g,Y-.037,.101,w-.104,body-Y+.078,l)
  const U=w-.218,H=body-Y-.049
  if(mid||k===1){
    const a=mid?.366:.39,key=mid?'centre':v>0?'oneR':'oneL'
    plate(g,l,key,0,Y+H*(1-a),.109,U,H*a+.026,0)
    plate(g,l,k===1?(v<0?'twoL':'twoR'):'oneR',0,Y,.11,U,H*(1-a),mid?3:0,0xefddc2)
  }else{
    plate(g,l,k===2?(v<0?'twoL':'twoR'):'three',0,Y,.109,U,H+.026,v>0&&k===3?1:0)
  }
  if(!l){
    g.box(0,h-.011,.011,w+.034,.068,.161,copper,G)
    return
  }
  for(const [y,t,a] of [[.031,.178,'end'],[.227,.19,'lip'],[body+.062,.19,'lacquer'],[body+.285,.211,mid?'cap':'end']]){
    mould(g,0,y,.092,w-.063,t,.034,copper)
    mould(g,0,y+.017,.114,w-.102,t-.037,.012,burnish)
    plate(g,l,a,0,y+.027,.111,w-.121,t-.055,v<0?1:0,0xe7d3b8)
  }
  for(const y of [.184,.416,body+.011,body+.248,h-.018]){
    g.box(0,y,.021,w+.017,.043,.195,umber,G,0,true)
    g.box(0,y+.008,.121,w+.018,.012,.012,burnish,G,0,true)
  }
  const {thread,bead,scroll,sweep}=sculpt(g,1,l,G)
  for(const s of sides){
    const curl=mid||s===v
    for(let row=0;row<2;row++){
      const y=h+row*.055
      const p=[[0,y+.019,.025],[X*s*.361,y+.019,.024],[X*s*.69,y+.011,.024]]
      if(curl)p.push([s*X*.875,y-.057,.024],[s*(X+.072),y-.069,.013],[s*(X+.144),y+.017,.016],[s*(X+.115),y+.084,.024],[s*(X+.048),y+.097,.042],[s*(X+.02),y+.05,.056],[s*(X+.053),y+.02,.057])
      else p.push([X*s,y+.011,.024])
      thread(p,.042,row?copper:iron,1,8,3)
      if(l>1)thread(p.map(([x,y,z])=>[x,y+.009,z+.048]),.009,row?gold:burnish,.83,6,3)
    }
    if(!curl)continue
    // Cloud grounds and the curled, pierced ridge of each leaf.
    const A=mid?.63:1.1
    const curve=[[X*s*.84,h+.041,.027,.053],[X*s*.97,h+.227,.012,.062],[X*s*.792,h+.295,.051,.067],[X*s*.636,h+.21,.071,.06],[X*s*.359,h+.176,.053,.043],[0,h+.133,.015,.009]]
    sweep(curve,burnish,l>1?9:6,3)
    scroll(X*s*.77,h+.227,.084,.081,1,.024,copper,-.073*s,s)
    if(l>1){
      mask(g,1,X*s*.71,h+.226,.08,.521,-s*1.16)
      for(let a=0;a<6;a++){
        const r=.029+.017*Math.sin(1.441*a),x=X*.78+(a-2)*.051
        scroll(s*x,h+.123+.041*Math.sin(a),.045,r,1,.014,a%2?umber:burnish,A*s,s)
        bead(s*x,h+.199+.066*Math.sin(a*.91),.039,.035,.037,.031,copper,6)
      }
      for(let a=1;a<7;a++){
        const t=a/7,x=s*X*(.191+.456*t)
        thread([[x,h+.151+.038*t,.072],[x+.014*s,h+.184+.034*t,.077],[x+.034*s,h+.158+.026*t,.082]],.0054,gold,.51,4)
      }
    }
  }
  if(mid){
    bead(0,h+.219,.011,.139,.14,.092,copper,9)
    if(l>1)mask(g,2,0,h+.277,.063,.655,0)
  }
}

// Low Sumeru pedestal. The blue-ground apron is behind its own rounded
// bead mouldings. The separate, narrower front footstool has two legs.
function plinth(g,l){
  const {thread,bead,scroll}=sculpt(g,1,l,G)
  const {seat,width,depth}=seatDimensions
  const rail=(y,w,d,h,col,z=0)=>g.box(0,y,z,w,h,d,col,G,0,true)
  rail(.004,1.556,.831,.049,iron)
  rail(.043,1.604,.859,.082,copper)
  rail(.123,1.648,.874,.031,0xc44a25)
  rail(.154,1.619,.853,.054,burnish)
  rail(.202,1.551,.811,.028,copper)
  rail(.228,1.516,.756,.175,iron)
  rail(.394,1.531,.821,.023,burnish)
  rail(.414,width,depth,.076,copper)
  // The published seat height is measured to the bare seat.
  rail(seat,1.501,.726,.081,0xd3a238)
  plate(g,l,'rail',0,.208,.382,1.359,.192)
  plate(g,l,'beads',0,.414,.396,width-.02,.068)
  plate(g,l,'blue',0,.153,.429,1.579,.055)
  for(const v of sides){
    g.at(v*.762,0,0,-v*Math.PI/2,()=>plate(g,l,'rail',0,.221,.001,.712,.167))
    plate(g,l,'skirt',v*.537,.049,.433,.524,.072,v>0?1:0)
    g.box(.722*v,.218,0,.095,.184,.817,copper,G)
    if(!l)continue
    for(const z of [-.377,.377])g.lathe(v*.722,.208,z,[[0,.068],[.041,.068],[.064,.041],[.082,.053],[.096,.051],[.114,.039],[.133,.051],[.172,.044],[.186,.065]],burnish,G,l>1?11:6)
    for(const z of [-.409,.409]){
      thread([[0,.067,z],[.183*v,.06,z],[.38*v,.116,z],[.551*v,.055,z],[.723*v,.062,z],[.772*v,.006,z]],.023,umber,.59,6,3)
      thread([[.479*v,seat+.033,z*.829],[.638*v,seat+.035,z*.829],[.711*v,seat+.037,z*.82],[.73*v,seat+.039,z*.71]],.021,0xe5ae40)
    }
    if(l>1){
      for(let a=0;a<21;a++){
        const x=.021+a*.036
        bead(x*v,.416,.407,.017,.013,.012,burnish,6)
        if(a%4===2)scroll(x*v,.099,.448,.025,1,.007,a%3?copper:gold,.347,v)
      }
      for(const s of sides)thread([[v*.704,.199,.417*s],[v*.637,.253,.41*s],[v*.637,.34,.41*s],[v*.7,.397,.417*s]],.014,gold,.61,6,3)
    }
  }
  g.at(0,0,.661,0,()=>{
    rail(.052,.721,.398,.099,copper)
    rail(.146,.713,.395,.061,bronze)
    rail(.212,.732,.412,.019,burnish)
    rail(.23,.737,.423,.07,0x92816a)
    plate(g,l,'step',0,.147,.199,.704,.064)
    plate(g,l,'foot',0,.061,.201,.701,.083)
    if(!l)return
    for(const v of sides){
      for(const z of [-.17,.174]){
        g.lathe(v*.328,0,z,[[0,.034],[.036,.026],[.071,.044],[.099,.035],[.121,.029],[.14,.036]],copper,G,7)
        scroll(.317*v,.107,z+.039,.04,1,.008,gold,.19,-v)
      }
      thread([[0,.047,.212],[.091*v,.056,.212],[.213*v,.102,.212],[.294*v,.091,.212],[.344*v,.033,.212]],.011,burnish,.93,7,3)
    }
  })
}
const bronze=0x93663d
function seatBack(g,l){
  const {thread,sweep,scroll,bead}=sculpt(g,1,l,G),fine=l>=2
  // Open sides, with a narrow carved splat between the two back uprights.
  g.box(0,.519,-.303,.358,.595,.057,copper,G)
  for(const x of [-.172,.172]){
    g.box(x,.539,-.307,.027,.834,.074,burnish,G)
    if(fine)g.rod([x,.542,-.262],[x,1.379,-.262],.0068,gold,G,7)
  }
  plate(g,l,'plaque',0,.687,-.269,.318,.366)
  plate(g,l,'rinceau',0,.546,-.268,.317,.115)
  g.box(0,1.062,-.299,.352,.026,.079,burnish,G)
  g.box(0,.668,-.299,.352,.021,.079,burnish,G)
  for(const v of sides){
    const X=v*.665
    const positions=[[v*.454,-.311,1.324],[X,.237,1.179]]
    for(const [i,[x,z,h]] of positions.entries()){
      g.post(x,.49,z,.037,h-.49,burnish,G,l?14:6)
      if(l){
        for(const y of [.595,h-.058,h]){
          g.lathe(x,y,z,[[0,.041],[.009,.046],[.023,.046],[.031,.039]],copper,G,9)
        }
        // Two climbing coils at each turned post. Their torsion opens
        // towards the front, leaving a visible gap around the spindle.
        for(let k=0;k<2;k++){
          const curve=[]
          const count=fine?25:12
          for(let j=0;j<=count;j++){
            const f=j/count,a=(f*1.317+i*.128)*TAU*v+k*Math.PI
            const u=.066+.014*Math.sin(9*f)+(1-f)**7*.061
            const t=.003+Math.min(.022,.067*f)+.01*f*f
            curve.push([x+u*Math.sin(a),.621+(h-.67)*f-.055*k,z+Math.cos(a)*u,t])
          }
          sweep(curve,k?umber:copper,fine?8:5,1)
          const [a,b,c]=curve.at(-1)
          mask(g,l===3?2:1,a,b,c,k?.517:.684,v*(k?.691:-.553))
          if(fine)for(let j=2;j<count;j+=3){
            const [a,b,c,r]=curve[j],ox=a-x,oz=c-z
            thread([[a,b,c],[a+ox*.46,b+.012,c+oz*.46],[a+ox*.64,b+.043,c+oz*.64],[a+ox*.99,b+.064,c+oz*.99]],.0071,gold,.14,5,2)
            if(l===3){
              const angle=Math.atan2(oz,ox)
              for(let m=0;m<3;m++){
                const [X,Y,Z,R]=curve[j+m]
                const at=(t,h)=>[X+R*Math.cos(t+angle),Y+h,Z+R*Math.sin(t+angle)]
                for(let n=-2;n<=1;n++){
                  const a=n*.571
                  thread([at(a,.004),at(a+.27,-.004),at(a+.571,.004)],.0024,burnish,.21,4,1)
                }
              }
            }
          }
        }
      }
    }
    // Left and right rails with stepped, cloud-shaped supports.
    const rail=[[0,1.383,-.309,.03],[.153*v,1.406,-.315,.031],[.31*v,1.37,-.323,.033],[.456*v,1.319,-.322,.037],[.573*v,1.343,-.297,.046],[.623*v,1.248,-.219,.041],[.666*v,1.224,-.022,.03],[.677*v,1.193,.127,.04],[.664*v,1.162,.237,.046],[.681*v,1.137,.316,.023]]
    sweep(rail,burnish,l?10:5,l?3:1)
    if(!l)continue
    mask(g,l,.683*v,1.119,.283,.759,-.283*v)
    for(let j=0;j<3;j++){
      const dy=.044*j
      thread([[v*.48,1.288-dy,-.31],[v*.584,1.273-dy,-.165],[v*.619,1.144-dy,.031],[X,1.139-dy,.197]],.013,j%2?copper:umber,.24,5,3)
    }
    sweep([[v*.041,1.295,-.292,.012],[v*.143,1.209,-.267,.023],[v*.079,1.104,-.283,.021],[v*.021,1.16,-.285,.014]],burnish,7,3)
    mask(g,1,.062*v,1.14,-.262,.375,v*1.207)
    if(fine){
      for(let a=0;a<2;a++){
        const y=.574+a*.416
        thread([[.173*v,y,-.295],[.253*v,y+.077,-.296],[.241*v,y+.145,-.284],[.174*v,y+.211,-.304]],.017,copper,.614,7,3)
        for(let j=0;j<2;j++)scroll(.205*v,y+.044+.096*j,-.244,.042,1,.012,burnish,.374*j,v)
      }
      for(let k=1;k<rail.length;k++){
        const a=rail[k-1],b=rail[k]
        for(let i=0;i<4;i++){
          const [x,y,z,r]=a.map((n,t)=>mix(n,b[t],i*.25))
          thread([[x-.009*v,y+.006,z+r],[x,y-.009,z+r+.002],[x+.009*v,y+.009,z+r]],.0038,gold,.25,4,1)
        }
      }
      for(const y of [.736,.885,1.015])bead(v*.117,y,-.267,.014,.016,.012,y===.885?0x7b1b0f:0x23535c,7)
    }
  }
  const H=seatDimensions.height
  if(!l){g.oval(0,1.44,-.32,.151,.213,.057,copper,G,8);return}
  sweep([[0,1.316,-.347,.057],[-.086,1.378,-.341,.064],[.063,1.472,-.331,.057],[0,1.536,-.309,.043]],copper,9,4)
  mask(g,l,0,1.549,-.285,.844,0)
  for(const v of sides){
    thread([[0,1.411,-.291],[v*.105,1.447,-.298],[v*.131,1.506,-.29],[v*.163,1.519,-.301]],.017,copper,.32,7,3)
    scroll(v*.118,1.446,-.277,.044,1,.011,burnish,.134,v)
  }
  bead(0,H-.028,-.283,.037,.028,.024,0xaa3919,11)
  bead(0,1.229,-.277,.036,.036,.031,0x985324,9)
  bead(0,.871,-.266,.03,.024,.014,0x84220e,8)
}
export function throne(g,l){
  // The two superimposed stands are distinct from the 49 cm seat.
  g.box(0,.002,-1.995,4.869,.049,1.08,iron,M.wood)
  g.box(0,.051,-1.995,4.921,.039,1.112,copper,G)
  g.box(0,.09,-1.995,4.949,.037,1.143,umber,G)
  plate(g,l,'beads',0,.053,-1.414,4.843,.063)
  g.box(0,.001,-.129,3.24,.049,2.949,iron,M.wood)
  g.box(0,.049,-.129,3.301,.036,2.991,umber,G)
  g.box(0,.085,-.129,3.328,.051,3.021,copper,G)
  plate(g,l,'beads',0,.054,1.383,3.315,.067)
  g.box(0,.138,-.129,3.349,.023,3.046,0xd4a85d,G)
  g.quad([-1.664,.164,-1.634],[1.664,.164,-1.634],[1.664,.164,1.382],[-1.664,.164,1.382],C.white,M.throneMat,[0,0,1,1],1,[0,1,0])
  g.box(0,.165,.052,1.799,.037,1.487,0x6c3018,M.wood)
  g.box(0,.202,.052,1.888,.042,1.546,burnish,G)
  g.at(0,.244,-.022,0,()=>{plinth(g,l);seatBack(g,l)})
  const widths=[.956,.686,.631,.617],heights=[3.194,2.945,2.753,2.584]
  g.at(0,.124,-2.036,0,()=>leaf(g,l,0,widths[0],heights[0]))
  for(const v of sides){
    let X=widths[0]*.5,Z=-2.036
    for(let k=1;k<=3;k++){
      const a=[0,.019,.128,.235][k],w=widths[k],h=heights[k]
      const x=w*.5*Math.cos(a),z=w*.5*Math.sin(a)
      g.at(v*(X+x),.124,Z+z,v*a,()=>leaf(g,l,k*v,w,h))
      X+=2*x;Z+=2*z
    }
  }
}

// Each state room has its own UV layout. Before replacing a completed
// atlas, keep one of its existing small mip levels on the GPU. This never
// copies pixels to JS and adds no work or request to the first view.
// Never cache a packed entry swatch: the two halls in region 8 place
// different window and carpet samples in its unused corners.
function rememberSeat(gpu){
  const {gl,seatRegion:region,seatMap:full,seatWidth:w,seatHeight:h}=gpu
  if(!full||gpu.seatPrimer||![1,2,3,7,8].includes(region)||!w||!h)return
  const cards=gpu.seatCards??=new Map()
  if(cards.has(region))return
  let level=0
  while((Math.max(w,h)>>level)>256)level++
  if(!level||gl.isContextLost())return
  const fb=gl.createFramebuffer()
  if(!fb)return
  // This runs before a scene pass. The scene leaves the default
  // framebuffer and texture unit zero bound. Do not change its draw FBO.
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb)
  try{
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,full,level)
    if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return
    const tex=gl.createTexture()
    if(!tex)return
    gl.activeTexture(gl.TEXTURE15)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,w>>level,h>>level,0)
    textureParams(gl)
    cards.set(region,tex)
    // Each card including its mip chain takes at most 349,524 RGBA bytes.
    if(cards.size>(gpu.low?2:3)){
      const first=cards.keys().next().value
      gl.deleteTexture(cards.get(first))
      cards.delete(first)
    }
  }finally{
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
    gl.deleteFramebuffer(fb)
    gl.activeTexture(gl.TEXTURE0)
  }
}
function textureParams(gl){
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.generateMipmap(gl.TEXTURE_2D)
}
function dropSeat(gpu){
  if(gpu.seatMap&&gpu.seatCards?.get(gpu.seatRegion)!==gpu.seatMap)gpu.gl.deleteTexture(gpu.seatMap)
  gpu.seatMap=null
  gpu.seatPrimer=false
}
function forgetCards(gpu){
  const cards=gpu.seatCards
  if(!cards?.size)return
  if(cards.get(gpu.seatRegion)===gpu.seatMap)dropSeat(gpu)
  for(const t of cards.values())gpu.gl.deleteTexture(t)
  cards.clear()
}
function switchSeat(gpu,region){
  if(gpu.seatMap&&gpu.seatRegion===region)return
  const {gl,seatCards:cards}=gpu
  const saved=cards?.get(region)
  if(saved){
    cards.delete(region)
    cards.set(region,saved)
  }
  if(gpu.seatMap){
    rememberSeat(gpu)
    dropSeat(gpu)
  }
  if(!saved)return
  gl.activeTexture(gl.TEXTURE15)
  gl.bindTexture(gl.TEXTURE_2D,saved)
  gl.activeTexture(gl.TEXTURE0)
  gpu.seatMap=saved;gpu.seatRegion=region
  gpu.seatPrimer=true;gpu.primerHall=0
}

async function load(gpu,world,region){
  const blob=await resource(region===8?'./assets/harmony-relief.webp?v=af43701092b9':region===7?'./assets/qian-screen.webp?v=359fcf16706e':region===5?'./assets/frame-yangxing.webp':region===6?'./assets/frame-yangxin.webp':region===4?'./assets/yangxinmen.webp':region===3?'./assets/yangxin.webp':region===2?'./assets/huangji.webp':'./assets/carved-seat.webp',r=>r.blob())
  if(gpu.nextSeat!==region||gpu.gl.isContextLost())return
  let img
  try{img=await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}
  catch{
    img=new Image();img.src=URL.createObjectURL(blob)
    try{await img.decode()}finally{URL.revokeObjectURL(img.src)}
  }
  install(gpu,world,region,img,false)
}
function install(gpu,world,region,img,primer){
  try{
    if(region!==gpu.nextSeat||gpu.gl.isContextLost())return
    if(region===1&&!contours){
      const canvas=document.createElement('canvas')
      canvas.width=CW;canvas.height=CH
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(img,0,0,CW,CH)
      const pixels=ctx.getImageData(0,0,CW,CH).data
      contours=new Uint8Array(CW*CH)
      for(let j=0;j<contours.length;j++)contours[j]=Math.min(255,Math.max(0,(pixels[j*4]-56)*1.68))
      for(const m of world.loaded)if(m.geo.name==='金漆宝座'&&m.level>1||m.geo.name==='蟠龙藻井'&&m.level>0){
        world.loaded.delete(m);world.bytes-=m.data.byteLength+(m.index?.byteLength||0);m.geo.cache[m.level]=null
        world.releaseBuffers(m,gpu.gl)
      }
    }
    const gl=gpu.gl
    if(region===5||region===6)loadBorder(gpu,world,img,region)
    gl.activeTexture(gl.TEXTURE15)
    dropSeat(gpu)
    gpu.seatWidth=img.width;gpu.seatHeight=img.height
    gpu.seatRegion=region;gpu.seatMap=gl.createTexture();gpu.seatPrimer=primer
    gl.bindTexture(gl.TEXTURE_2D,gpu.seatMap)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
    textureParams(gl)
    gl.activeTexture(gl.TEXTURE0)
  }finally{img.close?.()}
}
export function trackSeat(gpu,world,c,visible,redraw){
  const gl=gpu.gl
  if(!gl)return
  const focus=c.span<19&&!c.lining&&!c.courtInterior&&visible.find(m=>
    m.level>1&&plateRegion(m.geo.tablet?.i)&&Math.hypot(c.x-m.geo.x,c.z-m.geo.z)<6.625)
  const region=gpu.nextSeat=focus?plateRegion(focus.geo.tablet.i):c.lining?.id===4||c.lining?.id===5?8:c.lining?.id===7?7:c.lining?.id===19?3:c.lining?.id===21?2:c.courtInterior?1:
    !c.lining&&c.span<37&&Math.abs(c.x+109.18)<16&&Math.abs(c.z+162.93)<8.9?4:0
  if(!region||region===1&&!visible.some(m=>m.geo.name==='金漆宝座'||m.geo.name==='蟠龙藻井'||m.geo.name==='宝座前陈设'||m.geo.tablet?.inside)){
    // Turning around in the same building may uncover the seat again.
    // Jumping to another site must not pin an entire room in the garden.
    if(c.place!==gpu.seatPlace){
      gpu.nextSeat=0
      if(gpu.seatTimer){clearTimeout(gpu.seatTimer);gpu.seatTimer=0}
      forgetCards(gpu);dropSeat(gpu)
      gpu.seatPlace=c.place
    }else if((gpu.seatMap||gpu.seatCards?.size)&&!gpu.seatTimer)gpu.seatTimer=setTimeout(()=>{
      forgetCards(gpu);dropSeat(gpu);gpu.seatTimer=0
    },41000)
    return
  }
  gpu.seatPlace=c.place
  if(gpu.seatTimer){clearTimeout(gpu.seatTimer);gpu.seatTimer=0}
  switchSeat(gpu,region)
  // Zhonghe and Baohe share one high-resolution image but the two
  // fast views pack their unused regions with different details.
  if(gpu.seatPrimer&&region===8&&gpu.seatRegion===8&&gpu.primerHall&&gpu.primerHall!==c.lining?.id){
    dropSeat(gpu)
  }
  const inlay=window.palaceArrival?.inlay
  if(!gpu.seatMap&&inlay&&inlay.id===c.lining?.id&&(region===2||region===3||region===8)){
    delete window.palaceArrival.inlay
    gpu.primerHall=inlay.id
    install(gpu,world,region,inlay.img,true)
  }
  if(gpu.seatMap&&region===gpu.seatRegion&&!gpu.seatPrimer)return
  if(c.span>9&&navigator.connection?.saveData)return
  // Changing halls must not inherit another room's timeout or cooldown.
  // Limit overlapping downloads during a quick sequence of visits.
  const jobs=gpu.seatJobs||(gpu.seatJobs=new Set())
  const retries=gpu.seatRetries||(gpu.seatRetries=new Float64Array(9))
  if(jobs.has(region)||jobs.size>=2||performance.now()<retries[region])return
  jobs.add(region)
  load(gpu,world,region).catch(()=>{retries[region]=performance.now()+30000}).finally(()=>{
    jobs.delete(region);if(gpu.nextSeat)redraw()
  })
}
