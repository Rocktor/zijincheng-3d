// Sculpted white stone. Small shapes remain part of the host mesh.
// The stream is a delta-coded indexed mesh (DHL1), not a texture.
// Reference poses are shared. Individual heads tilt and twist at the collar.
import {M,TAU,norm,clamp,sides} from './geometry.js'
import {resource} from './resource.js'
const {PI,cos,sin}=Math
const close='close',detail='detail'
const forms={},waiting={}
const pale=0xe1d2b9,light=0xf1e3ce,limestone=0xc2b4a2
const tone=[0xd6c6af,0xdacebb,0xbfb5a7,0xe5dac6,0xd8cebf,0xe3d5c4,0xcebeab]
const golden=0xc4aa8a
const P=M.marble
export const crestTier=(part,l)=>l>2&&!part.cub?close:detail
export function readStone(b){
 const v=new DataView(b),n=v.getUint32(4,true)
 if(v.getUint32(0,false)!==0x44484c31||!(n===2||n===4))throw Error('stone format')
 let off=8
 function delta(m){
   const a=new Uint16Array(m)
   let x=0
   for(let i=0;i<m;i++){x=(x+v.getUint16(off,true))&65535;off+=2;a[i]=x}
   return a
 }
 const all=[]
 for(let j=0;j<n;j++){
   const N=v.getUint32(off,true),L=v.getUint32(off+4,true);off+=8
   if(N<12||N>=65536||L%3||L>360000||L<3)throw Error('stone count')
   const xyz=Array.from({length:3},()=>new Int16Array(delta(N).buffer))
   const normal=new Int8Array(b,off,3*N);off+=3*N
   const ao=new Uint8Array(b,off,N);off+=N
   const index=delta(L)
   if(index.some(i=>i>=N))throw Error('stone vertex')
   all.push({xyz,normal,ao,index,N})
 }
 if(off!==b.byteLength)throw Error('stone data')
 return all
}
export function installStone(t,b){
 forms[t]=readStone(b)
 if(forms[t].length!==(t===close?2:4))throw Error('stone level')
}
function getStone(t){
 if(!waiting[t]){
   const file=t===close?'close.bin?v=68c7483a2f23':'detail.bin?v=3c16853e6527'
   waiting[t]=resource('./assets/duanhong-'+file,r=>r.arrayBuffer()).then(b=>{
     if(new DataView(b).getUint16(0,false)===0x1f8b){
       const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))
       return new Response(stream).arrayBuffer()
     }
     return b
   }).then(b=>installStone(t,b))
 }
 return waiting[t]
}
// Keep the bridge outside the initial dependency graph. Only re-create
// the mesh of a visible lion, retaining every other GPU buffer and pose.
export function trackStone(cam,list,world,gl,queue){
 if(Math.abs(cam.x+154.14)>cam.span+23||Math.abs(cam.z-318.33)>cam.span+32||cam.span>62)return
 for(const t of [close,detail]){
   if(waiting[t]||forms[t])continue
   const first=list.find(m=>m.geo.finialLion&&m.level>0&&crestTier(m.geo,m.level)===t)
   if(!first)continue
   getStone(t).then(()=>{
     for(const m of world.loaded){
       if(!m.geo.finialLion||!m.level||crestTier(m.geo,m.level)!==t)continue
       if(gl&&m.buffer){gl.deleteBuffer(m.buffer);gl.deleteVertexArray(m.vao)}
       world.bytes-=m.data.byteLength
       m.geo.cache[m.level]=null
       world.loaded.delete(m)
     }
     queue()
   },()=>{})
 }
}
function form(g,shape,s,pose,age,cub,bare){
 const {xyz:[X,Y,Z],normal:Q,ao,index,N}=shape
 const color=tone[age%tone.length]
 const Pts=new Array(N),Ns=new Array(N),A=new Float32Array(N)
 const [yaw,pitch,bulk]=pose
 for(let i=0;i<N;i++){
   let x=X[i]/24576,y=Y[i]/24576,z=Z[i]/24576
   if(bare&&x>.045&&z>.06&&y<.323){
     const u=clamp((x-.045)*10,0,1),v=clamp((z-.06)*11,0,1),t=clamp((.323-y)*4.911,0,1)
     y-=.082*u*v*t*t*(3.-2.*t)
   }
   let a=Q[i]/125,b=Q[i+N]/125,c=Q[i+2*N]/125
   const u=clamp((y-.515)*6,0,1),k=u*u*(3-2*u)
   const p=k*pitch,q=k*yaw
   const sc=1+(cub?.168:0)*k
   const X0=x*sc*bulk,Y0=(y-.552)*sc,Z0=(z-.064)*sc
   const w=Y0*sin(p)+Z0*cos(p)
   let U=X0*cos(q)+w*sin(q),V=Y0*cos(p)-Z0*sin(p)+.552,W=w*cos(q)-X0*sin(q)+.064
   let r=b*sin(p)+c*cos(p),n=[a*cos(q)+r*sin(q),b*cos(p)-c*sin(p),r*cos(q)-a*sin(q)]
   // The small animal lies head out across the paws, rolled onto one hip.
   if(cub){
     Pts[i]=[(.483-V)*s,(.35+W*.8+U*.6)*s*.558,(W*.6-U*.8)*s]
     Ns[i]=norm([-n[1],(n[2]*.8+n[0]*.6)/.558,n[2]*.6-n[0]*.8])
   }else{
     Pts[i]=[U*s,V*s,W*s]
     Ns[i]=norm(n)
   }
   A[i]=ao[i]*(.77+Math.min(y,.13)*1.668+.041*Math.sin(23*x+5*y-7*z)*Math.cos(28*z+7*x-5*y))/255
 }
 // Shared spatial grain. Do not restart a marble block on each triangle.
 for(let i=0;i<index.length;i+=3){
    g.ensure()
    for(let j=0;j<3;j++){
      const n=index[i+j],p=Pts[n]
      g.append(p,p[0]*.753+p[2]*.367,p[1]*.646+p[2]*.246,color,P,Ns[n],A[n])
    }
 }
}
// Small, untextured silhouettes while the close carving is on the way.
function small(g,l,s,pose,age,special){
 const a=l?10:6,c=tone[age%tone.length],K=(x,y,z,r,h,d,color=c)=>g.oval(x*s,y*s,z*s,r*s,h*s,d*s,color,P,a)
 const bone=(x,y,z,X,Y,Z,r,u)=>g.rod([x*s,y*s,z*s],[X*s,Y*s,Z*s],r*s,c,P,a,u*s)
 K(0,.302,-.055,.201,.244,.249)
 K(0,.469,.043,.232,.191,.225)
 K(0,.732,.074,.217,.244,.219)
 K(0,.718,.243,.172,.081,.124)
 K(0,.662,.244,.128,.061,.089)
 const specialSide=special?-1:0
 for(let v of sides){
   K(.203*v,.196,-.141,.12,.195,.16)
   K(.226*v,.052,-.084,.069,.049,.117)
   if(v===specialSide){
     bone(-.2,.426,.046,-.314,.503,.082,.09,.055)
     bone(-.314,.503,.082,-.249,.712,.059,.061,.052)
   }else{
     const X=special?.009:.216*v,Y=v===1?.139:.059
     bone(.197*v,.416,.083,X,Y,.186,.098,.056)
     K(X,Y,.215,.082,.055,.094)
   }
   if(l){
     K(v*.084,.885,.25,.064,.035,.041)
     K(v*.083,.829,.267,.038,.03,.025,limestone)
     K(.166*v,.876,.098,.056,.062,.04)
     K(.044*v,.785,.323,.038,.029,.042)
     for(let i=0;i<4;i++)K(v*.178,.632+.07*i,.068,.049,.049,.142)
   }
 }
 if(l){
   K(0,.7,.324,.09,.02,.012,0x856e57)
   K(0,.42,.288,.043,.046,.041)
   g.line(Array.from({length:19},(_,j)=>[.236*s*sin(j*TAU/18),s*(.555-.067*cos(j*TAU/18)),s*(.05+.214*cos(j*TAU/18))]),s*.027,pale,P,6)
 }
}
function animal(g,l,s,pose,age,cub,special){
 const t=l>2&&!cub?close:detail
 const set=l?forms[t]||forms.detail:null
 const slot=set?.length===2?+special:(special?2:0)+(l>1&&!cub?1:0)
 if(set)form(g,set[slot],s,pose,age,cub,!cub&&!special&&!cubs[+(age>9)][age%10])
 else if(cub)g.oval(0,s*.187,0,s*.477,s*.223,s*.29,tone[age%tone.length],P,l?9:5)
 else small(g,l,s,pose,age,special)
}
// Ten pairs of posts. The pose on the fourth eastern post is singled out
// in published accounts. Positions of unrecorded cubs are inferred.
export const cubs=[[1,0,2,0,1,0,1,0,1,1],[0,1,1,0,2,0,1,1,0,1]]
export const positions=[
 [[.073,-.013,1.037],[-.438,.076,.936],[.244,-.18,1.08],[.415,.119,.997],[.153,-.06,.924],[-.066,-.147,.947],[-.218,-.019,1.026],[.393,.138,.961],[-.187,.168,1.031],[.019,-.043,1.007]],
 [[-.296,.164,.996],[.084,-.078,1.04],[-.019,-.016,1.019],[-.204,.072,.949],[.285,.066,1.057],[-.378,-.121,.947],[.156,.145,1.033],[-.363,-.158,.971],[-.148,.067,.946],[.425,-.089,1.036]]
]
export function postLion(g,v,j){
 const side=+(v>0),pose=positions[side][j],children=cubs[side][j],key=side*10+j
 const s=.563+.024*cos(key*3.231),special=side&&j===3
 const angle=.203*sin(key*2.347)*v
 g.at(0,0,0,angle,()=>{
   g.piece('桥柱石狮',0,.48*s,0,s*.694,0,(m,l)=>m.at(0,-.48*s,0,0,()=>animal(m,l,s,pose,key,false,special)),s*.923,0,34)
   Object.assign(g.pieces.at(-1),{finialLion:true,direction:v,position:j})
   for(let i=0;i<children;i++){
     const S=s*(i?.267:.342)
     const Y=S*.221,H=-.006
     g.piece('桥柱幼狮',i?-.104:.076,Y+H,i?-.067:.137,S*.811,i?-.893:-.069,
       (m,l)=>m.at(0,-Y,0,0,()=>animal(m,Math.min(1,l),S,[.22,-.116,1.076],key+3,true,false)),S,0,34)
     Object.assign(g.pieces.at(-1),{finialLion:true,cub:true,direction:v,position:j})
   }
 })
}
