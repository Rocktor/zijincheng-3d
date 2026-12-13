// Eave-line study for Tianyi. On the museum's frontal elevation there
// are 29 circular terminals along the south roof, with one at x=0.
// The unmeasured side runs use the nearest odd number at a similar pitch.
// All calipers, colour and depth of the pressed motifs are visual fits.
import {M,sides,TAU,add,sub,norm,cross,lerp} from './geometry.js'
import {sculpt} from './ceramic.js'
const {sin,cos,hypot,abs,round,max,min}=Math
const mat=M.enamel,ochre=0xbd803b,pale=0xe5b968,deep=0x7a4725,raw=0x754938
const colours=[
 [0xb77938,0xd49d57,0xeac77f],[0x936238,0xbb8653,0xd5a765],
 [0xb77531,0xce8d47,0xeaba6d],[0x8c673d,0xb18b60,0xc2ac86],
 [0xb67d45,0xe0a456,0xecbf72],[0x795a3e,0xac865c,0xb59a6e],
 [0x986e45,0xc0905d,0xdeac6d],[0xb16d32,0xcd904c,0xdba45b]
]
// Both moulds carry sinuous bodies on a darker recessed field. The
// pressed disk faces left, the pendant relief extends along the ogee.
function stamp(g,l,disk,d,s,shade){
 const [base,body,glint]=shade
 const {thread:T,sweep:S,bead:B}=sculpt(g,s,l)
 const fine=l>1,macro=l>2
 const strand=(rows,c=body,z=.01,h=.61,n=macro?7:fine?5:4,ao=.99)=>{
    S(rows.map(([x,y,r=.009])=>[x,y,d+z,r,r*h]),c,n,macro?3:fine?2:1,[0,0,1],ao)
 }
 const dot=(x,y,r,k=glint,H=.016,a=.85)=>B(x,y,d+H,r,r*a,r*.571,k,macro?8:5)
 const curve=disk?
  [[-.072,.058,.014],[-.017,.093,.022],[.049,.085,.023],[.096,.041,.024],
   [.117,-.018,.021],[.081,-.082,.021],[.017,-.106,.019],[-.006,-.12,.012],
   [-.069,-.095,.012],[-.112,-.071,.014],[-.104,-.116,.007],[-.124,-.112,.003]]:
  [[-.217,-.438,.01],[-.159,-.398,.025],[-.079,-.416,.023],[-.074,-.471,.024],
   [-.024,-.488,.025],[.049,-.471,.018],[.084,-.416,.023],[.155,-.387,.018],
   [.224,-.391,.016],[.279,-.343,.011],[.317,-.346,.003]]
 if(fine)strand(curve.map(([x,y,r])=>[x,y-.014,r*1.21]),base,.003,.741,4,.741)
 strand(curve,body,.008,.824)
 if(!fine)return
 const x=disk?-.053:-.162,y=disk?.047:-.431
 const head=(r,c=glint,z=.019)=>strand(r.map(([a,b,f])=>[a+x,b+y,f]),c,z,.723)
 // Long muzzle, parted jaws, tucked tongue. The horns emerge behind
 // the brows, connected to a crest and the undulating ridge of scales.
 dot(x,y,.036,body,.014,.941)
 head([[-.067,-.023,.013],[-.052,-.013,.016],[-.032,-.014,.014],[.001,.008,.027]],body)
 head([[-.062,-.047,.006],[-.033,-.05,.008],[.013,-.026,.011]],body)
 head([[-.067,-.027,.008],[-.056,-.012,.009],[-.032,-.011,.007],[-.018,-.001,.004]])
 head([[.006,.009,.009],[.031,.047,.009],[.068,.061,.005],[.077,.059,.001]])
 head([[-.021,.021,.013],[-.004,.051,.006],[-.01,.071,.002]])
 head([[-.012,-.011,.007],[.012,-.035,.006],[.047,-.037,.003],[.057,-.023,.001]])
 dot(x-.014,y+.012,.012,glint,.033)
 dot(x-.018,y+.014,.005,deep,.038)
 dot(x-.056,y-.018,.006,deep,.025)
 // A narrow raised spine remains lighter than the sunken line beside it.
 strand(curve.slice(1,9).map(([a,b,r],i)=>[a,b+.004,r*.212]),glint,.024,.8,4)
 const limbs=disk?
  [[[.089,.061],[.062,.017],[.008,.011]],[[.094,-.062],[.062,-.049],[.048,-.024]],
   [[.017,-.098],[.016,-.075],[-.014,-.041]],[[.046,.083],[.078,.119],[.108,.103]]]:
  [[[-.08,-.467],[-.138,-.504],[-.114,-.537]],[[-.032,-.488],[.01,-.54],[.041,-.549]],
   [[.078,-.436],[.125,-.462],[.134,-.489]],[[.207,-.397],[.258,-.409],[.266,-.435]]]
 for(let j=0;j<limbs.length;j++){
   const [a,b,c]=limbs[j]
   strand([[...a,.014],[...b,.01],[...c,.006]],body,.011)
   if(!macro)continue
   const [X,Y]=c,t=Math.atan2(Y-b[1],X-b[0])
   for(let f=-1;f<=1;f++){
     const theta=t+f*.776
     strand([[X,Y,.006],[X+.014*cos(theta),Y+.014*sin(theta),.004],[X+.024*cos(theta+.42),Y+.024*sin(theta+.42),.001]],glint,.009)
   }
 }
 if(!macro)return
 // Tiny scales are omitted in the middle distance.
 for(let j=1;j<8;j++){
   const [x,y,r]=curve[j],a=curve[j+1],b=curve[j-1]
   const k=Math.atan2(a[1]-b[1],a[0]-b[0])
   for(const v of sides)strand([[x+v*.003*sin(k),y-v*.003*cos(k),.0027],
     [x+.012*cos(k)+v*r*.67*sin(k),y+.012*sin(k)-v*r*.67*cos(k),.004],
     [x+.001*cos(k)+v*r*sin(k),y+.001*sin(k)-v*r*cos(k),.002]],glint,.022,.671,4)
 }
 for(let v of sides)head([[-.031,-.021,.004],[-.043,-.034+.018*v,.0038],[-.072,-.032+.022*v,.003],[-.083,-.011+.015*v,.001]])
 if(disk){
   dot(-.06,-.039,.018,glint,.009)
   strand([[-.073,-.029,.005],[-.092,-.019,.003],[-.107,.001,.001]])
   strand([[-.052,-.021,.004],[-.034,-.018,.004],[-.016,-.006,.001]])
 }else strand([[.068,-.512,.002],[.064,-.552,.009],[.009,-.601,.008],[-.011,-.627,.002]],body)
}
function disk(g,l,s,k){
 const colors=colours[k%colours.length],[base,edge,accent]=colors
 const n=l===3?38:l===2?24:l?16:10
 const p=(x,y,z)=>[x*s,y*s,z*s]
 // A tapering half-round at the eaves and a proud circular lip.
 const rings=[[.21,-.644,raw],[.237,.083,raw],[.241,.125,edge],[.237,.146,edge],[.223,.156,accent],[.175,.156,edge],[.161,.137,edge],[.16,.12,base]]
 const pt=(j,index)=>{
    let a=TAU*(j%n)/n,[radius,z]=rings[index]
    radius*=1+.009*cos(3*a+k*.65)+.013*sin(5*a+k*.741)
    return p(radius*cos(a),radius*sin(a)+(index===0?.286:0),z)
 }
 const N=[0,0,1]
 for(let j=0;j<n;j++){
    const f=l>1?0:l?1:2
    for(let i=f;i<rings.length-1;i++){
       if(l===0&&i>2&&i<6)continue
       const a=pt(j,i),b=pt(j+1,i),c=pt(j+1,i+1),e=pt(j,i+1)
       const normal=norm(cross(sub(b,a),sub(e,a)))
       g.quad(a,b,c,e,rings[i][2],mat,undefined,i===0?.772:i===6?.72:.998,normal)
    }
    if(!l)g.quad(pt(j,3),pt(j+1,3),pt(j+1,6),pt(j,6),edge,mat,undefined,.962,N)
    g.tri(p(0,0,.12),pt(j,7),pt(j+1,7),base,mat,undefined,.798,N)
 }
 if(l){
    g.lathe(0,.204*s,-.01*s,[[0,.086],[.019,.093],[.036,.083],[.083,.073],[.114,.057],[.129,.036],[.129,0]].map(([a,b])=>[a*s,b*s]),accent,mat,l>1?14:8)
    g.lathe(0,.224*s,-.01*s,[[0,.094],[.012,.095],[.019,.083]].map(([a,b])=>[a*s,b*s]),base,mat,9)
    stamp(g,l,true,.12,s,colors)
 }
}
function pendant(g,l,s,k){
 const colors=colours[(k+5)%colours.length],[base,edge,accent]=colors
 const h=((k%5)-2)*.013
 const P1=[[-.473,-.144],[-.367,-.207],[-.269,-.238],[-.159,-.259],[0,-.281],[.159,-.259],[.269,-.238],[.367,-.207],[.473,-.144]]
 const outline=P1.concat([[.433,-.283],[.369,-.404],[.289,-.479],[.204,-.512],[.144,-.559],[.072,-.599],[0,-.661+h],
  [-.072,-.599],[-.144,-.559],[-.204,-.512],[-.289,-.479],[-.369,-.404],[-.433,-.283]])
 const point=([x,y],z=.037,w=1)=>[s*w*x,s*((y+.408)*w-.408),s*z]
 const N=[0,0,1]
 const L=outline.length
 for(let i=0;i<L;i++){
    const a=outline[i],b=outline[(i+1)%L]
    g.tri(point([0,-.414]),point(a),point(b),base,mat,undefined,.744,N)
    if(l>0)g.quad(point(a),point(b),point(b,-.128),point(a,-.128),base,mat,undefined,.827)
    const upper=i<8
    g.quad(point(a),point(b),point(b,.061,.901),point(a,.061,.901),upper?accent:edge,mat,undefined,.966,N)
    g.quad(point(a,.061,.901),point(b,.061,.901),point(b,.067,.787),point(a,.067,.787),edge,mat,undefined,1,N)
    if(l>0)g.quad(point(a,.067,.787),point(b,.067,.787),point(b,.037,.785),point(a,.037,.785),base,mat,undefined,.758,N)
 }
 if(l){
   for(let i=1;i<P1.length;i++){
     const a=P1[i-1],b=P1[i],c=p=>[p[0]*s,(p[1]+.517)*s,-.413*s]
     // Concave pan returns into the roof, one joint behind the drop.
     const q=p=>[p[0]*s,(p[1]+.293)*s,-.087*s]
     g.quad(point(a),point(b),q(b),q(a),edge,mat,undefined,1,[0,.712,.701])
     g.quad(q(a),q(b),c(b),c(a),raw,mat,undefined,.851,[0,.919,.394])
   }
   stamp(g,l,false,.037,s,colors)
 }
 const [a,b,d,u,v]=g.tr
 ;(g.drips??=[]).push([a-.041*s*v,b+(-.661+h)*s,d+.041*s*u,-v,u])
}
// Keep no more than three castings in a culling group. One local axis
// serves the rolls, snow cover, spray origin and the two pressed moulds.
export function firedRun(g,points,angle,s,gap){
 const c=cos(angle),t=sin(angle)
 const n=points.length
 for(let j=0;j<n;j+=3){
    const run=points.slice(j,j+3),o=run[run.length>>1]
    const q=([x,y,z])=>[(x-o[0])*c+(z-o[2])*t,y-o[1]-.058*gap,(z-o[2])*c-(x-o[0])*t+.194*gap]
    const taps=run.map(q)
    const lips=[]
    if(!j)lips.push([-.5*gap+taps[0][0],taps[0][1],taps[0][2]])
    for(let k=j;k<j+run.length;k++){
       const a=q(points[k])
       lips.push(k+1===n?[a[0]+gap*.5,a[1],a[2]]:lerp(a,q(points[k+1]),.5))
    }
    g.piece('天一门勾头与滴水',...o,gap*2.392,angle,(m,l)=>{
       const key=(i)=>i+Math.round(41*abs(angle))+137
       for(let i=0;i<taps.length;i++)m.at(...taps[i],0,()=>disk(m,l,gap,key(j+i)))
       for(let i=0;i<lips.length;i++)m.at(...lips[i],0,()=>pendant(m,l,gap,key(j+i+1)))
    },gap*.792,2.18)
    g.pieces.at(-1).firedRun={n:taps.length,lips:lips.length,angle,gap}
 }
}

