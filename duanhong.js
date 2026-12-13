// 断虹桥, north-south. Dimensions in metres from the Palace Museum.
// The arc profile and width at crown are a fit, not a surveyed section.
import {M,C,TAU,lerp,sides,norm,cross,sub} from './geometry.js'
import {part} from './wings.js'
import {postLion} from './bridge-lions.js'
import {arabesque} from './bridge-relief.js'
import {sculpt} from './ceramic.js'
const {PI,sin,cos,max,abs,hypot}=Math
export const bridgeLine={x:-154.155,z:318.331,length:18.7,width:9.2,rise:1.032}
const L=bridgeLine.length/2,B=bridgeLine.width/2,R=bridgeLine.rise
const ivory=0xe0d6c2,shade=0xbeaf9c,warm=0xdacebe,white=0xf0e6d2
const P=M.marble,Q=M.stone
export const bridgeHeight=z=>.124+R*(1-(z/L)**2)
const edge=z=>B-.584+.584*(z/L)**4
const throat=z=>-1.465+2.118*Math.sqrt(max(0,1-(z/3.239)**2))
export const marker=(side,i)=>{
 const z=(4.5-i)*(L-.466)/4.5
 return [side*(edge(z)-.288),bridgeHeight(z),z]
}
function blocks(g){
 const n=g.level?52:14
 const point=(x,z,y)=>[x*edge(z),y,z]
 for(let i=0;i<n;i++){
   const a=L*(1-2*i/n),b=L*(1-2*(i+1)/n),u=bridgeHeight(a),v=bridgeHeight(b)
   const A=throat(a),D=throat(b),s=a+L,t=b+L
   const normal=norm([0,a-b,v-u])
   const h=g.level?6:1
   for(let j=0;j<h;j++){
      const x=j*2/h-1,y=x+2/h
      g.quad(point(x,a,u),point(y,a,u),point(y,b,v),point(x,b,v),j%2?0xe6daca:0xe1d6c7,P,[0,s/1.594,1,t/1.594],.982,normal)
   }
   for(const side of sides){
     const sign=[side,0,0]
     g.quad(point(side,a,u),point(side,b,v),point(side,b,D),point(side,a,A),shade,Q,[s/1.86,0,t/1.86,1.83],.913,sign)
     if(g.level){
       const X=side*1.0039,sill=side*1.008
       g.quad(point(X,a,u),point(X,b,v),point(X,b,v-.152),point(X,a,u-.152),ivory,P,[s/1.45,0,t/1.45,.128],.987,sign)
       g.quad(point(sill,a,A),point(sill,b,D),point(sill,b,D+.288),point(sill,a,A+.288),i%2?warm:ivory,P,[0,0,.782,.654],.984,sign)
       for(let p of [0,.286])g.rod(point(sill,a,A+p),point(sill,b,D+p),.031,white,Q,6)
     }
   }
   g.quad(point(-1,a,A),point(1,a,A),point(1,b,D),point(-1,b,D),0xad9e87,Q,[0,s/2.2,2.922,t/2.2],.621,norm([0,b-a,A-D]))
 }
}
// Overlapping upward lotus scales and the freestanding ring of beads
// below each lion are independent geometry. Use smooth profile normals.
function lotus(g,l){
 const o=l>1?35:l?17:8
 g.lathe(0,0,0,[[0,.205],[.021,.206],[.033,.18],[.085,.17],[.116,.179],[.125,.213],[.136,.213],[.157,.196],[.195,.223],[.266,.244],[.297,.248],[.308,.249],[.316,.247],[.32,.239],[.322,.001]],ivory,P,o)
 if(!l)return
 const fine=l>1,ultra=l===3
 for(let i=0;i<21;i++){
    const u=i*TAU/21
    g.oval(.179*sin(u),.073,.179*cos(u),.0266,.037,.0266,warm,P,ultra?13:fine?8:5)
 }
 for(let j=0;j<3;j++){
   const R=[.167,.202,.229][j],d=[.056,.04,.019][j],y=[.121,.165,.222][j],h=[.099,.112,.093][j]
   const n=13,N=ultra?14:fine?8:5,S=ultra?12:fine?7:4
   for(let i=0;i<n;i++){
     const a=(i+.5*(j%2))*TAU/n
     const p=(u,t)=>{
       const f=sin(t*PI),k=max(0,f)**.639
       const z=k*(1.-u*u),J=sin(u*PI*1.057)
       const r=R+d*t+.037*z+.0075*k*(abs(J)**.769)-.008*u*u
       const angle=a+u*k*(.325-.062*t)
       return [sin(angle)*r,y+h*t-.011*f*u*u,cos(angle)*r]
     }
     let prev
     for(let m=0;m<=S;m++){
       const band=[],t=.002+.996*m/S
       for(let r=0;r<=N;r++){
         const u=r*2/N-1
         const v=p(u,t),A=sub(p(u+.017,t),p(u-.017,t)),B=sub(p(u,t+.002),p(u,t-.002))
         const normal=norm(cross(A,B))
         band.push({v,normal,c:.733+.142*(1-u*u)+.122*sin(PI*t)+.043*t})
         if(m&&r){
            const b=prev[r-1],c=prev[r],d=band[r],e=band[r-1]
            g.quad(b.v,c.v,d.v,e.v,j?ivory:warm,P,[(r-1)*.151/N,(m-1)*.115/S,r*.151/N,m*.115/S],[b.c,c.c,d.c,e.c],[b.normal,c.normal,d.normal,e.normal])
         }
       }
       prev=band
     }
   }
 }
}
function cornerStone(g,l,s){
 const {sweep,thread,bead}=sculpt(g,1,l,P)
 sweep([[0,.051,.04,.089,.184],[0,.188,.066,.163,.239],[0,.37,.068,.152,.213],[0,.639,-.078,.131,.148],[0,.74,-.153,.109,.136]],warm)
 sweep([[0,.702,-.107,.099],[0,.693,.008,.176],[0,.654,.116,.135],[0,.634,.26,.081],[0,.619,.317,.061]],ivory)
 for(let t of sides){
   sweep([[.092*t,.512,.017,.064],[.138*t,.377,.104,.079],[.138*t,.188,.22,.052],[.12*t,.132,.311,.063]],ivory)
   sweep([[t*.089,.747,.021,.054],[t*.169,.792,-.051,.031],[t*.127,.857,-.118,.007]],ivory)
   if(l){
     for(let j=-1;j<=1;j++)g.oval(t*.123+j*.032,.111,.349,.019,.028,.071,warm,P,7)
     g.oval(t*.129,.707,.126,.027,.023,.03,shade,P,9)
     for(let j=0;j<4;j++)sweep([[t*.105,.634+j*.029,.018,.014],[t*.174,.618+j*.031,-.025,.029],[t*.148,.538+j*.049,-.103,.018],[t*.121,.584+j*.051,-.146,.002]],ivory,7,2)
   }
 }
}
// Each board follows the slope, with two turned posts supporting the rail.
function railBoard(g,A,B,v){
 const [x,y,z]=A,[X,Y,Z]=B,L=hypot(X-x,Z-z)
 g.wallSegment(x,z,X,Z,()=>{
   const width=L-.275,k=(Y-y)/L,base=(Y+y)*.5
   const u=(p,t,d)=>[p,base+t+k*p,d]
   function row(t,b,d,color,mat=P){
     const a=-width/2,c=width/2
     for(let s of sides)g.quad(u(a,t,s*d),u(c,t,s*d),u(c,b,s*d),u(a,b,s*d),color,mat,[0,0,width/1.614,.417],.975,[0,0,s])
     g.quad(u(a,b,-d),u(c,b,-d),u(c,b,d),u(a,b,d),color,mat,[0,0,width/1.888,.197],1,norm([-k,1,0]))
     if(g.level)g.quad(u(a,t,-d),u(c,t,-d),u(c,t,d),u(a,t,d),color,mat,[0,0,width/1.888,.197],.705,norm([k,-1,0]))
   }
   row(.016,.123,.134,shade)
   row(.114,.543,.079,0xd8cdbb,M.marble)
   row(.122,.163,.113,ivory);row(.506,.565,.102,white)
   row(.804,.936,.097,ivory)
   // A low turned drum at centre and two half-drums at the posts. The
   // carved cloud consoles spread out under the narrow top rail.
   for(let dir of [-1,0,1]){
     const u=dir*width*.499,b=base+k*u
     const x=dir?dir*(width*.5-.038):0
     g.lathe(x,b+.548,0,[[0,.098],[.029,.109],[.037,.129],[.059,.122],[.081,.087],[.088,.076],[.111,.073],[.139,.108],[.173,.121],[.218,.125],[.251,.133]],warm,P,g.level?13:6,.734)
     if(!g.level)continue
     const lip=(p,t,d)=>[p,base+t+k*p,d]
     for(const s of sides)if(s!==dir){
       const edge=[[.004,.665],[.082,.676],[.119,.692],[.171,.697],[.201,.727],[.238,.738],[.256,.768],[.256,.821]]
       for(let j=1;j<edge.length;j++){
          const [a,c]=edge[j-1],[d,e]=edge[j],A=u+s*a,Z=u+s*d
          for(const t of sides){
            g.quad(lip(A,c,.087*t),lip(Z,e,.087*t),lip(Z,.829,.087*t),lip(A,.829,.087*t),ivory,P,[a,c,d,.829],.881,[0,0,t])
            g.rod(lip(A,c+.016,t*.087),lip(Z,e+.016,t*.087),.011,warm,Q,5)
          }
          g.quad(lip(A,c,.087),lip(Z,e,.087),lip(Z,e,-.087),lip(A,c,-.087),warm,P,[a,c,d,.87],.638,norm([s*(e-c)+k*(d-a),a-d,0]))
       }
       if(g.level>1)for(let t of sides){
         const {thread}=sculpt(g,1,1,P)
         for(let j=0;j<2;j++)thread(Array.from({length:20},(_,n)=>{
           const w=n/19,r=.038*(1.-.831*w),a=TAU*w*1.38
           return lip(u+s*(.086+j*.087+r*cos(a)),.74+j*.027+r*sin(a),.089*t)
         }),.0064,ivory,.59,4,1)
       }
     }
   }
   for(let t of sides){
     g.piece('桥栏穿花龙',0,base+.332,t*.079,.919,t<0?PI:0,(m,l)=>arabesque(m,l,width,k*t),.224,8,34)
     const p=g.pieces.at(-1)
     p.reliefNormal=[-Math.sin(Math.atan2(g.tr[4],g.tr[3]))*t,Math.cos(Math.atan2(g.tr[4],g.tr[3]))*t]
   }
 })
}
function gallery(g){
 for(let v of sides)for(let i=0;i<10;i++){
   const A=marker(v,i),[x,y,z]=A
   if(i)railBoard(g,marker(v,i-1),A,v)
   g.box(x,y-.092,z,.307,1.141,.307,warm,P,1.069)
   g.box(x,y+.937,z,.358,.107,.351,ivory,P)
   g.box(x,y+.003,z,.393,.156,.371,ivory,Q)
   if(g.level){
     for(let t of sides)for(let s of sides){
       g.box(x+t*.142,y+.101,z+s*.138,.029,.829,.033,white,P)
     }
     for(let t of sides)g.box(x+t*.157,y+.256,z,.021,.526,.249,white,M.carving)
   }
   g.piece('连珠莲座',x,y+1.041,z,.514,0,(m,l)=>lotus(m,l),.315,0,34)
   g.at(x,y+1.354,z,v*PI/2,()=>postLion(g,v,i))
   if(i===0||i===9){
     const t=i===0?1:-1
     g.box(x,y-.042,z+t*.253,.459,.11,.53,warm,P)
     g.piece('桥端靠山兽',x,y+.086,z+t*.264,.961,t>0?0:PI,cornerStone,.497,0,34)
   }
 }
}
export function duanhong(world){
 const {x,z}=bridgeLine
 part(world,34,'断虹桥',x,z,11.068,1.462,g=>{blocks(g);gallery(g)},0,.892)
}
