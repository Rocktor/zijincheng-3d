// The Ningshou precinct is set out on one centreline, through the centre
// of the two gates and both halls. Positions in metres, photographically
// fitted to the map. The two lantern bases are empty in the museum view.
import {M,sides} from './geometry.js'
import {rail,stair,deck} from './stone.js'
import {sunClock} from './bronze.js'
import {squareGuard} from './furnishings.js'
const {PI,sin,cos}=Math
export const nx=292.62
const cream=0xede1ce,green=0x225e50,honey=0xd79439
const chalk=M.marble,clay=M.enamel

function base(g,l){
 // From the hollow iron well down to the six straight chamfered faces.
 // An angular sweep uses face normals, unlike a round shaft.
 const profile=[[.001,.887],[.095,.89],[.121,.851],[.178,.827],[.194,.86],[.24,.859],
 [.255,.817],[.304,.77],[.352,.736],[.371,.691],[.411,.688],[.429,.724],
 [.469,.726],[.488,.683],[.577,.683],[.592,.721],[.629,.721],[.653,.667],
 [.697,.684],[.723,.748],[.799,.786],[.828,.808],[.845,.856],[.887,.874],
 [.902,.867],[.917,.843],[1.076,.842],[1.186,.76],[1.186,.187]]
 const P=(k,i)=>{const [h,r]=profile[i];return [r*cos(k*PI/3),h,r*sin(k*PI/3)]}
 const steps=l?profile.map((_,i)=>i):[0,2,8,15,20,24,26,27]
 for(let k=0;k<6;k++){
   for(let j=1;j<steps.length;j++){
     const t=steps[j-1],T=steps[j],deco=t===13||t===24||t===25
     g.quad(P(k+1,T),P(k,T),P(k,t),P(k+1,t),t===12?0xb6a58e:cream,deco?M.carving:chalk,[0,0,deco?1:.55,deco?1:.146],.978)
   }
   if(!l)continue
   g.at(0,0,0,k*PI/3,()=>{
     for(let v of sides){
       const width=.123,shapes=[[0,.438,.597],[.213,.475,.635],[.47,.411,.683],[.76,.279,.708],[.938,.127,.716],[1,.017,.722]]
       const bands=l>1?[-1,-.801,-.569,-.159,0,.159,.569,.801,1]:[-1,-.617,0,.617,1]
       for(let i=-2;i<=2;i++){
         let prev
         for(let j=0;j<shapes.length;j++){
           const [dy,w,z]=shapes[j],Y=v>0?.662+.162*dy:.407-.156*dy
           const row=[]
           for(let n=0;n<bands.length;n++){
             const q=bands[n],e=Math.abs(q),groove=e>.75?.012:e>.3?-.013:e>0?.002:.019
             const pt=[width*(i+w*q),Y,z+groove*(.31+sin(dy*PI)*.69)]
             row.push(pt)
             if(n&&prev){
               const a=prev[n-1],b=prev[n],c=row[n]
               const points=v<0?[a,b,c,row[n-1]]:[b,a,row[n-1],c]
               g.quad(...points,e>.439&&e<.75?0xcfc1ae:cream,chalk,undefined,.978)
             }
           }
           prev=row
         }
       }
     }
     if(l>1){
       const y=1.003,z=.736
       for(let i=-2;i<=2;i++){
         const x=i*.146
         for(let a of sides){
           const Q=[[0,0],[.029,.021],[.048,.018],[.044,.002],[.034,.003]]
           g.line(Q.map(([r,h])=>[x+r*a,y+h,z]),.009,cream,chalk,5)
           g.line([[x,y,z],[x+a*.024,y-.022,z],[x+a*.063,y-.023,z]],.007,0xcfbfac,chalk,5)
         }
       }
     }
   })
 }
 g.lathe(0,1.037,0,[[0,0],[0,.161],[.146,.161],[.161,.177],[.161,.184],[.137,.223]],0x564636,M.bronze,l?20:10)
}
function measureCase(g,l){
 // The western instrument is behind a hood. Leave the grille open.
 const grot=0xb7a689,c=0xe5d8c3
 g.box(0,0,0,1.446,.134,1.446,c,chalk)
 g.box(0,.133,0,1.277,.184,1.277,grot,M.cloud)
 g.box(0,.317,0,1.132,.281,1.132,c,M.carving)
 g.box(0,.59,0,1.31,.261,1.31,c,M.cloud)
 g.box(0,.848,0,1.392,.125,1.392,c,chalk)
 g.lathe(0,.969,0,[[0,.319],[.082,.347],[.189,.223],[.526,.246],[.593,.261],[.593,.202],[.238,.14],[.179,0]],0x695a41,M.bronze,12)
 for(let v of sides){
   g.post(v*.334,1.125,0,.093,.26,0x4d4738,M.bronze,8)
   for(let a of sides){
     g.box(v*.536,.956,a*.536,.148,.963,.148,c,M.stone)
     g.box(v*.536,1.76,a*.536,.203,.193,.203,cream,chalk)
   }
 }
 g.box(0,1.883,0,1.406,.13,1.406,c,chalk)
 for(let j=0;j<4;j++)g.at(0,0,0,j*PI/2,()=>{
   g.box(0,1.841,.675,1.522,.066,.164,c,M.cloud)
   g.tri([.827,1.927,.827],[-.827,1.927,.827],[0,2.687,0],c,chalk,[1,1,0,1,.5,0])
   if(!l)return
   for(let k=-5;k<=5;k++){
     g.rod([k*.149,1.937,.817],[k*.0134,2.662,.068],.046,c,chalk,l===1?5:9,.027)
     g.oval(k*.149,1.932,.841,.049,.052,.041,grot,M.cloud,6)
     if(k>=-3&&k<=3)g.post(k*.112,.995,.523,.012,.832,0x514c35,M.bronze,5)
   }
   for(let u of [1.007,1.716])g.box(0,u,.523,.915,.052,.056,0x735534,M.bronze)
   g.rod([.842,1.971,.842],[0,2.687,0],.067,c,chalk,7,.049)
 })
 g.lathe(0,2.607,0,[[0,.142],[.149,.093],[.161,.127],[.263,.104],[.366,.022],[.392,0]],c,chalk,10)
}
function furnishings(g,H){
 for(const v of sides){
   const x=v*15.417,z=3.231
   if(v>0)sunClock(g,x,H,z)
   else g.piece('嘉量石亭',x,H+1.524,z,1.923,0,(m,l)=>m.at(0,-1.524,0,0,()=>measureCase(m,l)),1.641,1)
   squareGuard(g,x,H,z,3.456,3.244,true,21)
   g.piece('六方须弥座',v*5.716,H+.605,-.572,1.28,0,(m,l)=>m.at(0,-.605,0,0,()=>base(m,l)),1.073,2)
 }
}
function moon(g){
 const t=6,w=43.88*.881,x=w/2,H=1.93
 deck(g,w,12,H)
 for(let v of sides){
   rail(g,[v*4.41,H,t],[v*x,H,t])
   const z=1.318
   rail(g,[v*x,H,t],[v*x,H,z])
   rail(g,[v*x,H,z-3.732],[v*x,H,-t])
   stair(g,v*x,H,z-3.732*.5,3.732,H-.063,3.811,{s:.822,rails:true,rot:-v*PI/2})
 }
 const w0=4.811,y=H+.009
 g.quad([-w0/2,y,6.03],[w0/2,y,6.03],[w0/2,y,-6.52],[-w0/2,y,-6.52],0xdad0be,M.pave,[0,0,1.76,4.61],1,[0,1,0])
 for(let i of sides)g.box(i*(w0*.5+.163),H,-.25,.275,.017,12.51,0xefdfca,chalk,1.926)
 furnishings(g,H)
}

