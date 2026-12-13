// Liu Chang et al., 故宫钦安殿大木结构尺度问题探析, 故宫博物院院刊
// https://www.dpm.org.cn/Uploads/File/2018/06/04/u5b1521c1583e4.pdf
// Axes in metres. The lower FOOT plan, upper HEAD plan and vertical
// datums belong to distinct survey records. Neither span is a roof width.
const sum=a=>a.reduce((p,q)=>p+q,0)
export const qinanGrid={
 footX:[4.03,4.15,4.71,4.15,4.03],footZ:[1.65,7.34,1.65], // 2004, table 2
 headX:[2.382,4.114,4.625,4.1145,2.397],headZ:[7.1905], // 2013, table 3
 eave:4.29,gold:7.485,lowerPurlin:[5.18,5.46],upperPurlin:[8.555,8.834],
 upperBoard:[10.346,10.596],ceiling:8.271, // 2004, table 8 from stone base TOP
 lowBrackets:[[5,5,5,5,5],[2,9,2]],highBrackets:[[3,5,5,5,3],[9]],
 // From here on, visual fits to figures 2/7/8 and panorama views
 // 3317-3319 and 3701. No as-built dimensions are implied.
 center:-403.85,h:1.995,base:.128,north:-410.887,south:-396.946,
 half:12.252,apron:11.174,front:-391.048,porch:-391.862,
 side:-394.036,sideHalf:.984,sideRun:4.181,mainHalf:1.623,mainRun:6.716
}
const q=qinanGrid
q.w=sum(q.footX);q.d=sum(q.footZ)
q.upperW=sum(q.headX);q.upperD=sum(q.headZ)
export const qinRails=[]
export const qinMouths=[]
const faces=(a,b,count,out,options={})=>{
 const [x,z]=a,[X,Z]=b,[dx,dz]=out
 const {water=false,dry=false,short=false}=options
 const yaw=Math.atan2(-dx,dz)
 const distance=Math.hypot(X-x,Z-z)
 const flank=[(X-x)/distance,(Z-z)/distance]
 const first=a[0]*Math.cos(yaw)+a[1]*Math.sin(yaw)<b[0]*Math.cos(yaw)+b[1]*Math.sin(yaw)
 for(let j=0;j<count;j++){
   const t=(j+.5)/count,u=x+(X-x)*t,v=z+(Z-z)*t
   qinRails.push({x:u,z:v,yaw,w:distance/count,water:water&&j===(count-1)/2,short,
     left:j>0&&first||j<count-1&&!first,right:j>0&&!first||j<count-1&&first})
   if(j===0||dry)continue
   const X0=u-flank[0]*distance/(2*count),Z0=v-flank[1]*distance/(2*count)
   qinMouths.push({x:X0,z:Z0,dx,dz,size:.597})
 }
}
faces([-q.half,q.north],[q.half,q.north],15,[0,-1],{water:true})
for(const v of [-1,1]){
 const X=v*q.half,A=v*q.apron
 faces([X,q.north],[X,q.south],7,[v,0])
 faces([X,q.south],[A,q.south],1,[0,1],{short:true})
 faces([A,q.south],[A,q.side-q.sideHalf],1,[v,0],{dry:true})
 faces([A,q.side+q.sideHalf],[A,q.front],1,[v,0],{dry:true})
 faces([v*q.mainHalf,q.front],[A,q.front],5,[0,1])
 for(const [x,z,r] of [[X,q.north,-1],[X,q.south,1],[A,q.front,1]])
   qinMouths.push({x,z,dx:v*Math.SQRT1_2,dz:r*Math.SQRT1_2,size:.982,corner:true})
}
