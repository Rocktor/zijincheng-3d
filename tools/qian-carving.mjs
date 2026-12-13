// Qianqing Gong. Derived decorative fields, CC BY-SA 3.0.
// Photograph by Jakub Hałun, 20090528 Beijing Forbidden City 7913.jpg
// https://commons.wikimedia.org/wiki/File:20090528_Beijing_Forbidden_City_7913.jpg
// https://creativecommons.org/licenses/by-sa/3.0/
// npm install --no-save sharp@0.34.5
// node tools/qian-carving.mjs 7913.jpg assets/qian-screen.webp
// Only rectangular insets and openwork carvings are sampled here. Hinges,
// scrolls, raised borders, crests, lamps and profiles are separate meshes.
import sharp from 'sharp'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const raw=readFileSync(process.argv[2])
if(createHash('sha256').update(raw).digest('hex')!=='d720c8c04f5882e6bb85f138229bd961b671e114177977a24ccf1222c6f2ae09')throw Error('Check the original page and remeasure boundaries before changing the source')
const {data,info}=await sharp(raw).removeAlpha().raw().toBuffer({resolveWithObject:true})
if(info.width!==3008||info.height!==2000)throw Error('Incorrect size')
const W=1024,frame=Buffer.alloc(W*W*3,67),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
function channel(x,y,k){
 const u=Math.floor(x),v=Math.floor(y),U=x-u,V=y-v
 const get=(a,b)=>data[3*(a+3008*b)+k]
 return (get(u,v)*(1-U)+get(u+1,v)*U)*(1-V)+(get(u,v+1)*(1-U)+get(u+1,v+1)*U)*V
}
function sample(box,range,kind='carving'){
 const [x,y,w,h]=box,[A,B,C,D,E=A,F=C,Y=B,Z=D]=range
 for(let j=-5;j<h+5;j++)for(let i=-5;i<w+5;i++){
   const u=clamp(i/(w-1)),v=clamp(j/(h-1))
   const X=(A*(1-u)+C*u)*(1-v)+(E*(1-u)+F*u)*v
   const t=B*(1-u)+Y*u,b=D*(1-u)+Z*u
   const cy=t+(b-t)*v
   let r=channel(X,cy,0),g=channel(X,cy,1),k=channel(X,cy,2)
   const out=3*((y+j)*W+x+i)
   const put=(a,b,c)=>{frame[out]=clamp(Math.round(a),0,255);frame[out+1]=clamp(Math.round(b),0,255);frame[out+2]=clamp(Math.round(c),0,255)}
   if(kind==='back'){
     put(r*.875+8,g*.981+7,k+12)
   }else if(kind==='silk'){
     put(r*.922+4,g*.924+4,k*.886+4)
   }else{
     const crest=kind==='crest'
     const s=crest?clamp((r*1.06+g*.94-k*.419-44)/195):clamp((r+g*.88-62)/290)
     const col=crest?[39+167*s,21+125*s,14+76*s]:[83+152*s,42+128*s,19+71*s]
     const rose=kind==='ink'?clamp((k*.87+g*.325-83)*.027)*.872:0
     put(...col.map((a,k0)=>a*(1-rose)+[r,g,k][k0]*rose))
   }
 }
}
// The central inscription disappears behind the actual dragon chair.
// Retain only the top part visible in the source. The lower centre stays
// recessed under the headpiece and has no invented text.
sample([8,8,220,217],[1466,340,1822,642,1465,1824,333,642],'ink')
sample([242,8,180,405],[1193,474,1422,926,1199,1426,447,925],'ink')
sample([435,8,180,405],[1870,449,2097,901,1867,2099,453,903],'ink')
sample([627,8,181,405],[951,593,1146,924,958,1151,574,911],'ink')
sample([820,8,191,405],[2145,551,2351,892,2149,2355,573,899],'ink')
// A strip of the dark inscription surviving above the folding leaves.
sample([8,238,220,175],[905,81,1195,184,924,1167,68,169],'back')
// Relief within each stepped head rail.
sample([8,427,421,99],[1467,257,1818,305,1467,1818,255,298])
sample([442,427,264,99],[1197,386,1415,430,1197,1415,363,401])
sample([719,427,292,99],[1875,335,2090,376,1875,2090,372,413])
// Separate crest surfaces. Centre, then a crouching corner dragon.
sample([8,540,614,184],[1266,1,2011,229],'crest')
sample([635,540,376,184],[770,283,1147,485],'crest')
// The chair and medallion, each in its own local coordinate system.
sample([8,737,424,154],[1388,637,1890,813],'crest')
sample([445,737,160,154],[1562,818,1712,961])
sample([618,737,393,154],[1510,458,1572,510])
// Narrow embroidered panels, lacquer and gold inlay on the front stands.
sample([8,906,415,101],[1736,385,1783,443])
sample([436,906,575,101],[1884,346,1988,372])
await sharp(frame,{raw:{width:W,height:W,channels:3}}).webp({quality:84,effort:6,smartSubsample:true}).toFile(process.argv[3])
