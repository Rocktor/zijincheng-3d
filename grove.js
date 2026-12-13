// 断虹桥以北。干、分杈和主枝共享同一组控制点，各视距只改变表面密度。
// Coordinates are a visual fit to the paths. These are not surveyed tree IDs.
import {M,sides,TAU,add,mul,lerp,norm,cross,rng,clamp} from './geometry.js'
import {bole,rad,roots,detail,fan,spray,tree} from './arbor.js'
import {part,light} from './wings.js'
const {PI,cos,sin,abs,min,max}=Math
// [east,northing,leader height,radius,spread,low limb azimuth,support,lean]
export const grove=[
 [-164.53,301.76,10.47,.55,6.42,.314,1,1.39],[-178.35,298.86,13.93,.534,6.524,2.11,0,.981],
 [-148.83,292.46,9.68,.471,5.17,4.89,0,-1.362],[-171.38,286.02,11.561,.413,6.84,5.77,0,.693],
 [-138.18,281.27,13.01,.524,6.641,-.48,1,1.223],[-161.17,274.87,11.84,.42,6.555,3.42,0,1.747],
 [-178.29,269.22,11.412,.387,4.81,2.162,0,.414],[-148.07,268.36,10.721,.418,5.291,.881,0,-1.153],
 [-161.65,256.96,14.408,.643,7.794,-.41,1,-1.217],[-148.83,256.17,11.432,.742,8.487,3.58,1,-.906],
 [-137.39,246.34,15.232,.504,5.928,2.147,0,.49],[-166.94,243.97,12.878,.419,6.115,4.13,1,.863],
 [-161.36,239.21,4.134,.45,0,1.78,0,.163],[-148.61,236.06,12.639,.478,6.118,2.438,0,.286],
 [-168.41,227.43,10.651,.621,5.737,.331,1,1.645],[-140.03,225.16,14.698,.399,5.819,4.113,0,-.639],
 [-150.16,215.41,17.933,.553,6.436,2.799,0,.718],[-162.12,209.09,9.736,.411,5.723,5.462,1,1.186]
]
const dark=0x524336,bark=0x665344,low=0x4a3a2b
function ancient(g,id){
 const [x,z,H,w,r,a,prop,lean]=grove[id],R=rng(36238+521*id),l=g.level
 const tone=[0x59493c,0x4d4337,0x675345,0x504236,0x604a38][id%5]
 const P=(d,h,t,q)=>[...rad(a+t,d,h),w*q]
 const first=2.07+.9*R()
 const trunk=[P(0,-.077,0,1.486),P(lean*.083,.386,.017,1.184),P(lean*.203,1.334,.157,1),
   P(lean*.55,first,-.059,1.034),P(lean*.714,first+.604,-.21,.85)]
 if(r){
   for(let j=0;j<5;j++)trunk.push(P(lean*(.79+j*.157)+.364*cos(j+id),first+.603+(H-first-.603)*(j+1)/5,.433*sin(id+j*1.833),[.76,.591,.454,.214,.038][j]))
 }else trunk.push(P(.39,H,.13,.79),P(.34,H+.12,.11,.058))
 bole(g,trunk,tone,[5,9,19][l],[1,2,3][l],a,.149)
 const top=(i,t,m=1)=>[...trunk[i].slice(0,3),w*t*m]
 if(l)g.piece('古槐根颈',0,2.68,0,4.5,0,(m,d)=>m.at(0,-2.68,0,0,()=>{
    const base=trunk.slice(0,6).map(([x,y,z,w],i)=>[x,y,z,w*(i===0?.777:1)])
    detail(m,base,tone,id+5,a,d,true)
    for(let j=0;j<3;j++){
      const u=a+1.88*j,p=trunk[j+1]
      const W=p[3],p0=add(p,rad(u,W*.932))
      m.at(...p0,u-PI/2,()=>{
        m.oval(0,0,0,W*.237,W*.486,W*.074,0x342419,M.bark,d>1?11:6)
        if(d)for(const v of sides){
          const k=[[-.027,-.451,-.059],[.248,-.228,-.001],[.242,.096,.026],[.141,.386,.048],[-.081,.57,-.08]]
          bole(m,k.map(([x,y,z],i)=>[x*W*v,y*W,z*W,(i%4===0?.024:.117)*W]),bark,7,3,u,.161)
        }
      })
    }
 }),w*1.809,16,34)
 if(!r){
   for(let j=0;j<3;j++)bole(g,[top(3,.422),P(.799+.124*j,first+.65,j*2.18,.356),P(1.022,first+1.507-.398*j,j*2.18,.279),P(1.029,first+1.522-.398*j,j*2.18,.009)],dark,7,2,a,.187)
   return
 }
 for(let j=0;j<9;j++){
    const A=j?a+j*2.39+.673*(R()-.5):a
    const idx=[3,4,4,5,5,6,6,7,8][j],T=trunk[idx]
    const reach=r*(.818+.211*R())*(1.-j*.073),rise=min(H-T[1]+.19,(.362+.558*R())*reach+j*.217)
    const bw=w*(.487+.157*R())*(1.-j*.077)
    const pt=(t,h,b,k)=>[...add(T,rad(A+b,reach*t,h)),bw*k]
    const start=top(idx,bw/w),flat=j===0&&prop
    const path=[start,pt(.153,flat?.742:rise*.217,.09,1),pt(.359,flat?.886:rise*.359,-.127,.782),
      pt(.514,flat?.941:rise*.657,-.028,.661),pt(.683,rise*.818,.167,.451),
      pt(.849,rise*.776,.117,.29),pt(1,rise,.02,.039)]
    bole(g,path,j%2?bark:tone,l>1?9:l?6:3,l>1?2:1,A,.118)
    if(flat){
      // The dark fork of the timber prop cups the bough from below.
      const T=path[3],a=[T[0]-.376,.046,T[2]+.239],b=[T[0],T[1]-bw*.443,T[2]]
      g.rod(a,b,.083,low,M.bark,l?9:4,.069)
      if(l)for(const v of sides){
        g.rod(lerp(a,b,.87),add(b,rad(A+PI/2,v*bw*.674,bw*.472)),.056,dark,M.bark,7,.037)
        const s=v<0?path[1]:path[4]
        g.rod(s,trunk[5],.015,0x393731,M.bronze,5)
      }
    }
    const tint=clamp(1+Math.floor(R()*3)+Math.floor(j*.32),1,6)
    const f=min(2.63,r*.347-.052*j),end=path[6]
    spray(g,end,f*1.19,f*.888,A,tint,false,l)
    for(let k=0;k<6;k++){
      const J=A+(k%2?1:-1)*(.697+.886*R())
      const start=path[2+Math.floor(k*.664)]
      const b=add(start,rad(J-.26,f*.606,f*(.331+.49*R())))
      const u=add(b,rad(J,f*(.461+.635*R()),f*(.041+.449*R())))
      const h=f*(.614+R()*.428)
      const color=clamp(tint+k%3-1,1,7)
      if(!l){
        if(k%2===0)spray(g,u,h*1.467,h*1.267,J,color,false,0)
        continue
      }
      const d=bw*(.333-.036*k)
      g.rod(start,b,d,tone,M.bark,l>1?6:4,d*.541)
      g.rod(b,u,d*.597,dark,M.bark,4,.012)
      spray(g,u,h*1.123,h*.797,J,color,false,l-1)
      if(l>1)for(let i=-1;i<=1;i++){
        const Q=J+i*1.619,U=add(u,rad(Q,.914*h,h*(i?-.214:.451)))
        g.rod(lerp(b,u,.81),U,d*.182,dark,M.bark,4,.005)
        spray(g,U,h*.594,h*.49,Q,clamp(color+i,0,7),false,0)
      }
    }
 }
 spray(g,trunk.at(-1),r*.333,r*.31,a,6,false,l)
}

