// Shenwumen and the two Hua gates. Local +Z points outside the city.
// Published counts are separated from fitted dimensions; see survey.html.
import {C,M,sides,TAU,norm} from './geometry.js'
const {sin,cos,PI,abs,max,min,pow,round}=Math
const aged=0x58392b,nickel=0xb3773f,wood=0x98301e,wax=0xc78c46
const plaster=0xc64d35,soffit=0xb49069,stone=0xcdbfb1,foot=0xb1a599
export const cityPortals=[[-9.31,4.73,5.43,false],[0,5.31,6.02,true],[9.31,4.73,5.43,false]]
export function nailGrid(id,r,h){
  const nx=id===12||id==='yemen'?8:9
  const studs=[]
  for(let j=0;j<9;j++)for(let i=0;i<nx;i++){
    const x=((i+.5)/nx-.5)*r*.981
    const y=.163+h*(.068+j*.108)
    studs.push([x,y])
  }
  return studs
}
function bolt(g,l,R,H,s,grid){
  // Circular convex heads with an oxidised rim, all on the same centres
  // as the coarse mesh. Back straps face the city.
  const near=l>1,n=near?10:6
  const p=(x,y,t,z,r)=>[x+r*sin(t),y+r*cos(t),z]
  if(near)for(const [x,y] of grid){
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=a+TAU/n
      let u=p(x,y,a,.007,.077),v=p(x,y,b,.007,.077)
      for(const [z,r,c] of [[.015,.074,0x52301d],[.021,.058,0xb28048],[.048,.039,0x79502e]]){
        const U=p(x,y,a,z,r),V=p(x,y,b,z,r)
        const f=t=>norm([sin(t),cos(t),z>.03?.852:.314])
        g.quad(u,v,V,U,c,M.bronze,[0,0,1,1],1,[f(a),f(b),f(b),f(a)])
        u=U;v=V
      }
      g.tri(u,v,[x,y,.061],0x94663b,M.bronze,[0,0,1,0,.5,1],1,[0,0,1])
    }
  }
  const x=-s*(R/2-.276),y=.133+H*.47
  const ring=(X,Y,z,r,n,metal,t)=>{
    const points=[]
    for(let j=0;j<=n;j++)points.push([X+sin(TAU*j/n)*r,Y+cos(TAU*j/n)*r,z])
    g.line(points,t,metal,M.bronze,near?8:5)
  }
  for(let v of sides){
    const X=v*(R/2-.061)
    g.box(X,.166,.011,.054,H-.035,.034,0x6b2217,M.wood)
  }
  if(near)for(let j=0;j<9;j++){
    g.box(0,.152+H*(.068+.108*j),-.347,R-.006,.171,.062,wood,M.wood)
    g.box(0,.208+H*(.068+.108*j),-.39,R-.031,.054,.019,0x6e4a32,M.bronze)
  }
  g.rod([x,y,.009],[x,y,.056],.169,0x614331,M.bronze,12)
  ring(x,y,.057,.151,near?24:14,0xa77940,.013)
  g.oval(x,y,.085,.09,.061,.117,0x996a30,M.bronze,near?12:6)
  for(let i=0;i<8;i++){
    const t=i*TAU/8
    g.oval(x+.114*sin(t),y+.114*cos(t),.059,.023,.023,.024,nickel,M.bronze,6)
  }
  ring(x,y-.126,.183,.129,near?30:14,0x735032,.022)
}
function leaf(g,id,r,H,s,open,front){
  const w=r-.066,h=H-.299,nails=nailGrid(id,w,h)
  const pivot=open?s*(r-.23):s*(w*.5+.011),yaw=open?s*PI/2:0
  g.at(pivot,0,front-(open?w/2:0),yaw,()=>{
    g.box(0,.14,0,w,h,.314,0xd9b6a2,M.studded)
    if(!g.level&&!g.openingStuds)return
    if(g.openingStuds){
      // Keep the correct count and the two knockers visible in a cold
      // opening frame without including the close-range bronze meshes.
      const u=-s*(w/2-.276),v=.133+h*.47
      g.rod([u,v,.163],[u,v,.227],.169,0xa77940,M.bronze,6)
      g.line(Array.from({length:11},(_,i)=>[u+.129*sin(i*TAU/10),v-.126+.129*cos(i*TAU/10),.338]),.026,0xd4ac69,M.bronze,4)
    }
    for(const [x,y] of nails){
      const c=[x,y,.183]
      for(let i=0;i<6;i++){
        const a=TAU*i/6,b=TAU*(i+1)/6
        g.tri(c,[x+.066*sin(a),y+.066*cos(a),.161],[x+.066*sin(b),y+.066*cos(b),.161],
          g.openingStuds?(i<2?0xf2ce8d:0x906037):i<2?0xa77a49:0x623d28,M.bronze,[.5,0,1,1,0,1],1,[0,0,1])
      }
    }
    if(!g.level)return
    g.piece('城门铺首与门钉',0,0,.157,H+.07,0,(q,l)=>bolt(q,l,w,h,s,nails),1,10)
    g.post(s*(w*.5-.023),.096,0,.103,h+.223,0x642017,M.wood,8)
    for(let v of sides)g.box(0,.141+(v+1)*.5*(h-.05),.16,w,.052,.036,0x672418,M.wood)
  })
}

