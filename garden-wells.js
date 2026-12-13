// Two open roof wells. Published dimension 1.94 m between column axes.
// All heights and the spacing of carving are inferred. DPM 236530, 236499.
// Y=0 paving, +Z south. The aperture above the stone cap stays open at all tiers.
import {C,M,TAU,sides,lerp,norm,sub,cross} from './geometry.js'
import {figure} from './figures.js'
import {guardian,hip,eaveRun} from './eaves.js'
import {sculpt} from './ceramic.js'
const {sin,cos,PI,sqrt,abs,min,max}=Math
const a=.97, stone=0xeee9e1, shade=0xc8beae, bone=0xddd6ca, aged=0xdcd2c1
const S=M.marble,W=M.wood,T=M.enamel,clay=0xdca456, ochre=0xd79741
const oxide=0x9e3928, lac=0xa1432d, light=0xb6583b, teal=0x3e6e62
const axes=[0,PI/2,PI,PI*1.5],oct=Array.from({length:8},(_,k)=>k*PI/4)
// A capped, round wellhead rises from a small plinth. Set-band joints and
// the shallow drainage grooves are part of the base, separate from the rim.
function wellhead(g,E){
 const L=g.level,u=L===0?10:L===1?20:L===2?36:56
 const base=.221
 g.box(0,.016,0,3.021,.101,3.021,shade,S,1.084)
 g.box(0,.117,0,2.989,.103,2.989,stone,S,1.2)
 if(L)for(let i of axes)g.at(0,base,0,i,()=>{
   for(const v of sides)g.box(0,0,.762+v*.027,1.514,.009,.021,aged,S)
   g.box(0,.001,.762,1.532,.002,.039,0x796e60,S)
   g.box(0,0,1.166,.037,.004,.81,0x8b8274,S)
 })
 if(!L){g.lathe(0,base,0,[[0,.382],[.532,.356],[.544,.477],[.724,.463],[.736,0]],aged,S,9);return}
 g.lathe(0,base,0,[[0,.482],[.038,.513],[.082,.478],[.103,.412],[.112,.365],[.498,.353],[.532,.411],[.556,.477],[.639,.472],[.658,.452],[.658,0]],aged,S,u)
 g.lathe(0,base+.6562,0,[[0,.428,0x8c8270],[.009,.458],[.023,.475],[.073,.469],[.085,.444],[.107,.212],[.113,0]],stone,S,u)

}

// Lotus petals turn down around a granite drum. The lower edge is
// scalloped. Leave a fine rib down the centre of each petal.
function lian(g,l){
 const n=l>1?28:12
 g.lathe(0,0,0,[[0,.178],[.023,.182],[.03,.163],[.039,.156],[.115,.126],[.129,.129],[.148,.121],[.149,0]],bone,S,n)
 if(l<2)return
 for(let i=0;i<16;i++)g.at(0,0,0,TAU*i/16,()=>{
   function p(t,s){
     const w=.031*(.2+.81*Math.pow(Math.max(0,sin(t*PI)),.57))
     const y=.112-t*.082
     const z=.126+t*.034+sin(t*PI)*.013*(1-s*s)+.003*(1-abs(s))
     return [w*s,y,z]
   }
   const n=l>2?4:2
   for(let j=0;j<n;j++)for(let k=0;k<n;k++){
     const t=j/n,u=(j+1)/n,s=k*2/n-1,v=s+2/n
     g.quad(p(t,s),p(t,v),p(u,v),p(u,s),stone,S,[.1,.6,.17,.71],[.88,.94,1,.9])
   }
   if(l>2)g.line([p(.2,0),p(.5,0),p(.91,0)],.0018,stone,S,4)
 })
}
function fourPosts(g,E){
 const L=g.level,n=L>1?24:12
 for(const x of sides)for(const z of sides){
   if(!L){
     g.post(x*a,.219,z*a,.149,.149,stone,S,7)
     g.post(x*a,.36,z*a,.105,2.337,E?oxide:lac,W,8)
     continue
   }
   g.at(x*a,.221,z*a,0,()=>lian(g,L))
   g.lathe(x*a,.368,z*a,[[0,.108],[.211,.109],[2.181,.103],[2.352,.103],[2.356,0]],E?oxide:lac,W,n)
 }
}

