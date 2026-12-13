// Gilt mount, chains and pierced crest. Proportions and the tips beyond
// the plane of the upper eave are interpretations of DPM photo 236494-2.
import {M,TAU,sides,norm,mix} from './geometry.js'
const {cos,sin,PI,abs,max,min,hypot}=Math
const B=M.bronze,light=0xffda78,leaf=0xf4c566,shade=0x92612d,metal=0x745631,old=0xbb863b
const ring=(a,y,r)=>[r*sin(a),y,r*cos(a)]
const shape=[[.008,.742],[.069,.839],[.131,.814],[.208,.689],
 [.344,.627],[.479,.526],[.532,.449],[.575,.39],[.624,.41],[.701,.502],
 [.83,.666],[.979,.781],[1.136,.837],[1.276,.841],[1.41,.799],[1.568,.678],
 [1.704,.479],[1.767,.347],[1.803,.312],[1.87,.329],[1.925,.415],[1.957,.517],
 [2.017,.575],[2.117,.582],[2.213,.584],[2.23,.553],[2.291,.606],[2.432,.682],
 [2.541,.671],[2.639,.594],[2.716,.444],[2.757,.25],[2.776,.121],[2.783,.021]]
function radius(i,t){
 const [y,r]=shape[i],[Y,R]=shape[i+1]
 const d=j=>{
   if(j===0||j===shape.length-1)return 0
   const [u,h]=shape[j-1],[v,k]=shape[j],[w,l]=shape[j+1]
   if((l-k)*(k-h)<=0)return 0
   return 2/((v-u)/(k-h)+(w-v)/(l-k))
 }
 const m=1-t
 return [mix(y,Y,t),r*m*m*(1+2*t)+R*t*t*(3-2*t)+(Y-y)*t*m*(m*d(i)-t*d(i+1))]
}
function profile(g,y,l){
 const sides=l>1?66:l?34:15,steps=l>1?3:1
 let last
 for(let j=0;j<=(shape.length-1)*steps;j++){
   const i=Math.min(shape.length-2,Math.floor(j/steps)),t=j/steps-i
   const [h,r]=radius(i,t),[u,a]=radius(i,t-.021),[v,b]=radius(i,t+.021)
   const slope=(a-b)/(v-u)
   const now=Array.from({length:sides+1},(_,k)=>{
     const angle=TAU*k/sides,p=ring(angle,y+h,r)
     return {p,n:norm(ring(angle,slope,1)),v:h/2.8}
   })
   if(last)for(let k=0;k<sides;k++){
      const a=now[k],b=now[k+1],c=last[k+1],d=last[k]
      g.quad(a.p,b.p,c.p,d.p,leaf,B,[k/sides,a.v,(k+1)/sides,d.v],.97,[a.n,b.n,c.n,d.n])
   }
   last=now
 }
 g.lathe(0,y,0,[[2.77,.111],[2.79,.084],[2.799,0]],leaf,B,18)
}
function petal(g,y,i,count,l){
 const mid=TAU*i/count
 const point=(t,u,extra=0)=>{
   const w=.154*(.944-.226*t)*sin(PI*t)**.497
   return ring(mid+u*w,y+.161+t*.383,.761-.342*t+.039*(1-u*u)*sin(PI*t)+extra)
 }
 const n=l>1?7:4,m=l>1?6:3
 for(let j=0;j<n;j++)for(let k=0;k<m;k++){
   const a=j/n,b=(j+1)/n,u=2*k/m-1,v=u+2/m
   g.quad(point(b,u),point(b,v),point(a,v),point(a,u),i%2?0xe4b55f:leaf,B,[0,0,.286,.34])
 }
 if(l>1)g.line(Array.from({length:8},(_,k)=>point(.067+k*.12,0,.009)),.0095,light,B,5)
}
// Two flat, forked flames beside the crown. Sweep the face between
// independently placed edges so it stays tapered in side elevation.
function flares(g,y,s,l){
 const first=[[.487,2.388,.169],[.629,2.326,.156],[.777,2.289,.124],[.892,2.324,.114],[.983,2.411,.094],[1.084,2.437,.057],[1.195,2.522,.002]]
 const second=[[.764,2.287,.071],[.892,2.278,.078],[1.018,2.323,.068],[1.103,2.329,.051],[1.212,2.382,.001]]
 for(const path of [first,second]){
   const top=(i,u,v)=>[path[i][0]*s,y+path[i][1]+u*path[i][2]*.613,v*(.012+.15*path[i][2])]
   for(let j=0;j<path.length-1;j++){
     for(let v of sides){
       const A=top(j,1,v),D=top(j,-1,v),C=top(j+1,-1,v),E=top(j+1,1,v)
       g.quad(A,E,C,D,leaf,B,[0,0,.497,.126],1,[0,.075,v])
       const a=top(j,v,1),b=top(j,v,-1),c=top(j+1,v,-1),d=top(j+1,v,1)
       g.quad(a,b,c,d,v>0?light:old,B)
       if(l>1&&j>0&&path===first)g.rod(top(j,0,v),top(j+1,0,v),.008,light,B,5,.004)
     }
   }
 }
}
export function beadTop(g,y,l){
 profile(g,y,l)
 if(!l)return
 for(let [h,r,k,c] of [[.08,.827,.042,leaf],[.138,.766,.019,old],[.557,.431,.024,light],[.596,.399,.012,shade],[.633,.434,.012,leaf],
   [1.788,.339,.018,old],[1.879,.36,.023,leaf],[2.062,.586,.021,old],[2.183,.591,.015,light],[2.222,.579,.014,shade]]){
   const a=r-k
   g.lathe(0,y+h,0,[[-k,a],[-k*.5,r],[0,r+k*.21],[k*.56,r],[k,a]],c,B,l>1?47:25)
 }
 for(let i=0;i<18;i++)petal(g,y,i,18,l)
 for(let v of sides)flares(g,y,v,l)
 const band=(i,u,v)=>ring(TAU*(i+u)/16,y+2.721-v*.356,.43+.584*v-.325*v*v)
 // Swags, chased drops and tiny studs form the rounded cap seen above
 // the waist ring. The highest knots follow the slope of its outer skin.
 for(let i=0;i<16;i++){
   const detail=l>1?11:5
   for(let k=0;k<3;k++){
      const path=[]
      for(let j=0;j<=detail;j++){
        const f=j/detail,h=.142+.192*k+(.116+.043*k)*sin(PI*f)
        const p=band(i,f,h)
        path.push(p)
        if(l>1&&j<detail)g.oval(...p,.014,.014,.014,light,B,5)
      }
      g.line(path,l>1?.009:.014,leaf,B,5)
   }
   const chain=Array.from({length:8},(_,j)=>band(i,0,.19+.11*j))
   g.line(chain,.016,leaf,B,6)
   g.oval(...chain[7],.037,.037,.037,old,B,8)
   if(l>1)g.at(...chain[7],i*TAU/16,()=>{
     for(let j=0;j<6;j++){
       const a=j*TAU/6
       g.rod([0,0,.018],[.054*sin(a),.057*cos(a),.031],.013,light,B,5,.004)
     }
     g.oval(0,0,.047,.017,.018,.013,shade,B,7)
   })
 }
}

