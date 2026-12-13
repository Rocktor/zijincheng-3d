// Offline tracing of the 4 large characters and the small two-column
// signature + overlapping red stamp. This reference is mounted in the
// hall, in contrast with the exterior Chinese/Manchu board over the door.
// Source: Another Believer, Beijing (November 2016) - 380, CC BY-SA 4.0
// https://commons.wikimedia.org/wiki/File:Beijing_(November_2016)_-_380.jpg
// npm install --no-save sharp@0.34.5 earcut@3.0.2
// node tools/zhonghe-sign.mjs <original JPEG> assets/zhonghe-sign.bin
// The derived outline file is distributed under CC BY-SA 4.0.
import sharp from 'sharp'
import {iso,soften,area,cast,encode} from './outlines.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
const original=readFileSync(process.argv[2])
if(createHash('sha256').update(original).digest('hex')!=='0bce1db5cd0ebb8d107cbcee0334046c997ea204188394a554c6039eae497d3e')
 throw Error('Recheck the lens, orientation, inscription and junctions for the new plate.')
const {data,info}=await sharp(original).autoOrient().removeAlpha().raw().toBuffer({resolveWithObject:true})
if(info.width!==3000||info.height!==4000||info.channels!==3)throw Error('Reference dimensions changed')
const W=1322,H=328,{floor,max,min,abs,round}=Math
const masks=[0,1,2].map(()=>new Float32Array(W*H).fill(-.5))
const pixel=(x,y,c)=>data[3*(y*info.width+x)+c]
for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){
 const u=i/(W-1),t=j/(H-1)
 const v=t/(1+.024*(1-t))
 const X=(1162+33*v)*(1-u)+(2492-15*v)*u
 const Y=(975+322*v)*(1-u)+(951+329*v)*u
 const a=round(X),b=round(Y),k=j*W+i
 const r=pixel(a,b,0),g=pixel(a,b,1)
 if(a>1775&&a<1875&&b>965&&b<1068){
   // Keep the brown brush run distinct from the vermilion overprint.
   const band=min(a-1788,1860-a,b-981,1046-b)
   const rim=band>=0&&band<=8,over=band>8
   masks[1][k]=((rim?127:over?158:163)-r*.75-g*.35)/64
   if(rim)masks[2][k]=min(92-g,r-g-61)/54
 }else if(u>.067&&u<.941&&v>.064&&v<.943){
   // The photo has a narrow bright vertical joint through the left
   // radical of 厥. Close only a two-pixel crack dark on both sides.
   let val=r*.63+g*.37
   if(a>1597&&a<1619)val=min(val,max(pixel(a-2,b,0),pixel(a+2,b,0)))
   masks[0][k]=(123-val)/100
 }
}
const layers=masks.map((field,k)=>{
 const rings=iso(soften(field,W,H,[1.38,.491,.662][k]),W,H)
 const shapes=cast(rings.filter(p=>abs(area(p))>[57,2.4,3.1][k]),W,H,[16,1.28,2.08][k],[338,315,316][k])
 if(!shapes.length)throw Error('Missing ink layer '+k)
 console.log('mount',k,shapes.length,'paths',shapes.reduce((n,p)=>n+p.xy.length/2,0),'points')
 return [[38,315,316][k],shapes]
})
writeFileSync(process.argv[3],encode(layers))
