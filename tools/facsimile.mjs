// Lettering relief. Offline geometry preparation from freely
// licensed architectural references, outside the renderer and its bundle.
//
// npm install --no-save earcut@3.0.2 sharp@0.34.5
// node tools/facsimile.mjs ./reference-folder ./dist/assets
// For public Pages source, use ./assets in place of ./dist/assets.
// See CREDITS.html and inscriptions.json for source names, licences and
// measurement units. The readings below are decorative reconstructions.
// A column with unclear strokes is marked as a study in the viewer.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {cast,iso,soften,encode} from './outlines.mjs'
import {overlayTitles,revised} from './letter-sources.mjs'
const input=process.argv[2]||'photos',dest=process.argv[3]||'.'
const reference=JSON.parse(readFileSync(new URL('./inscriptions.json',import.meta.url),'utf8'))
const {sin,cos,PI,min,max,abs,round,floor,hypot}=Math
const clamp=(x,m=0,M=1)=>max(m,min(x,M))
const rect=(l,t,r,b)=>[l,t,r,t,r,b,l,b]
// Registration coordinates are in a copy rescaled to the given pixel
// width. Original uploads and Wikimedia-size thumbnails both work.
// [index, reference, width, corners TL TR BR BL, channel, isovalue,
// smoothing in working pixels, margin, minimum connected area].