// Low pierced stone balustrade. The east and west wells both have free-standing posts and a
// deep, shoulder-height wellhead behind a much lower rail.
const run=1.41,step=run*2/3
function stonePost(g,d){
 const n=d>1?16:9
 g.lathe(0,-.019,0,[[0,.057],[.016,.078],[.026,.083],[.04,.067],[.053,.073],[.073,.064],[.091,.076],[.218,.073],[.236,.077],[.246,.067],[.26,.074],[.283,.062],[.301,.041],[.305,0]],stone,S,n,1,.94)
 if(d<2)return
 const {thread:t,scroll:s,bead:b}=sculpt(g,1,d,S)
 // A dragon in shallow relief wraps around the post. Fillets run across
 // its spiral flanks and end under alternating, recessed cloud curls.
 const path=[],angle=TAU*1.13
 for(let i=0;i<=32;i++){
   const u=i/32,j=angle*u+.211,y=.191-.127*u+.0171*sin(j*2.03),r=.0752
   path.push([r*sin(j),y,r*cos(j),.012*(1-.661*u)])
 }
 t(path,.011,aged,.234,5,1)
 for(const [j,h] of [[0,.124],[1.22,.175],[2.852,.116],[4.054,.171],[5.117,.104]]){
   g.at(0,0,0,j,()=>{s(0,h,.071,.019,1,.0042,stone,.06)
     t([[-.027,h+.011,.066],[.004,h+.026,.071],[.023,h+.021,.071],[.033,h+.013,.067]],.004,bone,.21,4,1)
   })
 }
 b(.008,.196,.072,.018,.021,.014,aged,7)
 b(-.002,.18,.078,.014,.009,.013,stone,6)
 for(const v of sides){
   b(.006+v*.012,.195,.082,.006,.006,.005,shade,6)
   t([[.007+v*.011,.208,.074],[.009+v*.016,.219,.066],[.013+v*.022,.232,.064]],.0041,stone,.4,4)
 }
 if(d===3)for(let i=2;i<28;i+=2){
   const p=path[i],q=path[i+1]
   g.rod([p[0]*1.104,p[1]+.006,p[2]*1.104],[q[0]*1.107,q[1]-.005,q[2]*1.107],.0028,stone,S,4)
 }
}
function pierced(g,d){
 const {sweep:f,thread:t,scroll:s}=sculpt(g,1,d,S)
 // The little vase rises from the lower rail. The two curled stone
 // leaves meet it at the neck and return to the underside of the bar.
 const shape=[[0,.049],[.013,.053],[.022,.035],[.037,.041],[.064,.048],[.084,.042],[.092,.025],[.114,.022],[.123,.035],[.135,.049],[.144,.057]]
 g.lathe(0,0,0,shape,bone,S,d>1?14:8,1.09)
 for(const v of sides){
   const x=step*.5-.056
   f([[x*v,.022,0,.015,.041],[(x-.028)*v,.067,0,.019,.042],[(x-.094)*v,.095,0,.024,.046],[(x-.156)*v,.126,0,.023,.043],[(x-.234)*v,.115,0,.027,.041],[.038*v,.137,0,.014,.039]],bone,d===3?9:6,d>1?2:1)
   if(d>=2)for(const front of sides){
     s((x-.098)*v,.092,.041,.026,front,.0064,stone,PI*.41,v)
     s((x-.227)*v,.127,.042,.018,front,.005,stone,-.45,v)
     t([[(x-.019)*v,.066,.043*front],[(x-.052)*v,.094,.045*front],[(x-.126)*v,.115,.044*front],[(x-.182)*v,.142,.043*front]],.005,stone,.22,4,1)
   }
 }
}
function railing(g,E){
 const L=g.level
 for(let i=0;i<4;i++)g.at(0,.221,0,axes[i],()=>{
   if(!L){
    g.box(0,.005,run,run*2,.496,.123,bone,M.rail,.92)
    for(let k=0;k<3;k++)g.box(k*step-run,.493,run,.112,.239,.112,stone,S)
    return
   }
   for(let k=0;k<3;k++){
     const x=(k-1)*step,p=x-step*.5
     g.box(p,0,run,.143,.476,.154,stone,S,.87)
     g.piece('云龙望柱',p,.468,run,.423,0,stonePost,.576)
     g.box(x,.006,run,step-.09,.292,.101,bone,S)
     g.box(x,.441,run,step-.073,.059,.13,stone,S,.831)
     g.box(x,.276,run,step-.122,.027,.118,stone,S,.81)
     g.box(x,.003,run,step-.122,.039,.134,aged,S,.72)
     for(const v of sides)g.at(x,0,run,v<0?PI:0,()=>{
       const w=step-.22
       g.quad([-w*.5,.258,.051],[w*.5,.258,.051],[w*.5,.053,.051],[-w*.5,.053,.051],C.white,M.wellPanel,[0,0,1,1],.941,[0,0,1])
       if(L>=2){
         g.box(0,.256,.052,w,.009,.008,stone,S)
         g.box(0,.046,.052,w,.008,.008,stone,S)
         for(const j of sides)g.box(j*w/2,.05,.052,.011,.213,.008,stone,S)
       }
     })
     if(L>=2)g.piece('净瓶与荷叶',x,.3,run,.586,0,pierced,.77)
     else g.post(x,.298,run,.037,.144,stone,S,7)
   }
 })
}

