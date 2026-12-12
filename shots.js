import {positions as dragons,WX,WZ,wallAngle} from './screen.js'
import {outletShot} from './dragon.js'
import {clamp} from './geometry.js'
import {entry} from './atlas.js'
import {exhibits} from './exhibits.js'
import {camera} from './scene.js'
const PI=Math.PI
// Look-at XYZ, yaw, inclination, vertical span, focal length in screen heights,
// depth-of-field radius, and minimum useful horizontal coverage on narrow screens.
const main=[
 [0,14.8,501,-.339,.336,119,1.54,0,160],
 [0,1.32,399.77,-.478,.289,44.8,1.086,0,63],
 [0,10.89,308.4,-.348,.138,54.31,1.824,0,67],
 [0,14.67,97,-.274,.041,67.1,2.335,0,81],
 [0,16.93,25.2,-.425,.267,35.69,1.393,0,42],
 [0,15.88,-31.87,-.451,.361,49.44,1.491,0,66],
 [0,7.43,-122.88,-.338,.181,32.37,1.437,0,45],
 [0,10.32,-219.43,-.196,.156,51.3,1.612,0,63],
 [0,10.47,-263.87,-.683,.462,34.19,1.221,0,38],
 [0,10.14,-294.2,.737,.527,48.23,1.28,0,59],
 [0,4.66,-375.4,.175,.772,114,1.77,0,151],
 [0,13.46,-468.37,PI+.326,.136,59.77,1.69,0,68]
]
const specials={
  0:[
    ['门前',0,16.7,468.52,0,-.077,80,2.427,0,116],
    ['门洞',0,3.29,475.3,.095,-.073,11.81,1.817,1.6,11.8],
    ['雁翅',-51.63,17.53,511,.527,.326,64.5,1.52,0,68]],
  1:[
    ['桥上',0,3.6,396.64,0,-.028,22.87,1.132,0,20.2],
    ['桥拱',.1,.44,399.77,-1.38,.103,18.94,.524,1.09,23.5],
    ['五桥',0,1.7,399.77,0,1.27,64.7,1.9,0,81]],
  2:[
    ['门前',0,11.87,304.8,0,-.128,51.7,1.544,0,60],
    ['铜狮',-26.98,2.39,324.98,.38,-.083,6.93,1.65,2.2,7],
    ['广场',0,8.2,348.46,-.625,.77,172,1.723,0,198]],
  3:[
    ['御道',0,15.43,91.53,0,-.076,71.4,2.519,0,87],
    ['匾额',0,21.55,105.96,.18,-.247,7.36,1.64,1.4,6.9],
    ['脊兽',-28.82,25.91,104.89,-2.023,-.046,6.26,1.91,1.88,8.72],
    ['丹陛',0,9.53,128.9,-.047,.614,48.32,1.49,0,76],
    ...exhibits.map(([name,params])=>[name,...params]),
    ['螭首',24.1,2.408,166.07,-.923,.087,1.06,2.264,1.72,1.26],
    ['列水',24.1,1.812,166.46,-1.195,.044,4.62,1.577,1.2,4.58],
    ['三台',25,4.38,158.45,-.145,.288,17.3,1.782,0,24],
    ['走兽',-29.409,26.291,105.45,-.115,.351,5.23,1.935,.3,4.951],
    ['垂兽',-26.485,27.195,102.075,-1.957,.034,2.31,1.79,1.2,2.55],
    ['大吻',13.67,35.771,89.52,-.248,.041,5.029,2.227,1.35,4.416],
    ['瓦当',-10.91,17.332,110.615,-.643,-.076,.801,2.22,1.17,1.021],
    ['斗栱',-13.19,15.31,107.619,-.139,-.304,4.67,2.113,1.04,4.89],
    ['套兽',-31.5,24.17,107.235,-1.719,-.148,1.895,2.21,1.1,2.12],
    ['彩椽',-11.579,16.641,110.18,-.296,-.631,2.04,2.29,.89,2.01],
    ['御路',0,4.46,163.53,-.129,.552,33.52,1.522,.1,23.77],
    ['石龙',0,1.584,175.02,-.132,1.035,8.65,1.401,.19,5.65],
    ['殿内',0,12.053,87.921,0,-.188,15.745,.84,.04,12.9],
    ['金柱',-4.205,12.291,95.096,.856,-.125,3.652,1.312,.52,2.685],
    ['宝座',0,11.697,85.262,-.052,.122,5.09,.861,.084,6.453],
    ['藻井',0,15.54,85.593,.674,-1.129,6.67,.708,.021,6.47]],
  4:[
    ['殿前',0,16.18,25.18,0,-.161,30.83,1.293,0,37],
    ['宝顶',0,24.34,25.18,-.679,.024,8.48,1.385,2.74,8.2],
    ['三大殿',0,12,36,-.72,.783,180.3,2.11,0,192]],
  5:[
    ['殿前',0,16.91,-33.18,.106,-.171,47.56,.882,0,54.11],
    ['殿后',0,13.63,-49.23,PI+.344,.168,58,1.69,0,68],
    ['三大殿',0,12,38,2.59,.693,189,2.1,0,196]],
  6:[
    ['门前',0,7.37,-126.08,0,-.131,32,1.338,0,42],
    ['宫门',0,4.14,-122.06,-.355,-.124,14.65,1.41,1.13,14.33],
    ['横街',0,5.1,-93.14,-.237,1.161,117,2.21,0,163],
    ['红墙',56.44,3.93,-125.8,.917,-.284,8.47,.99,.65,8.74]],
  7:[
    ['殿前',0,11.63,-226.95,0,-.093,50.39,1.8,0,62.33],
    ['甬路',0,6.8,-186.66,-.49,.449,75,1.368,0,86],
    ['后三宫',0,8,-258,-.521,.842,133,1.783,0,136]],
  8:[
    ['殿前',0,9.93,-264.05,0,-.257,25.44,.814,0,26.57],
    ['宝顶',0,18.48,-264.06,-1.067,.122,8.33,1.433,2.2,9.47],
    ['后三宫',0,8,-258,-.521,.842,133,1.783,0,136]],
  9:[
    ['东次间',5.85,6.515,-287.96,.106,-.112,10.87,1.06,1.63,13.77],
    ['殿后',0,9.6,-298.81,PI-.324,.287,46.04,1.28,0,56.7],
    ['后三宫',0,8,-258,-.521,.842,133,1.783,0,136]],
  10:[
    ['钦安殿',0,8.79,-401.85,-.482,.235,28.35,.946,0,31.96],
    ['万春亭',52.41,6.932,-381.44,.844,.217,23.4,.925,.021,22.26],
    ['堆秀山',29.25,9.3,-420.65,-.574,.535,28.54,1.23,0,32.4],
    ['连理柏',0,3.802,-383.39,-.092,-.246,9.825,.596,.041,6.641]],
  11:[
    ['门前',0,13.84,-468.37,PI,-.119,52.74,1.921,0,65.7],
    ['门额',0,7.953,-481.617,PI+.043,-.106,7.44,2.079,1.25,12.58],
    ['回望',0,6.21,-379.31,PI+.176,.437,119,.878,0,143]]
}
export function views(id){
  if(id===-1)return [['全城'],['正俯视'],['中轴线']]
  if(id===35){
    const colours=['黄龙','紫龙','白龙','蓝龙','正龙','蓝龙','白龙','紫龙','黄龙']
    return [['全壁',WX,3.324,WZ-.24,wallAngle,-.088,11.8,1.693,.03,34.37],
      ['侧看',WX+1.914,3.163,WZ-.251,wallAngle-.982,.089,8.071,2.024,.34,12.7],
      ...dragons.map((x,i)=>[colours[i],WX+Math.cos(wallAngle)*x,2.784,WZ+Math.sin(wallAngle)*x-.374,
        wallAngle+(i-4)*.027,.008,4.432,1.528,.223,3.957])]
  }
  if(id===36)return [['全貌',292.62,5.214,-60.827,.062,.049,18.57,1.16,.1,29.14],
    ['券门',292.62,3.24,-60.691,-.486,-.14,7.68,1.6,.4,9.41],
    ['垂莲',295.28,6.711,-59.201,-.287,-.179,3.38,1.665,.49,3.172],
    ['门楼',287.93,7.436,-60.012,.932,.159,8.39,1.566,.66,11.74]]
  const p=entry(id),{x,z,yaw,w,h}=p
  const wide=Math.max(h*2.18,w*.951)
  const ax=id===19?.635:id>=16&&id<=23?.519:id===28?.358:.233
  const general=[x,h*.451,z,yaw-.391,ax,wide,1.543,0,w*1.24]
  if(id===28)general.splice(0,7,-215,5,476.19,-1.126,.435,76,1.53)
  const high=[x,h*.44,z,yaw+.49,.814,wide*1.54,1.55,0,w*1.772]
  const face=[x,h*.472,z,yaw,.008,Math.max(h*1.91,w*.83),1.29,0,w*1.119]
  if(id>=16&&id<=23){face[4]=.097;face[6]=.825}
  if(id===22||id===19){face[4]=.16;face[6]=.633}
  if(id===19){face[4]=.272;face[6]=.565}
  if(id===22){face[4]=.507;face[6]=.52;face[3]=.577}
  if(id===23){face[4]=.275}
  if(id===28){face[4]=.51;face[3]=.33}
  const choices=[[id===10?'全园':'全貌',...(main[id]||general)],...(specials[id]||[['正面',...face],['鸟瞰',...high]])]
  const outlet=outletShot(id)
  if(outlet)choices.push(outlet)
  if(id===5)choices.push(['九龙',0,1.651,-74.17,PI+.087,.679,18.12,1.47,.126,8.98],
    ['双龙',0,.661,-78.715,PI-.149,1.041,4.952,1.645,.261,4.26])
  if(id!==3&&roofStops.includes(id))choices.push(['檐角'])
  return choices
}
export const rainStopIndex=id=>id===3?11:views(id).findIndex(row=>row[0]==='吐水')
export const rainView=c=>c.place===3?c.framing>=11&&c.framing<=13:c.framing>0&&rainStopIndex(c.place)===c.framing
function overview(idx,w,h){
  const full=idx!==2,plan=idx===1,ar=w/h,vertical=ar<.82
  const state={x:0,y:9,z:17,yaw:plan||vertical||!full?0:-.285,pitch:plan?1.57077:vertical?1.08:full?.808:.733,span:1143,lens:plan?28:4.65,vp:vertical?.447:.46,dof:0}
  const dx=full?451:108
  for(let j=0;j<5;j++){
    const cam=camera(state,w,h)
    const P=[]
    for(let x of [-dx,dx])for(let z of [-554,576])for(let y of [-5,32])P.push(cam.project(x,y,z))
    const X=P.map(a=>a[0]),Y=P.map(a=>a[1])
    const top=vertical?.116:.097,bottom=vertical?.724:h<508?.742:.818
    const f=Math.max((Math.max(...Y)-Math.min(...Y))/(h*(bottom-top)),
      Math.max(w/2-Math.min(...X),Math.max(...X)-w/2)/(w*(vertical?.461:.446)))
    state.span*=f
    state.vp+=(bottom+top)*.5-(Math.max(...Y)+Math.min(...Y))/(h*2)
  }
  return state
}
// The eave tour follows the first upper corner built by each main hall.
// No screen coordinates or copied Taihedian positions are involved. Mesh
// markers already include the building translation, orientation and scale.
export const roofStops=[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,20,21,22,23,24,25,26,27,29,30,31,32,33,34]
export const roofName=id=>id===0?'午门正楼':id===10?'钦安殿':id>=11&&id<=13?entry(id).name+'城楼':id>=24&&id<=27?'紫禁城角楼':entry(id).name
export const roofIndex=id=>id===3?14:roofStops.includes(id)?views(id).length-1:-1
export const ridgeView=(id,idx)=>id===3?idx===14||idx===3:idx>0&&roofIndex(id)===idx
const crestCache=new WeakMap()
export function crest(world,id){
  const host=world.items.find(o=>o.id===id&&o.name===roofName(id))
  if(!host)return null
  if(crestCache.has(host))return crestCache.get(host)
  const marks=world.mesh(host,1).markers
  if(marks.length<2)return null
  const n=marks.length-1,a=marks[0],b=marks[n],p=marks[Math.ceil(n/2)]
  const dx=b[0]-a[0],dz=b[2]-a[2],r=Math.hypot(dx,dz)
  const yaw=-PI-Math.atan2(dz,dx)+(id===19?2.924:.284),scale=r/n/.55
  const target=[p[0]-.071*dx/r*scale,p[1]-.091*scale,p[2]-.071*dz/r*scale]
  const width=r+2.431*scale,span=width*.615
  const shot=['檐角',...target,yaw,id===19?.106:-.014,span,2.84,.92*scale,width]
  const row={marks,scale,shot,yaw}
  crestCache.set(host,row)
  return row
}
export function aim(id,idx,w,h,world){
  if(id===-1)return overview(idx,w,h)
  const ar=w/h,vertical=ar<.81
  const corner=id!==3&&ridgeView(id,idx)
  const view=corner?crest(world,id)?.shot:views(id)[idx]
  let [,x,y,z,yaw,pitch,span,lens,dof=0,minW=span*1.16]=view||views(id)[0]
  if(vertical&&id===3&&!idx){
    ;[x,y,z,yaw,pitch,span,lens,minW]=[.62,14.56,95,-.113,.037,97,1.745,80.3]
  }
  const vp=vertical?.432:h<510?.459:.482
  const newSpan=Math.max(span*(ar>2.19?1.044:1),minW/ar)
  // Retain the chosen eye position when the aspect ratio changes.
  const l=lens*span/newSpan
  const result={x,y,z,yaw,pitch,span:newSpan,lens:l,vp,dof,place:id,framing:idx}
  if(id===3&&idx===1)result.pitch=Math.asin((1.65-y)/(span*lens))
  if(id===0&&idx===1)result.pitch=Math.asin((1.65-y)/(span*lens))
  return result
}
export function stabilize(s){
  s.span=clamp(s.span,s.place===3&&(s.framing===3||s.framing>=11)||ridgeView(s.place,s.framing)||rainView(s)||s.place===5&&s.framing>=5||s.place===35||s.place===36?.32:1.75,5600)
  s.x=clamp(s.x,-455,455);s.z=clamp(s.z,-562,579)
  s.y=clamp(s.y,.16,57)
  const minimum=Math.asin(clamp((.85-s.y)/(s.lens*s.span),-.897,.991))
  s.pitch=clamp(s.pitch,Math.max(s.place===3&&s.framing>=23?-1.535:-.94,minimum),Math.PI*.499994)
  return s
}
