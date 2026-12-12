// 皇极殿装饰。改编自 Francesco Bini 的 1920×2880 版本，按 CC BY-SA 4.0 发布。
// https://commons.wikimedia.org/wiki/File:Citt%C3%A0_proibita,_padiglione_dell%27armonia_imperiale_(huangjidian),_01.jpg
// npm install --no-save sharp@0.34.5
// node tools/east-carving.mjs reference.jpg assets/huangji.webp
// Sample ornament inside the flat frames and a narrow, unrolled surface
// of a gilded column. The uprights, throne, screens, steps and fittings are
// built in 3D. Visible panels exclude the chair, visitors and reflections.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const raw=readFileSync(process.argv[2])
if(createHash('sha256').update(raw).digest('hex')!=='878820257849ba59cd6d6430edad92b4f9df4cf6fb206ea0fda5d49a3663aa4a')throw Error('Expected the Commons thumbnail at 1920 px wide')
const W=1024,H=1024,buf=Buffer.alloc(W*H*3,71)
const src=await sharp(raw).removeAlpha().raw().toBuffer(),sw=1920
const crop=(t,a=0,b=1)=>Math.min(b,Math.max(a,t))
function read(x,y,c){
 const X=x|0,Y=y|0,dx=x-X,dy=y-Y
 const q=k=>src[(Y*sw+X+k)*3+c]
 return ((1-dx)*q(0)+dx*q(1))*(1-dy)+((1-dx)*q(sw)+dx*q(sw+1))*dy
}
function put(i,j,r,g,b){
 const k=(j*W+i)*3
 buf[k]=crop(Math.round(r),0,255)
 buf[k+1]=crop(Math.round(g),0,255)
 buf[k+2]=crop(Math.round(b),0,255)
}
function sample(rect,q,gain=1,accent=0){
 const [a,b,w,h]=rect,[l,t,r,f,L=l,R=r]=q
 for(let j=-6;j<h+6;j++)for(let i=-6;i<w+6;i++){
   const u=crop(i/(w-1)),v=crop(j/(h-1))
   const x=(l*(1-u)+r*u)*(1-v)+(L*(1-u)+R*u)*v,y=t*(1-v)+v*f
   const c=[0,1,2].map(k=>read(x,y,k)*gain)
   if(accent===1){
     // Only the relief above and to either side of the real screen
     // is visible. The masked lower centre goes behind the gilded crest.
     const centre=Math.abs(u-.5),cut=crop((v-.642-.752*centre)*30)
     const gold=crop((c[1]-33)*.018)*crop((c[0]-38)*.019)*(1-cut)
     put(a+i,b+j,83+gold*147,22+154*gold,16+66*gold)
   }else if(accent===2){
     const p=crop((c[0]+c[1]*2+c[2]-226)/491)
     put(a+i,b+j,86+157*p,39+151*p,15+83*p)
   }else put(a+i,b+j,...c)
 }
}
sample([8,8,782,258],[567,1030,1340,1291,565,1339],1.03,1)
sample([8,280,137,253],[917,1385,1001,1543,918,997],1.23,2)
sample([161,280,117,253],[824,1428,875,1552,821,875],1.16,2)
sample([294,280,117,253],[740,1458,779,1612,742,779],1.14,2)
sample([426,280,98,253],[681,1497,706,1613,681,706],1.18,2)
sample([540,280,118,253],[1043,1427,1093,1553,1043,1094],1.16,2)
sample([674,280,117,253],[1138,1458,1172,1613,1139,1172],1.14,2)
sample([8,550,352,63],[847,1713,1075,1757],.881)
sample([374,550,188,64],[740,1649,796,1666],.901)
sample([576,550,214,64],[864,1346,888,1353],1.16,2)
sample([8,628,476,89],[765,342,1122,409],2.91)
sample([499,628,291,89],[1097,611,1299,663],2.11)
sample([8,735,166,147],[990,12,1061,72],2.24)
sample([191,735,155,92],[668,1434,718,1466],1.17,2)
sample([360,735,219,84],[752,1964,810,1988],.768)
sample([592,735,198,84],[738,2049,777,2067],.778)
sample([8,896,490,91],[867,1767,1056,1807],.914)
sample([511,896,283,91],[760,1694,787,1704],.987)
// Remove the side-lit gradient with two local estimates. A ridge is
// stored as a height, not a colour, so local lighting can move over it.
const wash=(p,x,y,d)=>p.reduce((v,[a,b])=>v+read(x+a*d,y+b*d,1),0)/p.length
const ring=Array.from({length:15},(_,j)=>[Math.cos(j*6.283185/15),Math.sin(j*6.283185/15)])
for(let i=-6;i<206;i++)for(let j=-6;j<1014;j++){
 const u=crop(i/199),v=crop(j/1007),x=1565.2+52*Math.sin((u-.5)*1.965),y=463+1222*v
 const t=read(x,y,1),far=wash(ring,x,y,12),near=wash(ring,x,y,4)
 const c=crop(89+2.94*(t-near)+.866*(t-far),23,212)
 put(i+817,j+8,c,c,c)
}
await sharp(buf,{raw:{width:W,height:H,channels:3}}).webp({quality:91,effort:6,smartSubsample:true}).toFile(process.argv[3])
