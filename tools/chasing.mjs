// Source: 秋水平湖, 太和殿皇帝寶座.JPG, CC BY-SA 3.0
// https://commons.wikimedia.org/wiki/File:太和殿皇帝寶座.JPG
// https://commons.wikimedia.org/wiki/File:太和殿藻井和軒轅鏡.JPG (same author and licence)
// https://commons.wikimedia.org/wiki/File:太和殿內景.JPG (same author and licence)
// The derived atlas and sampling data are licensed CC BY-SA 3.0.
// npm install --no-save sharp@0.34.5
// node tools/chasing.mjs <throne.jpg> <output folder> <caisson.jpg> <hall.jpg>
import sharp from 'sharp'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const input=readFileSync(process.argv[2])
if(createHash('sha256').update(input).digest('hex')!=='eece5d30861ef0bd47dc61637bed111dd0e54f1cdd98a2997d92e897b62fe969')throw Error('Use the full 4000 × 3000 original dated 15 May 2014.')
const {TW,TH,tiles}=await import(existsSync(new URL('../dist/domains.js',import.meta.url))?'../dist/domains.js':'../domains.js')
let source=await sharp(input).removeAlpha().raw().toBuffer()
const domain=Buffer.alloc(TW*TH*3,73)
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
function texel(x,y,c){
 const i=x|0,j=y|0,off=3*(i+j*4000)+c
 const a=x-i,b=y-j
 return (1-b)*((1-a)*source[off]+a*source[off+3])+b*((1-a)*source[off+12000]+a*source[off+12003])
}
// All samples are from carving or metalwork. Missing areas behind the chair,
// lamps or incense vessels are omitted. The lower panels continue in the mesh.
function sample(key,poly,expose=1,screen=true){
 const [X,Y,W,H]=tiles[key]
 const [tl,tr,br,bl]=poly
 for(let i=-6;i<W+6;i++)for(let j=-6;j<H+6;j++){
   const u=clamp(i/(W-1)),v=clamp(j/(H-1))
   const at=c=>(tl[c]*(1-u)+tr[c]*u)*(1-v)+(bl[c]*(1-u)+br[c]*u)*v
   const x=at(0),y=at(1),r=texel(x,y,0),g=texel(x,y,1),b=texel(x,y,2)
   const tone=.22*r+.65*g+.13*b
   const t=clamp((tone*expose-43)/108,.019,1.37)
   const warmth=clamp((r-b-13)*.012,-.48,.52)
   const cool=clamp((b-r+14)/26)
   const bright=screen?[58+120*t+29*warmth,30+105*t+8*warmth,16+78*t-17*warmth]:
     [r*expose*1.2-29-cool*24,g*expose*1.17-22+cool*14,b*expose*1.09-25+cool*24]
   for(let c=0;c<3;c++)domain[3*((j+Y)*TW+i+X)+c]=clamp(Math.round(bright[c]),6,253)
 }
}
sample('centre',[[1744,1204],[2083,1212],[2084,1529],[1736,1533]],1.004)
sample('oneL',[[1361,1359],[1569,1366],[1565,1627],[1359,1618]],1.263)
sample('oneR',[[2253,1388],[2462,1394],[2459,1662],[2252,1653]],.949)
sample('twoR',[[2633,1541],[2776,1535],[2777,2096],[2616,2107]],1.081)
sample('twoL',[[1045,1513],[1188,1516],[1176,2085],[1041,2081]],1.029)
sample('three',[[2773,1549],[2634,1548],[2629,2054],[2764,2044]],1.094)
sample('cap',[[1725,1062],[2083,1065],[2085,1095],[1721,1089]],1.151)
sample('end',[[1370,1177],[1595,1178],[1594,1233],[1368,1234]],1.141)
sample('lip',[[699,1448],[883,1455],[880,1488],[687,1478]],.965)
sample('plaque',[[1809,1855],[1993,1860],[1993,2034],[1807,2031]],1.05,false)
sample('rinceau',[[1811,2061],[1986,2061],[1984,2105],[1810,2100]],1)
sample('step',[[1680,2485],[2118,2489],[2118,2521],[1680,2519]],1,false)
sample('rail',[[1467,2264],[2306,2272],[2306,2430],[1467,2422]],1.025,false)
sample('beads',[[1378,2192],[2403,2205],[2400,2257],[1378,2243]],.994,false)
sample('foot',[[1363,2528],[1593,2533],[1591,2561],[1366,2556]],1.01,false)
sample('blue',[[1402,2440],[1644,2447],[1638,2499],[1398,2495]],1.067,false)
sample('skirt',[[1373,2539],[1592,2543],[1590,2572],[1370,2576]],1.01,false)
sample('blue2',[[1389,2475],[1643,2474],[1643,2494],[1389,2497]],1,false)
sample('lacquer',[[1344,1166],[1587,1168],[1589,1237],[1344,1229]],1.089)
sample('small',[[2207,2344],[2296,2346],[2295,2427],[2217,2429]],1.016,false)

