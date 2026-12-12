// Architectural textures for 养心门 under CC BY-SA 3.0.
// From Clay Gilliland, Dennis G. Jarvis and Ovedc. See CREDITS.html.
// npm install --no-save sharp@0.34.5
// node tools/gate-art.mjs photos assets/yangxinmen.webp
// Inputs are the original-size Commons files. The source images are
// not shipped with the site. The openwork and individual ribs are 3D.
import sharp from 'sharp'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const shots=[
 ['c19-25','dae7cf23e3e13faf78ecaa887c80834b0bb8e3f778f013115ffcf4982a24b87b'],
 ['c19-11','934841415e9092382ba9d6b9e67690309a491fc877332308e66e634345e1b2df'],
 ['c19-10','5bcbedc0818942c809104c89156ca5859cc3193d5b4c62d5081d76a9c482c884'],
 ['c19-17','7334a8ef93699e3d518cd001de156e03d2702f74917ba4fc951fe371a8059ab5']
]
const images=[]
for(let [key,sum] of shots){
 const b=readFileSync(join(process.argv[2],key+'.jpg'))
 if(createHash('sha256').update(b).digest('hex')!==sum)throw new Error('Check original resolution of '+key)
 images.push(await sharp(b).removeAlpha().raw().toBuffer({resolveWithObject:true}))
}
const swatches={
 flower:[[8,8,246,378],0,[1417,1168,1662,1168,1650,1554,1404,1554],1.129,0],
 corner:[[270,8,161,167],0,[1357,922,1509,922,1506,1074,1352,1074],1.19,0],
 upper:[[448,8,568,68],0,[1347,700,2124,705,2122,790,1346,783],1.146,0],
 lower:[[448,91,568,68],0,[1347,821,2126,825,2124,904,1345,897],1.162,0],
 fold:[[270,192,268,279],1,[1250,2736,1919,2633,1920,3212,1252,3307],1.023,1],
 lace:[[552,177,451,106],2,[1105,2535,1570,2559,1564,2642,1106,2610],1.228,1],
 apron:[[552,300,451,174],2,[1074,2707,1502,2765,1492,2924,1056,2873],1.201,1],
 floral:[[8,402,245,88],2,[544,2654,848,2692,848,2813,539,2782],1.178,1],
 side:[[8,512,219,202],3,[658,595,745,576,747,713,659,731],1.116,0],
 waist:[[247,512,276,193],2,[1302,2621,1548,2638,1546,2786,1299,2768],1.312,1],
 wrist:[[544,492,463,118],2,[1229,1411,1611,1222,1659,1306,1268,1477],1.035,1],
 lozenge:[[544,625,463,96],0,[690,1096,1024,1103,1025,1178,686,1169],1.038,0]
}
const W=1024,H=736,out=Buffer.alloc(W*H*3,42)
const clamp=(x,y=0,z=1)=>Math.min(z,Math.max(y,x))
for(let [name,[[X,Y,w,h],source,[a,b,c,d,e,f,g,i],gain,metal]] of Object.entries(swatches)){
 const {data,info:{width,height}}=images[source]
 const read=(x,y,n)=>{
   x=clamp(x,0,width-2);y=clamp(y,0,height-2)
   const p=x|0,q=y|0,dx=x-p,dy=y-q
   const sample=(u,v)=>data[((q+v)*width+p+u)*3+n]
   return ((1-dx)*sample(0,0)+dx*sample(1,0))*(1-dy)+((1-dx)*sample(0,1)+dx*sample(1,1))*dy
 }
 for(let j=-6;j<h+6;j++)for(let k=-6;k<w+6;k++){
   const u=clamp(k/(w-1)),v=clamp(j/(h-1))
   const x=(1-u)*(a*(1-v)+g*v)+u*(c*(1-v)+e*v)
   const y=(1-u)*(b*(1-v)+i*v)+u*(d*(1-v)+f*v)
   let rgb=[0,1,2].map(n=>read(x,y,n)*gain)
   const [r,t,l]=rgb
   if(metal){
     // Suppress coloured reflections on the cast bronze. Reintroduce
     // the actual sky direction and gold highlight in the fragment stage.
     const luma=.261*r+.541*t+.198*l
     const gilding=clamp(.186+(r-l)/96)
     const raised=clamp((luma-16)/184)
     rgb=[31+raised*(143+gilding*61),24+raised*(119+gilding*25),21+raised*(93-gilding*36)]
   }
   for(let n=0;n<3;n++)out[((Y+j)*W+X+k)*3+n]=Math.round(clamp(rgb[n],0,255))
 }
}
await sharp(out,{raw:{width:W,height:H,channels:3}}).webp({quality:88,effort:6,smartSubsample:true}).toFile(process.argv[3])
