// Register the carved surrounds on the plane of each wooden field.
// Reference files from Wikimedia Commons, CC BY-SA 3.0. Jakub Hałun
// and Gisling respectively. Derivative maps under the same licence.
// node tools/frame-art.mjs photos assets   (sharp 0.34.5)
// The measured colour field is left empty. Lettering comes from the
// vector contours. Height is an artistic estimate, not depth from lidar.
import sharp from 'sharp'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const masks={}
const items=[
 [34,'cat70-0','c8fbba87ffb911ba03832285454228e1ae5ce1c78b85ed02e21faa5a0f6c848d',1920,[746,342,1170,306,1185,915,729,928],[307,308,410,536]],
 [19,'cat70-9','76bfd8c9dacdf354c20b0818c0ef8759af855518d7406fdf0c9204b12a2f5358',1727,[552,429,1245,423,1248,1554,524,1508],[283,275,458,657]]
]
const W=1024,H=1248
const clamp=(x,min=0,max=255)=>Math.min(max,Math.max(min,x))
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

for(const [id,name,digest,w,quad,[X,Y,A,B]] of items){
 const bytes=readFileSync(join(process.argv[2],name+'.jpg'))
 if(createHash('sha256').update(bytes).digest('hex')!==digest)throw new Error('Wrong original: '+name)
 const {data,info:{width,height}}=await sharp(bytes).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const warp=homography(quad,width/w),out=Buffer.alloc(W*H*3)
 const sample=(x,y,c)=>data[3*(clamp(y,0,height-1)*width+clamp(x,0,width-1))+c]
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const [U,V]=warp((x-X)/A,(y-Y)/B),i=Math.floor(U),j=Math.floor(V),a=U-i,b=V-j
   for(let c=0;c<3;c++)out[(x+y*W)*3+c]=Math.round(
     (1-b)*((1-a)*sample(i,j,c)+a*sample(i+1,j,c))+b*((1-a)*sample(i,j+1,c)+a*sample(i+1,j+1,c)))
 }

 // Two separate tracings. Omit the red return, which is extruded away
 // from the wall, and the painted field. Leave the heads projecting
 // across the field on the gilt surround. The remaining holes on the
 // grey scroll frame are retained in the low end of the red channel.
 const gold=id===34
 const border=gold?
 [[10,181],[27,162],[75,152],[107,138],[187,130],[249,145],[310,153],[379,128],[424,117],[479,100],[510,114],[565,119],[617,148],[695,164],[790,141],[859,143],[919,163],[966,186],[984,218],[972,261],[940,287],[879,299],[853,296],[859,224],[826,198],[833,260],[826,310],[814,381],[824,451],[838,500],[843,574],[825,637],[818,688],[806,752],[818,808],[819,849],[828,896],[820,970],[811,1039],[797,1074],[775,1084],[751,1071],[743,1031],[732,990],[738,954],[781,942],[784,919],[750,935],[710,938],[671,934],[615,927],[555,931],[496,937],[414,931],[348,927],[286,934],[235,934],[205,925],[207,942],[240,961],[304,958],[296,1008],[282,1051],[264,1077],[235,1085],[201,1079],[174,1043],[166,987],[151,955],[145,886],[154,832],[164,776],[167,735],[159,694],[149,641],[128,592],[125,551],[136,493],[151,460],[165,398],[153,349],[155,313],[138,258],[153,195],[132,214],[115,250],[117,284],[51,259],[24,241],[11,216]]:
 [[4,135],[51,115],[112,108],[176,123],[214,161],[249,126],[270,128],[324,169],[387,141],[417,136],[454,115],[524,110],[584,119],[677,169],[711,181],[742,144],[774,141],[795,172],[876,118],[930,117],[985,145],[1016,179],[1012,217],[980,240],[916,263],[904,237],[908,198],[882,171],[882,248],[898,271],[894,305],[854,335],[872,383],[875,417],[888,446],[904,490],[914,563],[917,640],[906,689],[889,742],[879,804],[862,841],[844,872],[884,905],[885,924],[855,953],[903,1002],[907,1063],[889,1106],[854,1135],[817,1137],[790,1122],[791,1083],[783,1030],[745,1057],[723,1054],[704,1015],[684,1037],[642,1051],[613,1080],[546,1094],[471,1102],[378,1062],[348,1048],[325,1083],[289,1093],[265,1075],[247,1141],[224,1178],[190,1190],[153,1153],[137,1112],[144,1062],[179,999],[147,987],[144,954],[194,917],[168,882],[162,830],[139,790],[132,741],[113,694],[105,629],[119,567],[121,497],[133,472],[141,400],[170,345],[116,301],[112,280],[134,252],[130,171],[110,178],[96,214],[105,251],[47,249],[6,228]]
 const field=gold?[[300,299],[732,299],[732,444],[709,452],[685,477],[699,506],[711,520],[731,508],[731,660],[706,672],[684,702],[698,728],[719,741],[732,730],[732,849],[650,846],[591,807],[546,799],[526,815],[517,848],[462,848],[450,809],[420,795],[374,815],[340,849],[300,849],[300,506],[315,518],[330,499],[323,476],[300,454]]:[[252,259],[773,251],[773,952],[759,957],[522,969],[260,983]]
 const inside=(poly,x,y)=>{
   let flip=false,u=poly.at(-1)
   for(const v of poly){
     if((u[1]>y)!==(v[1]>y)&&x<u[0]+(y-u[1])*(v[0]-u[0])/(v[1]-u[1]))flip=!flip
     u=v
   }
   return flip
 }
 const copy=Buffer.from(out)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=(x+y*W)*3,r=copy[i],g=copy[i+1],b=copy[i+2]
   // The seal itself is used for the raised stamp, never for lettering.
   const stamp=gold&&x>=493&&x<546&&y>=329&&y<380
   const l=.314*r+.587*g+.099*b
   const eye=(x>149&&x<877&&y>269&&y<902||y>925&&y<1086&&x>330&&x<720||y<257&&x>242&&x<765)
   const hole=!gold&&eye&&l<38
   if(hole||!stamp&&(!inside(border,x,y)||inside(field,x,y))){
     out[i]=out[i+1]=out[i+2]=0
     continue
   }
   const t=gold?clamp((l-147)*1.03+159,41,252):clamp((l-122)*.972+144,41,246)
   if(gold){
     const f=clamp((b-78)/158,0,1)
     out[i]=clamp(t*1.236+7)
     out[i+1]=clamp(t*.934+7)
     out[i+2]=clamp(t*.48+31*f)
     if(r>153&&b<97&&r>g*1.67){out[i]=166;out[i+1]=58;out[i+2]=31}
   }else{
     out[i]=clamp(t*1.039)
     out[i+1]=clamp(t*.962)
     out[i+2]=clamp(t*.846)
   }
 }
 const f=join(process.argv[3],gold?'frame-yangxing.webp':'frame-yangxin.webp')
 const info=await sharp(out,{raw:{width:W,height:H,channels:3}}).webp({quality:84,effort:6,smartSubsample:true}).toFile(f)
 // Four light levels per cell keep the silhouette on slow networks.
 const pixels=await sharp(f).resize(64,78,{fit:'fill'}).removeAlpha().raw().toBuffer()
 const bits=Buffer.alloc(64*78/4)
 for(let k=0;k<64*78;k++){
   const g=pixels[k*3+1]
   bits[k>>2]|=(g<59?0:g<104?1:g<154?2:3)<<(2*(k&3))
 }
 masks[id]=bits.toString('base64')
 console.log(id,info.size)
}
writeFileSync(join(process.argv[3],'../framechips.js'),
  '// Generated from the two CC BY-SA 3.0 border maps. See CREDITS.html#frames\nexport const borders='+JSON.stringify(masks)+'\n')