// The camera sees the vault obliquely. Map the visible ellipse back to a
// circular domain. The front lintel occludes a segment of the vault: that
// narrow area is estimated using carving from the opposite side, not the bar.
const source2=readFileSync(process.argv[4])
if(createHash('sha256').update(source2).digest('hex')!=='803201b5deaed7b1846b6951d527698c729d7f14dec3119e85c6a505938a93cb')throw Error('Expected the 4000 × 3000 caisson photograph from 15 May 2014.')
source=await sharp(source2).removeAlpha().raw().toBuffer()
const [dx,dy,dw,dh]=tiles.vault
for(let j=-6;j<dh+6;j++)for(let i=-6;i<dw+6;i++){
  const u=clamp(i/(dw-1))*2-1,v=clamp(j/(dh-1))*2-1
  if(u*u+v*v>1.041)continue
  const px=1946+u*(522-v*14)-5*v,py=1141+367*v+8*u
  const bar=Math.max(926+u*8,925+(Math.abs(u)*522-349)*.841)
  const flip=clamp((bar+15-py)/26)
  const X=1946+u*(518+v*11)+v*2,Y=1143-360*v+6*u
  const ch=c=>texel(px,py,c)*(1-flip)+texel(X,Y,c)*flip
  const r=ch(0),g=ch(1),b=ch(2)
  const light=clamp((.25*r+.62*g+.13*b-36)/107,0,1.05)
  const warm=clamp((r-b-12)*.015,-.32,.57)
  const tint=[49+139*light+22*warm,26+107*light+26*warm,13+86*light-14*warm]
  for(let c=0;c<3;c++)domain[3*((j+dy)*TW+i+dx)+c]=clamp(Math.round(tint[c]),6,254)
}
// A single coffer for the fields around the vault, plus a narrow sample of
// pierced carving and one running fillet. The borders are modelled separately.
sample('coffer',[[3559,990],[3923,995],[3877,1291],[3518,1287]],1.91,false)
sample('facing',[[778,2376],[1290,2382],[1292,2465],[781,2460]],1.126)
sample('veil',[[1820,1710],[2057,1711],[2051,1808],[1816,1805]],1.013)
sample('beam',[[1134,176],[2824,184],[2819,390],[1131,381]],1.767,false)

