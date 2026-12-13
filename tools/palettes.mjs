// Optional material authoring step. Uses the same sharp dependency as
// primers.mjs. Only needed if the preview swatch or material IDs change.
// Run AFTER a complete build, then rebuild with the saved palette banks.
import { readFileSync as read, writeFileSync as write,existsSync } from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp')
if(existsSync('dist/app.js'))process.chdir('dist')
const source=read('assets/swatch.webp')
const sha=createHash('sha256').update(source).digest('hex').slice(0,12)
const {data,info}=await sharp(source).removeAlpha().raw().toBuffer({resolveWithObject:true})
const {width,height}=info,S=width/16
const groups=[['3d','3c','3f'],['23'],['17b','17j'],['17q','41q','23v','41v','42v','42e'],['34k','34m','34o'],['19i','21i'],['47j','47k','3'],['-1','24','25','26','27','28'],['35'],['0','4','5','6','7','8','9','11','10']]
const onlyZhonghe=process.argv.includes('--zhonghe')
const bank=[]
for(const group of onlyZhonghe?[['4i']]:[...groups,['4i']]){
  const used=new Set()
  for(const k of group){
    const b=gunzipSync(read('assets/entry'+k+'.bin')),n=b.readUInt32LE(16),m=b.readUInt32LE(20),p=24+6*m+9*n
    for(const v of b.subarray(p,p+n))used.add(v)
  }
  const cropped=Buffer.from(data)
  for(let i=0;i<width*height;i++)if(!used.has((i%width/S|0)+(i/(width*S)|0)*16)){
    cropped[i*3]=248;cropped[i*3+1]=247;cropped[i*3+2]=244
  }
  const image=await sharp(cropped,{raw:{width,height,channels:3}}).webp({quality:87,effort:6}).toBuffer()
  console.log(group.join(','),image.length)
  const row=[[...used].sort((a,b)=>a-b),image.toString('base64')]
  if(group[0]==='4i')row.push('zhonghe')
  bank.push(row)
}
bank.sort((a,b)=>a[1].length-b[1].length)
const file=new URL('palettes.json',import.meta.url)
if(existsSync(file)){
  const prior=JSON.parse(read(file,'utf8'))
  if(onlyZhonghe){
    if(prior.sha!==sha)throw Error('Rebuild the main palettes before the Zhonghe sheet')
    // Keep the existing individually scoped outdoor and garden banks.
    prior.bank=[...bank,...prior.bank.filter(p=>p[2]!=='zhonghe')]
    write(file,JSON.stringify(prior)+'\n')
    process.exit(0)
  }
  if(prior.sha===sha)bank.push(...prior.bank.filter(p=>p.length===3&&p[2]!=='zhonghe'))
}
write(file,JSON.stringify({sha,bank})+'\n')
