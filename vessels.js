// Taiping vats. Form, gilding and the burnished suspended bails vary
// by location. The patina and scratched surfaces are procedurally shaded.
import {M,C,sides,TAU,sub,mul,add,norm,cross,rng,clamp,mix} from './geometry.js'
const {PI,cos,sin,pow,sqrt,min,max,abs,hypot}=Math
const black=0x392a20,glow=0xf2c76c,gold=0xd19637,dull=0x977142
const jade=0x527566,red=0x87441d
function hermite(pat,steps){
 const result=[]
 for(let k=0;k<pat.length-1;k++){
   const A=pat[k-1]||pat[k],B=pat[k],C=pat[k+1],D=pat[k+2]||C
   for(let n=0;n<steps;n++){
     const t=n/steps
     result.push(B.map((b,j)=>b+.5*t*(C[j]-A[j]+t*(2*A[j]-5*b+4*C[j]-D[j]+t*(3*b-A[j]-3*C[j]+D[j])))))
   }
 }
 result.push(pat.at(-1))
 return result
}
// Circular and bevelled sections are swept with transported normals to
// prevent twisting across the centre of the two upright shackles.
function ribbon(g,path,col,material,n=8,smooth=2,kr=1){
 const points=smooth>1?hermite(path,smooth):path
 let last=null,hand=null
 for(let i=0;i<points.length;i++){
   const pt=points[i],a=points[i-1]||pt,b=points[i+1]||pt
   const t=norm(sub(b,a))
   if(!hand)hand=abs(t[0])<.76?[1,0,0]:[0,1,0]
   const binormal=norm(cross(t,hand))
   hand=norm(cross(binormal,t))
   const row=[]
   for(let j=0;j<=n;j++){
     const u=j/n*TAU,r=max(pt[3],.0001)
     const N=norm(add(mul(hand,cos(u)),mul(binormal,sin(u)/kr)))
     row.push([add(pt,add(mul(hand,r*cos(u)),mul(binormal,r*kr*sin(u)))),N])
     if(last&&j){
       const [A,N0]=last[j-1],[B,N1]=last[j],[C,N2]=row[j],[D,N3]=row[j-1]
       g.quad(A,B,C,D,col,material,[(j-1)/n,(i-1)/(points.length-1),j/n,i/(points.length-1)],1,[N0,N1,N2,N3])
     }
   }
   last=row
 }
}
// A beast mask is part of the lug, not the face of a freestanding lion.
// Work in the plane tangent to the bowl. Upper horns sweep outward,
// the central bridge leads into a pair of flared nostrils, and the
// bottom lip curls around the top of the first articulated ring.
function mask(g,l,bronze){
 const fine=l>=3,mid=l>=2
 const M0=bronze===2?M.bail:M.copper
 const c=bronze===2?0xb5803e:0x4a5a50
 const dark=bronze===2?0x402a19:0x23302a
 const lamp=bronze===2?0xeec468:0x7c8a77
 const ell=(x,y,z,U,V,W,col=c,n=fine?15:mid?9:6)=>g.oval(x,y,z,U,V,W,col,M0,n)
 const path=(ps,col=c,n=7)=>ribbon(g,ps,col,M0,fine?n:5,fine?4:1)
 // A softly squared, lofted forehead with an undercut lower jaw
 // keeps a different silhouette in broadside and end views.
 const sheet=[[-.126,.0002,.023,.011],[-.112,.059,.049,.029],[-.074,.078,.057,.043],[-.042,.098,.062,.05],[.009,.108,.064,.052],[.052,.112,.054,.058],[.097,.091,.035,.067],[.119,.043,.014,.041],[.124,.0001,.026,.028]]
 let last
 const n=fine?38:mid?18:10
 for(const [Y,R,A,B] of hermite(sheet,fine?5:mid?3:1)){
   let row=[]
   for(let j=0;j<=n;j++){
     const a=TAU*j/n,u=sin(a),v=cos(a)
     const x=R*u*(1+.224*v*v),z=A+B*v*(1+.241*u*u)
     row.push([x,Y,z])
     if(last&&j)g.quad(last[j-1],last[j],row[j],row[j-1],c,M0)
   }
   last=row
 }
 if(!l)return
 const both=(side,arr)=>arr.map(([x,...other])=>[side*x,...other])
 for(const d of sides){
   const turn=(pts,t,n)=>path(both(d,pts),t,n)
   // Horns and softly folded ears.
   turn([[.064,.043,.069,.021],[.086,.057,.081,.021],[.106,.061,.092,.015],[.122,.055,.104,.009],[.116,.046,.11,.002]],c,10)
   turn([[.076,.071,.055,.024],[.104,.048,.049,.025],[.114,.022,.045,.022],[.111,.004,.056,.013],[.093,-.003,.079,.004]],c)
   if(mid){
     turn([[.084,.046,.091,.004],[.107,.042,.074,.011],[.108,.026,.069,.008],[.094,.011,.081,.002]],dark)
     turn([[.089,.047,.088,.005],[.102,.056,.071,.006],[.114,.048,.064,.004]],lamp)
   }
   // The eyes look down and inward. Lid strip partially covers the iris.
   ell(.046*d,-.012,.105,.033,.027,.017,dark)
   ell(.044*d,-.011,.113,.022,.018,.014,c)
   if(mid){
     ell(.041*d,-.012,.125,.008,.009,.004,dark)
     if(fine)ell(.039*d,-.009,.129,.002,.002,.002,lamp)
   }
   turn([[.002,-.011,.114,.006],[.022,.001,.119,.012],[.055,.009,.121,.012],[.082,.027,.103,.007],[.105,.068,.072,.001]],dark)
   turn([[.001,.001,.121,.014],[.026,.009,.127,.013],[.051,.021,.118,.01],[.082,.038,.1,.011],[.093,.063,.08,.002]],lamp)
   turn([[.012,-.011,.116,.002],[.023,-.031,.119,.005],[.056,-.036,.115,.006],[.08,-.017,.097,.002]],lamp)
   // Jowls, nares and pair of small fangs.
   ell(.047*d,-.063,.094,.036,.028,.034)
   if(fine){
     for(let i=0;i<4;i++){
       const a=i*.0131
       turn([[.009+a,.002+a*.483,.136-.135*a,.0012],[.022+a,.011+a*.417,.133-.246*a,.0023],[.028+a,.026+a*.33,.121-a*.338,.0007]],i%2?c:dark,5)
     }
   }
   turn([[.014,-.031,.121,.005],[.036,-.049,.12,.011],[.064,-.051,.113,.013],[.092,-.036,.095,.006],[.103,-.015,.069,.001]],c)
   ell(.019*d,-.052,.13,.019,.016,.021,c)
   if(mid){
     turn([[.009,-.061,.148,.004],[.017,-.056,.15,.006],[.025,-.056,.146,.004],[.031,-.063,.141,.001]],dark)
     ell(.044*d,-.087,.122,.008,.014,.009,lamp,8)
     turn([[.013,-.078,.121,.003],[.036,-.074,.131,.007],[.057,-.08,.122,.008],[.058,-.104,.113,.004]],c)
     for(let j=0;j<3;j++){
       const k=.015*j
       turn([[.009+k,.022+k*.312,.119-k*.277,.003],[.028+k,.044+k*.415,.115-k*.533,.008],[.022+k,.067,.112-k*.342,.006],[.044+k,.091,.101-k*.483,.002]],j===1?lamp:c)
       turn([[.06+k*.49,-.093+k*.55,.094-k*1.127,.003],[.081+k*.487,-.078+k*.605,.075-k*.894,.006],[.091+k*.486,-.054+k*.574,.047-k*.684,.003],[.093+k*.459,-.044+k*.493,.036-k*.78,.001]])
     }
   }
 }
 ell(0,-.092,.096,.051,.019,.022,dark)
 ell(0,-.107,.089,.057,.013,.029,c)
 path([[0,.021,.112,.011],[0,-.009,.121,.014],[0,-.039,.127,.017],[0,-.046,.144,.011]],c,9)
 if(mid){
   ell(0,.019,.134,.007,.008,.005,lamp,8)
   for(let j=0;j<3;j++){
     const y=.041+j*.017
     path([[-.023,y,.115,.002],[0,y-.006,.118,.003],[.024,y,.116,.002]],j===1?lamp:dark)
   }
   path([[-.051,-.095,.112,.005],[-.034,-.104,.118,.005],[0,-.106,.121,.005],[.034,-.104,.118,.005],[.051,-.095,.112,.005]],lamp)
 }
}
function bail(g,l,alloy,single){
 const high=l>=3,medium=l>=2,count=high?38:medium?19:11
 const c=alloy===2?0xbb853e:0x5d7567,m=alloy===2?M.bail:M.copper
 const bright=alloy===2?0xffda7d:0x859786,low=alloy===2?0x704222:0x445e52
 const ring=(x,y,z,rx,ry,rz,T,col=c)=>{
   const pts=[]
   for(let i=0;i<=count;i++){
     const a=i*TAU/count
     pts.push([x+sin(a)*rx,y+cos(a)*ry,z+sin(a)*rz,T])
   }
   ribbon(g,pts,col,m,high?10:medium?7:5,1)
 }
 if(single){
   g.at(0,1.249,.793,0,()=>{
     mask(g,l,alloy)
     ring(0,-.223,.098,.121,.143,0,.019)
     if(medium){
       ring(0,-.223,.116,.124,.142,0,.004,bright)
       ring(0,-.223,.11,.112,.139,0,.004,low)
     }
   })
   return
 }
 const r=.841,a=.349,U=sin(a)*r,D=cos(a)*r
 for(const v of sides){
   const x=U*v,y=1.224,z=D-.033
   g.at(x,y,z,-v*a,()=>{
     mask(g,l,alloy)
     // Two small rings and a short interlink carry the wide curved handle.
     ring(0,-.174,.104,.082,.092,0,.014)
     if(medium){
       ring(0,-.174,.117,.082,.092,0,.0033,bright)
       ring(0,-.174,.094,.076,.086,0,.0031,low)
     }
   })
   ring((U+.027)*v,.921,.86,.005,.052,.043,.017,c)
   if(medium)ring((U+.038)*v,.922,.86,.005,.052,.043,.0069,low)
   g.oval((U+.022)*v,.861,.865,.034,.023,.036,low,m,high?15:9)
   g.oval((U+.022)*v,.874,.865,.028,.008,.031,bright,m,high?13:8)
 }
 for(const j of (medium?[0,1,2]:[0])){
   const arc=[]
   const n=high?39:medium?24:9
   for(let i=0;i<=n;i++){
     const t=(i/n-.5)*PI*.837
     const R=.318-.011*(j===2)
     arc.push([R*sin(t),.918-.241*cos(t)+(j===2?.013:0),.929-.069*sin(t)**2+(j?.0216:0),j?.004:.0269])
   }
   ribbon(g,arc,j===1?bright:j===2?low:c,m,high?11:medium?8:5,1,.963)
 }
 if(medium){
   for(const x of [-.008,0,.008]){
     g.rod([x-.003,.677,.929],[x+.003,.677,.929],x?.0282:.0328,x?bright:low,m,high?16:8)
   }
 }
}
function ironEar(g,l){
 const count=l?19:9
 for(let i of sides){
   g.box(i*.078,1.069,.779,.069,.196,.146,0x665348,M.vatIron)
   g.oval(i*.078,1.201,.822,.061,.073,.086,0x795f49,M.vatIron,l>1?14:8)
 }
 const line=(x,y,z,r)=>[x,y,z,r]
 ribbon(g,[line(-.112,1.151,.849,.041),line(-.073,1.176,.945,.032),line(.073,1.176,.945,.032),line(.112,1.151,.849,.041)],0x624539,M.bronze,7,l?4:1)
 const loop=Array.from({length:count+1},(_,j)=>line(.121*cos(j*TAU/count),1.028+.156*sin(j*TAU/count),.912,.019))
 ribbon(g,loop,0x796154,M.bronze,l?9:6,1)
}
// Surface of revolution with a continuous normal along the curved
// belly and a rolled top rim. The arc-length V coordinates serve as
// the patina gradient. We do not fill the bowl with a disk at the lip.
// The straight-sided iron cistern is narrower at mid-height than a
// bellied bronze one. Derive the liner from the actual turned section;
// never let the underside of a second, wider bowl show through it.
export function vatSection(alloy,l){
 const profile=hermite(alloy>0?[
   [.273,.428],[.286,.49],[.357,.532],[.503,.623],[.64,.693],[.765,.755],
   [.951,.813],[1.096,.832],[1.24,.824],[1.332,.799],[1.384,.792],
   [1.401,.834],[1.43,.857],[1.456,.855],[1.478,.835],[1.488,.797],
   [1.479,.768],[1.439,.749],[1.399,.754]
 ]:[
   [.273,.422],[.307,.489],[.472,.565],[.819,.682],[1.165,.794],[1.35,.854],[1.42,.889],[1.469,.874],[1.48,.835],[1.441,.811],[1.37,.805]
 ],l>2?4:l===2?2:1)
 const [Y,R]=profile.at(-1)
 const inside=[[Y,R]]
 for(let j=profile.length-2;j>=0;j--){
   const [y,r]=profile[j]
   if(y>Y-.033||y<.363)continue
   if(y>=inside.at(-1)[0]-.009)continue
   const lip=clamp((y-1.026)/.35,0,1),foot=clamp((.688-y)/.347,0,1)
   const thickness=(alloy?.064:.052)-lip*.021+foot*.041
   inside.push([y,r-thickness])
 }
 inside.push([.349,.374],[.338,.218],[.336,0])
 return {profile,inside}
}
function vessel(g,l,alloy,wear,single){
 const colour=alloy===2?0xd69b49:alloy===1?0x687769:0x73584a
 const inner=alloy===2?0x937d54:alloy===1?0x495f54:0x5a4c40
 const mat=alloy===2?wear==='scored'?M.vatWear:M.vatGold:alloy===1?M.vatCopper:M.vatIron
 const sec=l===3?92:l===2?52:l?28:10
 const base=alloy===0?.553:.579
 const stone=0xddd0bd
 g.lathe(0,0,0,[[.004,0],[.004,base],[.024,base+.02],[.071,base+.009],[.253,base-.006],[.277,base-.012],[.284,.436],[.282,0]],stone,M.marble,l===3?62:l===2?34:l?18:9)
 if(!l){
   g.lathe(0,.27,0,[[0,.49],[.33,.702],[.74,.83],[.963,.821],[1.11,.788],[1.155,.846],[1.221,.813],[1.219,.748],[.864,.737,0x382d22],[.861,0]],colour,M.bronze,10)
   return
 }
 const {profile,inside}=vatSection(alloy,l)
 const pt=(a,r,y)=>[r*sin(a),y,r*cos(a)]
 let last
 for(const [j,[y,r]] of profile.entries()){
   const [y0,r0]=profile[j-1]||profile[j],[y2,r2]=profile[j+1]||profile[j]
   const dy=y2-y0,dr=r2-r0
   const row=[]
   for(let k=0;k<=sec;k++){
     const a=k*TAU/sec,n=norm(pt(a,dy,-dr))
     row.push([pt(a,r,y),n])
     if(last&&k){
       const [A,N0]=last[k-1],[B,N1]=last[k],[C,N2]=row[k],[D,N3]=row[k-1]
       const v=1-(y-.273)/1.215,u=1-(y0-.273)/1.215
       g.quad(A,B,C,D,colour,mat,[(k-1)/sec,u,k/sec,v],1,[N0,N1,N2,N3])
     }
   }
   last=row
 }
 for(let j=1;j<inside.length;j++){
   const [Y0,r0]=inside[j-1],[y,r]=inside[j]
   for(let k=0;k<sec;k++){
     const a=k*TAU/sec,b=(k+1)*TAU/sec
     const n=t=>norm(pt(t,y-Y0,r0-r))
     const ao=.46+.43*clamp((y-.37)/1.041,0,1)
     g.quad(pt(a,r0,Y0),pt(b,r0,Y0),pt(b,r,y),pt(a,r,y),inner,M.bronze,[0,0,1,1],ao,[n(a),n(b),n(b),n(a)])
   }
 }
 for(const v of sides){
   g.at(0,0,0,-v*PI/2,()=>{
     if(alloy===0)ironEar(g,l)
     else bail(g,l,alloy,single)
   })
 }
}
// Stone plinth, body, and ornament share one independent LOD batch.
// The coarse walk mesh contains the plinth as a collision proxy.
export function vat(g,x,y,z,gilt=false,s=1,options={}){
 const {iron=false,wear='soft',single=false,angle=0,id,code=''}=options
 const type=iron?0:gilt?2:1,cy=.826*s
 const name=['铁缸','铜缸','鎏金铜缸'][type]
 g.piece(name,x,y+cy,z,s*1.367,angle,(m,l)=>{
   const [a,b,c]=m.tr
   m.at(0,-.826,0,0,()=>vessel(m,l,type,wear,single))
   if(s!==1)for(let i=0;i<m.n;i+=7){
      m.data[i]=a+(m.data[i]-a)*s
      m.data[i+1]=b+(m.data[i+1]-b)*s
      m.data[i+2]=c+(m.data[i+2]-c)*s
   }
 },s*.91,1.46,id)
 const piece=g.pieces.at(-1)
 piece.vessel={s,alloy:type,wear,code,...(single?{single}:{}),yaw:-Math.atan2(g.tr[4],g.tr[3])-angle}
}