const panels=[
 [0,'cat74-15',2272,[1052,435,1254,435,1260,703,1045,703],'light',189,1.51,.025],
 [2,'cat70-16',1920,rect(949,191,1081,413),'light',143,1.24,.026],
 [3,'cat70-14',4000,[1485,1126,1964,987,2124,1791,1631,1906],'light',146,1.1,.024],
 [4,'c4-68',1920,[858,1016,1138,1012,1136,1431,858,1435],'ink',109,2.03,.023,60],
 [5,'c5-130',4240,[930,1333,1121,1377,1080,1632,875,1587],'light',80,1.01,.044],
 [6,'cat70-4',1920,[830,514,1145,518,1163,967,788,968],'light',199,1.67,0.008,30],
 [7,'cat70-6',1920,[666,315,1319,305,1341,1159,682,1173],'light',161,1.81,.024],
 [8,'cat70-8',1782,[543,340,1177,332,1194,1280,549,1290],'light',162,1.18,.015],
 [9,'cat70-10',1578,rect(505,215,1173,1201),'inverse',174,2.2,.014],
 [10,'c31-149',1920,[854,490,927,476,958,583,879,596],'light',175,1.67,0.009,36],
 [11,'cat74-17',1920,rect(952,265,1007,342),'light',116,2.28,0.022,190],
 [12,'c12-6',1920,rect(890,323,949,402),'light',108,1.36,0.014,36],
 [13,'c13-0',7140,rect(3474,1335,3651,1574),'light',148,1.48,.032],
 [14,'c14-26',3264,rect(1408,1283,1555,1426),'light',106,1.9,.019],
 [15,'c15-22',2841,rect(1395,865,1448,930),'light',127,2.06,.022,30],
 [17,'c17-7',1920,[764,471,896,470,898,648,768,648],'ink',207,2.2,0.024,43],
 [18,'c17-9',1920,[590,760,1295,769,1291,1675,596,1672],'light',97,1.23,.019],
 [41,'c19-25',4608,[2253,582,2395,584,2391,764,2249,761],'letter',92.5,1.207,.016,27],
 [19,'cat70-9',1727,[552,429,1245,423,1248,1554,524,1508],'letter',130,1.67,0.024,48],
 [34,'cat70-0',1920,[746,342,1170,306,1185,915,729,928],'light',120,1.04,.011],
 [20,'c20-2',3264,[1280,904,1385,904,1380,1038,1278,1035],'light',78,1.61,0.022,66],
 [21,'c22-16',1920,rect(958,414,1009,485),'hue',-1,1.34,0.017,55],
 [27,'c27-0',1920,[633,610,1461,600,1465,1777,622,1788],'light',164,1.3,0.035,55],
 [31,'c31-152',1920,[970,565,1032,577,1018,685,952,676],'light',180,1.68,0.018,25],
 [33,'c20-3',1920,[698,590,1275,590,1293,1503,675,1503],'light',181,.94,.008,7],
 [35,'c31-132',1920,[543,315,1445,308,1470,632,550,643],'light',174,1.21,.016],
 [36,'c36-12',1920,[280,550,1652,553,1645,991,278,990],'inverse',125,1.12,.031],
 [37,'c37-32',1920,[790,145,1205,141,1203,225,796,229],'light',101,2,0.029,196],
 [38,'c38-14',1920,[735,403,1291,400,1293,531,743,533],'inverse',192,1.6,.021],
 [39,'c39-14',1920,[665,180,1267,159,1263,362,680,375],'inverse',130,1.2,.022],
 [40,'c40-13',1920,rect(429,449,1480,838),'inverse',142,1.02,.011],
 [42,'cat74-20',1920,rect(155,152,1742,592),'inverse',166,1.01,.018],
 [43,'c22-4',1920,[628,752,1272,747,1262,921,644,921],'inverse',181,1.13,.018],
]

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
// Gaussian prefilter in the plane of the plaque, not the camera.
async function extract([num,ref,base,quad,channel,level,sigma,edge=.015]){
 const file=join(input,ref+'.jpg'),orig=join(input,reference[ref].file)
 const {data,info}=await sharp(existsSync(file)?file:orig).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
 const w=info.width,h=info.height,toPixel=homography(quad,w/base)
 const px=(x,y,c)=>data[(x+w*y)*3+c]
 const sample=(x,y,c)=>{
   const i=floor(x),j=floor(y),u=x-i,v=y-j
   return (1-v)*(px(i,j,c)*(1-u)+px(i+1,j,c)*u)+v*(px(i,j+1,c)*(1-u)+px(i+1,j+1,c)*u)
 }
 const horizontal=num>=35&&num<=43&&num!==41
 const W=horizontal?1040:460,H=horizontal?350:625
 const field=new Float32Array(W*H)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const u=i/(W-1),v=j/(H-1)
   const [x,y]=toPixel(u,v)
   const r=sample(x,y,0),g=sample(x,y,1),b=sample(x,y,2)
   let score=channel==='bronze'?255-(.77*r+.23*b):channel==='letter'?r-.392*b:channel==='hue'?r-b:channel==='light'?r:channel==='ink'?255-b:channel==='inverse'?255-r:channel==='cherry'?r-g:b-r
   score-=level
   if(num===41){
     if(u<.51&&v<.38)score=.673*(r-119)+.327*(r-.392*b-99)
     if(u>.521&&u<.737&&v>.28&&v<.419)score=r-.396*b-53
     if(u>.54&&v>.635)score=r-.392*b-78
     if(u<.565&&v>.968||v>.785&&u>.428&&u<.668)score=-150
   }
   if(num===19){
     score+=u>.54?22:v<.351?-21:v>.632?18:11
     if(u>.9&&v<.052)score=-100
   }
   if(num===36||num===39){
     if(v<.269&&u>.425&&u<.563)score=-100
   }
   if(num===40&&(u<.119||u>.84))score=-100
   if(num===34){
     if(v<.153&&u>.396&&u<.596||v>.914||v<.28&&u<.05)score=-100
     if((v>.264&&v<.4||v>.649&&v<.8)&&(u<.056||u>.939))score=-100
   }
   if(num===32&&u>.365&&u<.652&&v<.241)score=-100
   if(num===12&&u<.217)score=-100
   if(num===37&&(u<.085||u>.931||v<.078))score=-112
   if(num===21&&(v<.062||u>.907||u<.526||v>.974))score=-100
   if(num===34&&u>.916)score=-100
   if(num===17&&u>.19&&u<.833&&v>.036)score+=8
   if(num===12&&(u<.209||u>.779))score=-124
   if(num===37&&u<.633)score+=10
   if(num===9){
     if(v>.68&&u<.526)score+=14
     if(u>.932)score=-112
   }
   if(num===32&&u<.385&&v>.64)score+=10
   if(num===19&&u<.6&&v>.65)score-=2
   if(num===27&&(u>.905||u<.04))score=-110
   if(num===19&&u<.531)score+=4
   if(min(v,1-v,u,1-u)<edge)score=-245
   field[j*W+i]=score
 }
 soften(field,W,H,sigma)
 if(num<36||num===38){
   const avg=new Float32Array(W*H)
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
     const k=j*W+i
     avg[k]=clamp(field[k],-72,72)+(i>0?avg[k-1]:0)+(j>0?avg[k-W]:0)-(i>0&&j>0?avg[k-W-1]:0)
   }
   const result=field.slice(),radius=14
   for(let j=radius;j<H-radius;j++)for(let i=radius;i<W-radius;i++){
     const k=j*W+i,t=k-radius*W,b=k+radius*W
     const mean=(avg[b+radius]-avg[b-radius]-avg[t+radius]+avg[t-radius])/(4*radius*radius)
     if(![17,9,19].includes(num))result[k]+=(.78*field[k]-.689*mean)
   }
   return {field:result,W,H}
 }
 return {field,W,H}
}
// Sub-pixel isocontours. Resolve a marching-square saddle from the centre
// value and retain each interior counter as a hole in the cap mesh.
// The remaining pen studies and licensed photo silhouettes share a mesh
// format with the independent reversible title sets in letter-sources.mjs.
const glyphs=new Map()
function move(paths,l,t,w,h){
 return paths.map(({count,xy,caps})=>({count,caps,xy:xy.map((v,i)=>round(clamp((i%2?t:l)*65535+v*(i%2?h:w),0,65535)))}))
}
// Copy one clear instance of a recurring calligraphic form. Frames are
// still composed separately, including the inscription's actual margins.
const pick=(paths,x,y,w,h)=>paths.filter(({xy})=>{
  let u=0,v=0
  for(let i=0;i<xy.length;i+=2)u+=xy[i],v+=xy[i+1]
  u/=xy.length*32767.5;v/=xy.length*32767.5
  return u>=x&&v>=y&&u<x+w&&v<y+h
})
function sample(id,x,y,w,h,X,Y,W,H){
 const parts=pick(glyphs.get(id),x,y,w,h)
 if(!parts.length)throw Error('Empty selection '+id)
 let u=65536,v=65536,r=0,d=0
 for(let {xy} of parts)for(let i=0;i<xy.length;i+=2){
   u=min(u,xy[i]);v=min(v,xy[i+1]);r=max(r,xy[i]);d=max(d,xy[i+1])
 }
 const sx=W*65535/(r-u),sy=H*65535/(d-v)
 return move(parts,X-u*sx/65535,Y-v*sy/65535,sx,sy)
}
// Manchu columns below are pen studies. Positions are normalised to a
// 100 x 300 writing box so that the curves can be revised independently.
// Build outlines of the connected strokes before triangulation.
function trace(strokes,l,t,w,h){
 const W=320,H=960
 const f=new Float32Array(W*H).fill(-1)
 const stamp=(x,y,r)=>{
   if(![x,y,r].every(Number.isFinite))throw Error("Invalid pen width")
   const a=x*(W-1)/100,b=y*(H-1)/300,R=r*3.19
   for(let j=max(3,floor(b-R-1));j<=min(H-4,b+R+1);j++)for(let i=max(3,floor(a-R-1));i<=min(W-4,a+R+1);i++){
     f[j*W+i]=max(f[j*W+i],clamp(R-hypot(i-a,j-b),-1,1))
   }
 }
 for(const rows of strokes){
   const vals=rows.map(([x,y,r=4])=>[x,y,r])
   stamp(...vals[0])
   for(let j=0;j<vals.length-1;j++){
     const A=vals[j-1]||vals[j],B=vals[j],C=vals[j+1],D=vals[j+2]||C
     const N=1+Math.ceil(hypot(B[0]-C[0],B[1]-C[1])*3.2)
     for(let k=1;k<=N;k++){
       const u=k/N
       stamp(...B.map((b,i)=>b+.5*u*(C[i]-A[i]+u*(2*A[i]-5*b+4*C[i]-D[i]+u*(-A[i]+3*b-3*C[i]+D[i])))))
     }
   }
 }
 return move(cast(iso(soften(f,W,H,.77),W,H),W,H,12),l,t,w,h)
}
const eye=(x,y,r=4)=>[[x-2,y-2,r],[x,y,r*1.21],[x+2,y+2,r*.876]]
const palaceEnd=[
 [[66,212,2],[44,201,5],[34,211,4],[30,224,4],[37,231,5],[49,227],[48,263],[47,282,5],[23,294,5],[4,290,1]],
 [[53,230,4],[68,215,3],[66,208,5]],eye(73,225,4),
 [[17,241,3],[37,232,4],[48,249],[27,255,5],[46,262,4]]
]
const mongolEnd=[
 [[37,7,3],[48,16,4],[52,85,5],[58,130,6],[56,265,5],[39,286,6],[17,282,5],[26,249,5],[60,241,4],[76,268,4],[67,290,6],[58,295,3]],
 [[16,41,2],[55,18,5],[38,40],[26,66,6],[51,73]],[[23,85,5],[52,101]],[[12,136,2],[47,106,5],[21,156,5],[51,145]],[[4,211,2],[19,218,6],[50,173]],[[23,238,4],[52,208,4]]
]
const gong=[
 [[48,8,4],[50,25,6]],[[5,287,6],[5,60,6],[18,42],[48,29,5],[83,41],[94,55],[94,287,6]],
 [[50,105,6],[26,97],[25,73],[50,61,6],[76,72],[75,96],[50,105,6]],
 [[53,106,5],[51,123],[43,133],[35,135,5]],
 [[50,184,6],[23,175],[23,148],[48,133,6],[76,146],[75,173],[50,184,6]]
]
// Qin'an. Rebuild the lost edges of the narrow strokes and the two
// terminals from a pen drawing, keeping the breaks between the three
// sections of the right column. Registration is against c31-149. Drawn
// boundaries are interpretive, including the thickness of the gold leaf.
function penSurface(W,H,L,T,K){
 const field=new Float32Array(W*H).fill(-1)
 // Straight brush cuts can meet rounded turns without dropping a serif
 // from the contour. Combine overlapping strokes before triangulation.
 const nib=(points,subtract=false)=>{
    const P=[]
    for(const q of points){
       const [x,y,a,b]=q
       if(a==null){P.push([x,y]);continue}
       const [X,Y]=P.at(-1)
       for(let i=1;i<=24;i++){
         const t=i/24,u=1-t
         P.push([X*u*u+2*x*t*u+a*t*t,Y*u*u+2*y*t*u+b*t*t])
       }
    }
    const path=P.map(([x,y])=>[(x-L)*K,(y-T)*K])
    for(let y=2;y<H-2;y++){
      const xs=[]
      for(let j=0;j<path.length;j++){
        const [x,a]=path[j],[X,b]=path[(j+1)%path.length]
        if(a<=y&&y<b||b<=y&&y<a)xs.push(x+(X-x)*(y-a)/(b-a))
      }
      xs.sort((a,b)=>a-b)
      for(let j=1;j<xs.length;j+=2){
        field.fill(subtract?-1:1,y*W+max(2,round(xs[j-1])),y*W+min(W-2,round(xs[j])))
      }
    }
 }
 return {field,nib}
}

