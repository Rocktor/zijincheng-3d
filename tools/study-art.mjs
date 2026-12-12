// Detail scan from Gisling, Yangxindian.jpg (CC BY 3.0).
// https://commons.wikimedia.org/wiki/File:Yangxindian.jpg
// npm install --no-save sharp@0.34.5
// node tools/study-art.mjs Yangxindian.jpg assets/yangxin.webp
// Only local detail inside the carvings, panels and cloth. Projective
// coordinates are recorded against a 1920 x 1277 copy of the source.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const raw=readFileSync(process.argv[2])
if(createHash('sha256').update(raw).digest('hex')!=='1d7e4b72d1dd05e6f88f670661e5adbacc8be2405a2334911c7e1ef3e6d049dd')throw Error('Expected the original 2500 × 1663 image from Wikimedia Commons')
const W=1024,H=1024,buf=Buffer.alloc(W*H*3,71)
const src=await sharp(raw).removeAlpha().raw().toBuffer(),sw=2500
const crop=(t,a=0,b=1)=>Math.min(b,Math.max(a,t))
function read(x,y,c){
 x*=2500/1920;y*=1663/1277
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
     // Dark central panel. Separate the warm inset calligraphy in
     // chroma from the old wood for relighting under an open door.
     const a=crop((c[0]-c[1]-19)*.014)
     const b=crop(c[1]*.39+1,19,92)
     put(rect[0]+i,rect[1]+j,b+13+a*149,b+9+a*45,b+4+a*16)
   }else if(accent===2){
     const red=crop((c[0]-c[2]-13)/53)
     put(rect[0]+i,rect[1]+j,88+red*(c[0]-77),32+red*(c[1]-30),18+red*(c[2]-17))
   }else put(a+i,b+j,...c)
 }
}
sample([8,8,395,413],[816,491,1097,791,815,1096],1.35,1) // poem
sample([422,8,588,146],[737,355,1157,466,737,1156],1.023,2) // crest
sample([422,173,100,204],[1249,422,1306,561,1246,1290],1.21,2) // xleaf
sample([536,173,465,143],[239,199,460,310,249,464],1.21) // leftpoem
sample([536,336,465,139],[1437,211,1658,308,1433,1657],1.35) // rightpoem
sample([418,393,105,198],[1142,431,1275,569,1146,1277],1.13) // feather
sample([8,438,222,60],[287,508,441,549],1.302) // leftbox
sample([8,515,222,60],[75,752,240,782],1.311) // rightbox
sample([250,438,147,170],[527,656,635,779],0.949) // fabric
sample([536,490,450,191],[534,299,710,377,534,710],1.31) // panel
sample([8,629,503,161],[765,851,1196,918],1.176) // table
sample([8,808,599,147],[486,1092,1394,1164,318,1583],1.022) // mat
sample([8,972,594,46],[504,1174,1439,1194],1.17) // border
sample([626,811,308,201],[349,32,503,70,370,526],1.526) // ceiling
sample([536,700,450,92],[807,809,1058,822,810,1057],1.281) // scroll
sample([8,590,216,24],[725,1199,1174,1214],1.017) // front
await sharp(buf,{raw:{width:W,height:H,channels:3}}).webp({quality:90,effort:6,smartSubsample:true}).toFile(process.argv[3])
