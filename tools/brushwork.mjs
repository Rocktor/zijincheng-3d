// Prepare contour meshes from isolated historic ink. This tool is kept
// outside the viewer. These files contain outlines only.
// Use local copies of ten mounted leaves from the source catalogue,
// named qianqing-{l1,r1,l2,r2}.jpg, in the specified input directory.
// Also required: {taihe,zhonghe,baohe}-{l,r}.jpg, and 2568.jpg from
// the Qianqing Gong photo series. See CREDITS.html#brushwork for links.
// npm install --no-save earcut@3.0.2 sharp@0.34.5
// node tools/brushwork.mjs ./plates ./assets
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {cast,area,iso,soften,encode} from './outlines.mjs'
const input=process.argv[2]||'plates',dest=process.argv[3]||'assets'
const {floor,abs}=Math,sha=data=>createHash('sha256').update(data).digest('hex')
const digest={
  'taihe-r':'8bc1410a212348e05fc8c9a7cb42d0a88da00357482bdcfa22d2537bd0cbe957',
  'taihe-l':'aced3a5d81c46ed2e55735f594a98f8fa1b8eb30fe42499ec2d0a1ca7dfbc1b1',
  'zhonghe-r':'97f19264854cd03df0a75d45c444205e1a5f0c04fc9e67c73435590db4fe3630',
  'zhonghe-l':'4f3be1e59b83f4ec98503cdee2362c0fcefea84f1cb36ad62b16f48373091abf',
  'baohe-r':'c8ff495f53e3862f0b92133bfe3f22bb1c479a2e2fab4ec493e31914a0b59bca',
  'baohe-l':'196b23458bc149d58ad4061a7aad8eb1dd0401d869babd915ff3884c9766e28d',
  '2568':'65af7bb8d23f4c110be6c5ed8f65d2ae503dbe13cf78320de78fb377d96d968b',
  "qianqing-l1": "4cc91fcfd76084294de9ccae328ae51f506ef51babdea733f30ba34d83c6050a",
  "qianqing-l2": "596f24a326cb3d937fd529e28b0e1235cd9858ad0d86510fc03e060e5760dd8c",
  "qianqing-r1": "c69d56c0fecd8d8721f5e85b784a8acbe22e26415b2632eeaabbf0a57eb666e6",
  "qianqing-r2": "4499785cb486a1b58e5159a1bedc9e54525c72227dca2e30145330c4de33f133"
}
function plate(name){
 const path=join(input,name+'.jpg'),pixels=readFileSync(path)
 if(sha(pixels)!==digest[name])throw Error('Plate has changed: '+name+'.jpg. Recheck the field boundaries against the exhibit.')
 return pixels
}
// Historic ink contours. Use the published front plates of the Qing
// inscriptions, without any of the photographic ground, frame, or patina.
// https://www.dpm.org.cn/Uploads/wenhua/E44/E44b-1.html
// Source: images/wenwu/qianqing-{l1,r1,l2,r2}.jpg relative to that page.
async function stripBook(key,entry){
 const {data,info}=await sharp(plate('qianqing-'+entry))
   .removeAlpha().raw().toBuffer({resolveWithObject:true})
 const {width:W,height:H,channels:C}=info
 if(W!==142||C!==3||H!==[899,957,927,939][key-300])throw Error('Unexpected Qianqing plate '+entry+' '+W+'x'+H)
 const bounds=[[15,19,124,880],[16,25,124,931],[22,30,119,904],[20,19,119,912]][key-300]
 const [x0,y0,x1,y1]=bounds,w=x1-x0+1,h=y1-y0+1
 const ink=new Float32Array(w*h).fill(-.4)
 const darkness=(x,y)=>data[(y*W+x)*C]
 for(let y=y0+3;y<y1-2;y++){
   const field=[]
   for(let j=y-12;j<=y+12;j+=2)for(let i=34;i<106;i+=2)field.push(darkness(i,j))
   field.sort((a,b)=>a-b)
   const paper=field[floor(.85*field.length)]
   for(let x=x0+2;x<x1-1;x++){
      const signature=key<302&&((x<=35&&y>=51&&y<170)||(x>=100&&x<=121&&y>=99&&y<(key===300?282:218)))
      const main=key<302?x>=31&&x<=109:x>=32&&x<=107
      if(!signature&&!main||y<43||y>H-43||key===303&&y>886||key===303&&y>871&&x<48)continue
      const threshold=signature?(x<37?(key===300?.602:.674):(key===300?.589:.622)):[.44,.483,.504,.532][key-300]+y/H*[.26,.228,.237,.18][key-300]
      ink[(y-y0)*w+x-x0]=threshold-darkness(x,y)/paper
   }
 }
 // A one-pixel dry-brush counter can be smaller than the speckles in
 // an aged ground. Vary the rejection area for specks and counters.
 const tracks=iso(soften(ink,w,h,.224),w,h).filter(loop=>{
   const middle=loop.reduce((v,[x])=>v+x,0)/loop.length+x0
   const tiny=key<302&&(middle<34||middle>101)&&loop[0][1]+y0<280
   return abs(area(loop))>(tiny?.29:1.07)
 })
 const contours=cast(tracks,w,h,.182,key)
 if(!contours.length)throw Error('Empty inscription: '+entry)
 return contours
}
async function proofStrips(list){
 const groups=[]
 for(const [id,parts] of list){
    const body=parts.map(({count,xy})=>{
      let z=0,d=''
      for(const n of count){
        for(let j=0;j<n;j++)d+=(j?'L':'M')+xy[z++]+' '+xy[z++]+' '
        d+='Z '
      }
      return d
    }).join(' ')
    groups.push('<g transform="translate('+((id-300)*135+5)+' 6) scale('+115/65535+' '+886/65535+')"><rect width="65535" height="65535" fill="#c7aa73"/><path d="'+body+'" fill-rule="evenodd" fill="#241b13"/></g>')
 }
 const markup='<svg xmlns="http://www.w3.org/2000/svg" width="540" height="900"><rect width="100%" height="100%" fill="#441b13"/>'+groups.join('')+'</svg>'
 await sharp(Buffer.from(markup)).png().toFile(process.env.QIAN_PROOF)
}
function homography(P,s){
 const [ax,ay,bx,by,cx,cy,dx,dy]=P
 const x1=bx-cx,x2=dx-cx,x3=ax-bx+cx-dx,y1=by-cy,y2=dy-cy,y3=ay-by+cy-dy
 const a=x1*y2-x2*y1,m=(x3*y2-y3*x2)/a,n=(x1*y3-x3*y1)/a
 const X=bx-ax+m*bx,Y=dx-ax+n*dx,U=by-ay+m*by,V=dy-ay+n*dy
 return (u,v)=>{
   const f=s/(m*u+n*v+1)
   return [(X*u+Y*v+ax)*f,(U*u+V*v+ay)*f]
 }
}
// The five-dragon design on the carved plaque is traced independently
// of the calligraphy. The thin red ground and the blue seal are distinct
// material layers. The field is rectified before sampling the outline.
async function panelBook(){
 const full=plate('2568')
 const {data,info}=await sharp(full).removeAlpha().raw().toBuffer({resolveWithObject:true})
 if(info.width!==1024||info.height!==883)throw Error('Qianqing plaque size')
 function field(rect,w,h,margin,kind){
   const p=homography(rect,1)
   const red=new Float32Array(w*h).fill(-.86)
   for(let y=margin;y<h-margin;y++)for(let x=margin;x<w-margin;x++){
     const u=x/(w-1),v=y/(h-1)
     if(kind==='rim'&&(u>.092&&u<.909))continue
     let [X,Y]=p(u,v)
     const i=floor(X),j=floor(Y),o=3*(j*1024+i)
     X-=i;Y-=j
     const get=k=>(data[o+k]*(1-X)+data[o+k+3]*X)*(1-Y)+(data[o+k+3072]*(1-X)+data[o+k+3075]*X)*Y
     if(kind==='rim'){
        if(u<.014||u>.989||v<.039||v>.984)continue
        const seal=(u<.055||u>.914&&u<.947)&&v>.159&&v<.4
        red[w*y+x]=(get(0)+get(1)-(seal?200:u<.1?105:89))*.023
     }else{
        const t=get(1)-.165*get(0)-107+36*abs(u*2-1)**1.73
        red[w*y+x]=t*.019
     }
   }
   const symbol=kind==='rim'
   const loops=iso(soften(red,w,h,symbol?.279:.605),w,h)
   return cast(loops,w,h,symbol?.77:6.5,symbol?305:304)
 }
 return [
   [304,field([87,479,983,468,997,632,84,641],1284,240,2,'band')],
   [305,field([245,284,848,279,845,399,249,406],1210,242,2,'rim')]
 ]
}
async function reliefProof(shapes){
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="428"><rect width="100%" height="213" fill="#6b211b"/><rect y="213" width="100%" height="215" fill="#151923"/>'
 for(const [id,list] of shapes){
   for(const {count,xy} of list){
     let j=0,d=''
     for(const n of count){
       for(let k=0;k<n;k++)d+=(k?'L':'M')+xy[j++]+' '+xy[j++]+' '
       d+='Z '
     }
     svg+='<path d="'+d+'" fill-rule="evenodd" fill="#e1b873" transform="translate(0 '+(id===305?222:8)+') scale('+1000/65535+' '+194/65535+')"/>'
   }
 }
 await sharp(Buffer.from(svg+'</svg>')).png().toFile(process.env.RELIEF_PROOF)
}
async function save(file,parts){
  const src=encode(parts),bytes=gzipSync(src,{level:9})
  if(!src.equals(gunzipSync(bytes)))throw Error('Ink compression failed')
  writeFileSync(join(dest,file+'.bin'),bytes)
  console.log(file,bytes.length,sha(bytes).slice(0,12),parts.map(([id,p])=>[id,p.length,p.reduce((n,a)=>n+a.xy.length/2,0)]))
}
mkdirSync(dest,{recursive:true})
const qian=[]
for(const [i,name] of ['l1','r1','l2','r2'].entries())qian.push([300+i,await stripBook(300+i,name)])
const carving=await panelBook()
await save('qianqing-ink',qian.concat(carving))
if(process.env.RELIEF_PROOF)await reliefProof(carving)
if(process.env.QIAN_PROOF)await proofStrips(qian)

