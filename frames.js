// Bay centreline schedules. Distances between axes are fitted to published
// dimensions or frontal photographs, not surveying coordinates. See survey.html.
// +Z is local south. A plan keeps the enclosure line separate from the eaves.
// D = lattice door, W = sill window, B = solid wall, S = suspended shutter,
// P = double board door, R = return/passage, Q = square lattice window.
import {C,M,TAU,sides,clamp} from './geometry.js'
import {head11,shenPost} from './north-grid.js'
import {stair,rail} from './stone.js'

const widths=(...half)=>[...half,...half.slice(0,-1).reverse()]
const sum=a=>a.reduce((s,v)=>s+v,0)
const fit=(w,a)=>a.map(v=>w*v/sum(a))
const axes=a=>{
 const lines=[-sum(a)/2]
 for(const v of a)lines.push(lines.at(-1)+v)
 return lines
}
const {min,max,abs,PI}=Math


// These spans are on the exterior column axes. The clear face of
// Zhonghe consists of three bays INSIDE this five-interval colonnade.
// Shenwu's plates and column bases use separate measured schedules.
// The Hua elevations are photo fits. Six columns can be counted on the
// east gatehouse side: open porch, W, P, W, open porch. See survey.html.
const {n:shenX,m:shenZ}=head11
const huaX=widths(2.391,5.972,6.125,7.536),huaZ=widths(2.705,3.731,4.23)
const westX=widths(2.314,6.193,6.174,8.791),westZ=widths(2.699,3.762,4.141)
const cityHall=(n,m,upper,height,eave,rise,scale)=>({
  w:sum(n),d:sum(m),n,m,upper,height,eave,rise,scale,
  radius:.307,plinth:1.034,edge:2.795,
  crownW:upper[0]+5.287,crownD:upper[1]+5.524,double:true,
  below:5,beasts:7,ornament:1.911
})
const eastHall=cityHall(huaX,huaZ,[sum(huaX.slice(1,-1)),sum(huaZ.slice(1,-1))],19.41,8.793,1.934,.815)
export const axisData={
  11:{...cityHall(shenX,shenZ,[sum(shenX.slice(1,-1)),shenZ[1]],21.1,10.143,2.139,.901),radius:.3325},
  12:eastHall,
  13:cityHall(westX,westZ,[sum(westX.slice(1,-1)),sum(westZ.slice(1,-1))],19.41,8.792,1.935,.815),
  20:{w:37.21,d:20.13,n:fit(37.21,widths(91,97,113,127)),m:fit(20.13,widths(3.372,4.051,5.44)),
     upper:[31.642,13.387],crownW:38.75,crownD:20.25,roofW:44.841,roofD:26.17,
     eave:7.653,scale:.803,radius:.322,height:19.34,rise:1.68,plinth:.127,edge:2.91},
  21:{w:43.88,d:21.11,n:fit(43.88,widths(47,80,96,98,125)),m:fit(21.11,widths(3.21,4.121,6.06)),
      upper:[38.503,14.546],crownW:44.05,crownD:21.45,gilding:21,
      eave:7.7,scale:.79,plinth:.221,radius:.334,height:19.32,edge:2.77},
  22:{w:42.17,d:14.45,n:fit(42.17,widths(4.9,5.816,6.14,7.23)),m:fit(14.45,widths(3.08,8.28)),
      gilding:22,eave:6.92,scale:.68,plinth:.16,radius:.282,height:15.25,edge:2.37},
  4:{w:22.04,d:22.04,n:fit(22.04,widths(92,167,227)),m:fit(22.04,widths(92,167,227)),
     roofW:27.514,roofD:27.514,eave:8.871,plinth:.976,scale:.917,edge:2.737,radius:.303,height:18.47},
  5:{w:49.18,d:22.29,n:fit(49.18,widths(40,66,68,69,89)),m:fit(22.29,widths(3.53,4.63,6.3)),
     roofW:55.62,roofD:28.71,upper:[42.203,15.162],crownW:49.265,crownD:22.275,
     radius:.364,edge:3.22,eave:9.138,scale:.879,rise:2.067,plinth:.627,height:21.37},
  7:{w:46.183,d:22.48,n:fit(46.183,widths(60,58,58,85,98)),m:fit(22.48,widths(3.38,4.72,6.28)),
     roofW:52.47,roofD:28.754,upper:[37.71,15.692],crownW:45.841,crownD:23.402,
     edge:3.144,eave:8.018,scale:.836,plinth:.244,radius:.344,height:21.56},
  8:{w:14.57,d:14.57,n:fit(14.57,widths(58,85)),m:fit(14.57,widths(58,85)),
     roofW:20.87,roofD:20.87,eave:7.94,scale:.83,edge:3.15,radius:.289,plinth:.241,portico:false,
     height:15.49,lift:.936},
  9:{w:44.14,d:18.687,n:fit(44.14,widths(3.62,5.15,5.15,5.15,6.18)),m:fit(18.687,widths(4.676,9.09)),
     roofW:50.321,roofD:24.887,upper:[36.872,12.123],crownW:43.681,crownD:18.977,
     edge:3.09,eave:7.424,scale:.783,plinth:.237,radius:.329}
}
const schedule={
  16:{front:'WWDWW',back:'WWJWW',sides:'solid',porch:'none',skirt:'culture'},
  17:{front:'WWDWW',back:'WWJWW',sides:'solid',porch:'none',skirt:'culture'},
  161:{front:'WWJWW',back:'BBDBB',sides:'solid',porch:'none',skirt:'culture'},
  171:{front:'WWJWW',back:'LLDLL',sides:'solid',porch:'none',skirt:'culture'},
  162:{front:'WWDWW',back:'BBBBB',sides:'solid',porch:'none',skirt:'culture'},
  172:{front:'WWDWW',back:'BBBBB',sides:'solid',porch:'none',skirt:'culture'},
  23:{front:'WWDDDDDWW',back:'WWJJJJJWW',sides:'solid',porch:'none',skirt:'ritual'},
  231:{front:'WWJJJJJWW',back:'BBBBBBBBB',sides:'solid',porch:'none',skirt:'ritual'},
  11:{front:'WDDDW',back:'WDDDW',sides:'P',porch:'ring',skirt:'gate'},
  12:{front:'WWDWW',back:'WWDWW',sides:'WPW',porch:'ring',skirt:'gate'},
  13:{front:'WWDWW',back:'WWDWW',sides:'WPW',porch:'ring',skirt:'gate'},
  20:{front:'WDDDDDW',back:'WWWDWWW',sides:'solid',porch:'both',skirt:'cining'},
  201:{front:'WWPWW',back:'BBBBB',sides:'solid',porch:'none',skirt:'cining'},
  202:{front:'WPW',back:'BPB',sides:'solid',porch:'none',skirt:'cining'},
  203:{front:'WPW',back:'BBB',sides:'solid',porch:'none',skirt:'cining'},
  204:{front:'WWWDWWWDWWWDWWW',back:'BBBBBBBBBBBBBBB',sides:'solid',porch:'none',skirt:'cining'},
  21:{front:'WWDDDDDWW',back:'BBBDDDBBB',sides:'solid',porch:'front',skirt:'gold'},
  22:{front:'SSSSPSS',back:'BBDDDBB',sides:'solid',porch:'front',skirt:'red'},
  3:{front:'WWDDDDDDDWW',back:'BBBBDDDBBBB',sides:'solid',porch:'front',north:3,skirt:'gold',rear:3},
  4:{front:'DDD',back:'WDW',sides:'WDW',porch:'ring',raised:true},
  5:{front:'WWDDDDDWW',back:'BBBDDDBBB',sides:'solid',porch:'front',north:3,skirt:'aged',rear:3,omit:6},
  7:{front:'RWWDDDWWR',back:'RBBDDDBBR',sides:'solid',porch:'front',north:3,skirt:'gold',omit:2},
  8:{front:'QDQ',back:'BDB',sides:'BDB',porch:'none',skirt:'gold'},
  9:{front:'RSSSSPSSR',back:'RBBBBBBBR',sides:'solid',porch:'front',skirt:'red'},
}
export function framePlan(key,xx,zz){
 const rule=schedule[key]
 if(!rule)return null
 const {front,back,sides:wall,porch}=rule,ring=porch==='ring',rear=porch==='both'
 const X=axes(xx),Z=axes(zz),W=sum(xx),D=sum(zz)
 const columns=ring?xx.slice(1,-1):xx
 const lateral=ring?zz.slice(1,-1):zz
 const ix=axes(columns),iz=axes(lateral)
 const w=sum(columns),zFront=ring?sum(lateral)/2:porch==='none'?D/2:Z.at(-2)
 const zBack=ring?-zFront:rear?Z[1]:-D/2
 const d=zFront-zBack
 if(front.length!==columns.length||back.length!==columns.length||
    wall!=='solid'&&wall.length!==lateral.length)throw Error('Bad bay count '+key)
 const posts=[]
 function put(x,z,role){
   const found=posts.find(p=>abs(p.x-x)<.001&&abs(p.z-z)<.001)
   if(!found)posts.push({x,z,role})
 }
 const addFront=porch!=='none'
 if(addFront)for(const x of X)put(x,D/2,'eave')
 if(ring||rear)for(const x of X)put(x,-D/2,'eave')
 if(ring)for(const s of sides)for(const z of Z)put(s*W/2,z,'eave')
 // Door and window stiles on the same axes as the exterior columns.
 function row(pattern,z){
   for(let j=0;j<ix.length;j++){
     if((j&&!('BL'.includes(pattern[j-1])))||(j<pattern.length&&!('BL'.includes(pattern[j]))))put(ix[j],z,'jamb')
   }
 }
 row(front,zFront);row(back,zBack)
 if(wall!=='solid')for(const s of sides)for(let j=0;j<iz.length;j++){
   if((j&&wall[j-1]!=='B')||(j<wall.length&&wall[j]!=='B'))put(s*w/2,iz[j],'jamb')
 }
 return {...rule,key,xx,zz,X,Z,W,D,columns,lateral,ix,iz,w,d,posts,ring,zFront,zBack}
}
// Inner posts and exterior eaves are two independent sets. Only a
// member of the FRONT GOLD row is eligible for jianzhuzào. The two
// published reduction counts are exact. Their centring on the main bay
// and the depths of the rear supports are photo-based interpretations.
export function innerGrid(plan){
 if(!plan)return []
 const {key,X,Z,ix,iz,omit=0}=plan
 if(![4,5,7,8,21].includes(key))return []
 const array=key===4?ix:X,dirs=key===4?iz:Z
 const axis=array.slice(1,-1),col=axis.length
 const rows=[]
 const a=dirs.length>4?2:1
 for(let front of [true,false]) {
   const z=dirs[front?dirs.length-a-1:a]
   for(let j=0;j<col;j++){
     const x=axis[j],reduced=front&&Math.abs(j-(col-1)/2)<omit/2
     rows.push({x,z,front,reduced,central:Math.abs(j-(col-1)/2)===.5})
   }
 }
 return rows
}
export function leafCount(key,type,i,n){
 if(type==='B'||type==='J')return 0
 if(type==='L')return 2
 if(type==='D'&&[16,17,161,171].includes(key))return 6
 if((key===23||key===231)&&(i===0||i===n-1))return 2
 if(key===11&&type==='D'&&i===2)return 6
 if(key>=11&&key<=13&&type==='W'&&n===3)return 2
 if('RP'.includes(type))return 2
 if(type==='Q')return 2
 if(type==='S')return key===22?3:4
 if((i===0||i===n-1)&&[3,5,21].includes(key))return 2
 if(type==='D'&&[3,5,7].includes(key)&&i===(n-1)/2)return 6
 return 4
}

