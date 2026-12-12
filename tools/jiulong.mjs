// 九龙壁 | UV registration, artist-defined relief profiles and LOD textures.
// The photographed colour source and derivative wall maps are CC BY-SA 4.0.
// Francesco Bini, Città proibita, pannello dei nove draghi, 1771-1772, nos. 02–10.
// See CREDITS.html for source links. No claim is made to measured depth.
// From the project root, with sharp@0.34.5 installed, run
//   node tools/jiulong.mjs ./reference-folder ./dist/assets
// The optional source folder stores the nine unmodified Wikimedia JPEGs
// as c99-9.jpg through c99-17.jpg. Missing files use the URLs below.
import sharp from 'sharp'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const root=process.argv[2]||'reference-folder',dest=process.argv[3]||'dist/assets'
const sources=[
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_02.jpg/1920px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_02.jpg",
    "hash": "183e675ca848a1cfee25bcc0e1002c45291c3d4cd1951fe6a1e5bb9797181ef5"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_03.jpg/1920px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_03.jpg",
    "hash": "77acfc0bf221ddbcca6a5e0bc32e4023584264909e891487e34c121555bdf987"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_04.jpg/1920px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_04.jpg",
    "hash": "4b06c3a29b3a272e3d23b4fc32abd0de70349c02b85e88c5e3acd3e8c5331c16"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_05.jpg/1280px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_05.jpg",
    "hash": "5fe9fec268b7f83d4afc4efa81f212bb8d8f18166d4cc6401b411690e56c22dd"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_06.jpg/1280px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_06.jpg",
    "hash": "2977d72ddbd6c9c9e78bf5825c537876e17d13e06c78e96fe20f0bd729bf44a0"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_07.jpg/1280px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_07.jpg",
    "hash": "94f4cbb69b6fd89286ad6f175727604c66215277800c1d646124f2bcdead7789"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_08.jpg/1280px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_08.jpg",
    "hash": "103a44dd1957e2d3fcabe11eb3fa2e2ace0411a1bdfa22ef48b7f0f2f5bf5fa7"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_09.jpg/1920px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_09.jpg",
    "hash": "15bb51c5672b15db6f4645b8ad082ae894734d1a397f4e0a24c4b22c6d04c255"
  },
  {
    "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_10.jpg/1920px-Citt%C3%A0_proibita,_pannello_dei_nove_draghi,_1771-1772,_10.jpg",
    "hash": "b1fd907f5223ecbbe9ad6953a06a5c56e614ccb2f057f28d04f0bee53b57cb6c"
  }
]
await mkdir(root,{recursive:true})
await mkdir(dest,{recursive:true})
const shots=[]
for(const [i,{url,hash}] of sources.entries()){
 const path=join(root,'c99-'+(i+9)+'.jpg')
 let file=await readFile(path).catch(()=>null)
 if(!file){
  const res=await fetch(url,{headers:{'User-Agent':'ZijinchengArchitecture/1.0 (github.com/Rocktor/zijincheng-3d)'}})
  if(!res.ok)throw Error(url+' '+res.status)
  file=Buffer.from(await res.arrayBuffer())
  await writeFile(path,file)
 }
 if(createHash('sha256').update(file).digest('hex')!==hash)throw Error('Reference changed: '+url+'. Check resolution and landmark registration.')
 const {data:p,info:{width:w,height:h}}=await sharp(file).removeAlpha().raw().toBuffer({resolveWithObject:true})
 shots.push({w,h,p})
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const sq=x=>x*x
// Project each exposed course separately. Keep the join away from the
// high points of the relief, especially the projecting faces.
const joints=[
 [96,308,526,745,964,1171],
 [119,364,611,868,1132,1379],
 [95,364,644,930,1209,1478],
 [67,238,420,607,798,980],
 [75,254,454,654,856,1052],
 [61,222,399,576,754,926],
 [60,220,393,569,748,927],
 [94,318,575,840,1116,1393],
 [119,366,623,876,1137,1396]]
const ypos=(r,v)=>{
 const t=Math.min(4.999,Math.max(0,v*5)),k=t|0
 return r[k]+(r[k+1]-r[k])*(t-k)
}
const left=[
 [150,146,145,145,145,145],
 [262,258,245,236,234,222],
 [48,44,40,38,39,43],
 [30,25,22,21,27,27],
 [34,36,47,50,53,58],
 [35,34,34,33,32,31],
 [144,148,151,159,165,167],
 [82,80,80,84,87,91],
 [79,81,89,91,90,99]]
const right=[
 [1757,1753,1754,1767,1782,1807],
 [1844,1845,1836,1828,1824,1830],
 [1863,1867,1863,1866,1886,1882],
 [1243,1244,1242,1242,1240,1236],
 [1244,1241,1243,1241,1242,1240],
 [1121,1123,1128,1135,1155,1162],
 [1233,1236,1237,1235,1230,1224],
 [1809,1816,1814,1818,1820,1818],
 [1774,1777,1782,1780,1778,1779]]
function pixel({w,h,p},x,y,off){
  x=clamp(x,0,w-1.01);y=clamp(y,0,h-1.01)
  const X=x|0,Y=y|0,a=3*(Y*w+X)+off,b=a+3*w
  return mix(mix(p[a],p[a+3],x-X),mix(p[b],p[b+3],x-X),y-Y)
}
const ranges=[1.025,1.051,1.018,.921,1.05,.965,.919,1.019,.97]
function chroma(i,x,y,target,j){
 let f=shots[i],r=pixel(f,x,y,0),g=pixel(f,x,y,1),b=pixel(f,x,y,2)
 let v=(r*.259+g*.618+b*.123),patina=.93+.092*smooth(29,100,v)
 const mid=v*ranges[i],L=7+mid*.903-15*smooth(207,250,mid)
 const lift=1+.08*smooth(0,50,Math.max(r,g,b)-Math.min(r,g,b))
 const t=patina*ranges[i]*lift
 target[j]=clamp(Math.round((L+(r-v)*t)*1.01),3,226)
 target[j+1]=clamp(Math.round((L+(g-v)*t)*.988),4,224)
 target[j+2]=clamp(Math.round((L+(b-v)*t)*.97),3,223)
}

const size=896,gutter=6,cells=3*size
const atlas=Buffer.alloc(cells*cells*3)
const where=(i,x,y)=>3*((Math.floor(i/3)*size+y)*cells+(i%3)*size+x)
for(let i=0;i<9;i++){
 for(let y=0;y<size;y++){
  let v=(y-gutter+.5)/(size-2*gutter),y0=ypos(joints[i],v)
  let a=ypos(left[i],v),b=ypos(right[i],v)
  for(let x=0;x<size;x++){
   const u=(x-gutter+.5)/(size-2*gutter)
   const X=mix(a,b,clamp(u))
   let Y=y0
   chroma(i,X,Y,atlas,where(i,x,y))
  }
 }
}
const tex=sharp(atlas,{raw:{width:cells,height:cells,channels:3}})
await tex.clone().webp({quality:83,effort:5,smartSubsample:true}).toFile(join(dest,'jiulong.webp'))

// Screen-space landmarks on the nine individual casts. Ribbons are
// in source pixels, heights in mm measured from the blue ceramic bed.
// The white-crested waves are lower than the feet, the face projects
// from the neck, and the paws reach over the body at the crossings.
const profiles=[
 [ // Arched golden dragon, raised forefoot and extended hind leg
 [114, 966,292,87,810,217,71,732,260,63,727,359,56,789,481,55,988,539,71,1167,615,76,1244,763,80,1164,895,74,1015,904,58,880,833,59,722,926,58,613,883,46,607,700,39,547,641,38,469,612,34,436,452,31,493,365,12],
 [93, 981,555,53,862,657,44,747,688,37,698,627,73],
 [110, 1174,639,56,1307,687,43,1446,639,40,1487,575,72],
 [91, 737,884,47,613,849,40,474,879,45,416,958,66],
 [99, 901,898,46,846,980,41,955,1011,37,1051,1022,64],
 [126, 838,324,82,945,360,116,1056,396,124,1128,437,107],
 [151, 954,330,85,1036,377,104,1154,409,72,1201,422,58],
 [128, 1033,462,63,1103,531,50,1168,524,45],
 [187, 1069,382,58,1091,387,52],
 [199, 1173,415,49,1198,418,42],
 [88, 897,139,16,975,234,28,1051,307,31],
 [76, 1603,361,43,1605,361,42]
 ],
 [ // Purple, facing left
 [112, 691,648,97,877,537,73,992,586,68,1010,699,57,910,793,56,753,864,52,750,1034,63,838,1143,70,1024,1147,66,1133,1071,63,1157,873,63,1309,788,48,1332,615,54,1251,464,56,1304,296,61,1231,263,56,1093,314,48,964,236,45,828,282,37,683,256,39],
 [113, 1260,532,47,1164,425,47,990,363,39,914,425,67],
 [97, 1323,630,42,1478,578,44,1555,597,50,1603,717,77],
 [119, 762,1074,54,658,1109,48,545,1046,44,448,930,71],
 [95, 1134,1103,52,1266,1025,47,1363,1071,56,1424,1189,77],
 [124, 807,602,116,682,655,128,617,691,113,548,619,70],
 [163, 776,625,82,675,614,83,568,614,56,522,576,35],
 [184, 670,596,60,646,591,44],
 [131, 704,686,82,635,770,72,561,782,46],
 [92, 743,564,30,812,458,23,884,482,24]
 ],
 [ // White ascending dragon
 [121, 954,395,93,766,389,69,690,489,67,749,607,70,966,653,80,1006,781,81,897,851,94,633,818,86,505,862,74,586,994,82,821,1048,78,1036,1171,71,1190,1106,78,1280,869,62,1422,866,53,1522,805,32,1551,620,27],
 [109, 749,804,63,519,682,69,386,708,52,331,814,84],
 [113, 995,813,59,1107,845,60,1210,745,61,1280,615,88],
 [107, 906,1129,75,773,1239,57,624,1231,53,543,1269,83],
 [105, 1174,1188,73,1374,1137,63,1489,1165,47,1532,1245,83],
 [126, 843,448,76,951,432,126,1057,422,151,1157,438,93],
 [151, 1016,413,119,1110,378,83,1204,399,68],
 [192, 1049,394,57,1087,377,43],
 [191, 1177,407,64,1196,404,53],
 [137, 946,506,71,1059,557,48,1137,579,38],
 [92, 961,382,32,853,320,25,735,292,21],
 [73, 1501,354,57,1510,354,57]
 ],
 [ // Downward blue dragon, left of the central cliff
 [122, 737,438,81,878,457,54,940,505,49,903,569,55,808,623,44,749,699,52,634,793,54,536,798,44,484,733,59,438,606,41,348,566,47,367,404,54,492,353,57,640,302,49,567,221,48,497,184,45,514,140,49,598,150,62,757,227,42,818,202,41,922,159,36,992,207,24],
 [109, 626,309,39,716,302,38,759,334,55,819,322,47,774,235,58],
 [99, 504,345,41,392,325,39,318,350,39,239,379,34,235,452,57],
 [105, 491,769,45,384,734,32,314,786,65],
 [102, 775,715,47,864,805,39,950,770,31,1001,709,54],
 [131, 736,451,86,672,477,97,610,460,70,563,425,55],
 [161, 725,414,65,666,426,59,600,442,46,566,403,31],
 [191, 669,433,41,682,430,48],
 [139, 693,484,57,625,533,35,542,538,36],
 [98, 741,433,21,839,461,16,927,471,17],
 [72, 230,232,35,229,233,33]
 ],
 [ // Face-on imperial dragon, topknot, horns, snout and jaws
 [114, 629,258,72,641,179,47,592,166,44,566,207,43,581,344,46,476,374,49,358,368,50,301,422,45,339,533,48,429,560,40,518,470,55,651,372,58,785,341,69,925,357,73,1035,429,65,1054,580,64,992,670,56,913,721,51,785,717,64,670,792,60,580,834,47,505,812,43,467,717,44,419,693,37,333,742,32,260,678,23,197,638,20],
 [108, 457,359,57,378,282,39,285,290,42,338,228,43,449,176,57],
 [119, 918,365,55,978,296,43,966,216,44,889,195,60],
 [95, 583,822,43,480,777,39,387,812,51,369,841,43],
 [96, 805,738,46,865,837,46,989,792,43,1050,723,60],
 [138, 618,257,101,637,328,129,638,396,107],
 [149, 510,323,58,585,328,76,684,327,73,751,289,49],
 [167, 626,229,51,631,333,77,641,402,77],
 [192, 593,322,46,590,329,38],
 [192, 656,321,45,661,323,38],
 [200, 621,381,47,646,381,46],
 [166, 578,445,31,636,445,43,681,435,34],
 [108, 592,303,25,551,217,19,531,162,14],
 [110, 680,312,25,699,221,22,727,158,13],
 [87, 639,658,48,641,659,45]
 ],
 [ // Right-hand blue descending dragon
 [117, 547,476,74,698,518,48,671,571,53,610,602,49,593,670,59,648,738,49,763,783,47,839,743,61,868,675,52,821,564,45,791,425,58,875,330,50,886,210,56,816,143,52,730,139,47,623,267,53,521,283,47,502,164,44,434,146,45,339,213,42,239,165,25],
 [114, 547,295,47,441,275,39,418,337,55],
 [104, 833,314,37,943,327,38,971,270,32,973,203,53],
 [103, 654,722,46,512,749,40,379,749,42,352,701,52],
 [97, 845,736,55,927,734,39,1003,787,33,1017,835,47],
 [134, 649,510,77,520,502,108,453,469,65],
 [167, 544,486,66,444,451,53,412,429,34],
 [191, 500,445,41,488,452,36],
 [133, 542,540,45,476,583,48,414,580,31],
 [91, 507,432,28,598,493,19,734,524,13],
 [79, 260,381,34,260,383,28]
 ],
 [ // White eastern ascent
 [123, 679,278,54,541,268,44,494,336,47,572,412,44,585,517,53,506,547,47,385,529,49,393,647,49,484,651,47,568,620,52,654,667,54,743,655,53,771,568,47,836,550,52,884,623,57,969,654,42,1037,595,33,1120,635,20],
 [103, 421,533,47,361,565,36,304,598,44,295,651,35],
 [98, 582,506,46,715,515,40,797,458,37,816,417,60],
 [110, 637,661,48,605,729,35,518,792,47],
 [97, 792,668,48,855,683,41,891,767,52],
 [131, 651,319,77,720,318,92,785,344,63],
 [168, 713,291,65,799,333,39,822,312,33],
 [188, 701,309,44,724,296,37],
 [129, 694,358,43,758,394,39,784,403,32],
 [87, 692,286,24,606,248,18,539,232,13],
 [86, 1136,405,31,1133,406,29]
 ],
 [ // Purple dragon, looking up
 [116, 865,519,96,1038,604,74,1031,760,68,870,851,77,837,979,62,922,1064,58,1088,1053,64,1225,1007,76,1197,760,74,1293,678,60,1448,630,61,1431,506,45,1256,435,59,1243,322,55,1312,287,55,1438,340,55,1500,312,51,1557,212,32,1685,181,23],
 [103, 1280,446,58,1171,408,44,1073,334,45,984,323,67],
 [109, 1464,526,58,1551,492,45,1624,433,66,1623,360,68],
 [102, 857,960,62,725,990,61,631,943,63,463,832,76],
 [100, 1211,993,65,1284,932,46,1386,875,43,1496,962,77,1495,1034,67],
 [137, 943,551,111,839,556,133,733,514,88],
 [161, 902,507,90,762,512,64,693,454,41],
 [191, 817,481,60,800,481,61],
 [136, 870,596,62,775,655,59,694,668,47],
 [111, 899,490,32,1029,540,29,1146,615,25],
 [86, 205,428,48,207,425,46]
 ],
 [ // Arched back, right end
 [117, 757,458,89,948,382,78,1131,410,79,1233,514,58,1183,626,64,1004,628,62,911,702,70,973,791,71,1158,823,71,1210,944,67,1133,1019,79,938,1027,73,770,1108,65,716,1018,58,633,979,60,459,1023,50,365,949,46,247,917,41,226,822,38,214,774,23],
 [111, 930,794,65,805,750,56,691,834,48,594,801,58,479,684,69],
 [108, 985,768,60,1166,697,47,1272,689,42,1365,713,62,1423,742,71],
 [113, 705,1101,61,540,1061,42,442,1096,52,411,1161,58],
 [106, 967,1037,59,1025,1118,52,983,1187,55,1155,1236,44,1212,1211,68],
 [135, 766,460,120,685,482,128,550,443,89],
 [161, 737,454,95,604,461,76,521,414,58],
 [197, 668,421,55,636,428,51],
 [135, 682,531,62,591,626,43,542,666,52],
 [97, 727,427,35,844,335,23,945,267,16],
 [88, 219,428,49,222,420,44]
 ]]


// Variable-radius, C1-interpolated profiles. At a crossing the envelope
// is taken before small moulding ridges and glaze microrelief are added.
function fields(i){
 const {w,h}=shots[i],k=384/h,W=Math.ceil(k*w),H=384
 const z=new Float32Array(H*W)
 function dab(x,y,r,peak){
  x*=k;y*=k;r*=k*1.175
  const a=clamp(Math.floor(x-r),0,W-1),b=clamp(Math.ceil(x+r),0,W-1)
  const c=clamp(Math.floor(y-r),0,H-1),d=clamp(Math.ceil(y+r),0,H-1)
  for(let Y=c;Y<=d;Y++)for(let X=a;X<=b;X++){
   const f=1-(sq(x-X)+sq(y-Y))/(r*r)
   if(f>0){
    let j=W*Y+X
    z[j]=Math.max(z[j],peak*Math.pow(f,.65))
   }
  }
 }
 for(const [lift,...points] of profiles[i]){
   const curr=[]
   for(let t=0;t<points.length;t+=3)curr.push(points.slice(t,t+3))
   for(let j=1;j<curr.length;j++){
    const a=curr[j-2]||curr[0],b=curr[j-1],c=curr[j],d=curr[j+1]||c
    const steps=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*k*.72)+2
    for(let t=0;t<=steps;t++){
     const u=t/steps
     const vals=b.map((v,q)=>v+.5*u*(c[q]-a[q]+u*(2*a[q]-5*v+4*c[q]-d[q]+u*(3*(v-c[q])+d[q]-a[q]))))
     dab(...vals,lift)
    }
   }
 }
 return (x,y)=>{
  x=clamp(x*k,0,W-1.01);y=clamp(y*k,0,H-1.01)
  const dx=x%1,dy=y%1,j=(y|0)*W+(x|0)
  return mix(mix(z[j],z[j+1],dx),mix(z[j+W],z[j+W+1],dx),dy)
 }
}
const mini=256
const mm=new Float32Array(9*mini*mini)
const idx=(i,x,y)=>(i*mini*mini+x+y*mini)
const small=await tex.clone().resize(3*mini,3*mini,{kernel:'lanczos3'}).raw().toBuffer()
const out=Buffer.alloc(mini*mini*9*4)
const aux=(i,x,y)=>((Math.floor(i/3)*mini+y)*3*mini+i%3*mini+x)
function el(x,y,a,b,c,d){return 1-smooth(.5,1.02,Math.hypot((x-a)/c,(y-b)/d))}
for(let i=0;i<9;i++){
 const depth=fields(i)
 for(let y=0;y<mini;y++)for(let x=0;x<mini;x++){
  const v=(y+.5)/mini,u=(x+.5)/mini,X=mix(ypos(left[i],v),ypos(right[i],v),u),Y=ypos(joints[i],v)
  const q=where(i,Math.round(gutter+u*(size-2*gutter)),Math.round(gutter+v*(size-2*gutter)))
  const r=atlas[q],g=atlas[q+1],b=atlas[q+2],l=r*.24+g*.66+b*.1
  const sky=smooth(5,58,b-r)*smooth(-8,29,g-r),wave=smooth(0,31,g-r)*smooth(-8,12,g-b)
  const amber=smooth(6,43,r-b),white=smooth(-10,17,r-b)*smooth(116,169,l)
  const mask=(i===2||i===6)?smooth(-23,9,r-b):i===1||i===7?smooth(-13,10,r-g)
    :i===3||i===5?Math.max(smooth(126,82,l)*smooth(-19,3,r-g),amber):smooth(-9,25,r-b)
  const foam=smooth(.49,.68,v)*white
  const leftRock=i===0||i===2||i===4||i===5||i===7
  const rightRock=i===1||i===3||i===4||i===6||i===8
  const rock=Math.max(
    leftRock?el(u,v,.002,.11,.169,.238):0,rightRock?el(u,v,.999,.11,.166,.22):0,
    leftRock?el(u,v,.003,.536,.057,.696):0,rightRock?el(u,v,.991,.56,.048,.609):0,
    leftRock?el(u,v,.02,.848,.149,.15):0,rightRock?el(u,v,.991,.851,.172,.142):0,
    [0,2,5,7].includes(i)?el(u,v,.949,.702,.154,.157):0,
    [1,3,6,8].includes(i)?el(u,v,.04,.705,.12,.17):0)
  const cut=1-smooth(.005,.012,Math.abs(v*5-Math.round(v*5)))
  const bed=5+wave*5+foam*8+smooth(.56,.7,v)*7+(l-105)*.021+amber*8+sky*(3+smooth(137,185,l)*9)
  const cliff=rock*(14+sky*21+smooth(105,38,l)*24)
  const body=depth(X,Y)
  const strength=(.804+mask*.196)*(1-.335*sky-.288*wave)
  const height=Math.max(bed+cliff,body*strength+.24*bed+smooth(36,81,body)*smooth(0,119,l)*3)
  const f=Math.min(smooth(.0,.023,u),smooth(.0,.023,1-u))
  mm[idx(i,x,y)]=clamp(mix(10,height,f)-cut*5,0,200)
 }
}
// Smooth sub-sample noise before quantization. Keep the four free edges of
// each independently culled grid welded even if their resolutions differ.
const cl=n=>clamp(n,0,mini-1)
function z(i,x,y){return mm[idx(i,cl(x),cl(y))]}
for(let i=0;i<9;i++)for(let y=0;y<mini;y++)for(let x=0;x<mini;x++){
 const j=aux(i,x,y)
 for(let c=0;c<3;c++)out[4*j+c]=small[3*j+c]
 let value=z(i,x,y)*4
 for(let d of [-1,1]){
  value+=2*(z(i,x+d,y)+z(i,x,y+d))+z(i,x+d,y+1)+z(i,x+d,y-1)
 }
 value=Math.min(200,value*.0625*1.052)
 out[4*j+3]=Math.round(96+159*value/200)
}
await sharp(out,{raw:{width:mini*3,height:mini*3,channels:4}})
 .webp({quality:81,alphaQuality:100,effort:6}).toFile(join(dest,'jiulong-lod.webp'))

await tex.clone().resize(3*576,3*576).webp({quality:84,effort:5,smartSubsample:true}).toFile(join(dest,'jiulong-compact.webp'))

