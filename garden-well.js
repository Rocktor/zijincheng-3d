import {M,C,sides,TAU,norm,sub,mix} from './geometry.js'
import {sculpt} from './ceramic.js'
// Local X and Z are the axes of the ceiling. Looking up reverses the
// north-south direction on the screen. Keep the opening hollow throughout.
const down=[0,-1,0],pi=Math.PI
const gild=0xe9bd76,old=0x886039,soot=0x553720
function under(g,x,y,z,w,d,m,col,uv,k=.9){
 const a=w/2,b=d/2
 g.quad([x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b],col,m,uv,k,down)
}
const bright=new Set([8,25,30,35,41,52,63,64,74,78,85,113,116])
const azure=new Set([13,34,79,96])
export function grid(g,E,n,m,p,square,l){
 const left=-n*p/2,back=-m*p/2,D=E?0x813626:0x734c30,G=E?0x669783:0x26766a
 for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){
   const x=left+p*a,z=back+b*p,hole=square&&a>=3&&b>=3&&a<8&&b<8,r=p*.079
   if(a<n&&b<m&&!hole){
     const X=x+p/2,Z=z+p/2,q=b*11+a,K=(a*13+b*3+b*b+17*(square?1:0))%16
     const u=(K%2)*.5,v=(K>>1)%2*.5
     const mat=E?M.parkFlowers+(K>>2):M.parkGold
     const colour=E?(q%4?0xfaefe4:0xcccfbe):bright.has(q)?0xfffef5:azure.has(q)?0xa79e9d:q%3?0xb9a598:0xa19189
     const fr=E?G:bright.has(q)?0x269fa3:q%4?G:0x386f5f
     const uv=E?[u+.013,v+.013,u+.487,v+.487]:[.005,.005,.995,.995]
     under(g,X,.11,Z,p,p,M.wood,fr,undefined,.92)
     under(g,X,.108,Z,p*.644,p*.644,mat,colour,uv,1.067)
     if(l)for(let i=0;i<4;i++)g.at(X,0,Z,i*pi/2,()=>{
       const c=p*.415,d=p*.32
       g.quad([-c,.043,c],[c,.043,c],[d,.109,d],[-d,.109,d],fr,M.wood,undefined,[.897,.887,.755,.755],[0,-.68,-.73])
       g.quad([-d,.109,d],[d,.109,d],[d,.098,d],[ -d,.098,d],old,M.wood,undefined,.81,[0,0,-1])
     })
   }
   if(square&&a>3&&a<8&&b>3&&b<8)continue
   const beam=(radians)=>{
      g.at(x,0,z,radians,()=>{
        g.box(p*.5,.006,0,p,.117,r*1.98,D,M.wood,.625)
        under(g,p*.5,0,0,p,r*2,M.parkRib+Number(E),0xeee6da,undefined,1.027)
      })
   }
   if(a<n&&(!hole||b===3))beam(0)
   if(b<m&&(!hole||a===3))beam(pi/2)
   under(g,x,-.003,z,r*1.97,r*1.97,M.parkJoint,C.white,[.002,.002,.497,.497],.985)
 }
}
// Each dragon is a single tapering, swept body. Ribs, spines, legs and
// barbs are embedded in its slope and fall away at a distance.
function dragon(g,l,east){
 const dark=east?0x6c4029:0x955f33,col=east?0xb88852:0xd4a364,high=east?0xd4a567:0xf3ce86
 const {bead,sweep}=sculpt(g,1,l,M.bronze),fine=l>=2
 const path=(a,c,n=6,t=2)=>sweep(a.map(([x,z,h,r,b])=>[x,-h,z,r,b??r]),c,n,t,[0,1,0])
 const p=(x,z,y,w,h,d,c=col,n=8)=>bead(x,-y,z,w,h,d,c,n)
 const spine=[[.198,-.236,.117,.066],[.355,-.311,.108,.089],[.506,-.229,.086,.088],[.572,-.035,.076,.081],[.504,.204,.065,.077],[.333,.226,.062,.071],[.274,.362,.063,.074],[.351,.476,.084,.053],[.259,.576,.068,.056],[.068,.638,.053,.048],[-.088,.602,.066,.036],[-.163,.507,.07,.024],[-.134,.429,.079,.011],[-.07,.446,.076,.001]]
 path(spine,col,fine?12:7,fine?5:2)
 for(let v of sides){
   const ridge=spine.map(([x,z,y,r],i)=>{
     const a=spine[i-1]||spine[0],b=spine[i+1]||spine.at(-1),[u,w]=norm([b[1]-a[1],a[0]-b[0],0])
     return [x+v*u*r*.61,z+v*w*r*.61,y+r*.748,r*.127]
   })
   path(ridge,high,5,2)
 }
 for(const [x,z,X,Z,U,V,dx,dz] of [[.506,-.2,.225,-.118,.354,.025,-.082,.011],[.403,-.279,.507,-.422,.245,-.545,-.12,.033],[.351,.304,.498,.328,.469,.478,-.068,.06],[.262,.399,.109,.354,.102,.502,-.09,.029]]){
   path([[x,z,.107,.039],[X,Z,.09,.035],[U,V,.104,.025],[U+.7*dx,V+.7*dz,.108,.026]],col,7,3)
   if(!l)continue
   const A=Math.atan2(dz,dx)
   for(let i=-2;i<=2;i++){
     const a=A+.667*i,c=Math.cos(a),s=Math.sin(a),u=U+dx*.68,v=V+dz*.68
     path([[u,v,.109,.015],[u+.044*c,v+.044*s,.123,.013],[u+.063*c+.013*s,v+.063*s-.013*c,.135,.007],[u+.072*c+.023*s,v+.072*s-.023*c,.125,.001]],high,5,2)
   }
 }
 if(fine)for(let i=0;i<10;i++)for(let j=0;j<5;j++){
   const A=spine[i],B=spine[i+1],a=(j+.5)/5,b=1-a
   const x=A[0]*b+B[0]*a,z=A[1]*b+B[1]*a,y=A[2]*b+B[2]*a,w=A[3]*b+B[3]*a
   const [u,v]=norm([B[1]-A[1],A[0]-B[0],0])
   const mark=(r,d,h,s=.005)=>[x+u*r*w-v*d*w,z+v*r*w+u*d*w,y+h*w,s]
   path([mark(-.79,-.18,.61),mark(-.42,-.03,.89),mark(0,.11,1),mark(.44,-.03,.89),mark(.79,-.18,.61)],high,4,1)
   if(!((5*i+j)%2))path([mark(.83,0,.48,.015),mark(1.2,-.24,.55,.011),mark(1.4,-.6,.48,.001)],col,5,1)
 }
 // Jaw, rounded snout, eyes, whiskers, branching horns, flowing side hair.
 g.at(.214,0,-.212,pi/4,()=>{
   p(0,0,.131,.131,.088,.148,col,13)
   p(0,.1,.157,.091,.049,.098,soot)
   p(0,.114,.136,.083,.047,.097,col)
   p(0,.103,.207,.091,.047,.079,high,10)
   for(const v of sides){
     p(.044*v,.142,.236,.022,.012,.018,dark)
     p(v*.076,.027,.201,.038,.026,.043,dark)
     p(v*.074,.032,.221,.026,.021,.026,high)
     p(v*.072,.039,.24,.012,.007,.014,soot)
     const stroke=(a,col,n,t)=>path(a.map(([x,...r])=>[x*v,...r]),col,n,t)
     stroke([[.024,.005,.207,.018],[.076,-.018,.228,.025],[.136,-.043,.211,.014],[.172,-.12,.185,.002]],high)
     stroke([[.064,-.075,.193,.033],[.096,-.161,.169,.022],[.076,-.225,.141,.017],[.121,-.302,.13,.001]],high)
     stroke([[.085,-.19,.16,.014],[.146,-.192,.152,.011],[.18,-.235,.136,.001]],high)
     stroke([[.043,.119,.225,.009],[.124,.188,.211,.01],[.184,.183,.147,.008],[.203,.103,.135,.006],[.156,.105,.132,.001]],high,5,3)
     if(l)for(let i=0;i<6;i++){
       const z=.077-i*.037
       stroke([[.077,z,.163,.026],[.13,z-.032,.165,.023],[.167+.02*Math.sin(i),z-.047,.155,.015],[.194,z-.097,.141,.001]],i%2?high:col)
     }
   }
 })
}