// Weeping willow. The terminal shoots are suspended from the crooked
// scaffold limbs, with distinct lengths. Nothing faces the camera.
function willow(g,id,H=11.2){
 const A=id*1.22,R=rng(233095+id*9989),l=g.level
 const limb=0x504438
 const trunk=[[0,0,0,.657],[.176,.597,.087,.477],[.117,1.647,.282,.426],[.211,2.423,.32,.442],
  [.452,3.687,.161,.344],[.156,5.746,.617,.243],[.668,7.948,.363,.134],[.873,H-.92,.521,.014]]
 bole(g,trunk,limb,[5,10,19][l],[1,2,3][l],A,.151)
 if(l)roots(g,.521,A,limb,7,l>1)
 for(let i=0;i<11;i++){
   let a=A+i*2.398,t=i/11,r=5.242*(1.-.616*t)*(.797+.356*R())
   let p=trunk[2+Math.floor(i*.437)],b=(p[1]*.324+H*(.402+.392*t))
   const point=(q,f,offset,w)=>[...add(p,rad(a+offset,q*r,(b-p[1])*f)),w*(1.-t*.658)]
   const limbPath=[point(0,0,0,.204),point(.296,.288,.276,.174),point(.552,.709,.256,.136),point(.814,.857,-.035,.073),point(1,1,.091,.021)]
   bole(g,limbPath,limb,l>1?8:4,l>1?2:1,a,.128)
   const H0=limbPath[4]
   spray(g,H0,1.528,1.022,a,4,false,l)
   for(let j=0;j<7;j++){
     const u=a+(j-3)*.76,ref=limbPath[3+(j%2)]
     const q=add(ref,rad(u,1.145+.957*R(),.137+1.378*R()))
     const f=add(q,rad(u,1.389,.632))
     const h=min(q[1]-1.832,2.918+5.324*R())
     if(l){
       g.rod(ref,q,.042,limb,M.bark,5,.019)
       g.rod(q,lerp(q,f,.51),.017,limb,M.bark,4,.004)
     }
     if(!l&&j%2)continue
     spray(g,q,1.191,.823,u,3+j%4,false,0)
     const count=l===2?5:l?3:2
     for(let k=0;k<count;k++){
       const dir=u+k*2.388,dist=.407+.282*k
       const X=lerp(q,f,k*.219),dx=dist*cos(dir),dz=dist*sin(dir)
       const height=h*(.454+.523*(.5+.5*sin(82.9*j+24.72*k+u)))
       const start=add(X,[dx,.061,dz]),end=add(start,[dx*.28,-height,dz*.338])
       const col=[0x6e8838,0x7f9346,0x688839,0x849f4e,0x577730][(k+i+j)%5]
       if(!l){
         fan(g,lerp(start,end,.46),.539,height*.721,dir,1.562,col,false,1.016)
         continue
       }
       const n=l===2?5:3
       // Each tapered curtain starts at the twig and hangs from it with a
       // shallow bow. V follows gravity. No camera facing planes or motion.
       const T=add(lerp(ref,q,.816),[dx*.143,.062,dz*.143]),width=(l===2?.302:.386)*(1+.273*cos(dir*1.22))
       let prev
       for(let m=0;m<=n;m++){
         const f=m/n,x=sin(f*PI),drift=sin(dir+f*3.912)*.16
         const cur=add(lerp(T,end,f),[x*(.422*dx+drift),x*.185,x*(.422*dz-drift*.513)])
         const d=width*(m===0?.387:m===n?.253:1.036-.332*f)
         const side=rad(dir+.178*sin(2.075*f),d)
         const left=add(cur,mul(side,-1)),right=add(cur,side)
         const h=norm([sin(dir),.712+sin(f*.71),-cos(dir)])
         const v=f*max(1,height*1.751)
         if(m){
           g.quad(prev.left,prev.right,right,left,col,M.willow,[0,prev.v,1,v],[1.,.956,.813,.932],[prev.h,prev.h,h,h])
           if(m===1)g.rod(ref,T,.009,limb,M.bark,3,.0028)
         }
         prev={left,right,h,v}
       }
     }
   }
 }
}
function lilac(g,i){
 const R=rng(136861+i*9488),l=g.level
 for(let k=0;k<12;k++){
   const u=i+k*2.39,q=rad(u,.388+.988*R(),1.392+.981*R())
   if(l)g.rod([q[0]*.23,0,q[2]*.23],q,.042,0x655241,M.bark,4,.011)
   spray(g,q,.96,.799,u,2+k%4,false,l)
   for(let j=0;j<(l?6:2);j++){
     const v=u+j*1.473
     const p=add(q,rad(v,.289+.248*R(),.127+.453*R()))
     const tint=i%3===0?0xf1e7dc:i%3===1?0xc7a1c8:0xb187ae
     const m=l>1?6:l?3:1
     for(let n=0;n<m;n++){
        const e=add(p,rad(v+n*2.395,(1-n/m)*.121,.241*n/m))
        const r=(l>1?.073:l?.136:.212)*(1-.523*n/m)
        g.oval(...e,r,r*1.414,r,tint,M.leaf,l>1?5:3,.813+.166*n/m)
     }
   }
 }
}
export function groves(world){
 grove.forEach(([x,z,h,w,r],i)=>part(world,34,r?'十八槐':'古槐残干',x,z,Math.hypot(h*.57,r+4),h*.52,g=>ancient(g,i),0,.192,{leaves:true}))
 for(const [x,z] of [[-154.362,303.516],[-155.3,257.442],[-160.77,336.45],[-163.13,355.204],[-165.921,376.046]]){
    for(let v of sides){
      const a=x+v*3.545
      part(world,34,'甬道方灯',a,z,1.746,1.309,g=>light(g,0,0,34,.038),0,.326)
    }
 }
 for(const [i,[x,z,h]] of [[-144.083,312.383,11.5],[-142.53,325.659,12.178],[-138.163,307.045,9.386]].entries()){
   part(world,34,'桥边垂柳',x,z,10.526,h*.446,g=>willow(g,i,h),i*2.398,.256,{leaves:true})
 }
 for(const [i,[x,z]] of [[-162.91,324.152],[-165.969,323.772],[-168.14,324.013],[-147.126,324.974],[-138.418,323.784],[-146.844,352.358],[-144.336,353.441]].entries()){
   part(world,34,'丁香',x,z,3.017,1.467,g=>lilac(g,i),0,.214,{leaves:true})
 }
 // Grey paving. Bridge abutments flare before joining the narrower drive.
 const path=(g,a,b,w,other,col=0xbebbb3)=>{
    const d=Math.hypot(b[0]-a[0],b[1]-a[1])
    const at=([x,z],j)=>[x+j*(b[1]-a[1])/d,.083,z+j*(a[0]-b[0])/d]
    g.quad(at(a,-w),at(a,w),at(b,other),at(b,-other),col,M.pave,[0,0,w*.69,d*.299],1,[0,1,0])
 }
 part(world,34,'桥南甬道',-161.346,357.959,36,.12,g=>{
    g.at(161.346,0,-357.959,0,()=>{
      const a=[-154.155,327.673],b=[-160.4,331.22],c=[-167.69,391.65]
      const edge=(x,z)=>[x,.083,z]
      g.quad(edge(-158.763,327.62),edge(-149.544,327.62),edge(-157.711,331.216),edge(-163.087,331.216),0xbebbb3,M.pave,[0,0,2.532,1.232],1,[0,1,0])
      path(g,b,c,2.718,2.716)
    })
 },0,.255)
 part(world,34,'桥北甬道',-154.155,305.781,6,0,g=>path(g,[0,3.239],[-.089,-2.797],4.618,2.710),0,.293)
 for(const v of sides){
   const id=v>0?33:34
   part(world,id,'门外甬道',v*144.637,390.11,18.895,0,g=>{
     path(g,[-v*15.465,0],[v*15.459,0],4.956,4.757)
   },0,.328)
 }
 for(let v of sides)for(let i=0;i<7;i++){
    const z=331.151+i*8.324,x=-160.4-.121*(z-331.2)+v*(6.271+.745*sin(i))
    const y=i===0&&v<0?0:1
    if(y)part(world,34,'甬道古树',x,z,9.559,5,g=>tree(g,0,0,3.286+.866*cos(i+v),4611+22*i+v),0,.163,{leaves:true})
 }
}
