// Near-range illumination of the same cylindrical 3D mesh during entry.
// Run once when changing post-relief, huangji, swatches or hall-preview.
// npm install --no-save sharp@0.34.5
// node tools/primers.mjs
import sharp from 'sharp'
import {readFileSync as read,writeFileSync as write,existsSync as exists} from 'node:fs'
const path=exists('dist/app.js')?'dist/assets/':'assets/'
const cards=JSON.parse(read('tools/swatches.json'))
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
const {sin,cos,PI,round,abs,exp,min,max}=Math
const {data:base,info:{width:W,height:H}}=await sharp(path+'post-relief.webp').greyscale().raw().toBuffer({resolveWithObject:true})
const images={}
const n=(x,y)=>base[clamp(y,0,H-1)*W+((x%W+W)%W)]/255
const h=(x,y)=>{let i=Math.floor(x),j=Math.floor(y),s=x-i,t=y-j
 return (1-t)*(n(i,j)*(1-s)+n(i+1,j)*s)+t*(n(i,j+1)*(1-s)+n(i+1,j+1)*s)}
const step=(a,b,x)=>{let z=clamp((x-a)/(b-a));return z*z*(3-2*z)}
const grain=(x,y)=>.45*cos(27*x-62*y)+.32*sin(61*x+107*y+cos(117*x+51*y))+.23*sin(101*x+412*y+1.19*cos(272*x-82*y))
const small=await sharp(path+'hall-preview.webp').resize(120,120).png().toBuffer()
for(let [name,low,high] of [['head',1/8,4/8],['hand',3/8,6/8],['base',6/8,1]]){
 // Leave the rest of the shaft in the same chart so that the first
 // gesture can reveal the wood above and below the current detail.
 const width=384,height=512,buf=Buffer.alloc(width*height*3)
 const top=low?32:0,bottom=high===1?512:480
 const stretch=t=>t<top?low*t/top:t>bottom?high+(t-bottom)/(512-bottom)*(1-high):low+(t-top)/(bottom-top)*(high-low)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const u=(i+.5)/width,v=stretch(j+.5)
   const a=(u-.5)*2*PI+(name==='hand'?.214:.1)
   const x=W*u-.5,y=H*v-.5,F=h(x,y),d=2.25
   const E=h(x+d,y),S=h(x,y+d),A=h(x,y-d),B=h(x-d,y)
   const slope=(B-E)*1.066,up=(S-A)*1.144,lap=clamp(4*F-A-B-E-S,-.5,.5)
   const m=1/Math.hypot(1,slope,up)
   const nx=(sin(a)+cos(a)*slope)*m,nz=(cos(a)-sin(a)*slope)*m,ny=up*m
   const leaf=step(.293,.594,F),f=grain(u,v)*.47
   const light=.363+.432*max(-.2,nx*.53+nz*.754-ny*.42)+.113*max(.0,nx*.793-nz*.571)+.102*ny
   const polish=clamp(.314*nx+.943*nz-.137*ny)**23+.4*clamp(nx*.817+.559*nz+ny*.124)**11
   const lum=clamp(light+.52*lap+(F-.295)*.243+.073*f+.051*sin(17*a+.992*sin(116*v)),.119,1.382)
   const gain=Math.sqrt(lum*(.842+.206*v))
   const eye=Math.hypot(3.142*u-1.608,(abs(v*10.45-3.144)-.112)*1.084)
   const col=eye<.013?[35,22,11]:eye<.032?[235,179,119]:[(209+leaf*33)*gain+49*polish,(136+leaf*39)*gain+48*polish,(71+leaf*8)*gain+36*polish]
   for(let c=0;c<3;c++)buf[(j*width+i)*3+c]=round(clamp(col[c],6,255))
 }
 const raw={width,height,channels:3}
 // Keep all relief and texture coordinates. A smoother reverse arc and
 // less synthetic grain improve compression of the entrance mip only.
 const softened=await sharp(buf,{raw}).blur(2.2).raw().toBuffer()
 for(let x=0;x<width;x++){
    const a=step(.228,.325,Math.abs(x/width-.5))
    if(a)for(let y=0;y<height;y++)for(let k=0;k<3;k++){
      const j=(y*width+x)*3+k
      buf[j]=round((1-a)*buf[j]+a*softened[j])
    }
 }
 const chart=await sharp({create:{width:512,height:512,channels:3,background:'#754120'}}).composite([{input:await sharp(buf,{raw}).blur(.53).png().toBuffer(),left:0,top:0},{input:small,left:389,top:4}]).webp({quality:59,effort:6}).toBuffer()
 images[name]={top,bottom,low,high,image:chart.toString('base64')};console.log(name,chart.length)
}
// Separate documents and separate ornamentation. Never use Taihe gold
// on the pillars in Huangji. The last column of the chart holds relief.
{
 const src=await sharp(path+'huangji.webp').removeAlpha().raw().toBuffer()
 const w=208,r=Buffer.alloc(3*w*1024)
 const q=(x,y)=>src[(clamp(round(y),8,1015)*1024+clamp(round(x),816,1016))*3]/255
 for(let i=0;i<w;i++)for(let j=0;j<1024;j++){
   const x=i+816,y=j,H=q(x,y)
   const light=clamp(.976+.636*(q(x-2,y)-q(x+2,y))+.372*(q(x,y+2)-q(x,y-2))+.447*(H-.435),.484,1.555)
   for(let c=0;c<3;c++)r[3*(j*w+i)+c]=round(clamp([185,122,64][c]*light,0,255))
 }
 const painted=await sharp(path+'huangji.webp').composite([{input:r,raw:{width:w,height:1024,channels:3},top:0,left:816}]).png().toBuffer()
 const upper=await sharp(painted).resize(400,400).modulate({brightness:1.112}).png().toBuffer()
 const card=await sharp(Buffer.from(cards[126],'base64')).resize(332,100,{fit:'fill'}).png().toBuffer()
 const chart=await sharp({create:{width:512,height:512,channels:3,background:'#754120'}}).composite([{input:upper,top:0,left:0},{input:card,top:406,left:0}]).webp({quality:60,effort:6}).toBuffer()
 images.east={image:chart.toString('base64')};console.log('east',chart.length)
}
{
 const upper=await sharp(path+'yangxin.webp').resize(400,400).modulate({brightness:1.059}).png().toBuffer()
 const card=await sharp(Buffer.from(cards[125],'base64')).resize(332,100,{fit:'fill'}).png().toBuffer()
 const chart=await sharp({create:{width:512,height:512,channels:3,background:'#502e22'}}).composite([{input:upper,top:0,left:0},{input:card,top:406,left:0}]).webp({quality:64,effort:6}).toBuffer()
 images.west={image:chart.toString('base64')};console.log('west',chart.length)
}
{
 const upper=await sharp(path+'yangxinmen.webp').resize(400,288,{fit:'fill'}).modulate({brightness:1.218}).png().toBuffer()
 const card=await sharp(Buffer.from(cards[124],'base64')).resize(156,187,{fit:'fill'}).png().toBuffer()
 const chart=await sharp({create:{width:512,height:512,channels:3,background:'#502e22'}}).composite([{input:upper,top:0,left:0},{input:card,top:305,left:0}]).webp({quality:66,effort:6}).toBuffer()
 images.gate={image:chart.toString('base64')};console.log('gate',chart.length)
}
{
 // The guard's close-up uses apron, wrist and seat. It needs neither the
 // full-height gate tablet nor a second version of the gate background.
 const upper=await sharp(path+'yangxinmen.webp').resize(268,193,{fit:'fill'}).modulate({brightness:1.196}).png().toBuffer()
 const chart=await sharp({create:{width:512,height:512,channels:3,background:'#714633'}}).composite([{input:upper,top:0,left:0}]).webp({quality:61,effort:6}).toBuffer()
 images.guard={image:chart.toString('base64')};console.log('guard',chart.length)
}
write('tools/inlays.json',JSON.stringify(images)+'\n')
