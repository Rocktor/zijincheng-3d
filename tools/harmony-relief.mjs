// Localized ornaments for the two free-standing thrones. CC BY-SA 3.0.
// https://creativecommons.org/licenses/by-sa/3.0/
// Z  Jakub Hałun https://commons.wikimedia.org/wiki/File:20090528_Beijing_Forbidden_City_7789.jpg
// B  Morio https://commons.wikimedia.org/wiki/File:Hall_of_Preserving_Harmony_interior_2010_April.jpg
// npm install --no-save sharp@0.34.5
// node tools/harmony-relief.mjs 7789.jpg baohe.jpg assets/harmony-relief.webp
// The 3D code defines outlines and separate free standing elements.
// This tool rectifies only their small decorative fields.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
async function open(file,hash){
 const raw=readFileSync(file)
 if(createHash('sha256').update(raw).digest('hex')!==hash)throw Error('Wrong dimensions or edition. Recheck the coordinates with the original.')
 return sharp(raw).removeAlpha().raw().toBuffer({resolveWithObject:true})
}
const Z=await open(process.argv[2],'f2ae4d17314ff7656d9f9bf98d3f5a025eb6db1e60934656da26528340792bf2')
const B=await open(process.argv[3],'f4481412e72c6b24d4df617b016c0931050880fb7fdf8c083afb2c1d5b28d067')
const W=1024,frame=Buffer.alloc(W*W*3,67),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
function sample({data,info},[x,y,w,h],[a,b,c,d],type='gold'){
 function channel(x,y,k){
    const u=Math.floor(x),v=Math.floor(y),U=x-u,V=y-v
    const get=(a,b)=>data[3*(a+info.width*b)+k]
    return (get(u,v)*(1-U)+get(u+1,v)*U)*(1-V)+(get(u,v+1)*(1-U)+get(u+1,v+1)*U)*V
 }
 for(let j=-5;j<h+5;j++)for(let i=-5;i<w+5;i++){
   const X=a+(c-a)*clamp(i/(w-1)),Y=b+(d-b)*clamp(j/(h-1))
   const r=channel(X,Y,0),g=channel(X,Y,1),k=channel(X,Y,2)
   const out=3*((y+j)*W+x+i)
   const put=(a,b,c)=>{frame[out]=clamp(Math.round(a),0,255);frame[out+1]=clamp(Math.round(b),0,255);frame[out+2]=clamp(Math.round(c),0,255)}
   if(type==='gold'||type==='bright'){
     const f=clamp((r+g*.905-k*.661-(type==='bright'?83:25))/(type==='bright'?253:269))
     const pearly=clamp(Math.min(k-r*.846+8,g-r*.89+21)*.064)
     // The highlights in the openings of Zhonghe's crest belong to the
     // window behind it. Suppress these before relighting the raised rim.
     const h=type==='bright'?f:f*(1-.894*pearly)
     put(70+182*h,33+164*h,12+102*h)
   }else if(type==='rosewood')put(19+r*.81,12+g*.876,7+k*.899)
   else if(type==='satin')put(53+r*.982,14+g*1.092,6+k*1.118)
   else if(type==='brocade')put(1.176*r,1.18*g,1.26*k)
   else put(.945*r,.96*g,.987*k)
 }
}
// Zhonghe, top, shoulder, side mount, chair back and apron.
sample(Z,[8,8,653,173],[1049,116,2007,412])
sample(Z,[674,8,338,173],[720,375,1202,557])
sample(Z,[8,195,241,88],[1854,1419,1994,1460])
sample(Z,[262,195,388,164],[1313,831,1737,1027],'rosewood')
sample(Z,[663,195,349,102],[1174,1317,1840,1389],'rosewood')
sample(Z,[8,297,241,77],[1207,1063,1833,1151],'satin')
sample(Z,[663,311,349,75],[1159,1215,1865,1261],'satin')
// Baohe, two dragons on a raised head rail, side curls and gilded seat.
sample(B,[8,400,640,182],[1593,1046,2201,1230],'bright')
sample(B,[662,400,350,182],[1357,1223,1678,1358],'bright')
sample(B,[8,596,316,150],[1727,1450,2058,1563],'bright')
sample(B,[338,596,116,169],[1743,1554,1837,1696],'bright')
sample(B,[468,596,174,181],[1842,1548,1941,1654],'neutral')
sample(B,[656,596,356,90],[1730,1715,2062,1781],'neutral')
sample(B,[656,700,356,86],[1646,1782,1728,1841],'bright')
sample(B,[8,760,435,80],[1815,1808,2002,1852],'neutral')
// Aged gold and lacquer over the rear bay and two nameplate strips.
sample(B,[8,854,1004,162],[1346,667,2446,1040],'brocade')
sample(B,[459,795,551,47],[1854,1667,1930,1686],'neutral')
await sharp(frame,{raw:{width:W,height:W,channels:3}}).webp({quality:85,effort:6,smartSubsample:true}).toFile(process.argv[4])
