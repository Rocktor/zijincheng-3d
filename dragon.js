// The projections, relative scale and carving are inferred from views of the Three Terraces.
import {M,TAU,sides,sub,norm,cross,add,mul,lerp,clamp} from './geometry.js'
import {sideFlights,middleZ,rearZ,gateEnd} from './court-plan.js'
import {rings,floorH} from './stone.js'
const stone=0xf4ecdc,lip=0xe1d6c2,light=0xfff6e5,ash=0xc3b6a2,cut=0x948675
export const spouts=[]
for(let i=0;i<3;i++)rings(i,([x,z],[u,v])=>{
  const dx=u-x,dz=v-z,d=Math.hypot(dx,dz),n=Math.max(1,Math.round(d/(2.52*.98)))
  for(let j=1;j<n;j++){
    const X=x+dx*j/n,Z=z+dz*j/n
    // A side outlet may miss its own stair break but still discharge
    // across an adjacent flight, a wing wall or the cap of a gate base.
    const V=Math.abs(X),test=[1,2.05,3.24].some(t=>{
      const xx=V-dz/d*Math.sign(X)*t,zz=Z+dx/d*t
      if(xx>=52.7&&[middleZ,rearZ].some(c=>Math.abs(zz-c)<1.06||xx>65.8&&Math.abs(zz-c)<gateEnd+.5))return true
      return sideFlights.some(([tier,edge,a,b,w,L])=>tier<=i&&
        (edge===2?Math.abs(xx-a)<=w/2+.48&&zz>b-.55&&zz<b+L+.55:
          Math.abs(zz-b)<=w/2+.48&&xx>a-.55&&xx<a+L+.55))
    })
    if(test)continue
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

// Smaller marble terraces have their own discharges. Positions follow the
// divisions of each rank of balusters. Leave stair openings, adjoining decks
// and the short spans beside the bronze lions clear. Counts are estimates.
for(const p of spouts)p.id=p.z<6?5:p.z<53?4:3
const selected=new Map()
import {paired,ritual,deckWidth} from './wings-plan.js'
function outlets(id,x,z,H,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const local=(a,b)=>[a*c-b*s,b*c+a*s]
  return (X,Z,endX,endZ,dx,dz,{style=1,ground=.081,skip=()=>false,guide=false}={})=>{
    const n=Math.max(1,Math.round(Math.hypot(endX-X,endZ-Z)/(2.52*style)))
    const [nx,nz]=local(dx,dz)
    for(let j=1;j<n;j++){
      const u=X+(endX-X)*j/n,v=Z+(endZ-Z)*j/n
      if(skip(u,v))continue
      const [a,b]=local(u,v)
      const p={id,x:x+a,y:H,z:z+b,tier:0,angle:Math.atan2(-nx,nz),dx:nx,dz:nz,key:spouts.length,ground}
      spouts.push(p)
      if(guide&&(!selected.has(id)||Math.abs(j/n-.53)<selected.get(id).diff))selected.set(id,{p,diff:Math.abs(j/n-.53)})
    }
  }
}
function court(id,x,z,w,d,h,stair,style,back=false,yaw=0,base=.078){
  const add=outlets(id,x,z,h,yaw),a=w*.5,b=d*.5
  for(const v of sides){
    const skip=(u,t)=>id===2&&Math.abs(Math.abs(u)-22.57)<1.56||[14,15].includes(id)&&Math.abs(Math.abs(u)-21.41)<3.06
    add(stair*.5*v,b,a*v,b,0,1,{style,skip,guide:v===1&&id!==9,ground:base})
    add(a*v,b,a*v,-b,v,0,{style,skip:(x,z)=>id>=37&&(id===37||id===38?z>-.3:Math.abs(z)<1.53)})
    if(back)add(stair*.5*v,-b,a*v,-b,0,-1,{style,skip,guide:id===9&&v===1})
  }
}
court(2,0,303.8,56.51,30.49,4.26,19,1.02,true)
court(6,0,-126.8,33.72,18.54,1.5,18.574,.921)
court(9,0,-296.06,51.71,25.22,2.96,14.5,.826,true)
// Split at the former count so that the keys already used for droplets
// at the other stops remain stable.
import {qinanGrid as qin,qinMouths} from './qinan-plan.js'
function qinOutlet(p){
 const {dx,dz}=p
 const obj={...p,id:10,y:qin.h-.046,tier:0,key:spouts.length,angle:Math.atan2(-dx,dz),ground:.069}
 spouts.push(obj)
 if(dz===-1&&p.x>.3&&p.x<1)selected.set(10,{p:obj})
}
qinMouths.slice(0,20).forEach(qinOutlet)
court(14,105,199.91,58.22,23.54,2.45,13.57,1,false,Math.PI/2)
court(15,-105,198.5,58.22,23.54,2.45,13.57,1,false,-Math.PI/2)
// Discharge only over free faces, avoiding staircases, the elevated
// causeway, copper vessels, side walls and the two ends of each passage.
for(const p of paired){
  const {id,x,z,step:h,gate:q}=p,style=.82
  const F=outlets(id,x,z,h),A=deckWidth(p)/2,E=p.entry-z,U=p.z-p.hall.d/2-z
  const G=outlets(q.id,q.x,q.z,h),T=q.deck/2
  for(const v of sides){
    F(p.neck/2*v,E,A*v,E,0,1,{style,guide:v<0})
    F(A*v,E,A*v,U,v,0,{style})
    G((q.pos+q.stair/2)*v,T,q.top*v,T,0,1,{style,guide:v<0})
    G(q.top*v,T,q.top*v,-T,v,0,{style,skip:(x,t)=>t>(id===16?1.196:5.0)&&t<(id===16?4.215:8)})
    G(p.neck/2*v,-T,q.top*v,-T,0,-1,{style})
  }
}
const offerings=outlets(23,ritual.x,ritual.entry+6,ritual.step)
for(const v of sides){
  offerings(12.503*v,6,20*v,6,0,1,{style:.922,guide:v>0})
  offerings(v*20,6,v*20,1.603,v,0,{style:.922})
  offerings(v*20,-1.926,v*20,-6,v,0,{style:.922})
}
// Match the mitred returns of the new gate terraces. The glazed side
// walls occupy the middle / north parts of some returns.
court(37,292.62,-131.42,31.288,15.622,1.52,18.275,.832)
court(38,-223.44,-68.13,27.406,15.115,1.089,15.93,.739)
court(48,292.56,-262.04,23.398,14.47,1.067,15.702,.698,false)
const inner=outlets(7,0,0,2.96)
const joint=outlets(8,0,0,2.96)
for(const v of sides){
  const F=-195.452,B=-241.96,X=26.467
  inner(5.362*v,F,8.381*v,F,0,1,{style:.73})
  inner(13.689*v,F,X*v,F,0,1,{style:.91,guide:v===1})
  inner(X*v,F,X*v,B,v,0,{style:.91})
  inner(X*v,B,10.65*v,B,0,-1,{style:.91})
  joint(10.64*v,-242,10.64*v,-254.7,v,0,{style:.79,guide:v===1})
  joint(10.64*v,-273.14,10.64*v,-283.67,v,0,{style:.79})
}
for(const [id,x,z,w] of [[21,292.62,-195+21.11/2+7.51,43.88*.881]]){
  const add=outlets(id,x,z,1.93)
  for(const v of sides){
    add(4.41*v,6,(w*.5-(id===21?0:3.67))*v,6,0,1,{guide:v===1})
    if(id===21){
      add(v*w*.5,6,v*w*.5,1.318,v,0)
      add(v*w*.5,-2.414,v*w*.5,-6,v,0)
    }else add(v*w*.5,6,v*w*.5,-6,v,0)
  }
}
const ci=outlets(20,-223.44,-117.01+20.13/2+7.51,1.93)
for(let v of sides){
  ci(v*3.08,6,v*5.124,6,0,1,{style:.597,ground:1.081})
  ci(v*9.67,6,v*19.09,6,0,1,{style:.749,skip:u=>Math.abs(u)<13.7})
  ci(v*19.09,6,v*19.09,1.756,v,0,{style:.781})
  ci(v*19.09,-1.756,v*19.09,-6,v,0,{style:.781})
}
selected.set(20,{p:spouts.find(p=>p.id===20&&p.dz>.98&&p.x>-208&&p.x<-206)})
selected.set(41,{p:spouts.find(p=>p.id===41&&p.dx<-.98&&p.z<334&&p.z>332)})
for(const id of [4,5]){
  const pick=id===4?p=>p.dx>.98&&p.z>18&&p.z<21.2:p=>p.dz<-.98&&p.x>17&&p.x<23
  selected.set(id,{p:spouts.find(p=>p.id===id&&p.tier===0&&pick(p))})
}
// The pool wall outlet is documented, its size and position are inferred.
// Keep the lip clear of the stone cap. Runoff in rain is illustrative.
for(let v of sides){
 const p={id:50,x:53.27+v*9.451,y:.599,z:-410.194-.806*v,tier:0,key:spouts.length,angle:v*TAU/4,dx:-v,dz:0,ground:.095,size:.489}
 spouts.push(p)
 if(v>0)selected.set(p.id,{p})
}
qinMouths.slice(20).forEach(qinOutlet)
export const rainStops=[2,3,4,5,6,7,8,9,10,50,14,15,16,17,20,21,23,37,38,41,42,48]
export function outletShot(id){
  const p=selected.get(id)?.p
  if(!p)return
  if(id===10)return ['吐水',p.x,1.782,p.z-.544,Math.PI+.658,.064,1.727,1.448,.1,1.753]
  if(id===50)return ['吐水',p.x-.425,.443,p.z,-1.055,.232,1.257,1.475,.22,1.334]
  const yaw=Math.atan2(p.dx,p.dz)+(id===4?-.227:id===20?.484:id===41?-.604:id>=37?.858:-.982)
  return ['吐水',p.x+p.dx*.788,p.y-.333,p.z+p.dz*.788,yaw,id===4?-.077:.046,id===4?2.515:2.851,id===4?1.274:1.642,1.128,2.43]
}

export function addSpouts(world){
  for(const p of spouts){
    const obj=world.add('排水螭首',p.x,p.z,1.44,p.id,(g,l)=>g.at(p.x,p.y,p.z,p.angle,()=>{
      head(g,g.macro?3:l)
      if(p.size)for(let j=0;j<g.n;j+=7){
        g.data[j]=p.x+(g.data[j]-p.x)*p.size
        g.data[j+1]=p.y+(g.data[j+1]-p.y)*p.size
        g.data[j+2]=p.z+(g.data[j+2]-p.z)*p.size
      }
    }),{y:p.y-.22})
    obj.spout=p
  }
}
export const hero=spouts.find(p=>p.tier===0&&p.dz===1&&Math.abs(p.x-24.1)<.01&&p.z>160)
export const mouth=p=>[p.x+p.dx*.962*(p.size||1),p.y-.316*(p.size||1),p.z+p.dz*.962*(p.size||1)]
