// Independently revised title sets. Binding happens offline, so a visit to
// the gallery or a new monument does not fetch another set of letters.
import {readFileSync} from 'node:fs'
import {readForms} from '../brush.js'

export const titleSets=[
 ['axis-ink',[4,6,9,11,48]],
 ['east23',[14,15,16,17,21,22,23,45,49,54,55]],
 ['garden23',[46,47,56,57,58,59,60,61,62,63,64]],
 ['gates23',[12,24,25,26,28,29,30,44,51,52,53]]
]
export const revised=new Set(titleSets.flatMap(([,ids])=>ids))
if(revised.size!==38)throw Error('Each title must be registered exactly once')

export function* titleBooks(){
 for(const [name,ids] of titleSets){
   const data=readFileSync('assets/'+name+'.bin')
   const book=readForms(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
   if(book.size!==ids.length||ids.some(id=>!book.get(id)?.length))throw Error('Incomplete title set '+name)
   yield {name,data,book}
 }
}

// The optional photo-archive rebuild follows exactly the same registry
// as the ordinary release. Do not regenerate these characters with a font.
export function overlayTitles(glyphs){
 for(const {book} of titleBooks())for(const [i,parts] of book){
   glyphs.set(i,parts.map(({xy,rings,triangles})=>({
     xy:xy.flatMap(([x,y])=>[Math.round(x*65535),Math.round(y*65535)]),
     count:rings,caps:Array.from(triangles)
   })))
 }
}
