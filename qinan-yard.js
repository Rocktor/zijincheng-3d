// Tianyi gate encloses a separate court. Gate, side openings, incense
// pavilions, poles and furnace follow the museum guide. Widths, joinery
// and tree crowns below are fitted to pictures and to the garden plan.
import {C,M,TAU,sides,rng,norm} from './geometry.js'
import {partition} from './district.js'
import {hexi} from './halls.js'
import {roof} from './roof.js'
import {stair} from './stone.js'
import {bole,spray} from './arbor.js'
const {PI,cos,sin}=Math
const red=0xa02e21,dark=0x5b2119,brick=0xa74832,green=0x255a50,stone=0xd6cbba
const copper=0x4c5146,shade=0x333732,rub=0xad8b51,gold=0xcf9c41,W=M.wood,B=M.bronze,S=M.marble
const gate=-392.65
export const incensePair=[[16.27,-383.1],[-18.26,-383.4]]
export const burnerPair=[[2.925,-386.042],[-2.925,-386.042]]
function yardGate(g){
 const l=g.level
 // The two leaves turn back into the garden on either side of the gap.
 for(let v of sides){
   g.box(v*1.004,.072,0,.218,2.225,.642,red,W,1.241)
   g.box(v*1.14,0,0,.157,2.282,.784,0xc49b72,S,1.816)
   g.box(v*1.01,.071,0,.263,.213,.68,stone,S)
   g.box(v*.935,.117,.703,.095,1.98,.943,red,W,2.256)
   if(l){
     for(let j=0;j<4;j++)g.box(v*.989,.126,.347+j*.233,.013,1.957,.01,0x71271b,W)
     for(let j=0;j<3;j++)g.box(v*1.001,.272+.803*j,.691,.071,.119,.911,red,W)
     g.box(v*.945,2.036,.37,.25,.199,.219,red,W)
     g.post(v*.984,.111,.313,.051,2.116,dark,B,9)
     g.rod([v*.878,.984,.984],[v*.852,.984,.984],.072,rub,B,13)
     const path=Array.from({length:14},(_,i)=>[v*.839,.929+.056*cos(i*TAU/13),.984+.05*sin(i*TAU/13)])
     g.line(path,.0084,gold,B,6)
   }
 }
 g.box(0,.063,0,1.916,.051,.82,stone,S)
 g.box(0,2.114,0,2.352,.246,.695,red,W)
 g.box(0,2.322,0,2.391,.171,.849,green,M.brocade,1.938)
 g.box(0,2.478,0,2.52,.081,.923,0xe7b35b,M.enamel)
 roof(g,{w:2.751,d:1.423,h:.301,y:2.544,scale:.216,lift:.126,kind:'straight',small:true})
 if(l)for(let v of sides){
   for(let j=0;j<2;j++)g.rod([-.426+.852*j,2.224,v*.305],[-.426+.852*j,2.224,v*.479],.076,dark,W,6)
   for(let j=0;j<13;j++)g.rod([(j-6)*.193,2.544,v*.66],[(j-6)*.193,2.855,0],.046,0xde9937,M.roll,5)
 }
}
function enclose(g,v){
 const east=v>0,x=east?19.49:-21.23,front=east?-374.95:-375.47,rear=east?-407.7:-408.29
 const wall=(a,b,h=2.515)=>g.wallSegment(...a,...b,w=>partition(g,w,h,.694,{paint:0xad432e}))
 wall([7.543*v,-376.439],[x,front],2.893)
 wall([x,front],[x,gate+1.198])
 wall([x,gate-1.198],[x,rear])
 wall([x,rear],[12.174*v,rear])
 g.at(x,0,gate,v*PI/2,()=>yardGate(g))
}
function incense(g){
 const l=g.level
 g.box(0,.053,0,4.511,.375,4.576,stone,M.stone,1.826)
 g.box(0,.306,0,4.618,.168,4.711,0xe4dacb,S,1.437)
 stair(g,0,.476,2.354,3.633,.409,.977,{step:.149,s:.475})
 for(let v of sides)for(let t of sides){
   const x=1.809*v,z=t*1.821
   g.lathe(x,.473,z,[[0,.189],[.076,.18],[.093,.144],[.132,.151],[.177,.122]],stone,S,l?11:6)
   g.post(x,.633,z,.133,2.938,red,W,l?12:6)
 }
 for(let side=0;side<4;side++)g.at(0,0,0,side*PI/2,()=>{
   if(l){
     hexi(g,0,3.308,1.813,3.69,.247,.368,true)
     g.box(0,3.543,1.803,4.011,.138,.284,green,M.brocade,1.182,true)
     for(let t of sides){
       g.rod([t*1.733,3.005,1.818],[t*1.434,3.352,1.818],.052,red,W,6)
       g.box(1.78*t,3.622,1.814,.531,.179,.339,0x246554,M.hexiPost)
     }
   }else g.box(0,3.298,1.811,3.75,.494,.295,green,M.beam,1.866)
   if(!side)return
   if(side!==2){
     g.box(0,.52,1.817,3.554,.117,.162,red,W)
     g.box(0,1.017,1.817,3.554,.102,.164,red,W)
     if(l)for(let j=-7;j<=7;j++){
       g.box(j*.21,.631,1.816,.054,.411,.069,red,W)
       if(l===2&&j<7)g.rod([j*.21,.631,1.816],[j*.21+.21,1.063,1.816],.024,red,W,5)
     }
   }
 })
 // Red muntins, the rear wooden cupboard and open front bay sit at
 // different depths. The screen does not close the front of the pavilion.
 g.box(0,.474,-1.598,3.574,2.846,.267,dark,W,2.566)
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.832
   g.box(x,.592,-1.429,.806,2.626,.104,0xa53627,W,1.337)
   if(!l)continue
   g.box(x,1.457,-1.367,.69,1.624,.023,0x613828,M.window)
   g.box(x,.723,-1.372,.665,.533,.029,0xc07936,M.brocade)
   for(let y of [.679,1.253,1.398,3.07])g.box(x,y,-1.348,.792,.061,.086,red,W)
   for(let v of sides)g.box(x+v*.373,.641,-1.349,.062,2.453,.094,red,W)
   for(let v of sides)g.oval(x+v*.227,1.338,-1.303,.023,.022,.021,gold,B,7)
 }
 g.box(0,.47,-.872,3.274,.857,.725,red,W,1.126)
 g.box(0,1.316,-.872,3.429,.111,.863,dark,W)
 g.box(0,3.697,0,3.803,.173,3.781,0x554332,M.brocade,1.489,true)
 roof(g,{w:5.29,d:5.366,y:3.859,h:1.533,kind:'hip',topW:2.119,beasts:3,scale:.295,lift:.277})
}
function fence(g,width,depth,opening=0,height=.786){
 const l=g.level
 for(let i=0;i<4;i++)g.at(0,0,0,i*PI/2,()=>{
    const a=i%2?depth:width,z=.5*(i%2?width:depth)
    const chunk=(x,y)=>{
      const n=Math.ceil((y-x)/.997)
      for(let j=0;j<n;j++){
         const X=x+(y-x)*j/n
         g.post(X,.073,z,.033,height,shade,B,6)
         if(l)g.oval(X,height+.098,z,.046,.051,.046,rub,B,7)
      }
      for(let t of [.216,.979])g.box((x+y)*.5,.072+t*height,z,y-x,.032,.042,copper,B)
      const m=Math.ceil((y-x)/.142)
      if(l)for(let j=1;j<m;j++)g.post(x+j*(y-x)/m,.088+height*.209,z,.012,height*.768,shade,B,5)
    }
    if(!i&&opening){chunk(-a*.5,-opening*.5);chunk(opening*.5,a*.5)}
    else chunk(-a*.5,a*.5)
 })
}
function vessel(g,l){
 // Build the outer casting by sections, leaving the upper row of vents
 // open. Behind them a recessed inner chimney is visible at an angle.
 const face=(y0,y1,w,W,c,d=.158)=>{
    for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
      g.quad([-W,y1,W],[W,y1,W],[w,y0,w],[-w,y0,w],c,B,[0,0,.97,d],1,norm([0,(w-W)/(y1-y0),1]))
      if(l&&W<w)g.rod([w,y0,w],[W,y1,W],.011,rub,B,6)
    })
 }
 g.box(0,.033,0,1.303,.065,1.303,0x6c604a,B)
 g.box(0,.09,0,1.253,.118,1.253,copper,B)
 g.box(0,.197,0,1.312,.036,1.312,rub,B)
 for(let v of sides)for(let t of sides){
    const a=[v*.407,.265,t*.407],b=[v*.329,.727,t*.329]
    g.rod(a,b,.064,copper,B,l>1?9:5,.084)
    if(!l)continue
    g.oval(...a,.103,.049,.08,shade,B,9)
    g.oval(v*.378,.581,t*.378,.097,.142,.097,0x60594a,B,8)
    g.rod([v*.426,.289,t*.427],[v*.426,.571,t*.421],.011,rub,B,6,.022)
    g.oval(.425*v,.649,t*.421,.084,.058,.081,rub,B,8)
 }
 face(.613,.714,.346,.422,0x585449)
 face(.714,1.029,.422,.512,copper,.454)
 face(1.029,1.079,.512,.554,0x86704e)
 face(1.079,1.254,.554,.516,copper)
 face(1.254,1.303,.516,.598,rub)
 face(1.303,1.359,.598,.596,0x595748)
 face(1.359,1.394,.596,.457,copper)
 g.box(0,1.388,0,.666,.347,.666,0x25251f,B)
 const vent=(lo,hi,w,n)=>{
   for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
      const u=w*2/n
      if(!l){g.box(0,lo,w,w*2,hi-lo,.056,0x343732,B);return}
      for(let i=0;i<n;i++){
        const x=-w+u*i
        const y=(lo+hi)*.5
        g.box(x,lo,w,.037,hi-lo,.047,copper,B)
        for(let v of sides){
          g.rod([x,y,w],[x+u*.5,y+v*.5*(hi-lo),w],.023,copper,B,5)
          g.rod([x+u*.5,y+v*.5*(hi-lo),w],[x+u,y,w],.023,copper,B,5)
        }
        if(l>1)g.oval(x,y,w+.025,.022,.027,.014,rub,B,6)
      }
   })
 }
 vent(1.388,1.631,.467,6)
 face(1.63,1.675,.486,.528,0x7a6a4b)
 face(1.675,1.712,.528,.532,copper)
 face(1.712,1.817,.531,.367,0x655f4c)
 face(1.817,1.852,.367,.378,rub)
 face(1.852,1.872,.378,.244,copper)
 if(l){
    for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
      for(let i=0;i<9;i++)g.oval((i-4)*.121,1.15,.55,.029,.031,.026,0x9b875f,B,l>1?8:5)
      for(let i=0;i<5;i++)g.oval((i-2)*.164,.94,.492,.056,.049,.018,0x595846,B,7)
      if(l>1)for(let i=0;i<6;i++){
         g.rod([.132*i-.335,.762,.445],[.166*i-.416,.971,.507],.009,0x817456,B,5)
         g.rod([.157*i-.398,1.714,.535],[.115*i-.29,1.816,.374],.008,rub,B,5)
      }
    })
    for(let v of sides){
       const path=[[.465,.961],[.571,.908],[.647,.971],[.644,1.152],[.622,1.224],[.521,1.174]]
       for(let t of sides)for(let i=1;i<path.length;i++){
          const p=i=>[path[i][0]*v,path[i][1],.132*t]
          g.rod(p(i-1),p(i),.036,copper,B,8)
       }
       g.rod([.63*v,1.191,-.141],[.63*v,1.191,.141],.045,0x6f664e,B,11)
       g.box(.627*v,1.141,0,.052,.091,.26,shade,B)
    }
 }
 g.lathe(0,1.86,0,[[0,.271],[.029,.258],[.082,.183],[.096,.183],[.119,.147],[.134,.101],
    [.158,.115],[.19,.09],[.204,.099],[.259,.074],[.281,.078],[.324,.052],[.352,0]],0x686047,B,l>1?18:10)
}
function furnace(g){
 // Separate fixture in the southeast corner, out of the walking route.
 g.box(0,.074,0,1.731,.171,1.731,0xbdb39f,S)
 g.box(0,.221,0,1.643,.097,1.643,stone,S)
 g.box(0,.305,0,1.188,.617,1.188,0x514d3e,B)
 g.box(0,.9,0,1.326,.107,1.326,0x75603c,B)
 g.box(0,1.001,0,1.204,.799,1.204,0x63563d,B)
 for(let v of sides){
   g.box(0,1.071,v*.606,.726,.528,.113,0x242620,B)
   g.box(0,1.056,v*.635,.933,.064,.141,0x80724f,B)
   for(let t of sides)g.box(t*.464,1.02,v*.648,.094,.701,.111,0x847354,B)
 }
 g.box(0,1.756,0,1.494,.142,1.494,copper,B)
 roof(g,{w:1.731,d:1.745,y:1.865,h:.482,kind:'point',colour:0x7b6945,scale:.273,lift:.118,small:true})
 fence(g,2.789,2.816)
}
function socket(g){
 for(let v of sides){
   g.box(v*.378,.087,0,.351,.273,.931,stone,S)
   g.box(v*.378,.327,0,.322,1.351,.609,0xcec3ab,S)
   g.rod([v*.378,1.646,-.139],[v*.378,1.646,.139],.174,stone,S,9)
   for(let y of [.611,1.367])g.rod([v*.543,y,0],[v*.551,y,0],.062,shade,S,13)
 }
 g.box(0,.064,0,1.61,.117,1.334,0xcfc5b2,S)
}
function pine(g,v){
 const l=g.level,R=rng(v>0?653:132)
 const color=v<0?0xc1baae:0xbdb7a9
 const stem=[[0,.018,0,.408],[.053*v,.314,.034,.339],[.136*v,1.092,-.068,.265],
    [.29*v,2.359,-.078,.234],[.38*v,3.995,.123,.203],[.643*v,5.73,.443,.177],
    [.49*v,7.971,.79,.124],[.847*v,9.388,1.244,.077],[1.331*v,10.764,1.665,.028]]
 const bark=(list,c,n=6)=>{
   if(l)bole(g,list,c,l>1?n:5,l>1?2:1,.329,.077)
   else for(let j=1;j<list.length;j++)g.rod(list[j-1],list[j],list[j-1][3],c,M.bark,4,list[j][3])
 }
 g.box(.631*v,.062,.18,3.816,.042,1.717,0x6c6349,M.grass,1.243,true)
 for(let side of sides){
    g.box(.631*v,.073,.18+side*.86,3.873,.058,.089,0xb6ad9b,S,1.241)
    g.box(.631*v+side*1.89,.073,.18,.087,.057,1.728,0xb6ad9b,S,1.328)
 }
 bark(stem,color,13)
 for(let j=0;j<13;j++){
    // The white-bark pines have tall bare stems below the canopy.
    const n=5+Math.floor(.218*j)
    const [x,y,z]=stem[n]
    const a=j*2.399+R()*.5,dx=v*Math.max(-1.395,(1.791+R()*2.417)*cos(a)*v),dz=Math.max(-.841,sin(a)*(2+1.92*R()))
    const h=1+R()*2.341
    const end=[x+dx,y+h,z+dz,.018]
    const part=[x+.55*dx,y+.42*h+.321,z+.41*dz,.072]
    bark([[x,y,z,.132-j*.0042],[x+.238*dx,y+.416*h,z+.126*dz,.109],part,end],0x857e72,7)
    const tone=Math.min(6,2+Math.floor(3.616*R()))
    spray(g,end,1.774,.897,a,tone,true,l)
    if(!l)continue
    for(let t of sides){
       const lift=R()*.631+.724
       const tip=[part[0]+t*.798+.338*dx,part[1]+lift,part[2]+t*.278+.274*dz,.011]
       bark([part,[part[0]+t*.598,part[1]+.305,part[2]+t*.341,.036],tip],0x655844)
       spray(g,tip,1.15,.561,a+1.173*t,tone+t,true,l)
    }
 }
 if(l){
   const foot=[v*2.128,.132,.584],upper=[v*.421,4.193,.181]
   g.rod(foot,upper,.055,0x713727,W,8)
   g.post(foot[0],.071,foot[2],.114,.089,0x5d584c,B,9)
   for(let t of sides)g.rod([v*.632,3.701,.261],[upper[0]+t*.213,4.096,.253],.028,shade,B,6)
   g.rod([v*.382,4.035,.128],[v*.406,4.14,.149],.209,0x423b32,B,11)
   // Patches of pale exfoliating bark lie on the sloping stem.
   if(l===2)for(let j=0;j<6;j++){
      const [x,y,z,r]=stem[j],[X,Y,Z,D]=stem[j+1]
      for(let t=0;t<13;t++){
        const a=t*2.4+j*.8,u=R(),h=r+(D-r)*u
        const A=x+(X-x)*u+h*.918*cos(a),B=y+(Y-y)*u,C=z+(Z-z)*u+h*.918*sin(a)
        const hue=[0xe2dbcc,0x827e6f,0x8a9385,0xafa993][(t+j)%4]
        g.at(A,B,C,a-PI*.5,()=>g.oval(0,0,0,.021+R()*.056,.055+R()*.133,.027,hue,M.bark,6))
      }
   }
 }
}
export function qinanYard(world){
 world.add('钦安殿院坪',-.824,-391.552,27.193,10,g=>{
   // Long flags meet the garden's older pebble and marble paths. Keep
   // one level below their top course to avoid coplanar triangles.
   g.box(-.869,.018,-391.563,40.417,.061,30.29,0xbbb3a7,M.pave,2.244,true)
   for(let v of sides)g.box(v*14.652,.062,-394.036,9.549,.037,2.092,0xd5c9b2,M.marble,1.397)
 },{range:.21,y:.064,detail:0,cast:false})
 for(let v of sides){
   const [x,z]=incensePair[+(v<0)]
   world.add('钦安殿院墙',v*16.434,-391.36,18.163,10,g=>enclose(g,v),{range:.48,y:1.768})
   world.add(v>0?'东香亭':'西香亭',x,z,4.873,10,g=>g.at(x,0,z,v*PI/2,()=>incense(g)),{range:.879,y:2.584})
   const [u,w]=burnerPair[+(v<0)]
   world.add('方炉与庭树',u,w,5.918,10,g=>{
     g.at(u,0,w,0,()=>{
       fence(g,2.288,2.407)
       g.piece('古铜方香炉',0,1.143,0,1.601,0,(m,l)=>m.at(0,-1.143,0,0,()=>vessel(m,l)),1.402,1.1,10)
     })
     g.at(v*3.681,0,-389.544,0,()=>pine(g,v))
   },{y:4.48,range:.476,leaves:true})
   const z0=v>0?-377.838:-378.235
   world.add(v>0?'焚帛炉':'夹杆石',x,z0,2.671,10,g=>g.at(x,0,z0,v*PI/2,()=>v>0?furnace(g):socket(g)),{y:1.056,range:.499})
 }
}
