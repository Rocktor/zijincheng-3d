import {resource} from './resource.js'
import {M,C,sides,lerp} from './geometry.js'

// Five stone slabs share a bevelled frame on the outside of Shenwumen.
// The actual brushwork comes from the five corresponding slabs in
// Nikolaj Potanin's "Exit from the Forbidden City" (2012), CC BY-SA 2.0.
// https://commons.wikimedia.org/wiki/File:Exit_from_the_Forbidden_City_(8094079975).jpg
// The local JPEG is the unaltered Wikimedia 1920 px rendition. The lettering
// materials (perspective remap, ink isolation and new ground) are CC BY-SA 2.0.
export const source='https://commons.wikimedia.org/wiki/File:Exit_from_the_Forbidden_City_(8094079975).jpg'
export const license='https://creativecommons.org/licenses/by-sa/2.0/'
const slabs=[
  [[238,565],[492,552],[467,826],[212,834]],
  [[496,551],[742,536],[722,819],[472,826]],
  [[747,536],[1005,524],[990,811],[729,818]],
  [[1010,523],[1281,509],[1267,803],[995,810]],
  [[1287,509],[1593,491],[1584,793],[1276,803]]
]
export async function inscription(){
  const photo=new Image()
  await resource('./assets/shenwumen.jpg',async response=>{
    const url=URL.createObjectURL(await response.blob())
    photo.src=url
    try{await photo.decode()}finally{URL.revokeObjectURL(url)}
  })
  const tmp=document.createElement('canvas')
  tmp.width=photo.naturalWidth;tmp.height=photo.naturalHeight
  const ctx=tmp.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(photo,0,0)
  const pixels=ctx.getImageData(0,0,tmp.width,tmp.height).data
  // Project the four corners independently to keep each incised stroke in place.
  // Preserve the original grain in the strokes with a subtle cool wash of marble.
  const out=slabs.map(([a,b,c,d],j)=>{
    const layer=new Uint8Array(256*256*4)
    for(let i=0;i<256;i++){
      const v=(i+.5)/256,p=lerp(a,d,v),q=lerp(b,c,v)
      for(let k=0;k<256;k++){
        const u=(k+.5)/256,idx=(i*256+k)*4
        const x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u
        const X=Math.floor(x),Y=Math.floor(y),dx=x-X,dy=y-Y
        const offset=(X+Y*tmp.width)*4
        const lum=t=>pixels[t]*.36+pixels[t+1]*.52+pixels[t+2]*.12
        const scan=t=>lum(t)*(1-dx)+lum(t+4)*dx
        const gray=scan(offset)*(1-dy)+scan(offset+tmp.width*4)*dy
        const edge=Math.min(u,1-u,v,1-v)
        const ink=Math.max(0,Math.min(1,(111-gray)/37))*Math.min(1,edge*62)
        const relief=Math.min(1,edge*125)
        const stone=225+(gray-191)*.281-5*(j===4)-32*(1-relief)
        const glyph=15+gray*.409
        const value=stone*(1-ink)+glyph*ink
        layer[idx]=value+3-ink*4;layer[idx+1]=value+ink*2
        layer[idx+2]=value-4+ink*14;layer[idx+3]=255
      }
    }
    return layer
  })
  tmp.width=tmp.height=1
  return out
}
export function museumTablet(g){
  g.piece('故宫博物院题字',0,7.931,13.147,5.74,0,m=>{
    const w=10.21,h=2.379,k=w/5
    m.box(0,-1.502,-.057,10.99,3.004,.271,0xb3a89b,M.stone,3.47)
    m.box(0,-h/2,.079,w+.13,h+.1,.033,0x5b4b3f,M.marble,4)
    for(let j=0;j<5;j++){
      const x=-.5*w+k*j+.008,a=x+k-.016,z=.102+(j%2)*.004
      m.quad([x,h/2,z],[a,h/2,z],[a,-h/2,z],[x,-h/2,z],
        C.white,M.letter+j,[0,0,1,1],1.109,[0,0,1])
    }
    for(const v of sides){
      m.box(0,v*(h/2+.195)-.154,.115,11.001,.302,.204,0xeadaae,M.marble,1.26,true)
      m.box(v*5.311,-1.227,.114,.365,2.458,.202,0xede2d0,M.marble,1.83,true)
      m.box(0,v*(h/2+.201)-.117,.219,10.93,.232,.06,0xefdfd1,M.marble,1.18,true)
      m.box(v*5.326,-1.273,.216,.293,2.551,.062,0xe6daca,M.marble,1.67,true)
      if(m.level){
        m.rod([v*5.112,-1.214,.128],[v*5.112,1.222,.128],.04,0xf2e6d2,M.marble,9)
        m.rod([-5.141,v*1.207,.123],[5.141,v*1.207,.123],.037,0xdad1c3,M.marble,9)
      }
    }
  },3.06)
}