// A continuous silk runner. Its design is drawn flat, then wrapped around
// the noses of all seven steps. The visible part of each riser and the
// compressed tread intentionally sample different spans of the artwork.
function runner(){
 const fill='#af3d25',ink='#372b29',blue='#17364b',mint='#7e9871',silk='#f5d596',indigo='#172939',gold='#efb649'
 let body='<svg xmlns="http://www.w3.org/2000/svg" width="1302" height="1359" viewBox="0 0 440 460"><rect x="0" y="0" width="440" height="460" fill="'+fill+'"/><g stroke-linecap="round" stroke-linejoin="round">'
 function path(d,f='none',s=ink,w=1.8){body+='<path d="M'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'}
 function disc(x,y,r,col,s=ink,q=1.5){body+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+s+'" stroke-width="'+q+'"/>'}
 const at=(x,y,s,a,c,cb)=>{body+='<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+' '+(c*s)+')">';cb();body+='</g>'}
 for(let j=0;j<22;j++)for(let i=0;i<23;i++)at(i*22-4+j%2*11,j*22,.54,0,1,()=>{
   path('-19 5Q-7 6 -4 -5Q1 -14 8 -8Q15 -2 21 -6','none','#bb492b',1.74)
   path('0 6Q6 3 6 -1Q6 -4 3 -5Q-3 -6 -2 1','none','#9f3724',.9)
 })
 function cloud(x,y,r,f,v=1){
   at(x,y,r,0,v,()=>{
     path('-29 8C-19 6 -18 -3 -11 -2C-14 -13 -1 -20 7 -12C14 -18 29 -9 23 -3C34 1 32 8 23 8Z',f)
     path('-25 7Q-9 4 -7 1C-6 -7 6 -10 9 -4C16 -4 18 3 10 5Q0 7 1 2Q3 -2 6 1','none',silk,2.7)
   })
 }
 for(const [x,y,r,c] of [[32,34,.87,mint],[89,37,.76,blue],[67,53,.92,gold],[243,51,.63,mint],[372,38,1.18,gold],[406,52,.76,blue],[60,124,.92,blue],[32,139,.72,mint],[323,168,.63,gold],[6,244,1.01,blue],[421,313,.64,mint],[270,317,1.12,blue],[203,386,.55,mint]])cloud(x,y,r,c)
 function flame(x,y,s,a,col){
   at(x,y,s,a,1,()=>{
     path('-5 19C-6 7 -27 9 -18 -16Q-13 -3 -9 -8Q-5 -14 -13 -24Q-5 -23 1 -14Q2 -30 -4 -32Q10 -28 9 -16Q9 -7 12 -9Q17 -12 14 -20C36 1 11 -1 10 18Z',col)
     path('-5 12Q-10 10 -12 -1Q0 6 -2 -14Q7 -7 6 6Q16 -7 13 6L8 14',gold,ink,1.3)
   })
 }
 flame(223,190,1.32,-71,silk)
 disc(219,195,17,silk);disc(219,195,12,gold)
 path('221 189Q211 194 220 204M207 196C180 169 192 217 160 222M228 204C247 225 220 235 235 257','none',silk,3.1)
 function claw(x,y,a,s){
   at(x,y,.94,a,s,()=>{
     path('-36 -12L-19 5L-3 -3L4 2L-17 16Q-30 13 -42 -6Z',gold)
     disc(3,1,5.5,silk)
     for(let j=-2;j<=2;j++)at(4,1,1,j*36,1,()=>{
       path('0 -1Q7 -8 13 -7C17 -7 21 -4 20 1Q16 -5 11 -2Q7 -1 4 3L0 3',silk,ink,1.19)
     })
   })
 }
 function draco(col,chest,light,ridge){
   const P=[]
   for(let j=0;j<=106;j++){
     const t=j/106,a=t*Math.PI*3.061+.22
     P.push([126-44*Math.sin(a)-6*Math.sin(3.3*a)+11*Math.cos(1.21*a),72+266*t,ridge?.536+.51*Math.sin(t*2.77):.504+.5*Math.sin(t*2.79)])
   }
   function coords(j,d=0,f=0){
     const [x,y,s]=P[j],a=P[Math.max(j-1,0)],b=P[Math.min(j+1,106)]
     const t=Math.atan2(b[1]-a[1],b[0]-a[0])
     return [x+s*(Math.cos(t)*f-Math.sin(t)*d),y+s*(Math.sin(t)*f+Math.cos(t)*d)].map(v=>v.toFixed(1)).join(' ')
   }
   at(P[0][0],P[0][1],.88,-147,1,()=>{
     path('-21 -3Q-40 -2 -58 17Q-42 11 -22 18Q-41 18 -57 31Q-46 26 -25 30Q-5 37 1 8Q20 26 30 29Q24 22 24 3Q18 -6 11 -11Q15 -24 7 -30Q5 -18 -10 -16Z',silk)
     path('-41 19Q-12 5 -9 8Q-20 -5 -27 -4Q-4 -8 1 -5',chest,ink,1.4)
   })
   for(const [j,a,s] of [[23,129,1],[38,-40,-1],[62,143,1],[83,19,-1]]){
     const [x,y]=P[j]
     claw(x+48*Math.cos(a*.017453),y+48*Math.sin(a*.017453),a,s)
   }
   for(let j=3;j<105;j+=3){
     path(coords(j,9,-3)+' Q'+coords(j,19,-3)+' '+coords(j,22,-11)+' Q'+coords(j,26,0)+' '+coords(j,10,6),silk,ink,.96)
   }
   const trail=d=>P.map((p,j)=>coords(j,d))
   path([...trail(13),...trail(-12).reverse()].join('L')+'Z',chest)
   path([...trail(12),...trail(-7).reverse()].join('L')+'Z',col,ink,1.15)
   for(let j=0;j<106;j+=2)path(coords(j,-12)+'Q'+coords(j,-10,1)+' '+coords(j,-6), 'none',ink,.91)
   for(let j=2;j<105;j+=3)for(let k=-4;k<11;k+=5){
     const x=j+(k===1?1:0)
     path(coords(x,k-2.7,-2.88)+'Q'+coords(x,k,3.61)+' '+coords(x,k+2.7,-2.88),'none',light,1.696)
   }
   const [x,y]=P.at(-1)
   at(x+6,y-2,1.03,-17,1,()=>{
     for(let j=0;j<7;j++)at(4,-14+j*4,1,64-j*19,1,()=>{
       path('-1 -4C-12 -4 -18 -20 -34 -11C-49 -4 -62 -2 -73 -8C-68 -2 -58 3 -50 3Q-30 4 -28 -3Q-15 9 1 5Z',[mint,silk,mint,gold,silk,blue,mint][j])
     })
     for(const k of [1,-1])at(-2,0,1,0,k,()=>{
       path('3 10Q-7 22 -25 21L-35 31Q-35 25 -35 21L-49 18L-34 16L-34 9L-28 14Q-17 19 -1 4Z',silk)
       path('18 4C51 4 47 32 72 22Q87 16 79 10Q70 5 72 13','none',silk,2.45)
     })
     path('-12 -17Q7 -19 18 -7L38 -7L39 1L26 2L21 11L39 11L36 18L13 14L1 19L-17 10L-10 5L-22 0L-9 -4Z',col)
     path('12 1Q18 7 31 3Q33 9 24 10L35 13Q21 15 10 6',ink)
     for(let j=0;j<3;j++)path((14+j*5)+' 3l3 6 1 -6Z',silk,ink,.79)
     disc(35,-4,1.9,ink)
     for(const k of [1,-1])at(1,0,1,0,k,()=>{
       disc(5,7,5.9,silk);disc(7,8,2.39,ink)
       path('16 4Q6 20 -5 15L-16 20L-13 11L-26 7Q-12 3 -6 8Q4 15 12 1Z',chest)
       path('15 4Q32 19 43 31Q46 37 57 26Q65 23 67 35','none',light,2.11)
     })
   })
 }
 draco(blue,mint,silk,0)
 at(440,440,1,180,1,()=>draco(gold,silk,'#875328',1))
 for(let j=0;j<2;j++)for(let k=-1;k<8;k++){
   for(const [r,c] of [[52,blue],[46,mint],[38,silk],[28,mint],[22,silk],[12,blue]])disc(k*68-j*17,455+j*28,r,c,ink,1.486)
 }
 for(let j=0;j<8;j++){
   const d=j*11
   path((97+d)+' 462Q'+(119+d)+' 442 '+(126+d)+' 417L'+(196+d*.3)+' '+(411+2*j)+'L220 '+(373+j*9)+'L'+(244-d*.3)+' '+(411+j*2)+'L'+(314-d)+' 417Q'+(318-d)+' 442 '+(343-d)+' 462Z',j%2?blue:silk,ink,1.1)
 }
 body+='</g></svg>'
 return Buffer.from(body)
}
const decorative=await sharp(runner()).resize(tiles.runner[2],tiles.runner[3],{fit:'fill'}).removeAlpha().raw().toBuffer()
const [RX,RY,RW,RH]=tiles.runner
let rnd=94342
for(let j=-5;j<RH+5;j++)for(let i=-5;i<RW+5;i++){
  rnd=rnd*16807%2147483647
  const weave=1+.059*Math.cos(i*3.26)+.04*Math.sin(j*3.1)+(rnd/2147483647-.5)*.085
  for(let c=0;c<3;c++){
    const v=decorative[(clamp(j,0,RH-1)*RW+clamp(i,0,RW-1))*3+c]
    domain[3*((j+RY)*TW+RX+i)+c]=clamp(Math.round(v*weave*.923+5),2,251)
  }
}

// The short inscription and its overprinted red seal occupy the centre of the
// horizontal board. Sample the stroke shapes without supplying a transcription.
const plate=readFileSync(process.argv[5])
if(createHash('sha256').update(plate).digest('hex')!=='c001e76ac3eb0a14e21cec2f522f1cbf38bb0ed92dedb1669e1080439b344a6b')throw Error('Use the 4000 × 3000 hall interior from 15 May 2014.')
source=await sharp(plate).removeAlpha().raw().toBuffer()
{
 const [X,Y,W,H]=tiles.seal
 for(let i=-6;i<W+6;i++)for(let j=-6;j<H+6;j++){
   const u=clamp(i/(W-1)),v=clamp(j/(H-1)),x=2081.85+76.75*u,y=549.1+87.4*v
   const r=texel(x,y,0),g=texel(x,y,1),b=texel(x,y,2)
   const ink=clamp((186-r)*.014),red=clamp((r-g-45)*.033)
   for(let c=0;c<3;c++){
     const paper=[201,153,59][c],stroke=[29,15,12][c],mark=[144,42,26][c]
     const value=(paper*(1-ink)+stroke*ink)*(1-red)+mark*red
     domain[3*((j+Y)*TW+i+X)+c]=Math.round(value)
   }
 }
}
const buf=await sharp(domain,{raw:{width:TW,height:TH,channels:3}}).webp({quality:88,effort:6,smartSubsample:true}).toBuffer()
writeFileSync(join(process.argv[3]||'assets','carved-seat.webp'),buf)
console.log('Seven-panel screen, back rail, plinth and caisson material:',buf.length,'bytes')

// A small atlas for the first interactive mesh. The same card is used by
// both renderers. This file is embedded in entry3i.bin at build time and
// does not cause another browser request.
const out=process.argv[3]||'assets'
const chart=JSON.parse(readFileSync(process.argv[6]||new URL('./swatches.json',import.meta.url)))
const preview=await sharp(join(out,'post-study.webp')).resize(192,512,{fit:'fill'}).greyscale().raw().toBuffer()
const painted=Buffer.alloc(192*512*3)
for(let j=0;j<512;j++)for(let i=0;i<192;i++){
 const a=i/192*Math.PI*2-Math.PI,v=j/512
 const height=(x,y)=>(preview[clamp(y,0,511)*192+(x+192)%192]-52)/171
 const slope=(height(i+1,j)-height(i-1,j))*.31+(height(i,j+1)-height(i,j-1))*.37
 const tint=.828+.117*Math.cos(a)+.064*Math.cos(a*4-.267)+.045*Math.cos(v*32+a*.767)+.081*v
 const light=tint*(.892+height(i,j)*.39+slope)
 const eye=Math.hypot((i/192*3.142-1.608),Math.abs(j/512*10.45-3.144)-.112)
 for(let c=0;c<3;c++)painted[(j*192+i)*3+c]=Math.round(clamp(eye<.013?27:eye<.032?[223,175,119][c]:[190,127,64][c]*light,9,249))
}
const sections=[{input:painted,raw:{width:192,height:512,channels:3},left:0,top:0}]
const board119=Buffer.from(chart[119],'base64')
sections.push({input:await sharp(board119).resize(310,112,{fit:'fill'}).png().toBuffer(),left:198,top:1})
const inset=async(key,x,y,w,h,brightness)=>{
 const [left,top,width,height]=tiles[key]
 const input=await sharp(buf).extract({left,top,width,height}).resize(w,h,{fit:'fill'}).modulate({brightness}).png().toBuffer()
 sections.push({input,left:x,top:y})
}
await inset('runner',198,119,139,148,.994)
await inset('centre',343,119,164,148,1.065)
await inset('vault',198,272,226,234,1.085)
await inset('coffer',430,275,78,79,.917)
await inset('rail',431,359,75,39,1.01)
const intro=await sharp({create:{width:512,height:512,channels:3,background:'#89532b'}}).composite(sections).webp({quality:66,effort:6}).toBuffer()
writeFileSync(join(out,'hall-preview.webp'),intro)
console.log('First-frame post, board, vault and textiles:',intro.length,'bytes')
