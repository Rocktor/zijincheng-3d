// Optional refresh. npm install --no-save sharp@0.34.5
// This file only derives small mip levels for the first detailed render.
// Full-size source bitmaps, their channels and their sampling stay untouched.
import sharp from 'sharp'
import {readFileSync as read,existsSync as exists,writeFileSync as write} from 'node:fs'
if(exists('dist/app.js'))process.chdir('dist')
const S=64,units=['flags','flags-n','ashlar','ashlar-n','plaster','plaster-n','brick','brick-n']
const data=[]
for(const name of units){
  // Resize RGB and coverage independently. Alpha is roughness data, not
  // compositing coverage. Do not premultiply or drop low-alpha normals.
  const blob=read('assets/'+name+'.webp')
  const channels=(await sharp(blob).metadata()).channels
  const rgb=await sharp(blob).removeAlpha().resize(S,S).raw().toBuffer()
  const a=channels===4?await sharp(blob).extractChannel(3).resize(S,S).raw().toBuffer():null
  const out=Buffer.alloc(S*S*4)
  for(let i=0;i<S*S;i++){
    for(let k=0;k<3;k++)out[4*i+k]=rgb[3*i+k]
    out[4*i+3]=a?a[i]:255
  }
  data.push(out)
}
const atlas=Buffer.concat(data)
const image=await sharp(atlas,{raw:{width:S,height:S*units.length,channels:4}}).webp({lossless:true,effort:6}).toBuffer()
const decoded=await sharp(image).raw().toBuffer()
if(!decoded.equals(atlas))throw Error('Unexpected data channel change')
write('assets/base.webp',image)
for(const name of ['sky','evening']){
  const blob=read('assets/'+name+'.webp')
  await sharp(blob).resize(1024,512).webp({quality:77}).toFile('assets/'+name+'-base.webp')
}
if(exists('assets/north.png')){
  const north=read('assets/north.png')
  const webp=await sharp(north).removeAlpha().webp({lossless:true,effort:6}).toBuffer()
  if(!(await sharp(webp).raw().toBuffer()).equals(await sharp(north).removeAlpha().raw().toBuffer()))throw Error('Unexpected inscription data change')
  write('assets/north.webp',webp)
}
console.log('Verified same raw RGBA for all starter materials.')