function lintel(g,z,w,H){
  // A broad straight yellow timber over the square mouth. A row of
  // small bosses is fitted along each edge, not a miniature tiled roof.
  const L=w+2.072
  g.box(0,H-.031,z+.071,L,.648,.324,wax,M.wood,2.04,true)
  if(!g.level)return
  for(const y of [H+.014,H+.557]){
    g.box(0,y,z+.229,L-.041,.032,.027,0xb77c3c,M.wood)
    const n=round(L/.352)
    for(let j=0;j<n;j++)g.rod([(j-(n-1)/2)*L/n,y+.017,z+.24],[(j-(n-1)/2)*L/n,y+.017,z+.267],.019,aged,M.bronze,5)
  }
  for(const s of sides)g.box(s*(L/2-.052),H-.011,z+.226,.054,.615,.024,0x9c6b35,M.wood)
}
export function vault(g,id,w,H,d,h,open,tunnel=false){
 const z=d/2,r=w/2,lip=tunnel?z:z-.923,front=z-1.185,end=tunnel?z:z-r-1.572
 const k=H+(open&&!tunnel?1.004:.707),rise=r*1.133,p=k-rise
 // A slightly pointed barrel. Two symmetric arcs share a crown and
 // have vertical tangents at the springing; the exterior soffit is flat.
 const n=g.level>1?32:g.level?18:10
 const arc=i=>{
   const t=i*PI/n,co=cos(t),si=sin(t)
   return [r*co,p+rise*si*(1-.135*abs(co))]
 }
 const gable=(pt,Z)=>[pt[0],pt[1],Z]
 const A=(x,y,Z)=>[x,y,Z]
 g.box(0,k,0,w,h-k,d,plaster,M.plaster,5.42,true)
 if(!tunnel)g.box(0,H,(z+lip)/2,w,k-H,z-lip,plaster,M.plaster,4.87,true)
 if(!tunnel)g.box(0,H,lip-.038,w,.051,.087,aged,M.wood)
 g.box(0,.027,0,w,.054,d+(tunnel?0:.438),0xa49d93,M.pave,1.067)
 for(let i=0;i<n;i++){
   const a=arc(i),b=arc(i+1)
   const normal=norm([b[1]-a[1],a[0]-b[0],0]).map(x=>-x)
   const u=i*rise*PI/(n*2.16),U=(i+1)*rise*PI/(n*2.16)
   g.quad(gable(a,end),gable(b,end),gable(b,-z),gable(a,-z),0xc39d76,M.plaster,
     [u,0,U,(end+z)/2.314],[.62,.62,.886,.886],normal)
   // The red spandrel is flush with the city face, never in front of
   // the opening. The only vertical trim is a thin recessed brick edge.
   for(const v of sides){
     if(v>0&&tunnel)continue
     const Z=v>0?end:-z
     g.quad(A(a[0],k,Z),A(b[0],k,Z),gable(b,Z),gable(a,Z),v>0?0xb7845a:plaster,M.plaster,
       [a[0]/4,0,b[0]/4,0,b[0]/4,(k-b[1])/4,a[0]/4,(k-a[1])/4],v>0?.64:1,[0,0,v])
   }
   if(g.level)g.quad(gable(a,-z),gable(b,-z),[b[0]*.996,b[1]-.022,-z-.014],[a[0]*.996,a[1]-.022,-z-.014],
     0x772a21,M.plaster,[0,0,.5,.5],.934,[0,0,-1])
 }
 if(!tunnel)g.box(0,k-.07,(end+lip)*.5,w,.07,lip-end,0x692619,M.wood,1.67,true)
 for(const s of sides){
   const x=s*(r-.009)
   g.quad([x,k,lip],[x,k,-z],[x,.073,-z],[x,.073,lip],soffit,M.plaster,[0,0,d/2.723,k/2.723],
      [.456,.781,.87,.673],[-s,0,0])
   if(!tunnel)g.quad([x,H,z],[x,H,lip],[x,.066,lip],[x,.066,z],0xb27b54,M.plaster,[0,0,.58,H/2.33],.89,[-s,0,0])
   for(const [y,a,t] of [[.049,.23,.146],[.276,.174,.108],[.451,.43,.079],[.868,.095,.134],[.962,.173,.146]]){
     g.box(x-s*t/2,y,(-z+end)/2,t,a,end+z+.009,y>.3?stone:foot,M.stone,2.641)
   }
   if(!tunnel)leaf(g,id,r,H,s,open,front)
 }
 if(!tunnel)lintel(g,z,w,H)
}