// A contiguous, stepped section. Octagonal faces are aligned with the sides
// and with four diagonal tie beams. No flat lower plate crosses the middle.
function well(g,l,E){
 const sage=E?0x54735e:0x338175,brass=E?0xa47844:0xcaa064,pale=E?0xb29162:gild
 function section(n,p){
   const r=pi/n
   for(let i=0;i<n;i++)g.at(0,0,0,i*2*r,()=>{
     for(let j=1;j<p.length;j++){
       const [a,b,c,m]=p[j-1],[d,e]=p[j],x=a*Math.tan(r),u=d*Math.tan(r)
       g.quad([-x,b,a],[x,b,a],[u,e,d],[-u,e,d],c,m||M.wood,[0,0,1,1],.964,norm([0,d-a,b-e]))
     }
   })
 }
 section(4,[[1.804,.101,0x623d24],[1.804,-.049,sage],[1.75,-.049,gild],[1.728,-.063,old],[1.711,-.063,soot],[1.711,.09,old],[1.507,.222,0x886543],[1.507,.258,sage],[1.482,.298,0xdab773],[1.458,.269,old],[1.439,.304,sage],[1.368,.304,old],[1.346,.352]])
 for(let i=0;i<4;i++)g.at(0,0,0,i*pi/2,()=>{
   g.tri([1.37,.349,1.37],[.515,.349,1.37],[1.37,.349,.515],brass,M.wood,undefined,.801,down)
   for(let j=-8;j<=8;j++){
     const x=.193*j
     if(l)for(let n=0;n<3;n++){
       const z=1.681-.059*n,y=-.034+n*.078
       g.box(x,y,z,.067,.048,.091,0x2c5852,M.wood,0,true)
       g.box(x,y+.036,z-.028,.149,.036,.101,sage,M.wood,0,true)
       if(l===2&&n===2)g.box(x,y+.06,z-.076,.051,.041,.036,gild,M.wood,0,true)
     }
   }
   if(l)for(let n=0;n<7;n++){
     const z=1.106+.145*Math.sin(n*TAU/7),x=1.106+.145*Math.cos(n*TAU/7)
     g.at(x,.335,z,-n*TAU/7,()=>g.oval(0,0,0,.111,.051,.054,pale,M.bronze,11))
     if(n===0)g.oval(1.106,.304,1.106,.081,.036,.081,brass,M.bronze,11)
   }
 })
 section(8,[[1.392,.335,pale],[1.355,.287,sage],[1.284,.284,old],[1.266,.32,brass],[1.24,.338,soot],[1.206,.34,brass],[1.182,.39,old],[1.151,.393,0x785232],[.929,.456,brass],[.916,.422,pale],[.89,.42,old],[.874,.431]])
 if(l)for(let i=0;i<8;i++)g.at(0,0,0,i*pi/4,()=>{
   const {thread}=sculpt(g,1,1,M.bronze)
   for(let k=-2;k<=2;k++){
     const x=k*.166
     thread([[x-.088,.409,1.055],[x-.04,.378,1.132],[x+.026,.378,1.133],[x+.059,.377,1.051],[x+.029,.374,1.013],[x-.013,.377,1.027],[x-.014,.375,1.076]],.019,brass,.74,5,2)
     g.oval(x,.389,.982,.051,.017,.028,pale,M.bronze,6)
   }
 })
 section(l?40:16,[[.949,.442,old],[.912,.4,brass],[.887,.397,pale],[.868,.415,old],[.846,.418,brass],[.784,.394,pale],[.761,.414,old],[.748,.452,brass],[.736,.491,0x654529],[.701,.533,0x6d492d],[.001,.544]])
 g.at(0,.537,0,-1.343,()=>{
   if(l)for(let i=0;i<26;i++){
     const a=TAU*i/26,r=i%3?.618:.52
     const {thread}=sculpt(g,1,1,M.bronze)
     g.at(r*Math.cos(a),0,r*Math.sin(a),a,()=>{
       thread([[-.133,-.024,0],[-.067,-.054,.081],[.002,-.044,.09],[.062,-.032,.053],[.044,-.042,0],[0,-.043,.012],[.007,-.037,.044]],.021,brass,.41,5,2)
     })
   }
   for(let a of [0,pi])g.at(0,0,0,a,()=>dragon(g,l,E))
   g.oval(0,-.191,0,.113,.115,.113,pale,M.bronze,l?18:7)
   for(let i=0;i<12;i++)g.at(0,0,0,i*pi/6,()=>g.oval(.135,-.141,0,.066,.034,.03,brass,M.bronze,6))
 })
}
export function pavilionCeiling(g,E){
 const p=7.808/11
 if(!g.level){
   for(const [x,z,w,d] of [[0,0,7.89,7.89],[0,6.12,7.89,4.368]])under(g,x,4.55,z,w,d,M.caisson,C.white,[0,0,2,2])
   return
 }
 g.piece(E?'百花天花':'金龙天花',0,4.546,0,5.66,0,(m,l)=>grid(m,E,11,11,p,true,l),.567)
 g.piece('双龙戏珠藻井',0,4.546,0,2.626,0,(m,l)=>well(m,l,E),.51)
 g.piece('抱厦天花',0,4.546,6.074,4.68,0,(m,l)=>grid(m,E,11,6,p,false,l),.442)
 for(let v of sides)g.box(v*1.964,4.265,6.067,.249,.33,4.3,C.white,M.parkBand+Number(E),.96,true)
}