// E44a-1, E44a-2 and E44a-3 in the Palace Museum exhibition.
// Normalise the full uninterrupted leaf. Vermilion seals are a separate
// colour pass, never punched through the middle of an ink character.
const halls=['taihe','zhonghe','baohe']
const stamps=[
 [[3,756,28,785],[3,860,29,892]],
 [[1,760,27,789],[2,909,30,939]],
 [[6,920,34,950],[5,1092,34,1123]]
]
async function outsideBook(num){
 const list=[]
 for(let i=0;i<3;i++){
   const sig=i===2,side=i===1?'r':'l'
   const entry=halls[num]+'-'+side,key=306+num*3+i
   const {data,info}=await sharp(plate(entry)).removeAlpha().raw().toBuffer({resolveWithObject:true})
   const {width:w,height:h,channels:n}=info
   if(w!==142||h!==[1618,1658,1461,1509,1931,1870][2*num+(i===1?1:0)]||n!==3)throw Error('Unexpected plate: '+entry)
   const field=new Float32Array(w*h).fill(-1)
   const cut=sig?[91,135,117][num]:[104,108,120][num]
   for(let y=12;y<h-12;y++)for(let x=sig?1:4;x<w-3;x++){
     if(!sig&&num===2&&side==='r'&&x<9&&y<124)continue
     const inside=side==='l'&&stamps[num].some(([x1,y1,x2,y2])=>x>=x1&&x<=x2&&y>=y1&&y<=y2)
     if(inside!==sig)continue
     const at=(y*w+x)*3
     field[y*w+x]=sig?(cut-data[at+1])*.02:(cut-data[at])*.012
   }
   const loops=iso(soften(field,w,h,sig?.144:.301),w,h)
   const copy=cast(loops.filter(p=>abs(area(p))>(sig?.21:.87)),w,h,sig?.092:.199,key)
   if(!copy.length)throw Error('Failed to resolve '+entry+' pass '+i)
   list.push([key,copy])
 }
 return list
}
async function outsideProof(list){
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1620"><rect width="900" height="1620" fill="#dcab47"/>'
 for(const [id,paths] of list){
   const t=id-306,x=150*(floor(t/3)*2+(t%3===1?1:0)),seal=t%3===2
   for(const {count,xy} of paths){
     let j=0,d=''
     for(const n of count){
       for(let k=0;k<n;k++)d+=(k?'L':'M')+xy[j++]+' '+xy[j++]+' '
       d+='Z '
     }
     svg+='<path d="'+d+'" fill-rule="evenodd" fill="'+(seal?'#933a1c':'#251810')+'" transform="translate('+x+' 4) scale('+140/65535+' '+1612/65535+')"/>'
   }
 }
 await sharp(Buffer.from(svg+'</svg>')).png().toFile(process.env.COURT_PROOF)
}
const book=[]
for(const [i,name] of halls.entries()){
 const leaves=await outsideBook(i)
 await save(name+'-ink',leaves)
 book.push(...leaves)
}
if(process.env.COURT_PROOF)await outsideProof(book)