// Tianyimen. Hand-set profiles of both columns, registered against the
// south elevation detail at https://www.dpm.org.cn/explore/building/236541.html .
// The mark at the crest is a separate physical inset. No image is embedded.
// Co-ordinates preserve the different strokes and off-centre terminals.
function tianyiBrush(){
 const W=1551,H=1746
 const {field,nib}=penSurface(W,H,344,599,5)
 // 天. Long lower crossbar turns into the sweeping left leg. The upper
 // stroke has an ascending right tip, with a small nick at the join.
 nib([[378.8,643.2],[395.8,640.8,412.6,640.3],[418.2,636.9],[424.3,642.3,425.5,649.2],[422.8,653.1,416.5,653.2],[403.6,652.2,396.8,655.7],[386.3,658.4]])
 nib([[389,654.8],[399.9,655.9,409.8,664.6],[406.7,672],[410,682.4,404.1,696.1],[398.7,705.4,384.3,715.7],[371,726.7,354.3,723.6],[374.3,714.4,383.6,701.2],[396.8,680,389,654.8]])
 nib([[374.5,669.6],[386.6,666.5,414.1,664.2],[420.1,663.2],[427.1,668.4,427.3,674],[426.1,679.4],[409.2,678.1,391.4,683.1],[383.9,683.6],[380,681.7]])
 nib([[398.1,689.7],[407.3,684.2],[412.2,694.4,426.1,704.2],[444.8,719.5,454.3,724.8],[440.6,728.1,429.3,729.9],[422.7,728,413,715.2],[406.8,707.7,398.1,694.8]])
 // 一. Broad swell, then a tapered return at the thumb of the brush.
 nib([[364.8,780.7],[383.7,777.5,405,775.9],[423.8,773.6,435.7,772.8],[442.1,773.4,447.5,784.7],[446,792,437.6,790.9],[422.1,787.2,402.4,788.1],[384,789.5,374,795]])
 // 門. Independently set stiles and four open counters.
 nib([[368.8,844.6],[384.1,841.6,392.2,837.6],[399.8,840.4,403,845.5],[401.3,860.1,401,875.5],[389.5,877.2,382.9,881.5],[378.7,903.2,376.2,925.1],[374.4,930.8,371.6,928.6],[365.5,926.1,362.3,920.4],[367.5,904.4,369.5,885.3],[371.4,862.1,368.8,844.6]])
 nib([[380,854.9],[388.1,852.3],[387.2,857.9],[381.2,861.2]],true)
 nib([[381.1,869.1],[388.5,865.4],[388.2,870.4],[381.8,875.2]],true)
 nib([[410.5,842.1],[429.2,838.3,438,834.7],[442.7,836.4,445.7,842.1],[444.4,870.7,446.6,909.7],[448.1,929.5,446.3,934.5],[441.5,940.8,431.2,931.6],[432.5,903,431.9,873.7],[419.4,875.7,413.2,875.3],[411.4,866.3]])
 nib([[423.6,847.5],[431.3,846.5],[431.2,852.6],[424.3,853.6]],true)
 nib([[424.1,861.6],[431.9,860.9],[431.8,867.4],[424.4,867.3]],true)
 // Right column. Front contours only. No invented translation or
 // missing seal-script strokes are inferred from compressed pixels.
 nib([[549.7,664.4],[565.8,656.5],[562.2,642.3,574.6,632.3],[585.9,627.1],[595.7,636,599.9,649.7],[602.1,660.1,588.6,663.2],[576.4,665.3],[580,672.6,576.3,680.5],[580.4,693.2,578.4,695.4],[581.1,700,580.3,743.9],[565.8,740.6],[567,720.3,566.5,706.2],[556.8,716.3,549,719.9],[542.5,724.3,536.5,717.3],[533.9,711.3,536.8,699.8],[541.7,708,546,707.6],[550.6,708.1,565.9,694],[565.1,682.5],[554.6,696.8],[541.2,689.9],[545,684.1,563.5,671.5]])
 nib([[577,652.4],[575.4,644.7,583.9,641.9],[589.4,647.4,586.5,651],[582,652.3,577,652.4]],true)
 nib([[552.8,733.8],[566.8,725.2],[575.3,741.9],[602,749.6,626,757.3],[642.3,762.3,654,764.2],[637.7,775.3],[622.5,771.3,610,766],[578.6,755.2,554.4,753.1],[563.6,739.8]])
 nib([[578.8,765.4],[590.2,766.1,593.3,776.3],[593.1,784.3,581.3,789.8],[587.3,793.3,585.9,797.1],[599.6,796.4,602.9,810.7],[602.8,820,593,829.4],[578.4,842.4,565.9,834],[582,830.6,589.2,815.7],[591.4,808.6,583.9,808.6],[575,808.1,574.6,822.4],[570.4,819.9],[566.2,822.6],[551.7,816.2],[565,805.6,575,802.7],[568.7,798.6],[555.4,794.7],[572.9,782.6,578.2,774.1],[580.2,771.6,578.8,765.4]])
 nib([[547.2,884.7],[559.5,873,566.7,864.8],[569,857,564.1,852.6],[575.4,852.6,581.1,858.6],[594.5,846.6,604.3,855.4],[611.1,861.2,610.7,879.3],[611.1,892.4,616.3,896.7],[604.7,897.4,600.7,893.9],[596.5,889,596.2,873.2],[595.7,861.3,588.6,865.7],[581.2,870.1,574.9,877.3],[582.3,885.5,575.6,888.5],[583,897.6,580.3,905.1],[633.8,910.2,653.2,912.7],[638.7,926.2],[597.1,920.3,550.8,918.9],[563.5,903.2],[548.6,899.8],[559.2,888.6]])
 nib([[582.7,889.2],[584.7,880.6,592,881.2],[597.6,886.9,595.2,894.7],[587.4,901.1,583.9,894.2]])
 nib([[587.2,890.3],[588.6,885.9,591.8,889.1],[592.7,893.2,588.7,893.3]],true)
 return cast(iso(soften(field,W,H,1.27),W,H),W,H,21,32)
}