// The octagon is set out from the four supporting posts. Four diagonal
// beams land on column centres, four intermediate purlins span their ends.
function frame(g,E){
 const L=g.level,d=a*sqrt(2),w=d*edgeRatio
 const beam=E?0x37584c:0x817458,purlin=E?0x416656:0x8c7357
 function fascia(z,W,h,Y,k){
   if(E){
    g.quad([-W,Y+h,z],[W,Y+h,z],[W,Y,z],[-W,Y,z],C.white,M.wellBeam,[0,0,1,1],k,[0,0,1])
   }else{
    const split=Math.ceil(W*1.352)
    for(let j=0;j<split;j++){
     const x=W*(j*2/split-1),X=x+2*W/split
     g.quad([x,Y+h,z],[X,Y+h,z],[X,Y,z],[x,Y,z],0xb1a593,M.spotted,[0,j*.25,1,2+j*.25],k,[0,0,1])
    }
   }
 }
 for(let i=0;i<4;i++)g.at(0,0,0,axes[i],()=>{
   // Tie beams lock all four pillar heads in the square below the drum.
   g.box(0,2.382,a,2*a,.177,.123,beam,W,0,true)
   if(!L)return
   g.box(0,2.349,a,2*a,.038,.146,beam,W,0,true)
   if(L)fascia(a+.062,.889,.173,2.384,.91)
 })
 for(let i=0;i<8;i++)g.at(0,0,0,oct[i],()=>{
   const col=i%2,base=2.554,span=w+.121
   g.box(0,base,d,span*2,.146,.141,purlin,W,0,true)
   if(!L)return
   g.box(0,base+.143,d,span*2-.153,.039,.154,beam,W,0,true)
   if(col)g.box(0,2.462,d,.231,.145,.235,purlin,W,0,true)
   fascia(d+.071,span-.032,.144,base+.001,.94)
   g.at(0,0,d*2,PI,()=>fascia(d+.071,span-.042,.144,base+.001,.91))
   g.box(0,2.689,d+.102,(w+.08)*2,.074,.181,beam,W,0,true)
   // Double ring at the edge of the skylight. None of the boards cross it.
   const R=inner+.014,edge=R*edgeRatio
   g.box(0,3.823,R,edge*2+.046,.154,.139,purlin,W,0,true)
   g.box(0,3.792,R,edge*2+.04,.037,.151,E?0x49463d:beam,W,0,true)
   g.box(0,3.986,R,edge*2+.03,.054,.112,0x774b33,W,0,true)
   if(E)g.at(0,0,R*2,PI,()=>fascia(R+.071,edge,.143,3.829,.91))
   // The outer radius is splayed. Individual rafters meet the upper
   // opening, with a second shorter tier to support the cantilevered eave.
   for(let j=0;j<14;j++){
    const u=2*(j+.5)/14-1
    const colour=E?(j%2?0x326154:0x437465):0xebcb91
    const mat=E?W:M.spotted+(j%2)
    const offset=-.159
    const n=L>1?4:2
    for(let k=0;k<n;k++){
      const t=k/n,v=(k+1)/n
      const r1=surface(t,u,offset+.012*t),r2=surface(v,u,offset+.012*v)
      r1[2]-=.104*(1-t); r2[2]-=.104*(1-v)
      g.rod(r1,r2,.044*(1-t*.43),colour,mat,L>1?8:5,.044*(1-v*.43),.946)
    }
    const p=surface(.078,u,-.198),q=surface(.45,u,-.116)
    g.rod(p,q,.034,E?0x476657:0xd8c595,E?W:M.spotted,L>1?7:4,.031)
    if(L>1){
      const [x,y,z]=p
      g.box(x,y-.028,z-.003,.062,.056,.052,E?0x8daa80:0x9d9e7b,M.roundFace,0,true)
      const t=surface(0,u,-.149)
      g.box(t[0],t[1]-.041,t[2]-.122,.074,.078,.068,E?0x96b097:0xb8b693,M.flyFace,0,true)
    }
   }
 })
}
// A short wooden spindle, sheave and hanging stirrup still survive over
// the western well. The rope used for raising a bucket is not reconstructed.
function pulley(g){
 const L=g.level,n=L>1?24:12
 g.box(0,2.24,0,2.15,.146,.153,0x634d3d,W,.812,true)
 if(!L){
  g.rod([-.063,2.046,0],[.063,2.046,0],.152,0x765437,W,8)
  g.box(0,2.04,0,.169,.241,.084,0x694b3b,W)
  return
 }
 for(const v of sides){
   g.box(v*.903,2.189,0,.131,.213,.193,0x513f34,W,.315,true)
   g.box(v*.445,2.209,0,.047,.202,.176,0x784e36,W,0,true)
 }
 g.at(0,2.046,0,0,()=>{
   const iron=0x514334,wood=0x846041
   g.rod([-.145,0,0],[.145,0,0],.0226,iron,M.bronze,10)
   for(const v of sides){
     g.box(v*.098,-.035,0,.024,.419,.073,iron,M.bronze,.271,true)
     g.box(v*.101,.327,0,.031,.024,.174,iron,M.bronze,.384,true)
     g.rod([v*.105,0,0],[v*.143,0,0],.028,iron,M.bronze,9)
     g.oval(v*.136,0,0,.014,.029,.029,iron,M.bronze,8)
     g.rod([v*.046,0,0],[v*.064,0,0],.154,wood,W,n)
     g.rod([v*.017,0,0],[v*.046,0,0],.121,0x674830,W,n,.151)
     g.rod([v*.065,0,0],[v*.082,0,0],.043,wood,W,n)
     for(let j=0;j<n;j++){
       const pt=a=>[v*.0647,.154*cos(a),.154*sin(a)]
       g.tri([v*.0647,0,0],pt(TAU*j/n),pt(TAU*(j+1)/n),0x765437,W,undefined,.963,[v,0,0])
     }
   }
   g.rod([-.025,0,0],[.025,0,0],.119,0x755338,W,n)
 })
}