// Negative spaces between the cylindrical rolls are concave pan tiles.
// Each upper course rests on the one below it. The exposed ring follows
// the curved cross section; the shallow seam shades the next course.
// Spacing up the slope is a fit, not a numbered survey of hidden joints.
export function pans(g,half,gap,limit,sample,width,run){
 const R=round(2*half/gap),N=max(2,round(run*limit/.184))
 const row=[]
 for(let i=0;i<R;i++){
    const x=(i-(R-1)/2)*gap
    for(let j=0;j<N;j++){
       const t=j*limit/N,T=(j+1)*limit/N
       if(abs(x)+.391*gap>width(T))continue
       const P=sample(t,x)
       if(!row[j])row[j]=[]
       row[j].push({x,P,i,j,t,T})
    }
 }
 for(let j=0;j<row.length;j+=5){
   if(!row[j]?.length)continue
   for(let k=0;k<R;k+=4){
      const block=row.slice(j,j+5).flat().filter(a=>a&&a.i>=k&&a.i<k+4)
      if(!block.length)continue
      const o=block[block.length>>1].P
      g.piece('天一门仰瓦',...o,2.341,0,(m,l)=>{
         const n=l>2?8:l>1?6:4
         for(let {x,t,T,i,j} of block){
            const phi=((i*17+j*23+(i*j)%7)%19)*.331
            const [base,fill,edge]=colours[(j*13+i*7)%colours.length]
            const L=j?t-.072*(T-t):t
            const A=sample(L,x),B=sample(T,x),front=[],rear=[],toe=[]
            const span=.39*gap
            for(let u=0;u<=n;u++){
               const a=2*u/n-1,dx=a*span,dy=gap*(.022+.102*a*a+.003*cos(12*a+phi)),lip=gap*.0321
               const h=([X,Y,Z],b)=>[X-o[0],Y-o[1]+b,Z-o[2]]
               const v=h(sample(L,x+dx),dy+lip)
               front.push(v);toe.push([v[0],v[1]-lip*.954,v[2]])
               rear.push(h(sample(T,x+dx),dy))
            }
            for(let u=1;u<=n;u++){
               const a=front[u-1],b=front[u],c=rear[u],d=rear[u-1]
               let normal=norm(cross(sub(c,b),sub(a,b)))
               if(normal[1]<0)normal=normal.map(k=>-k)
               const tilt=(u-.5)*2/n-1
               const sheen=.958-.168*tilt*tilt
               // Upper pan colour is closer to old clay than fresh gold.
               m.quad(a,b,c,d,fill,mat,undefined,[sheen+.031,sheen+.05,.681,.719],normal)
               let out=norm(cross(sub(b,a),sub(toe[u],a)))
               if(out[0]*(A[0]-B[0])+out[2]*(A[2]-B[2])<0)out=out.map(k=>-k)
               m.quad(toe[u-1],toe[u],b,a,base,mat,undefined,[.513,.513,.89,.89],out)
               if(l>1){
                  const e=lerp(a,d,.081),f=lerp(b,c,.081)
                  e[1]+=.0013;f[1]+=.0013
                  m.quad([a[0],a[1]+.0012,a[2]],[b[0],b[1]+.0012,b[2]],f,e,edge,mat,undefined,.918,normal)
               }
            }
         }
      },gap*.73,13)
   }
 }
}