// Qin'an. Both tablets use the same quadratic pen and winding test.
function qinanBrush(){
 const W=921,H=1161
 const {field,nib}=penSurface(W,H,30,27,2)
 // 欽. The left component is narrower and set slightly lower.
 nib([[63,159],[105,101,118,65],[144,73,146,91],[161,97],[160,117],[131,105],[90,150,63,159]])
 nib([[94,129],[120,113,134,114],[155,119,142,135],[117,140,107,147]])
 nib([[111,140],[129,128],[144,140,134,207],[113,212]])
 nib([[84,166],[106,149,140,141],[157,141,155,157],[150,165,140,163],[102,181]])
 nib([[90,179],[110,171,109,199],[105,212],[87,202,87,191]])
 nib([[143,161],[164,164,158,178],[147,195],[137,197]])
 nib([[71,217],[133,191,156,196],[163,208],[150,218],[118,217,89,232]])
 nib([[166,49],[184,54,195,71],[182,113,148,140],[158,102]])
 nib([[153,106],[186,104,210,87],[230,90,233,117],[232,124,217,125],[190,132],[198,118],[161,133]])
 nib([[169,125],[182,126,195,139],[191,177,161,217],[144,230,131,231],[171,185,169,125]])
 nib([[188,157],[208,194,258,224],[217,232],[204,226,177,182]])
 // 安. The long flat sweep and the turn below it have separate exits.
 nib([[138,239],[151,235,171,242],[180,245,173,269],[139,274]])
 nib([[113,268],[136,267,133,290],[124,334,102,297]])
 nib([[124,278],[155,264,199,256],[224,273,219,287],[216,297,206,294],[192,289,170,297],[181,279],[130,292]])
 nib([[141,282],[161,280,171,296],[147,363],[134,383,122,377],[119,371,127,357],[145,315,141,282]])
 nib([[79,341],[106,329,214,312],[234,308,238,329],[236,349,214,343],[162,333,103,363],[83,357,79,341]])
 nib([[171,299],[191,300,196,312],[185,368,157,391],[119,416,95,409],[159,373,171,299]])
 nib([[130,361],[167,364,204,377],[222,386,213,404],[207,415,188,401],[153,379,125,377]])
 // 殿. Leave real counters at the top and below the joint of the fork.
 nib([[97,446],[115,443,140,429],[167,438,157,458],[146,483],[132,479],[135,455],[113,468]])
 nib([[104,456],[121,451,121,469],[113,552,69,575],[96,515,104,456]])
 nib([[107,475],[133,466,148,467],[158,470,154,482],[111,495]])
 nib([[101,499],[133,490,163,495],[175,499,164,511],[100,524]])
 nib([[117,494],[139,493,132,531],[117,534]])
 nib([[135,482],[151,478,154,492],[154,531],[140,533]])
 nib([[93,540],[142,524,161,522],[174,524,174,540],[123,548,106,559],[88,557]])
 nib([[122,543],[141,543,139,560],[119,582,100,585]])
 nib([[141,543],[161,540,168,557],[163,572,155,570]])
 nib([[155,438],[173,426,200,424],[219,419,213,438],[204,466],[226,466],[239,465,237,483],[232,494,194,485],[182,483,187,450],[155,454]])
 nib([[161,439],[182,447,182,464],[173,490,152,495],[168,466,161,439]])
 nib([[151,503],[202,490,216,490],[237,499,224,520],[195,583,135,591],[180,565,201,513],[163,521]])
 nib([[163,512],[172,510],[194,550,262,582],[226,590],[214,595,186,553]])
 // The right column is a graphical study. Preserve the small separated
 // dot and the notch under the loop rather than guessing a modern typeface.
 nib([[298,90],[330,45,364,68],[385,83,382,104],[374,115,345,117],[323,133,319,139],[294,126],[311,105,358,97],[365,90,341,80],[332,79,324,98]])
 nib([[332,113],[349,104,354,123],[354,157],[334,158]])
 nib([[311,162],[334,135,352,148],[442,181,470,187],[443,207],[352,163,311,162]])
 nib([[346,205],[369,203,373,223],[370,235,350,241],[362,250,355,263],[373,289,337,299],[337,283],[311,269],[335,255],[310,247],[347,225,346,205]])
 nib([[312,302],[332,276,353,287],[449,316,475,318],[447,339],[354,302,312,302]])
 nib([[351,391],[334,365,363,344],[383,332,400,353],[417,373,407,391],[398,402,368,402],[358,415],[326,404]])
 nib([[366,375],[377,352,387,375],[380,383,369,382]],true)
 nib([[349,399],[374,397,373,419],[373,527],[359,540],[332,522],[354,507],[353,440],[335,452],[310,441],[328,422,351,416]])
 nib([[386,402],[409,418,397,428],[380,435,379,418]])
 nib([[300,461],[310,482,331,460],[353,445],[363,459],[333,481],[313,500,303,490],[297,482,300,461]])
 nib([[330,550],[348,523,374,534],[469,563,488,560],[456,583],[385,557,330,550]])
 return cast(iso(soften(field,W,H,1.548),W,H),W,H,18)
}

