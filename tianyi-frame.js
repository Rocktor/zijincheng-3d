// The unusual arched crest, cloud tips, flared sides and two feet are
// modelled as four separate painted boards. The southern elevation in the
// museum's detail photograph fixes the facing profile. All returns and
// unseen rear braces are estimated. No photograph is shipped or sampled.
import {M,sides} from './geometry.js'
import {sculpt} from './ceramic.js'
const wine=0x781f1c,reed=0xc6a161,old=0x94673d
// Cut each simple outline into horizontal trapezoids. This handles deep
// re-entrant corners without fanning triangles across the rolled ends.
function cut(path,put){
 const Y=Array.from(new Set(path.map(p=>p[1]))).sort((a,b)=>a-b)
 for(let i=1;i<Y.length;i++){
    const top=Y[i-1],bottom=Y[i],row=[]
    for(let j=0;j<path.length;j++){
       const [x,y]=path[j],[X,Z]=path[(j+1)%path.length]
       if((y<=top&&Z>=bottom)||(Z<=top&&y>=bottom)){
         const m=(X-x)/(Z-y)
         row.push([x+(top-y)*m,x+(bottom-y)*m])
       }
    }
    row.sort((a,b)=>a[0]+a[1]-(b[0]+b[1]))
    for(let k=0;k<row.length;k+=2){
       const [a,b]=row[k],[c,d]=row[k+1]
       put([a,top],[c,top],[d,bottom],[b,bottom])
    }
 }
}
// An isolated stamp survives between the columns. The outline and metal
// wear are visible. Avoid guessing a legend from its illegible interior.
export function mark(g,s,d,l){
 const frame=0x997640
 g.box(0,-.5*s,d*.361,s,s,d*.963,0x624221,M.ink,0,true)
 g.box(0,-.442*s,d*.761,s*.881,s*.882,d*.28,0x5c4733,M.ink)
 for(let u of sides){
    g.box(s*u*.467,-s*.5,d*.891,.065*s,s,d*.279,frame,M.foil)
    g.box(0,(u*.467-.0325)*s,d*.891,.88*s,.065*s,d*.279,frame,M.foil)
    g.box(s*u*.401,-s*.41,d*.887,.016*s,.832*s,d*.132,old,M.foil)
    g.box(0,(u*.401-.008)*s,d*.887,.796*s,.016*s,d*.132,old,M.foil)
 }
 if(l>2)for(let i=1;i<28;i++){
    const angle=i*8.365,rx=Math.cos(angle),ry=Math.sin(angle*2.3)
    g.oval(s*rx*.354,s*ry*.341,d*.893,s*(.006+.007*(i%3)),s*.024,d*.051,i%5?0x835c31:0x403e31,M.ink,4)
 }
}
export function tianyiFrame(g,l,w,h){
 const D=w/310,H=h/349
 const hi=l>1,ultra=l>2
 const brush=sculpt(g,D,l,M.foil),clay=sculpt(g,D,l,M.vermilion)
 const project=([x,y],z,u)=>[(x-499)*D*u,(773.5-y)*H,D*z]
 const mould=(contour,u,z,thick,col=reed,steps=1,r=1,n=hi?7:4)=>{
   const P=contour.map(([x,y,m=1],k)=>[(x-499)*u,(773.5-y)*H/D,z,thick*m,thick*r*m])
   brush.sweep(P,col,n,steps,[0,0,1],.987)
 }
 // A linear through cut is distinct from the rounded face bead.
 function slab(path,u,z,Z,col,tone,lighting=1){
   const face=a=>project(a,z,u),back=a=>project(a,Z,u)
   cut(path,(a,b,c,d)=>{
     const draw=(p,n,t,bias)=>{
       if(Math.abs(a[0]-b[0])<.00001)g.tri(p(a),p(c),p(d),t,M.vermilion,undefined,bias,n)
       else if(Math.abs(d[0]-c[0])<.00001)g.tri(p(a),p(b),p(c),t,M.vermilion,undefined,bias,n)
       else g.quad(p(a),p(b),p(c),p(d),t,M.vermilion,undefined,bias,n)
     }
     draw(face,[0,0,1],col,lighting)
     draw(back,[0,0,-1],0x643423,.714)
   })
   for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length]
      const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y)
      if(!d||a[0]===499&&b[0]===499)continue
      g.quad(face(a),face(b),back(b),back(a),tone,M.vermilion,undefined,[.941,.91,.762,.79],[u*y/d,x/d,0])
   }
 }
 const top=[[499,513],[488,514],[466,519],[437,531],[417,541],[405,548],[397,556],[390,560],
  [386,548],[378,540],[365,535],[349,533],[336,536],[325,543],[312,536],[288,524],[267,518],[248,516],
  [230,520],[208,530],[186,537],[172,544],[166,552],[165,562],[170,572],[181,579],[210,590],[266,604],[344,600],[499,600]]
 const bottom=[[499,949],[344,949],[272,1018],[283,1023],[306,1024],[329,1016],[348,1022],[360,1023],
   [379,1019],[391,1010],[397,996],[404,1004],[418,1015],[442,1028],[477,1042],[499,1046]]
 const side=[[344,598],[276,538],[278,572],[284,589],[278,606],[276,625],[280,641],[290,652],
  [304,655],[290,669],[277,696],[264,731],[251,769],[249,797],[251,817],[261,847],[273,873],[290,900],
  [302,904],[288,914],[280,932],[279,950],[286,975],[277,992],[260,1028],[254,1047],[256,1063],[270,1092],
  [280,1115],[289,1130],[300,1133],[313,1129],[322,1115],[333,1082],[346,1032],[346,951]]
 for(const u of sides){
   // At each corner a projecting batten laps the shorter one.
   slab(top,u,7,-33,0x661a18,0x703028,.926)
   slab(bottom,u,16,-24,0x9f3d2d,0x69231a)
   slab(side,u,11,-25,0x7d2623,0x60251e,.958)
   mould(top.slice(0,25),u,7.7,3.42)
   mould(bottom.slice(2),u,16.92,3.41)
   mould(side.slice(0,13),u,12.2,3.73)
   mould(side.slice(12,21),u,12.2,3.67)
   mould(side.slice(22,-1),u,12.2,3.69)
   mould([[344,597],[344,950]],u,5.11,4.05,0xbe9353,1,1.79)
   mould([[344,597],[499,597]],u,7,3.38,reed,1,1.05)
   mould([[344,951],[499,951]],u,15.653,3.12,reed,1,1.09)
   if(!hi)continue
   const back=(p,z,r,col)=>clay.sweep(p.map(([x,y,v=1])=>[(x-499)*u,(773.5-y)*H/D,z,r*v,.48*r*v]),col,6,ultra?3:2)
   const curl=(p,z,r,tcol,n=2)=>{
      back(p,z-1.831,r+2.29,0x4b1614)
      mould(p,u,z,r,tcol,ultra?n+1:n,.653)
   }
   curl([[390,555],[386,566],[378,572],[365,573],[357,569],[357,562],[352,559],[345,562],[343,568],[350,578],[365,582],[380,579],[392,572],[400,559]],8.935,3.747,reed)
   curl([[298,657],[285,649],[278,635],[275,621],[278,606],[284,590]],12.5,3.81,reed)
   curl([[284,679,.62],[296,665],[311,655],[319,644],[321,630],[318,617],[311,609],[302,609],[298,615],[300,620],[305,622,1.16]],12.7,3.912,reed)
   curl([[289,900],[300,903],[314,905],[323,914],[327,927],[324,943],[316,952],[306,955],[300,952],[299,944],[305,941],[311,942]],12.628,4.189,0xc79b5e)
   curl([[277,993],[285,973],[279,960],[278,944],[282,925],[290,916],[302,913],[311,917],[316,924],[317,931],[313,935,.69]],12.613,3.529,0xb98e51)
   curl([[397,995],[391,986],[381,976],[371,973],[358,974],[350,980],[347,988],[352,995],[361,996],[363,990,1.19]],17.426,4.156,0xd6ab70)
   // The upper and lower points end with a folded mitre.
   slab([[276,538],[238,551],[256,570],[254,556],[279,543]],u,11.3,-18,0x6e2019,0x6d2b1e)
   mould([[256,570,.64],[240,552,1.1],[276,537],[344,598]],u,13.37,4,reed)
   mould([[241,552],[254,555],[274,542]],u,13.323,2.468,old)
   slab([[274,1018],[294,1058],[320,1022]],u,15,-29,0x691b17,0x702418)
   mould([[345,948],[276,1019],[294,1058,.42]],u,18,4.11,0xd5a65c)
   // Side and rear fixings of the plaque stand clear of the masonry.
   g.box(.36*u*w,-.414*h,-.156, .067,.847*h,.205,0x5e3021,M.vermilion,0,true)
 }
}