function lanternWall(g,x,y,z,L,angle){
 g.at(x,y,z,angle,()=>{
   g.box(0,0,0,L,.162,.378,honey,clay,1.28)
   g.box(0,.159,0,L,.087,.356,green,clay,.638)
   g.box(0,.909,0,L,.065,.37,honey,clay,.73)
   g.box(0,.974,0,L,.119,.415,green,clay,.73)
   g.box(0,1.092,0,L,.093,.472,0xe5a241,M.roll,.513)
   const count=Math.round(L/.413),step=L/count
   // Three courses of real openings. The short headers return through
   // the wall, with the yellow longer stretchers crossing each other.
   for(let j=0;j<3;j++){
     const Y=.245+j*.221
     g.box(0,Y+.172,0,L,.049,.307,j%2?green:honey,clay,.819)
     for(let i=0;i<count;i++){
       const a=i-(count-1)/2
       const X=step*(a+(j%2?.41:0))
       const tint=(i+j)%3===0?0xc98c38:(i+j)%2?0x216453:0x347766
       g.box(X,Y,0,step*.464,.174,.343,tint,clay)
       if(g.level>1){
         g.box(X,Y+.036,0,step*.354,.076,.361,tint,clay)
         g.box(X+step*.213,Y+.122,0,step*.74,.05,.277,i%2?green:honey,clay)
       }
     }
   }
   for(let a of sides)g.box(a*(L/2-.093),0,0,.19,1.178,.477,cream,chalk,.72)
 })
}
function sharedDais(g){
 const w=45.55,d=11.254,H=1.916,t=d/2,a=1.51
 deck(g,w,d,H)
 for(let v of sides){
   const x=v*(w/2-.148)
   for(let u of sides)lanternWall(g,x,H,u*(t+a)*.5,t-a+.088,PI/2)
   stair(g,v*w*.5,H,0,a*2,H-.06,3.705,{s:.767,rot:-v*PI/2})
 }
 const U=w/2-.211
 g.quad([-U,H+.014,t-.91],[U,H+.014,t-.91],[U,H+.014,-t+.42],[-U,H+.014,-t+.42],0xc5b7a3,M.floor,[0,0,w/.74,d/.74],1,[0,1,0])
}
function flue(g,X){
 g.at(X,0,-10.141,0,()=>{
   const H=9.141
   g.box(0,.01,0,1.568,H,1.438,0x85807b,M.bond,1.669)
   g.box(0,0,0,1.776,1.421,1.648,0xaba395,M.stone,1.34)
   g.box(0,1.414,0,1.84,.157,1.737,cream,chalk)
   for(let j=0;j<5;j++)g.box(0,H-.61+.105*j,0,1.624+j*.079,.111,1.472+j*.079,0xb3a592,M.bond,1.11)
   const bronze=0x796948
   for(let v of sides)for(let k of sides)g.post(v*.699,H-.116,.592*k,.081,.859,bronze,M.bronze,7)
   g.box(0,H-.057,0,1.462,.08,1.337,0x2d231d,M.bronze)
   g.box(0,H+.622,0,2.12,.096,1.96,bronze,M.bronze)
   for(let k=0;k<4;k++)g.at(0,0,0,.5*PI*k,()=>{
     g.tri([1.086,H+.704,1.05],[-1.086,H+.704,1.05],[0,H+1.13,0],0x625b41,M.bronze)
     g.rod([1.091,H+.704,1.051],[0,H+1.135,0],.054,0x8a7147,M.bronze,6)
   })
   g.lathe(0,H+1.052,0,[[0,.126],[.079,.166],[.121,.169],[.229,.082],[.279,0]],bronze,M.bronze,9)
 })
}
export function eastPrecinct(world){
 const front=-195+21.11/2+7.51
 world.add('皇极殿月台',nx,front,22.537,21,g=>g.at(nx,0,front,0,()=>moon(g)),{y:2.777,range:.743})
 world.add('宁寿宫连台',nx,-212.082,24.68,22,g=>g.at(nx,0,-212.082,0,()=>sharedDais(g)),{y:1.667,range:.647})
 world.add('宁寿宫后烟囱',nx,-236.47,22.801,22,g=>g.at(nx,0,-226.33,0,()=>{
   for(let v of sides)flue(g,v*15.77)
 }),{y:4.918,range:.38})
}