// On the front of the curb a recumbent dragon and a set of three flowers
// occupy alternating rectangular tiles. This strip follows the flat top.
const yellow=0xe2a147,candy=0xc18a3f,ochre=0xa8662c,lead=0x776655
const glazed=M.enamel
function rosettes(g,l,W){
 const d=W/3
 for(let j=-1;j<=1;j++){
   const x=d*j
   g.oval(x,0,.018,.038,.038,.017,ochre,glazed,7)
   if(!l)continue
   for(let k=0;k<8;k++){
     const a=k*TAU/8+.117*j
     g.rod([x+.029*sin(a),.029*cos(a),.034],[x+.077*sin(a),.077*cos(a),.044],.017,yellow,glazed,6,.024)
     g.oval(x+.073*sin(a),.073*cos(a),.043,.021,.023,.023,0xe9b569,glazed,6)
     if(l>1)g.rod([x+.029*sin(a),.029*cos(a),.054],[x+.074*sin(a),.074*cos(a),.067],.0062,0xffcf76,glazed,5,.0039)
   }
   g.oval(x,0,.052,.026,.026,.017,light,glazed,8)
 }
}
function runner(g,l,w,v){
 const p=(a,b,c=.029)=>[a*w*v,b,c]
 const line=(ps,r,c=yellow)=>{
   let prev
   for(const [a,b,d=.037,k=r] of ps){
     const q=p(a,b,d)
     if(prev)g.rod(prev.p,q,prev.k,c,glazed,l>1?7:5,k)
     prev={p:q,k}
   }
 }
 const spine=[[-.426,-.033,.032,.004],[-.371,-.047,.035,.012],[-.306,-.014,.036,.017],[-.268,.045,.042,.023],
  [-.221,.053,.045,.027],[-.189,-.014,.047,.029],[-.158,-.046,.049,.029],[-.123,-.034,.047,.032],
  [-.067,.027,.046,.036],[-.024,.052,.046,.036],[.042,.061,.049,.038],[.105,.029,.053,.036],
  [.168,-.036,.049,.038],[.221,-.033,.047,.036],[.234,.034,.042,.028],[.276,.041,.044,.03],[.312,.028,.043,.035]]
 line(spine,.025)
 if(!l)return
 line(spine.map(([a,b,c,r])=>[a,b-r*.33,c+r*.818,.0081]),.008,light)
 const leg=(x,y,s)=>{
   line([[x,y,.055,.016],[x-.019*s,y-.033,.047],[x-.061*s,y-.024,.037],[x-.082*s,-.073,.041]],.012)
   for(let i=-1;i<=1;i++)line([[x-.082*s,-.073],[x-(.104+.01*i)*s,-.086+i*.018,.045,.0077],[x-(.117+.014*i)*s,-.071+i*.02,.051,.001]],.008)
 }
 leg(.154,-.022,-1)
 leg(-.071,.027,1)
 line([[.298,.057,.057],[.274,.087,.051],[.232,.095,.045,.002]],.009)
 line([[.318,.026,.074],[.364,.004,.069],[.398,.006,.065,.016],[.415,.022,.069,.003]],.015)
 line([[.293,.002,.054],[.347,-.029,.059],[.391,-.019,.066,.003]],.013)
 for(let j=-2;j<=2;j++)line([[.299,.034+j*.009,.048],[.268,.049+j*.015,.048],[.212,.033+j*.014,.045,.001]],.008)
 g.oval(...p(.324,.032,.069),.055,.034,.023,yellow,glazed,8)
 g.oval(...p(.34,.043,.086),.014,.012,.013,ochre,glazed,7)
 if(l>1){
   line([[.392,.012,.054],[.436,.039,.043],[.431,.066,.042],[.404,.054,.037,.001]],.0049)
   for(let j=-2;j<=2;j++)line([[-.315,-.013,.042],[-.371,.012*j,.051],[-.405,.024*j+.009,.043],[-.444,.01+.032*j,.04,.001]],.0059)
   for(let i=4;i<14;i++){
     const [x,y,z,r]=spine[i]
     for(let j of [-1,1])line([[x+.011*j,y+r*.6,z+r*.51],[x+.018*j,y+.005,z+r+.003],[x+.01*j,y-r*.6,z+r*.63]],.0047,0xfcbb58)
   }
 }
}
export function crestTile(g,L,R,t){
 const sign=L>5?13:3,d=L/sign
 const front=R*.5+.197
 const z=R*.5
 for(let i=0;i<sign;i++){
   const k=i-(sign-1)/2,x=d*k,flowers=!(k%2)
   g.box(x,t+.063,z,d-.006,.274,.379,flowers?0xbf8c54:0xcf974a,glazed,1.542)
   if(!g.level)continue
   g.box(x,t+.084,front-.016,d-.016,.226,.018,flowers?0xbc9b70:0xc18238,glazed,1.58)
   g.piece(flowers?'脊花砖':'行龙砖',x,t+.197,front,d*.527,0,
     (m,l)=>flowers?rosettes(m,l,d):runner(m,l,d,k<0?1:-1),.369,23,10)
 }
 for(const [h,r,c] of [[.051,.036,ochre],[.082,.014,0xf4bc64],[.312,.021,0xd69748],[.351,.071,yellow]])
    g.rod([-L*.5,t+h,z+.15],[L*.5,t+h,z+.15],r,c,glazed,g.level?12:6)
 if(!g.level)return
 // Fine upper iron guard and uprights, as seen above the glaze.
 g.rod([-L*.5,t+.508,z],[L*.5,t+.508,z],.0043,lead,B,5)
 for(let j=0;j<sign;j++)g.post((j-(sign-1)*.5)*d,t+.397,z,.0074,.116,metal,B,5)
}
export function ties(g,t,U,V,v,u){
 const p=a=>[v*(.57+(U*.5-.784)*a),t+2.274-1.811*a-.832*a*(1-a),u*(.221+(V*.5-.221)*a)]
 const count=g.level===2?53:17
 for(let j=0;j<count;j++){
   const a=p(j/count),b=p((j+1)/count)
   g.rod(a,b,g.level===2?.008:.012,0x5c5042,B,5)
   if(g.level===2&&j%2===0)g.rod([a[0],a[1]+.009,a[2]],[b[0],b[1]+.008,b[2]],.005,0x88714b,B,4)
 }
 if(g.level===2){
   const a=p(.195)
   g.piece('宝顶垂链',...a,1.424,0,(m,l)=>{
     if(l<2)return
     for(let i=0;i<62;i++){
       const c=p(i/161),d=p((i+1)/161)
       const loop=Array.from({length:9},(_,k)=>{
         const th=TAU*k/8,x=.658*cos(th)+.5,s=.013*sin(th)
         return [mix(c[0],d[0],x)-a[0],mix(c[1],d[1],x)-a[1]+(i%2?s:0),mix(c[2],d[2],x)-a[2]+(i%2?0:s)]
       })
       m.line(loop,.0041,i%2?metal:old,B,4)
     }
   },.51,36,10)
 }
}