function finalize(){
 const set=(i,...parts)=>glyphs.set(i,parts.flat())
 set(10,qinanBrush())
 set(20,
   sample(33,0,0,.301,.687,.102,.016,.162,.626),
   trace(gong,.103,.691,.149,.298),
   sample(33,.3,0,.7,.67,.375,.015,.545,.625),
   trace(palaceEnd.map(line=>line.map(([x,y,r])=>[x,(y-200)*3,(r??4)*1.39])),.347,.783,.265,.194),trace(mongolEnd,.757,.782,.157,.209))
 set(32,tianyiBrush())
 // Yangxingmen. The golden seal, the two columns and their spacing
 // are visible in the courtyard panorama. Preserve the 養性 outlines
 // from the hall above the same court, and use the 門 from Yangxinmen.
 // No panorama pixels are used. The end of the right column is a study.
 set(50,sample(34,0,0,.485,.667,.086,.066,.336,.579),
   sample(41,0,.67,.495,.33,.105,.699,.264,.253),
   sample(34,.5,0,.5,.66,.591,.073,.273,.544),
   sample(41,.512,.716,.488,.284,.669,.664,.236,.286))

}

// The three characters are centred on a tall, largely empty indigo field.
// The four south-side panorama links are in viewsources.js. The small
// glyphs are pen studies after the surviving silhouettes. No panorama
// pixels or system font glyphs are used to fill uncertain strokes.
function sideBrush(id){
 const K=7,W=136*K,H=194*K
 const {field,nib}=penSurface(W,H,0,0,K)
 const v=(id-65)%2,back=id>66,shift=[-.32,.277,-.57,.21][id-65]
 function put(y,paths,scale=1,dx=0){
   for(const points of paths)nib(points.map(row=>row.map((r,i)=>i%2?y+(r-50)*scale:68+(r-50)*scale+dx+shift)))
 }
 // 中
 if(!back)put(46,[
   [[9,24],[17,25,23,30],[24,49,27,60],[27,70,21,70],[16,65,16,61],[15,44,11,31]],
   [[20,28],[42,26,67,22],[76,17,80,20],[95,27,91,32],[87,36,82,55],[87,62,81,64],[70,63,69,60],[77,32],[78,28,72,29],[37,32],[24,35]],
   [[22,58],[46,56,72,51],[80,50],[83,58],[24,64]],
   [[39,6],[45,3,55,7],[62,9,60,14],[56,18,55,38],[55,87,50,99],[45,95,45,79],[45,65,46,40],[47,13,39,6]]
 ],.347)
 // 後
 else put(47,[
   [[25,7],[31,6,37,12],[41,16,35,19],[22,29,4,35],[20,21,25,7]],
   [[21,33],[27,29,35,34],[39,38,30,43],[17,56,1,61],[14,49,21,33]],
   [[21,49],[25,47,30,49],[31,65,27,90],[24,99,19,93],[16,89,18,78],[21,69,21,49]],
   [[56,4],[65,5,67,11],[62,15,48,28],[57,30,61,31],[56,39],[39,39],[33,34,38,28],[46,29,56,4]],
   [[71,17],[76,18,81,24],[82,27,77,29],[61,38,51,49],[77,45],[78,51],[52,56,40,60],[34,59,34,52],[45,48,60,35],[71,23]],
   [[72,34],[92,41,91,53],[89,61,83,57],[77,43,72,34]],
   [[45,54],[54,54,57,59],[48,74,29,80],[45,62,45,54]],
   [[51,61],[69,60,72,56],[76,55,82,62],[81,65,76,67],[63,90,29,96],[51,87,66,66],[49,68]],
   [[43,68],[64,82,98,84],[92,93,81,96],[66,94,44,74]]
 ],.355)
 // 左
 if(!v)put(97,[
   [[10,26],[21,31,69,20],[78,16,86,22],[97,30,83,31],[59,29,22,38],[13,38,10,26]],
   [[37,7],[42,2,53,8],[61,11,55,18],[49,34,42,45],[22,75,0,78],[31,51,39,20],[40,11,37,7]],
   [[39,50],[53,50,68,44],[78,42,83,49],[87,54,69,54],[55,54,45,58],[39,56]],
   [[51,55],[61,51,66,57],[64,65,62,80],[52,82],[54,61]],
   [[23,84],[41,83,74,78],[84,73,91,78],[102,86,91,89],[63,86,37,93],[28,94,23,84]]
 ],.349)
 // 右
 else put(98,[
   [[8,26],[21,29,72,22],[81,18,88,22],[96,28,91,33],[66,30,19,37],[11,36,8,26]],
   [[39,4],[53,3,57,13],[50,20,47,35],[35,68,3,79],[29,53,37,27],[43,11,39,4]],
   [[33,55],[39,53,45,58],[45,73,46,86],[46,97,39,95],[34,93,34,77]],
   [[42,55],[58,54,67,49],[72,45,82,52],[87,55,84,59],[79,67,75,85],[74,93,67,94],[62,90,64,85],[69,58,67,57],[47,62],[42,61]],
   [[43,85],[56,83,70,81],[71,90],[42,91]]
 ],.356)
 // 門, with separately pierced counters and a hooked ending
 put(152,[
   [[10,12],[16,10,24,14],[24,56,22,83],[21,98,15,96],[8,87,11,77],[14,44,11,17]],
   [[21,14],[29,13,36,10],[43,6,48,13],[49,16,47,18],[47,49,45,56],[42,61,36,54],[37,18,35,17],[20,21]],
   [[20,31],[32,27,42,29],[43,36],[18,37]],
   [[20,48],[34,45,42,47],[41,53],[19,55]],
   [[53,11],[59,11,64,15],[64,38,62,51],[60,60,55,54],[52,49,54,39]],
   [[60,14],[69,13,76,10],[80,5,90,11],[96,16,91,22],[91,50,91,81],[91,95,82,99],[76,92,65,85],[78,87,79,82],[79,57,79,20],[79,16,74,17],[59,21]],
   [[60,31],[69,27,81,28],[83,34],[60,37]],
   [[60,47],[68,44,81,45],[81,52],[59,54]]
 ],.358,v?-.076:.291)
 return cast(iso(soften(field,W,H,1.47),W,H),W,H,17,id)
}
async function proof(list){
 const count=5,cell=236,W=cell*count,H=Math.ceil(list.length/count)*cell
 const proofs=[]
 for(let [n,[id,parts]] of list.entries()){
   const l=n%count*cell,t=floor(n/count)*cell
   const wide=id===48||id===64||id>=35&&id<=43&&id!==41
   const w=wide?222:153,h=wide?72:201
   const x=l+(cell-w)/2,y=t+(cell-h)/2
   const path=parts.map(({count,xy})=>{
     let j=0,d=''
     for(let i of count){
       for(let k=0;k<i;k++)d+=(k?'L':'M')+xy[j++]+' '+xy[j++]+' '
       d+='Z '
     }
     return d
   }).join(' ')
   proofs.push('<text x="'+(l+8)+'" y="'+(t+22)+'" font-size="16" fill="#a29a8c">'+id+'</text><g transform="translate('+x+' '+y+') scale('+w/65535+' '+h/65535+')"><rect width="65535" height="65535" fill="#162d57"/><path d="'+path+'" fill-rule="evenodd" fill="#f3d395"/></g>')
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><rect width="100%" height="100%" fill="#202120"/>'+proofs.join('')+'</svg>'
 await sharp(Buffer.from(svg)).jpeg({quality:93}).toFile(process.env.PROOF)
}
mkdirSync(dest,{recursive:true})
// Rebuild only the Qin'an and Tianyimen tablets against an existing, already validated
// book. This permits a standalone adjustment without the large photo archive.
if(process.env.QINAN_ONLY){
 const b=readFileSync(process.env.QINAN_ONLY)
 let z=4
 const u=()=>{z+=2;return b.readUInt16LE(z-2)}
 if(b.readUInt16LE(0)!==0x4a5a||b.readUInt16LE(2)!==1)throw Error('letter book')
 for(let i=u();i>0;i--){
   const key=u(),n=u(),set=[]
   for(let j=0;j<n;j++){
     const nr=u(),nf=u(),count=Array.from({length:nr},u)
     const xy=Array.from({length:count.reduce((a,b)=>a+b,0)*2},u)
     const caps=Array.from({length:nf},u)
     set.push({count,xy,caps})
   }
   glyphs.set(key,set)
 }
 if(z!==b.length||!glyphs.has(10))throw Error('incomplete book')
 glyphs.set(10,qinanBrush())
 glyphs.set(32,tianyiBrush())
}else for(const entry of panels){
 if(revised.has(entry[0]))continue
 const {field,W,H}=await extract(entry),id=entry[0]
 const data=cast(iso(field,W,H),W,H,entry[8],id)
 glyphs.set(id,data)
 console.log(id,data.length,data.reduce((n,a)=>n+a.xy.length/2,0))
}
if(!process.env.QINAN_ONLY)finalize()
for(let id=65;id<=68;id++)glyphs.set(id,sideBrush(id))
overlayTitles(glyphs)
const list=[...glyphs].sort((a,b)=>a[0]-b[0])
if(process.env.PROOF)await proof(list)
const out=encode(list)
writeFileSync(join(dest,'calligraphy.bin'),out)
console.log('Tablets',list.length,'bytes',out.byteLength)