// Lower face centre +Z. The corner curves rise from the eave to a
// narrow octagonal curb. Do not cap this void with a finial or a polygon.
const outer=1.927,inner=.519,slope=outer-inner,H=3.064,edgeRatio=Math.tan(PI/8)
function surface(t,u,f=0){
 const z=outer-t*slope
 const h=H+.963*t*t+.136*t+.172*Math.pow(abs(u),2.65)*Math.pow(1-t,2.6)
 return [u*z*edgeRatio,h+f,z]
}
function sector(g,E){
 const l=g.level,n=l?12:3,w=l?8:2,K=9,gap=2*outer*edgeRatio/(K+.39)
 function next(f){
  const [x,y,z]=f
  return [x,y-.116,z]
 }
 for(let j=0;j<n;j++)for(let k=0;k<w;k++){
   const a=j/n,b=(j+1)/n,v=-1+2*k/w,u=v+2/w
   const p=surface(b,v),q=surface(b,u),r=surface(a,u),s=surface(a,v)
   const uv=[p[0]/gap,-b*6.1,surface(a,u)[0]/gap,-a*6.1]
   g.quad(p,q,r,s,l>1?0xc48536:clay,l>1?T:M.tiles,uv,[.92,.94,.97,.96])
   g.quad(next(s),next(r),next(q),next(p),E?0x3f675e:0x756142,W,[0,0,1,1],.77,[0,-1,0])
   if(!j)g.quad(s,r,next(r),next(s),ochre,T,[0,0,1,1],.8,[0,0,1])
   if(j===n-1)g.quad(q,p,next(p),next(q),0xc48f4f,T,[0,0,1,1],.82,[0,0,-1])
 }
 const ledge=2*inner*edgeRatio
 g.box(0,H+1.054,inner+.037,ledge+.06,.159,.129,ochre,M.ridge,.308,true)
 if(l)g.box(0,H+1.211,inner+.047,ledge+.09,.036,.158,clay,T,.556,true)
 const diag=t=>surface(t,-1,.054)
 const start=diag(0),end=diag(1),theta=Math.atan2(end[2]-start[2],end[0]-start[0])
 const length=slope/Math.cos(PI/8),s=.335
 if(l>=2)hip(g,s,diag,1,length,theta,3)
 else for(let i=0;i<n;i++)g.rod(diag(i/n),diag((i+1)/n),.0645,clay,T,l?7:4)
 const cap=diag(.998)
 if(l)g.piece('合角吻',cap[0],cap[1]+.084,cap[2],.397,theta,mitre,.686)
 else g.oval(cap[0],cap[1]+.166,cap[2],.074,.152,.076,clay,T,4)
 if(!l)return
 const dist=.191
 for(let i=0;i<4;i++){
   const t=(i+.56)*dist/length
   const [x,y,z]=diag(t)
   figure(g,[x,y+.083,z],theta,.314,i,(diag(t+.002)[1]-y)*500/length)
 }
 const [X,Y,Z]=diag(.565)
 if(l>=2)g.piece('井亭垂兽',X,Y+.039,Z,.435,theta,(m,d)=>guardian(m,.315,d),.462)
 else g.oval(X,Y+.218,Z,.093,.164,.113,clay,T,8)
 const tips=[]
 for(let k=0;k<K;k++){
   const x=(k-(K-1)/2)*gap,u=x/(outer*edgeRatio)
   tips.push(surface(0,u,.035))
   if(l>=2){
    const count=Math.floor(slope/.226)+1
    for(let i=0;i<count;i++){
      const t=i/count,U=(i+1)/count,D=x/(edgeRatio*(outer-slope*t)),F=x/(edgeRatio*(outer-slope*U))
      if(abs(D)>.966)break
      const f=abs(F)>1?(outer-abs(x)/edgeRatio)/slope:U
      const s=surface(t,D,.012),e=surface(f,x/(edgeRatio*(outer-slope*f)),.021)
      if(f-t<.008)break
      g.rod(s,e,.0523,clay,T,9,.0494)
      g.rod(s,lerp(s,e,.079),.0545,0xbb833a,T,8)
    }
   }
 }
 if(l>=2)eaveRun(g,tips,0,.488,gap)
}