const red=0x992921,deeper=0x65251c,leaf=0xa53422,brass=0xd7a153,rim=0xb77836
const slab=0x9d9388,jade=0x365e56,ox=0x435941,offWhite=0xf5e9ce
const wood=M.wood,metal=M.bronze
function patch(g,x,y,z,w,h,m,col=C.white,nu=1,nv=1,ao=1){
 g.quad([x-w*.5,y+h,z],[x+w*.5,y+h,z],[x+w*.5,y,z],[x-w*.5,y,z],
   col,m,[0,0,nu,nv],ao,[0,0,1])
}
function tuck(g,x,y,z,w,h,d,col=red,mat=wood){
 g.box(x,y,z,w,h,d,col,mat,0,true)
}
function brick(g,x,y,z,w,h,t,core=0xcf5940){
 const band=h*.245
 g.box(x,y,z,w,band,t,0xffe7d3,M.bond,1.653)
 g.box(x,y+band,z,w,h-band,t,core,M.plaster,3.46)
 if(g.level){
   g.box(x,y+band-.053,z,w,.057,t+.025,0xbcb2a4,M.stone,1.51)
   g.box(x,y,z,w,.12,t+.059,C.stone,M.stone,1.519)
 }
}
function loop(g,x,y,z,r,colour,m,n=17){
 const ring=Array.from({length:n+1},(_,i)=>[x+Math.sin(TAU*i/n)*r,y+Math.cos(TAU*i/n)*r,z])
 g.line(ring,min(.012,r*.116),colour,m,5)
}
function boss(g,x,y,z,r,colour,mat){
 g.oval(x,y,z,r,r,.416*r,colour,mat,9)
 g.rod([x,y,z],[x,y,z+r*.637],r*.36,colour,mat,8,r*.228)
 loop(g,x,y-r*.68,z+r*.566,r*.712,colour,mat,13)
}
// Only make the brass hinges, raised bars, hasps and pierced ring
// when a leaf can actually be inspected. A whole bay shares one batch.
// vp3464. A pair of inward scrolls springs from one raised point.
// Leave the middle of the apron red and keep all six rails independent.
function apronCurls(g,l,x,y,w,h,s){
 const z=.118*s,m=M.gold,colour=0xf1ba67
 const edge=.035*s,lo=y+.13*h,H=.734*h,W=w-.106*s
 const strip=(a,b,u,v,c=colour,d=.022)=>tuck(g,a,b,d*.41*s+z,u,v,.021*s,c,m)
 for(const v of sides){
   const a=x+v*W*.5
   strip(a,lo,edge,H);strip(x,lo+H*(v+1)*.5,W,.025*s)
   strip(x,y+(v>0?.997:0)*h,w,.031*s)
   for(const t of sides){
     const b=lo+(t+1)*.5*H
     strip(a-v*.074*s,b-t*.05*s,.15*s,.021*s)
     strip(a-.086*v*s,b-(t===1?.071:.016)*s,.018*s,.081*s)
   }
 }
 // Model the unequal main and return arcs as continuous gilt fillets.
 // The raised tips face inwards, clear of the lock plate.
 const left=[[0,.85],[.02,.805],[.079,.73],[.172,.666],[.264,.601],[.333,.524],[.361,.431],[.346,.34],[.297,.277],[.204,.25],[.136,.265],[.097,.322],[.095,.388],[.138,.446],[.199,.455],[.24,.423],[.244,.37],[.207,.339],[.177,.366]]
 for(const v of sides){
   const Q=path=>path.map(([a,b])=>[x+v*W*a,lo+H*b,z+.028*s])
   if(l>0)g.line(Q(l>1?left:left.filter((p,j)=>j%2===0)),.0158*s,colour,m,l>1?6:4)
   if(l>1){
     g.line(Q([[.029,.772],[.063,.743],[.119,.701],[.155,.657],[.198,.627],[.227,.628]]),.0087*s,0xffdb7c,m,4)
     g.line(Q([[.028,.087],[.203,.087],[.36,.075],[.395,.114],[.396,.199]]),.009*s,0xa05d2a,m,4)
   }
 }
}
function metalwork(g,l,kind,width,H,n,D,s,gilt,board,roundel=true,skirt=''){
 const ww=width/n,l0=H*(skirt==='culture'||skirt==='ritual'?.294:.354),shut=kind==='S',win=kind==='W'||kind==='Q'
 const m=gilt?M.gold:metal,fin=gilt?0xf4c76b:ox
 for(let j=0;j<n;j++){
   const X=(j-(n-1)/2)*ww
   const handle=X+(j%2?-1:1)*(ww*.5-.113*s)
   if(board){
     if(l>0){
       boss(g,X+(j?-.34:.34)*ww,H*.492,.117*s,.122*s,0xac864f,metal)
       for(const y of [.045,H-.256*s]){
         g.box(X,y,.076*s,ww-.042*s,.166*s,.064*s,0xb68447,metal)
         for(let k=-1;k<=1;k++)g.oval(X+ww*k*.391,y+.083*s,.112*s,.027*s,.027*s,.018*s,brass,metal,5)
       }
     }
     continue
   }
   if(shut||kind==='Q'){
     if(l>0)for(let k=-2;k<=2;k++){
       const xx=X+k*ww/6
       tuck(g,xx,.088*s,.102*s,.033*s,H-.166*s,.044*s,red)
     }
     continue
   }
   const upper=win?.031*s:l0+.074*s
   const bar=ww-.125*s,plate=win?.22:.29
   for(const v of sides){
     const u=X+v*(ww/2-.073*s)
     for(const k of [upper,H-.052*s]){
       const dir=k===upper?1:-1
       const y=k+dir*.024*s
       tuck(g,u-v*.014*s,dir===1?y:y-plate*s,.135*s,.041*s,plate*s,.019*s,fin,m)
       tuck(g,u-v*(plate*.47)*s,y-.016*s,.136*s,plate*s,.044*s,.019*s,fin,m)
       if(l>1){
         for(let d of [.071,.196])g.oval(u-.013*v*s,y+dir*d*s,.147*s,.014*s,.014*s,.012*s,brass,m,5)
         const paths=Array.from({length:7},(_,i)=>[u-v*(.04+i*.03)*s,y+dir*(.04+(.18-i*.03)**2*4.6)*s,.147*s])
         g.line(paths,.011*s,fin,m,4)
       }
     }
   }
   // Brass edge strips and two actual rounded rails around the skirt.
   if(!win){
     const y=l0-.034*s
     tuck(g,X,y,.145*s,bar,.022*s,.017*s,fin,m)
     if(l>0){
       boss(g,handle,y+.051*s,.154*s,.059*s,fin,m)
       const yp=.145*s,h=l0-.292*s
       if(skirt==='ritual'){
         apronCurls(g,l,X,yp,bar,h,s)
         continue
       }
       for(let v of sides)tuck(g,X+v*(bar/2-.017*s),yp,.114*s,.034*s,h,.022*s,fin,m)
       if(l>1){
         if(roundel)loop(g,X,yp+h*.5,.121*s,min(h,bar)*.389,fin,m,26)
         for(let v of sides)for(let b of sides){
           const xx=X+(bar*.5-.103*s)*v,yy=yp+h*(.5+.416*b)
           g.oval(xx,yy,.12*s,.033*s,.032*s,.023*s,fin,m,6)
         }
       }
     }
   }
 }
}
// Ningshou palace. The lower lights run the full depth of the jambs.
// The closed vertical bars cross three groups of thin horizontal laths.
// Keep the header behind the glazed lights and the sill below them.
function grating(g,x,y,z,w,h,s,board){
 const top=h*.804,Y=y+h*.146,width=w-.412*s,gap=board?2.918*s:0
 const cy=y+top,wooden=0x933325
 const bar=(X,b,Z,d,k,t,c=wooden)=>tuck(g,X,b,z+Z*s,d,k,t*s,c)
 function sill(x,a){
   g.box(x,y,z,a,Y-y,.676*s,0xe4dbd1,M.bond,1.348)
   tuck(g,x,Y-.135*s,z+.011*s,a,.126*s,.806*s,0xac9e91,M.stone)
   bar(x,Y-.018*s,.083,a,.092*s,.324,red)
 }
 function pane(x,w){
   const H=cy-Y,T=y+h-cy-.134*s
   const u=w-.154*s,a=max(6,Math.round(u/(.148*s)))
   // The dark paper behind the sash is visible between the bars.
   g.box(x,Y,z-.106*s,w,H,.166*s,0x2b211e,M.wood,1.231)
   patch(g,x,cy+.049*s,z+.035*s,w-.139*s,T,M.linghua,0xa38b77,(w-.131*s)/(1.111*s),T/(1.101*s))
   if(!g.level)patch(g,x,Y,z+.017*s,u,H,M.slats,0xb77d68)
   else{
     const n=g.level===1?Math.ceil(a*.644):a
     for(let j=0;j<n;j++){
       const X=x+((j+.5)/n-.5)*u
       bar(X,Y+.026*s,.073,(g.level===1?.082:.055)*s,H-.019*s,.072,0x933725)
     }
     for(let q of [.109,.49,.903]){
       const n=g.level===1?0:1
       for(let j=-n;j<=n;j++)
         bar(x,Y+H*q+j*.144*s,.113,u,.061*s,.057,j?0x8a3325:0x9e3825)
     }
     for(let a of sides)bar(x+a*u*.5,Y,.08,.115*s,h+y-Y,.167)
     for(let q of [.015,.5,.969])bar(x,Y+H*q,.117,w,.088*s,.103)
   }
 }
 const d=(width-gap)/(board?2:3)
 g.box(x,cy,z-.109*s,w,h-top+.121*s,.217*s,0x6d2419,M.wood,1.567)
 bar(x,cy-.111*s,.081,w,.179*s,.287,0x843124)
 if(!board){
   sill(x,w)
   for(let j=-1;j<=1;j++)pane(x+j*d,d)
 }else{
   for(let j of sides){
     const X=x+j*(gap+d)*.5
     sill(X,d+.071*s);pane(X,d)
   }
   const H=h*.646,a=gap-.191*s
   for(let v of sides){
     bar(x+v*(a/4+.008*s),y,.042,a*.5-.014*s,H,.205,0x9f3024)
     bar(x+v*(gap/2-.071*s),y,.133,.183*s,h,.245,0x912b1f)
     if(g.level)boss(g,x+v*.241*s,y+H*.445,z+.15*s,.101*s,0x574839,M.bronze)
   }
   const barY=y+H+.104*s
   bar(x,y+H,.144,gap+.187*s,.177*s,.321,0xa23d24)
   patch(g,x,barY,z+.073*s,a,cy-barY,M.linghua,0xad9581,a/(1.061*s),(cy-barY)/(1.061*s))
   patch(g,x,cy+.049*s,z+.063*s,a,h-top-.133*s,M.linghua,0xad9581,a/(1.061*s),(h-top)/(1.061*s))
   bar(x,y,.126,gap,.144*s,.523,0x6a2720)
   if(g.level)for(let k=0;k<4;k++){
     const X=x+gap*(k-1.5)/5.65
     g.rod([X,barY,z+.221*s],[X,barY,z+.484*s],.064*s,wooden,wood,8,.078*s)
   }
 }
}
// Four-sided porch uprights, round inner jambs.
function squared(g,x,z,y,h,r,s,paint){
 const d=1.822*r
 g.box(x,y,z,d*1.493,.192*s,d*1.493,0xe3d1b9,M.marble,1.24)
 g.box(x,y+.188*s,z,d*1.235,.143*s,d*1.235,C.stone,M.marble,1.473)
 g.box(x,y+.32*s,z,d,h-.097*s,d,paint,M.wood,2.003)
 if(!g.level)return
 for(let a of sides)for(let v of sides)g.post(x+a*(d/2-.027*s),y+.334*s,z+v*(d/2-.027*s),.046*s,h-.201*s,paint,M.wood,6)
 tuck(g,x,y+.344*s,z,d+.077*s,.117*s,d+.077*s,0x752f24)
}
function blueTablets(g,F,y,h,r,s){
 for(const v of sides){
   const x=v*F.xx[(F.xx.length-1)/2]*.5,z=F.D*.5+r
   const w=1.238*s,b=y+h*.179,hh=h*.658,W=.797*w
   tuck(g,x,b,z,w,hh,.145*s,0x693626)
   patch(g,x,b+.046*s,z+.079*s,.929*w,hh-.092*s,M.board,0x465a7c)
   for(let side of sides){
     tuck(g,x+side*w*.46,b,z+.076*s,.037*s,hh,.052*s,0xb69460,M.foil)
     tuck(g,x,b+(side<0?.02*s:hh-.055*s),z+.076*s,.958*w,.041*s,.043*s,0xba975a,M.foil)
     if(g.level)tuck(g,x+side*w*.418,b+.077*s,z+.083*s,.015*s,hh-.154*s,.02*s,0xcbb28b,M.gold)
   }
   const mat=M.extCouplet+(v<0?0:1),pitch=(hh-.225*s)/9
   for(let j=0;j<9;j++){
     const U=(j%3)/3,V=Math.floor(j/3)/3,d=.007
     const a=min(W,pitch*1.097),o=b+hh-.113*s-j*pitch
     g.quad([x-a*.5,o,z+.087*s],[x+a*.5,o,z+.087*s],[x+a*.5,o-pitch,z+.087*s],[x-a*.5,o-pitch,z+.087*s],C.white,mat,[U+d,V+d,U+1/3-d,V+1/3-d],1,[0,0,1])
   }
 }
}
// Narrow paired lights are cut into the red wall on the *rear* of
// Zhujing Hall. The jambs, reveals and the sill are solid geometry.
function squareLight(g,x,y,z,w,h,s){
 const A=Math.min(2.36*s/.68,w*.526),H=Math.min(.458*h,A*.851),b=h*.526-H*.48
 const D=.856*s,L=(w-A)/2,Z=z+D/2
 g.box(x,y,z,w,b,D,0xbf4937,M.plaster,2.11)
 g.box(x,y,z,w,.247*h,D+.047,0xcda590,M.bond,1.675)
 g.box(x,y+b+H,z,w,h-b-H,D,0xb64834,M.plaster,2.16)
 g.box(x,y+b-.06*s,Z-.143*s,A+.053,.069*s,.323*s,0x99392d,M.wood)
 for(let v of sides){
   g.box(x+v*(A+L)/2,y+b,z,L,H,D,0xc14c38,M.plaster,2.304)
   const u=x+A*.25*v
   g.box(u,y+b,z-.171*s,A/2,H,.217*s,0x69201a,M.wood,1.782)
   patch(g,u,y+b+.121*s,z-.042*s,A/2-.169*s,H-.21*s,M.linghua,0xf0c4ad,A*.424/s,.77*H/s)
   if(g.level){
     tuck(g,x+(A*.5-.049*s)*v,y+b,z-.034*s,.117*s,H,.173*s,red)
     tuck(g,u,y+b+.148*s,z-.07*s,A*.5,.045*s,.029*s,red)
   }
 }
 tuck(g,x,y+b,z-.035*s,.138*s,H,.158*s,red)
}
function bay(g,key,type,i,n,x,y,z,w,h,r,s,skirt,back=false){
 if(key===22&&!back&&type!=='B')return grating(g,x,y,z,w,h,s,type==='P')
 if(type==='J'){
   // Clear opening to a covered connector. Keep the post line and lintel.
   g.box(x,y+h-.413*s,z,w,.449*s,.419*s,0x88261b,wood,1.427)
   return
 }
 if(type==='L')return squareLight(g,x,y,z,w,h,s)
 const leaves=leafCount(key,type,i,n)
 const smooth=skirt==='culture'||skirt==='ritual'
 const ci=skirt==='cining',tower=skirt==='gate'
 const glass=key===8||key===9, D=max(.1,w-1.47*r),level=g.level
 const m=tower?M.linghuaPaper:ci?M.shuang:type==='Q'?M.fangyan:type==='S'?M.slats:glass?M.linghuaGlass:M.linghua
 if(type==='B'){
   brick(g,x,y,z,w+.004,h+.07*s,.9*s)
   return
 }
 const passage=type==='R',board=passage||type==='P'
 const win=type==='W'||type==='Q'||type==='S',hung=type==='S'
 const bottom=win?h*(hung?.254:.218):.098*s
 const top=smooth?h*.983:passage?h*.7:h*(board?.859:.855)
 const H=top-bottom,L=(passage?min(D,2.297*s):board?min(D,3.214*s):D)
 const Y=y+bottom
 if(board){
      if(passage&&(key===7||key===9)){
     // The two chuan-tang remain open, including at the low-detail level.
     const edge=(w-L)*.5
     for(const v of sides){
       g.box(x+v*(w-edge)*.5,y,z,edge,h+.061*s,.364*s,0x902f1d,wood,1.71)
       g.box(x+v*(L/2+.034*s),y,z+.21*s,.155*s,top,.185*s,0x923422,wood)
       if(level)g.box(x+v*(L/2+.018*s),y,z-.503*s,.112*s,top,.924*s,0x852d1b,wood)
     }
     g.box(x,Y+H,z,L,h+.081*s-top,.408*s,0x7f251c,wood)
     g.box(x,Y+H-.031*s,z+.187*s,L+.481*s,.178*s,.327*s,0xb33420,wood)
     if(level)for(let k=0;k<4;k++){
       const xx=x+L*(k-1.5)/5.4
       g.rod([xx,Y+H+.057*s,z+.105*s],[xx,Y+H+.057*s,z+.561*s],.087*s,red,wood,6,.099*s)
     }
     return
   }
   g.box(x,y,z,w,h+.083*s,.244*s,passage?0x7a3521:0x94271c,wood,1.48)
   g.box(x,Y,z+.181*s,L,H,.15*s,passage?deeper:red,wood,1.24)
   tuck(g,x,Y,z+.263*s,.024*s,H,.044*s,0x4b1d18)
   for(const v of sides)tuck(g,x+v*(L/2+.057*s),Y-.02*s,z+.144*s,.142*s,H+.157*s,.267*s,leaf)
   tuck(g,x,Y+H,z+.158*s,L+.58*s,.154*s,.269*s,leaf)
   if(level){
     for(let j=0;j<4;j++){
       const xx=x+L*(j-1.5)/5.3
       g.rod([xx,Y+H+.069*s,z+.169*s],[xx,Y+H+.069*s,z+.538*s],.071*s,red,wood,6,.082*s)
     }
     g.piece('板门铜铺首',x,Y,z+.182*s,h+.5,0,(q,l)=>metalwork(q,l,type,L,H,leaves,D,s,false,true),s,41)
   }
   return
 }
 const gilt=ci||skirt==='gold'||tower||skirt==='ritual'||key===16&&!win
 const pine=(key===3||key===8)?0xb53a25:0x992d21
 // Close the bay including the return that sits immediately behind the jamb.
 if(win){
   g.box(x,y,z,w,bottom,.51*s,tower?0x973629:hung?0xc55b42:smooth?0xe4c9ae:0xa9acb2,tower||hung?M.plaster:M.bond,hung?2.8:1.78)
   if(key===21){
     patch(g,x,y+.028,z+.263*s,w,bottom-.124*s,M.hexWall,0xd5c9ac,w/1.022,(bottom-.124*s)/.89)
     tuck(g,x,y+.046*s,z+.269*s,w,.066*s,.071*s,0x9a7432,M.enamel)
   }
   tuck(g,x,Y-.087*s,z,w,.112*s,.571*s,tower||hung?leaf:0xc2b9a5,tower||hung?wood:M.stone)
 }
 g.box(x,Y,z-.082*s,w,H+.049*s,.137*s,deeper,wood,1.473)
 const plane=z+.031*s
 g.box(x,y+top,z-.066*s,w,h-top+.16*s,.146*s,red,wood,1.79)
 const tr=h-top-.086*s,N=key===201||key===202?4:key===4?3:Math.max(2,Math.round(leaves*.667))
 if(!smooth)patch(g,x,y+top+.071*s,plane,L-.141*s,tr*.828,ci?M.shuang:M.linghua,tower?0x7a5945:ci?0xf2dfcf:0xc7ab94,max(1,L/1.46/s),.54)
 tuck(g,x,y+top,plane,L+.23*s,.113*s,.212*s,pine)
 if(level&&!smooth)for(let j=1;j<N;j++)tuck(g,x+L*(tower&&type==='D'&&N===3?(j===1?-.249:.249):j/N-.5),y+top+.079*s,plane,.081*s,tr,.141*s,pine)
 const pitch=L/leaves
 const l0=win?0:H*(smooth?.294:.354)
 const halo=(gilt?0xffe39a:0xbb845b)
 const glassArea=H-l0-.191*s
 for(let j=0;j<leaves;j++){
   const u=x+pitch*(j-(leaves-1)/2),width=pitch-.096*s
   if(!win&&skirt==='ritual')tuck(g,u,Y+.072*s,plane,width,l0-.112*s,.083*s,0xb4402c,wood)
   else if(!win)patch(g,u,Y+.072*s,plane,width,l0-.112*s,ci?M.ruyi:gilt?M.doorSkirt:M.redSkirt,ci?C.white:gilt?0xf4d8b6:0xffddd0)
   const V=Y+l0+.094*s
   const repeats=m===M.fangyan?[1.0935,1.36]:m===M.slats?[1,1]:[clamp(width/1.385/s,.492,1.541),glassArea/1.596/s]
   const innerSash=(key===201||key===202)&&win&&(j===1||j===2)
   patch(g,u,V,plane,width,glassArea,innerSash?M.fangyan:m,C.white,...repeats,[.83,.86,.991,.98])
   if(hung){
     // The upper part of the straight-mullion window is propped out
     // almost horizontally from the lintel, with two corner stays.
     const z1=z+.231*s,z2=z+2.03*s,T=Y+H-.115*s,t=T-.216*s
     const left=u-width/2-.034*s,right=u+width/2+.034*s
     g.quad([left,t-.052*s,z2],[right,t-.052*s,z2],[right,T-.052*s,z1],[left,T-.052*s,z1],C.white,M.slats,[0,0,1,1],.887,[0,-.99,-.12])
     g.quad([left,T,z1],[right,T,z1],[right,t,z2],[left,t,z2],C.white,M.slats,[0,0,1,1],.906,[0,.99,.12])
     tuck(g,u,t-.059*s,z2,pitch,.087*s,.095*s,pine)
     if(level){
       for(let U of [left,right])
         g.rod([U,T,z1],[U,t,z2],.045*s,pine,wood,6)
       for(let p of [.19,.53,.829])tuck(g,u,T-(T-t)*p-.079*s,z1+(z2-z1)*p,width,.078*s,.067*s,pine)
       tuck(g,u,Y+.517*H,plane+.014*s,width,.09*s,.124*s,pine)
       if(j===0||j===leaves-1)g.rod([j?right:left,T+1.007*s,z1],[j?right:left,t,z2],.022*s,0x594130,metal,6)
     }
   }
   if(level){
     tuck(g,u-width/2-.04*s,Y,plane+.012*s,.089*s,H,.146*s,pine)
     if(!win)tuck(g,u,Y+l0-.039*s,plane+.013*s,pitch,.129*s,.154*s,pine)
     if(!win||gilt)for(let v of sides)tuck(g,u+v*(width*.5-.006*s),V,plane+.015*s,.022*s,glassArea,.033*s,halo,metal)
     if(type==='Q'){
       for(let v of sides){
         const xx=u+v*(width*.5-.254*s)
         patch(g,xx,V,plane+.025*s,.444*s,glassArea,M.linghuaGlass,C.white,.366,1.6)
         tuck(g,xx-v*.218*s,V,plane+.055*s,.08*s,glassArea,.1*s,pine)
       }
     }
   }
 }
 for(const dir of sides)tuck(g,x+dir*(L/2-.031*s),Y,plane,.09*s,H,.173*s,pine)
 tuck(g,x,Y-.032*s,z,L+.128*s,.113*s,.233*s,pine)
 if(level)g.piece(win?'槛窗':'菱花槅扇',x,Y,z,Math.hypot(w/2,H),0,
    (q,l)=>metalwork(q,l,type,L,H,leaves,D,s,gilt,false,!ci,skirt),s,15)
}