export function lantern(g){
 const c=0x44372d,glass=0xc3b79e
 g.box(0,-.371,-.023,.197,.581,.1,c,M.bronze)
 g.rod([0,-.351,0],[0,-.244,.291],.039,c,M.bronze,6)
 g.rod([0,-.168,0],[0,-.131,.283],.046,c,M.bronze,6)
 g.lathe(0,0,.263,[[-.216,.117],[-.174,.184],[-.128,.16],[.261,.163],[.284,.211],[.325,.217],[.39,.065],[.436,.039],[.44,0]],c,M.bronze,8)
 if(g.level)for(let j=0;j<8;j++)g.at(0,0,.263,PI*j/4,()=>{
   g.box(0,-.098,.154,.101,.327,.007,glass,M.plain)
   g.box(0,-.123,.163,.009,.368,.015,c,M.bronze)
 })
}
export function cityCoping(g,id,w,h,d){
  // Crenellations face out. The interior face has a single low, straight
  // brick parapet. The pair of wall lamps is visible opposite Shunzhenmen.
  for(const v of sides){
    const z=(d/2-.313)*v
    g.box(0,h-.008,z,w,.71,.728,0x736e69,M.wall,1.697)
    g.box(0,h+.697,z,w+.07,.095,.799,0x928676,M.stone,2.27,true)
  }
  const n=round(w/1.531),gap=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*gap
    g.box(x,h+.787,d/2-.312,.698*gap,.265,.691,0x78716b,M.wall,2.64)
    if(g.level)g.box(x,h+1.047,d/2-.312,.741*gap,.086,.755,0x918678,M.stone,2.769)
  }
  if(id===11)for(const v of sides)g.at(v*4.633,4.295,-d/2-.048,PI,()=>lantern(g))
}
