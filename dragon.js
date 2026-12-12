// The projections, relative scale and carving are inferred from views of the Three Terraces.
import {M,TAU,sides,sub,norm,cross,add,mul,lerp,clamp} from './geometry.js'
import {rings,floorH} from './stone.js'
const stone=0xf4ecdc,lip=0xe1d6c2,light=0xfff6e5,ash=0xc3b6a2,cut=0x948675
export const spouts=[]
for(let i=0;i<3;i++)rings(i,([x,z],[u,v])=>{
  const dx=u-x,dz=v-z,d=Math.hypot(dx,dz),n=Math.max(1,Math.round(d/(2.52*.98)))
  for(let j=1;j<n;j++){
    const X=x+dx*j/n,Z=z+dz*j/n
    spouts.push({x:X,y:(i+1)*floorH,z:Z,angle:Math.atan2(dz,dx),tier:i,dx:-dz/d,dz:dx/d,key:spouts.length})
  }
})
// Ring loft along the projecting axis. Each row gives z, centre height, half width, half depth.
function head(g,detail){
  const fine=detail===3,mid=detail>=2
  const n=fine?32:mid?12:detail?7:5
  g.macro=fine
  const oval=(x,y,z,a,b,c,col=stone,k=1,segments=fine?16:7)=>g.oval(x,y,z,a,b,c,col,M.marble,segments,k)
  function loft(rows,col,k=1){
    const v=(i,j)=>{
      const [z,y,w,h]=rows[i],t=TAU*j/n
      return [w*Math.cos(t),y+h*Math.sin(t),z]
    }
    const normal=(i,j)=>norm(cross(sub(v(i,j+1),v(i,j-1)),sub(v(Math.min(i+1,rows.length-1),j),v(Math.max(i-1,0),j))))
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
      const ids=[[i-1,j],[i-1,j+1],[i,j+1],[i,j]]
      const p=ids.map(q=>v(...q))
      g.quad(...p,col,M.marble,[j/n,0,(j+1)/n,1],k,ids.map(q=>normal(...q)))
    }
  }
  if(!detail){
    loft([[.18,-.235,.19,.19],[.68,-.252,.204,.19],[1.08,-.158,.09,.108],[1.13,-.147,.002,.002]],lip)
    return
  }
  loft([[.16,-.234,.177,.18],[.38,-.224,.208,.196],[.53,-.226,.223,.212],
    [.71,-.245,.209,.17],[.83,-.25,.165,.135],[.92,-.24,.143,.046],[.94,-.245,.002,.002]],stone)
  // Separate lower jaw and upper lip. The outlet is recessed behind both.
  loft([[.48,-.34,.172,.096],[.716,-.363,.185,.084],[.866,-.388,.152,.055],
    [.968,-.392,.114,.049],[1.006,-.391,.082,.036],[1.022,-.385,.003,.002]],lip,.94)
  loft([[.666,-.19,.181,.117],[.813,-.194,.174,.109],[.966,-.166,.156,.109],
    [1.043,-.124,.136,.126],[1.115,-.09,.098,.097],[1.145,-.08,.003,.002]],stone)
  if(!mid)return
  // A tapering tube follows a Catmull-Rom interpolated carving path.
  function ridge(path,r,color,k=1,steps=fine?5:1,count=fine?8:4){
    const p=[]
    for(let j=0;j<path.length-1;j++){
      const a=path[Math.max(0,j-1)],b=path[j],c=path[j+1],d=path[Math.min(path.length-1,j+2)]
      for(let q=0;q<steps;q++){
        const t=q/steps
        p.push(b.map((x,i)=>x+.5*t*(c[i]-a[i]+t*(2*a[i]-5*x+4*c[i]-d[i]+t*(3*x-a[i]-3*c[i]+d[i])))))
      }
    }
    p.push(path.at(-1))
    let prev,up=[1,0,0]
    for(let i=0;i<p.length;i++){
      const V=norm(sub(p[Math.min(p.length-1,i+1)],p[Math.max(0,i-1)]))
      const A=norm(cross(V,up));up=norm(cross(A,V))
      const radius=r*(.09+.91*Math.pow(Math.max(0,Math.sin(Math.PI*i/(p.length-1))),.46))
      const row=[]
      for(let j=0;j<count;j++){
        const t=j*TAU/count,N=add(mul(A,Math.cos(t)),mul(up,Math.sin(t)))
        row.push([add(p[i],mul(N,radius)),N])
      }
      if(prev)for(let j=0;j<count;j++){
        const b=(j+1)%count,q=[prev[j],prev[b],row[b],row[j]]
        g.quad(...q.map(a=>a[0]),color,M.marble,[0,0,1,1],k,q.map(a=>a[1]))
      }
      prev=row
    }
  }
  // Flared, hollow drain, set into the open mouth.
  oval(0,-.314,.931,.124,.066,.025,0x55493c,.54)
  for(let i=0;i<n;i++){
    const q=(j,z,r)=>[Math.cos(j*TAU/n)*r,-.314+Math.sin(j*TAU/n)*r*.74,z]
    g.quad(q(i,.923,.064),q(i+1,.923,.064),q(i+1,.993,.081),q(i,.993,.081),0x55493f,M.marble,[0,0,1,1],.54)
    g.quad(q(i,.993,.081),q(i+1,.993,.081),q(i+1,.99,.099),q(i,.99,.099),lip,M.marble,[0,0,1,1],.83,[0,0,1])
  }
  for(const side of sides){
    const P=path=>path.map(([x,y,z])=>[side*x,y,z])
    const dot=(x,...tail)=>oval(x*side,...tail)
    const carve=(path,r,color=light,k=1)=>ridge(P(path),r,color,k)
    dot(.136,-.237,.628,.098,.152,.159,lip)
    dot(.165,-.165,.728,.06,.078,.092,ash,.86)
    dot(.199,-.162,.737,.048,.055,.059,light)
    dot(.23,-.157,.752,.02,.032,.03,lip,.84)
    dot(.135,-.085,1.003,.055,.097,.108,light)
    dot(.104,-.111,.872,.071,.055,.059,stone)
    dot(.093,-.388,.894,.052,.058,.063,stone)
    carve([[.201,-.139,.44],[.198,-.086,.554],[.167,-.075,.686],[.168,-.099,.77],[.179,-.129,.799]],.048,stone)
    carve([[.206,-.315,.51],[.227,-.296,.656],[.204,-.278,.759],[.163,-.251,.85],[.11,-.181,.913]],.021,light)
    if(!fine)continue
    dot(.248,-.152,.755,.005,.016,.014,cut,.9)
    // Spiral scrolls cut into the projecting snout and the rounded chin.
    for(const [x,y,z,r] of [[.188,-.08,1.018,.081],[.15,-.39,.89,.04]]){
      const loop=[]
      for(let i=0;i<=24;i++){
        const t=-1.48+i*.386,a=r*(1-i/26)
        loop.push([x-.018*(a/r)**2,y+Math.sin(t)*a,z+Math.cos(t)*a])
      }
      ridge(P(loop),.0039,cut,.87,2,5)
      ridge(P(loop.map(([x,y,z])=>[x+.001,y+.004,z])),.0033,light,1,2,5)
    }
    dot(.155,-.093,.879,.018,.029,.026,ash,.87)
    dot(.166,-.099,.882,.008,.018,.018,cut,.79)
    for(let l=0;l<3;l++){
      const h=-.177-.034*l
      carve([[.173,h,.324],[.206,h+.013,.437],[.225,h-.011,.543],[.233,h,.628],[.222,h-.016,.682]],.011,lip)
      carve([[.198,h-.024,.398],[.215,h-.019,.476],[.233,h-.031,.574],[.232,h-.012,.646]],.0028,cut,.9)
    }
    carve([[.155,-.142,.868],[.17,-.193,.89],[.196,-.229,.829],[.224,-.221,.729],[.235,-.252,.634],[.227,-.241,.562],[.212,-.263,.49]],.0095)
    carve([[.155,-.152,.872],[.176,-.199,.894],[.201,-.236,.829],[.229,-.229,.729],[.233,-.259,.631],[.208,-.255,.517]],.0037,cut)
    carve([[.196,-.181,.438],[.244,-.145,.449],[.252,-.116,.499],[.222,-.128,.575],[.2,-.132,.624]],.03,stone)
    carve([[.233,-.161,.448],[.261,-.133,.478],[.241,-.128,.532]],.009,ash)
    carve([[.195,-.344,.609],[.181,-.349,.733],[.155,-.334,.821],[.126,-.342,.912]],.008,cut,.78)
    for(let j=0;j<3;j++){
      let x=side*(.089+.019*j),z=.98-.035*j
      g.rod([x,-.252,z],[x*.96,-.305-.018*(j===1),z+.009],.018,light,M.marble,8,.006)
    }
    for(let j=0;j<4;j++){
      const x=.041*j
      carve([[x,-.069,.341],[x+.003,-.028+x*.22,.497],[x+.011,-.035-x*.14,.574],[x+.025,-.083,.712]],.01,stone)
    }
  }
}
export function addSpouts(world){
  for(const p of spouts){
    const obj=world.add('排水螭首',p.x,p.z,1.44,3,(g,l)=>g.at(p.x,p.y,p.z,p.angle,()=>head(g,g.macro?3:l)),{y:p.y-.22})
    obj.spout=p
  }
}
export const hero=spouts.find(p=>p.tier===0&&p.dz===1&&Math.abs(p.x-24.1)<.01&&p.z>160)
export const rainView=c=>c.place===3&&c.framing>=11
export const mouth=p=>[p.x+p.dx*.962,p.y-.316,p.z+p.dz*.962]