// Four pairs of smaller mitred ornaments at the inside curb. The moulded
// backs lock to the ridge lines. Their carved sides both address the roof.
function mitre(g,d){
 const {sweep:f,thread:t,scroll:r,bead:b}=sculpt(g,1,d,T)
 const ink=0x966436,green=0x8c6a42
 f([[-.057,.023,0,.046,.093],[-.038,.097,0,.073,.107],[.007,.141,0,.071,.086],[.038,.205,0,.057,.053],[.027,.247,0,.038,.037],[-.011,.259,0,.025,.027],[-.028,.241,0,.009,.012]],clay,d>1?10:7)
 b(-.082,.071,0,.051,.039,.087,ochre)
 for(const v of sides){
   b(-.065,.109,.079*v,.034,.031,.022,clay)
   b(-.08,.117,.091*v,.012,.013,.011,ink)
   t([[-.126,.077,v*.038],[-.118,.097,v*.072],[-.065,.146,v*.096],[-.026,.113,v*.106],[.012,.115,v*.094]],.011,0xe8b061,.211,5)
   if(d<2)continue
   r(.015,.128,.078,.034,v,.0054,0xe8af5e,1.638,v)
   t([[-.108,.023,v*.073],[-.129,.042,v*.067],[-.103,.057,v*.082],[-.059,.056,v*.107],[-.023,.094,v*.11]],.004,green,.54)
   for(let i=0;i<4;i++)t([[.004,.16+i*.013,v*(.081-i*.006)],[.018,.157+i*.013,v*(.073-i*.006)],[.052,.165+i*.014,v*(.058-i*.005)]],.0031,0xe9b564,.53)
   t([[.081,.107,.029*v],[.099,.157,.026*v],[.087,.216,.018*v],[.056,.269,.016*v],[.02,.301,.009*v]],.0094,ochre,.146)
 }
}

export const wells=[
 [61,'东井亭',48.13,-367.01],
 [62,'西井亭',-37.13,-371.9]
]
export function gardenWells(world){
 for(const [id,name,x,z] of wells){
   const E=id===61
   world.add(name,x,z,3.814,id,g=>g.at(x,0,z,0,()=>{
     wellhead(g,E)
     fourPosts(g,E)
     railing(g,E)
     frame(g,E)
     if(!E)pulley(g)
     for(const t of oct)g.at(0,0,0,t,()=>sector(g,E))
   }),{range:.93,y:2.275})
 }
}