function apron(g,plan,floor,s){
 const {key,W,D,w,X}=plan
 const xEdge=key===8?.944:1.26,zEdge=key===8?.98:1.32
 const w0=key===11?43.68:W+2*xEdge,d0=key===11?20.025:D+2*zEdge
 g.box(0,.001,0,w0,floor-.002,d0,0xe6d5be,M.marble,2.55)
 if(g.level){
   for(const [u,k,t,c] of [[.011,.18,.045,0xb3a695],[.17,.105,.021,0xe0d6c8],[.77,.09,.049,0xbaa995],[.85,.15,.099,C.stone]])
     g.box(0,u*floor,0,w0+t*2,k*floor-.001,d0+t*2,c,M.marble,1.86)
   // Paving flags under the colonnade and dressed white edging.
   const W=w0-.798,D=d0-.798
   g.quad([-W/2,floor+.004,D/2],[W/2,floor+.004,D/2],[W/2,floor+.004,-D/2],[-W/2,floor+.004,-D/2],0xafa7a4,M.floor,[0,0,W/.877,D/.877],.989,[0,1,0])
 }
 const flight=(v,y,z,w,run,opts)=>stair(g,0,y,v*z,w,y-.019,run,{rot:v>0?0:PI,s:.593,...opts})
 if(key>=11&&key<=13){
   // The parapet belongs to the curtain wall below. This is a second,
   // independent marble enclosure raised above the walk, with four flights.
   const strip=(a,b)=>rail(g,[a[0],floor,a[1]],[b[0],floor,b[1]],{s:.859,gap:2.332})
   const rx=w0/2-.213,rz=d0/2-.213
   for(const v of sides){
     const fw=key===11?4.24:plan.columns[2]-.764,sw=key===11?3.941:plan.lateral[1]-.483
     flight(v,floor,d0/2,fw,2.078,{step:.144,s:.651})
     stair(g,v*w0/2,floor,0,sw,floor-.019,2.182,{rot:-v*PI/2,s:.691,step:.148})
     for(const t of sides){
       strip([v*rx,t*rz],[v*(fw*.5+.109),t*rz])
       strip([v*rx,t*(sw*.5+.11)],[v*rx,t*(rz-.236)])
     }
   }
 }else if(key===4){
   for(let v of sides){
     const center=6.866
     flight(v,floor,d0/2,w0-.38,2.25,{center,step:.171,lanes:[-3.716,3.716],reliefs:[[1,v<0]],owner:4})
     stair(g,v*w0/2,floor,0,7.242,floor-.019,2.18,{rot:-v*PI/2,s:.709,step:.171})
   }
 }else if(key===5||key===3){
   const base=key===3?19.32:17.597
   const length=key===3?.961:1.438
   flight(-1,floor,d0/2,base,length,{center:key===3?4.67:4.28,owner:key,reliefs:[[1,true]]})
   flight(1,floor,d0/2,base,length,{center:key===3?4.615:4.26,owner:key,reliefs:[[1,false]]})
   if(key===5)for(const v of sides)stair(g,v*15.975,floor,d0/2,5.863,floor-.02,length,{s:.586})
 }else if(key===7||key===8){
   for(const v of sides)flight(v,floor,d0/2,key===7?12.19:6.77,.631,{s:.53})
   if(key===8)for(const v of sides)stair(g,v*w0/2,floor,0,6.664,floor-.017,.626,{rot:-v*PI/2,s:.554})
 }else if(key===20){
   for(let v of sides)flight(v,floor,d0/2,8.27,.537,{s:.493,step:.121})
 }else if(key===21){
   flight(1,floor,d0/2,10.394,.907,{s:.541,step:.12})
   flight(-1,floor,d0/2,11.714,.512,{s:.494})
 }else if(key===22)flight(1,floor,d0/2,32.481,.351,{s:.498})
 else if(key===9)stair(g,(X[5]+X[6])*.5,floor,d0/2,5.01,floor-.015,.579,{s:.524})
}
export function elevation(g,F,y,h,r,s,post,col){
 const {key,W,D,w,ix,iz,zFront,zBack,front,back,skirt,ring}=F
 apron(g,F,y,s)
 function run(line,grid,Z,back=false){
   for(let j=0;j<line.length;j++){
     let a=grid[j],k=j
     if(line[j]==='B')while(line[j+1]==='B')j++
     const b=grid[j+1]
     bay(g,key,line[k],k,line.length,(a+b)/2,y,Z,b-a,h+.11*s,r,s,skirt,back)
   }
 }
 run(front,ix,zFront)
 g.at(0,0,0,PI,()=>run(back,ix,-zBack,true))
 for(const dir of sides){
   g.at(0,0,0,-dir*PI/2,()=>{
     if(F.sides==='solid'){
       const thickness=1.063*s
       if(key===17)squareLight(g,0,y,W/2-.027*s,D-.09*s,h+.218*s,s)
       else if(key===22&&dir>0){
         const mid=-2.422,door=1.867
         for(let a of sides){
           const end=a*D/2,edge=mid+a*door*.5
           brick(g,(end+edge)/2,y,W/2-.027*s,abs(end-edge),h+.218*s,thickness)
         }
         bay(g,22,'P',0,1,mid,y,W/2+.379*s,door,h+.218*s,r,s,skirt,true)
         stair(g,mid,y,W/2+1.24,2.25,y-.015,.49,{s:.477})
       }else brick(g,0,y,W/2-.027*s,D-.11*s,h+.218*s,thickness)
       for(const a of sides){
         const xx=a*(D/2-.391*s)
         g.box(xx,y,W/2+.451*s,.763*s,h*.234,.127*s,0xf1e5d6,M.stone,1.81)
       }
       // Ochre-painted returns on both ends of the south portico.
       if(zFront<D/2-.176){
         const d=D/2-zFront
         const x=-dir*(D/2-d*.5),z=W/2-.569*s
         g.box(x,y+h*.226,z,d-.092*s,h*.773,.078*s,0xc99450,M.plaster,1.67)
         g.box(x,y,z,d-.112*s,h*.226,.098*s,0x67615b,M.bond,1.63)
         g.box(x,y+h*.22,z-.031*s,d-.105*s,.083*s,.122*s,0x456758,wood)
         if(F.key===7||F.key===9){
           // Each end has a cross passage with its own return wall.
           g.box(dir*(D/2-zFront)*.5,y,w/2-F.xx[0],D-d-.871*s,h,.398*s,0x812016,wood,2.01)
         }
       }
     }else if(key===11){
       // The double door is confined to the middle of a masonry return.
       const slot=3.298,depth=F.d,side=(depth-slot)/2
       for(const a of sides)brick(g,a*(side+slot)*.5,y,w*.5,side+.01,h+.211*s,1.014)
       bay(g,key,'P',0,1,0,y,w*.5+.111,slot,h+.128*s,r,s,skirt,true)
     }else run(F.sides,iz,w/2)
   })
 }
 // A capped architrave closes the gap above the door heads. Its
 // beam and panel divisions run directly over the column axes.
 for(let v of sides){
   const z=v===1?zFront:zBack
   if(abs(z)<D/2-.115){
     g.at(0,y+h-.021,z,v===1?0:PI,()=>{
       for(let j=0;j<ix.length-1;j++){
         const length=ix[j+1]-ix[j],x=(ix[j]+ix[j+1])*.5
         g.box(x,0,0,length,2.974*s,.344*s,0x863021,wood,1.84)
         if(g.level)patch(g,x,.109*s,.196*s,length,.748*s,M.hexiPanel,0xe2cdaf)
       }
     })
   }
   if(ring)g.box(v*w*.5,y+h-.012,0,.366*s,2.934*s,F.d,0x843225,wood,1.87)
 }
 if(key===21)blueTablets(g,F,y,h,r,s)
 for(const {x,z,role} of F.posts){
   const e=role==='eave'
   if(key===11)shenPost(g,x,z,role,y,g.level,post,col)
   else if(key===22&&e)squared(g,x,z,y,h,r,s,0x963226)
   else post(g,x,z,y,h+(e?.29:.496)*s,r*(e?1:1.056),g.level,col)
   if(e&&g.level&&(z>0&&z>zFront+.092||(key===20||ring)&&z<zBack-.092)){
     const dist=D/2-zFront
     const y0=y+h+.372*s
     g.box(x,y0,(z>0?1:-1)*(D/2+zFront)/2,.526*s,.553*s,dist,C.white,M.brocade,1.45,true)
   }
 }
 if(front.includes('J')||back.includes('J')){
   g.box(0,y+h-.061,(zFront+zBack)/2,w-.338,.19,zFront-zBack-.136,0x4e2c22,wood,1.917)
 }else if(!g.level||![3,4,5,7,8,21].includes(key)){
   g.box(0,y+.036,(zFront+zBack)/2,(key===7||key===9?w-2*F.xx[0]:w)-.52*s,h-.047*s,zFront-zBack-.584*s,0x5b2118,M.plaster,2.968)
 }
}
