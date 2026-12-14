// Rebuild the four exterior titles and the horizontal inscription.
// npm install --no-save --package-lock=false sharp@0.34.5 earcut@3.0.2
// node tools/axis-ink.mjs then follow docs/axis-ink.md to update the entry art
// A publication build consumes the small checked-in binary, not Sharp.
import {writeFileSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import sharp from 'sharp'
import {cast,encode,iso} from './outlines.mjs'
import {writing} from './axis-writing.mjs'

export async function axisLetters(){
 const list=[]
 for(const [key,x,y,w,h,scale,strokes,shear=0] of writing){
   const W=Math.round(w*scale),H=Math.round(h*scale)
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+
     '" viewBox="'+[x,y,w,h].join(' ')+'" preserveAspectRatio="none">'+
     '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="black"/>'+
     '<g fill="white" fill-rule="evenodd" transform="matrix(1 0 '+shear+' 1 0 0)">'+
     strokes.map(d=>'<path d="'+d+'"/>').join('')+'</g></svg>'
   const pixels=await sharp(Buffer.from(svg)).greyscale().raw().toBuffer()
   const field=Float32Array.from(pixels,t=>t-127.5)
   const forms=cast(iso(field,W,H),W,H,Math.max(7,scale**2),key)
   if(!forms.length||forms.some(s=>s.xy.some(t=>t<66||t>65469)))throw Error('Clipped inscription '+key)
   list.push([key,forms])
 }
 return list
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 const list=await axisLetters(),file='assets/axis-ink.bin',bytes=encode(list)
 if(process.argv.includes('--check')){
   if(!bytes.equals(readFileSync(file)))throw Error('Rebuild '+file)
 }else writeFileSync(file,bytes)
 for(const [i,forms] of list){
   const v=forms.reduce((n,a)=>n+a.xy.length/2,0),c=forms.reduce((n,a)=>n+a.count.length-1,0)
   console.log('Title %d: %d vertices, %d counters',i,v,c)
 }
 console.log(file,bytes.length,'bytes')
}
