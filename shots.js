import {positions as dragons,WX,WZ,wallAngle} from './screen.js'
import {outletShot} from './dragon.js'
import {clamp} from './geometry.js'
import {anchors} from './anchors.js'
import {signs} from './tablet.js'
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
 [0,4.66,-382.5,.175,.772,114,1.77,0,151],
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
    ['殿内',0,12.884,85.113,0,-.176,15.383,.997,.024,22.47],
    ['金柱',-4.236,16.456,95.126,.337,-.062,3.263,1.254,0,1.792],
    ['宝座',0,12.158,83.301,0,-.028,5.289,1.774,.026,5.742],
    ['藻井',0,18.493,89.32,.027,-.947,7.962,1.249,0,9.026]],
  4:[
    ['殿前',0,15.572,25.18,0,-.132,32.762,1.351,0,38.73],
    ['宝顶',0,24.34,25.18,-.679,.024,8.48,1.385,2.74,8.2],
    ['三大殿',0,12,36,-.72,.783,180.3,2.11,0,192]],
  5:[
    ['殿前',0,17.195,-33.48,0,-.159,62.62,.647,0,92.18],
    ['殿后',0,13.63,-49.23,PI+.344,.168,58,1.69,0,68],
    ['三大殿',0,12,38,2.59,.693,189,2.1,0,196]],
  6:[
    ['门前',0,6.2,-126.08,0,-.081,35.7,1.394,0,48.871],
    ['宫门',0,4.15,-133.586,.013,-.049,14.65,1.72,.03,18.32],
    ['横街',0,5.1,-93.14,-.237,1.161,117,2.21,0,163],
    ['红墙',56.44,3.93,-125.8,.917,-.284,8.47,.99,.65,8.74]],
  7:[
    ['殿前',0,9.36,-222.96,0,-.094,49.25,1.371,0,60.71],
    ['甬路',0,6.8,-186.66,-.49,.449,75,1.368,0,86],
    ['后三宫',0,8,-258,-.521,.842,133,1.783,0,136]],
  8:[
    ['殿前',0,9.651,-264.05,0,-.105,31.14,.753,0,36.784],
    ['宝顶',0,17.41,-264.06,-1.067,.122,8.33,1.433,2.2,9.47],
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
// Keep numeric bookmarks valid. A named shot is attached to the modelled
// object, including its local scale and bearing, not a second scene.
export const registry=anchors
export const boards=anchors.filter(a=>a.kind==='tablet')
export const animals=anchors.filter(a=>a.kind==='guardian'||a.kind==='auspice')
export const roomsInTour=[3,...anchors.filter(a=>a.kind==='hall').map(a=>a.id)]
// Keep frames from older versions in the same order. Named close-ups
// are appended and use the research source associated with that view.
export const looks=[
 [4,'rear','殿后柱列',[.03,13.652,25.38,3.102,-.086,21.35,1.572,0,32.183],
  '中和殿背面','先数外沿的六根红柱，再看柱后的三间门窗。两边较窄的一跨是回廊。绕过转角，同一排望去可以看清外柱和门窗之间的距离。'],
 [5,'east','东山墙',[22.137,10.812,-24.478,.864,-.014,20.356,1.202,0,23.558],
  '保和殿东南侧','从前檐的柱列转到东山，红墙封到角柱，尽头接横墙。殿内前排少六根金柱，外面的檐柱仍在。'],
 [6,'screen','八字影壁',[25.39,3.506,-123.45,-.574,.062,8.532,1.443,0,13.51],
  '乾清门前','面向乾清门，两面影壁由门边斜向外伸。粉红墙心、绿色琉璃岔角和团花沿中线对称。转到端面，还能看到较小的一朵。'],
 [6,'flower','琉璃团花',[25.39,3.523,-123.45,-.597,-.023,3.726,1.447,0,4.683],
  '乾清门前','影壁正中是凸起的琉璃团花。看叶脉和花瓣怎样叠在枝蔓上，外圈的轮廓顺着花叶起伏。这里依照远景重绘，花心和枝叶走向尚待近照校勘。'],
 [7,'terrace','丹陛月台',[0,4.77,-204.216,0,-.071,20.13,1.379,0,35.7],
  '乾清宫丹陛','甬路在这里接上丹陛。中间一段石阶最短，东西两侧的台阶一直落到庭院里。向左右转动，可以看到四座鎏金香炉。'],
 [7,'burner','鎏金香炉',[-6.836,4.215,-196.765,.436,.083,3.928,1.256,0,3.531],
  '乾清宫西炉','炉腹圆鼓，分出三足，左右立起扁平的双耳。把视角压低，阳光会穿过炉盖上的镂孔。最上面一颗圆钮与下面的两层盖檐相呼应。'],
 [7,'shrine','鎏金铜亭',[-24.572,4.312,-206.567,.546,.102,4.684,1.193,0,4.029],
  '乾清宫西炉','铜亭以石台为基，每面有四扇小门。下檐方，上檐圆，最上面收成一座宝顶。转向宫前，可见铜鹤、铜龟及香炉。'],
 [7,'stone','御路石',[0,2.358,-193.706,-.075,.955,5.973,1.245,0,5.213],
  '乾清宫丹陛','丹陛中间的斜石有蟠龙和云海。模型保留了斜面和石边，龙纹根据公开图像概括绘出，尚未逐片配准。']
]
const vatSight={
  2:[0,-1.288,.233,2.833,1.421,'太和门南'],
  3:[0,-1.318,.146,2.572,1.662,'太和殿南'],
  5:[0,-1.214,.159,2.681,1.422,'保和殿东南侧'],
  6:[1,-.884,.259,3.241,1.554,'乾清门前'],
  7:[0,1.386,.25,3.46,1.317,'乾清宫'],
  14:[0,-.224,.298,2.936,1.328,'体仁阁'],
  15:[0,.224,.298,2.936,1.328,'弘义阁'],
  36:[0,-1.214,.179,3.014,1.33,'九龙壁']
}
export const vessels=Object.keys(vatSight).map(Number).filter(id=>anchors.some(a=>a.kind==='vessel'&&a.id===id))
function furnishings(list,id){
 for(const [owner,slug,title,c,ref,story] of looks)if(owner===id)
   list.push([title,...c,{kind:'study',slug,title,a:{ref,story}}])
 const pick=vatSight[id]
 if(!pick)return
 const [positive,yaw,pitch,span,lens,ref]=pick
 const items=anchors.filter(a=>a.kind==='vessel'&&a.id===id)
 const a=items.find(a=>positive?a.x>0:a.x<0)||items[0]
 if(!a)return
 const {x,y,z,s,alloy}=a
 const t=a.yaw+(Math.cos(yaw-a.yaw-PI/2)>0?1:-1)*PI/2
 const cx=Math.sin(t),cz=Math.cos(t)
 const pos=(r,H)=>[x+r*s*cx,y+H*s,z+r*s*cz]
 const shot=(slug,title,c,story)=>list.push([title,...c,{kind:'vessel',slug,title,a:{...a,story,ref}}])
 const title=['铁缸','铜缸','鎏金铜缸'][alloy]
 const text=id===6?'乾清门的两口大缸在阶下，八方白石栏将缸围在中间。看缸沿怎样向外翻卷，两侧的兽面怎样扣住圆环。':
   id===7?'甬路高出院地，两旁院子里各有一对门海。上方的四座鎏金香炉用三足承托，门海则放在圆石座上。':
   '宫里的储水大缸也叫门海。近看翻卷的缸口，再绕到侧面，观察铺首、衔环和弯柄相互连接的方式。'
 shot('vat',title,[...pos(0,.043),yaw,pitch,span*s,lens,0,2.621*s],text)
 if(alloy>0){
   shot('bail','兽面衔环',[...pos(.883,.226),t+.066,.126,1.194*s,1.37,0,1.207*s],
    a.single?'一只兽面衔住铜环，环的上缘被下颌遮住。':'两只兽面各衔一环。环下再套短环，短环与弯柄相连。转到侧面，可以看到几道环扣的方向彼此交错。')
 }
 shot('rim','缸口',[...pos(0,.459),yaw+(id===14?-.267:id===15?.267:.436),.855,2.592*s,1.218,0,2.58*s],
    '从上方可以看到卷沿的内外两道弧线。缸内逐渐收向小底，底下另有石座。')
}

export const postStudies=[
 ['posts','六柱','明间六柱',[-.254,13.679,88.154,.791,-.169,18.477,.725,0,24.617],
  '从东南望向宝座。红漆柱之间，六根贴金云龙柱分列御座两侧。斜看时，能分清前后的柱列。'],
 ['scales','鳞甲','鳞甲与卷云',[-4.236,14.474,95.126,1.431,-.039,1.439,1.479,0,1.096],
  '由背鳍往下数，有两行细珠、数列相叠的弧形鳞片和一条腹甲。光线斜照时，沥粉勾出的细棱最清楚。'],
 ['talon','龙爪','龙爪与火焰',[4.236,12.991,83.914,-1.015,-.055,1.356,1.468,0,1.091],
  '宝座东边的仙鹤后面，细点沿着趾节伸到爪尖。往回看，扇形鳞从掌背延伸到手腕。'],
 ['eastgold','东柱','东侧贴金柱',[4.236,15.973,95.126,-.311,-.083,3.242,1.311,0,1.673],
  '面向宝座，右边是东侧。对照西侧的龙首与鳞片，能看到两侧龙纹的走向相反。各柱背面的纹样没有完整的展开资料。'],
 ['plinth','柱础','柱础与江崖',[-4.236,9.075,95.126,.368,.254,2.453,1.219,0,1.746],
  '贴近地面处，云龙纹下接翻卷的水浪和竖起的山石。柱脚落在圆形白石柱础上。'],
]
export const courtStudies=[
 ['votive','蓝地珐琅器',[1.292,10.458,90.945,-.53,.173,1.663,1.311,0,1.21],'阶前四件蓝地器物成对摆放。器身两边的耳向上翻起，底部有三只兽足，下承高挑的曲腿几。'],
 ['crane','仙鹤',[3.091,11.477,84.089,.129,.051,3.876,.889,0,2.52],'东方的白鹤站在蓝色山石上，双足细长。转到它的侧面，沿长颈向上看，背后是曲绕的贴金龙纹。'],
 ['runner','踏跺与龙毯',[0,9.494,89.352,-.094,.325,3.469,1.645,0,3.963],'红色踏跺的中央，两条龙一上一下，隔着一颗宝珠。逐级看去，图案连续地跨过踏面和立面，最下面是海水山石。'],
 ['elephant','宝象',[1.937,11.748,84.214,.343,.104,1.238,1.661,0,1.095],'镶嵌花纹的高几上，象背驮着一只小瓶。弯曲的象牙在鼻前靠拢，额头的细带、鞍毯外沿和脚踝饰金。'],
 ['luduan','甪端',[2.104,10.994,85.178,-.689,.049,.884,1.451,0,.887],'甪端读作“鹿端”。兽首高仰，额上立一角，嘴张开露出两排牙。腹下四足饰金，底下是一张矮方几。'],
 ['tower','香亭',[3.263,11.376,87.889,-.803,.022,3.322,1.375,0,1.58],'站在宝座前回望殿门，高台前角各立一座细长的香亭。亭顶下层层镂空，龙形纹饰绕着筒身上升。'],
 ['chair','椅圈',[0,11.602,83.823,-.348,.134,1.791,1.486,0,2.224],'龙形椅圈沿两侧向前收低，细柱之上又有蟠龙缠绕。透过靠背的空隙，可以看到后方另一件独立的家具——七扇云龙纹座屏。'],
 ['dais','座毯',[.155,10.799,84.626,.539,.523,2.096,1.385,0,3.096],'宝座和脚踏立在铺毯的座台上，毯边有连续的回纹。向下是满铺高台的红毯，再往南才是正中的踏跺。']
]
const closeups=new Map()
function added(id){
 if(closeups.has(id))return closeups.get(id)
 const list=[]
 for(const a of anchors)if(id===a.id){
   const {x,y,z,w,h,kind,inside,i,s,side}=a
   if(kind==='tablet'){
     const span=Math.max((inside?2.62:2.338)*h,w*(inside?1.044:1.581))
     const lens=inside?Math.min(1.084,4.519/span):1.432
     const shot=['匾额',x,y,z,a.yaw+.018,-a.angle-.01,span,lens,0,w*(inside?1.39:2.098),
       {slug:inside?'motto':'plaque',kind:'plaque',a,title:signs[i]}]
     list.push(shot)
   }else if(kind==='hall'){
     list.push(['殿内',x,y+(a.cy-3.793)*a.S,z+a.offset*a.S,0,-.135,a.span*a.S,a.distance/a.span,0,a.minW*a.S,
       {slug:'inside',kind:'room',a,title:entry(id).name+'内'}])
   }else if(kind==='guardian'){
     const foot=y+a.foot,female=side===-1
     const lion=(title,slug,X,Y,Z,yaw,pitch,size,wide=1.032)=>{
       list.push([title,x+X*s,foot+Y*s,z+Z*s,yaw,pitch,size*s,2.192,0,size*wide*s,{slug,kind:'lion',a,title}])
     }
     lion(female?'雌狮':'雄狮',female?'lion':'male',0,1.033,.221,-side*.559,-.049,3.88,.865)
     if(female)lion('幼狮','cub',.48,.272,1.02,-.542,.37,1.23)
     else lion('绣球','ball',-.475,.413,.96,.48,.16,1.28)
     if(female)lion('狮首','face',.04,1.703,.52,.821,-.105,1.94,1.11)
   }else if(kind==='auspice'&&side===1){
     list.push([a.type,x,y+.41*s,z,-.345,.153,3.39*s,2.05,0,3.43*s,{slug:'bronze',kind:'bronze',a,title:a.type}])
   }
 }
 furnishings(list,id)
 if(id===3)for(const [slug,label,title,c,story] of postStudies)list.push([label,...c,{slug,title,kind:'study',a:{story,inside:true,ref:'太和殿宝座'}}])
 if(id===3)for(const [slug,title,c,story] of courtStudies)list.push([title,...c,{slug,title,kind:'study',a:{story,inside:true,ref:'太和殿宝座',dais:true}}])
 closeups.set(id,list)
 return list
}
export function subject(id,j){return id>=0&&j!==0?views(id)[j]?.[10]:null}
export function detailIndex(id,slug){
 if(id===3&&slug==='inside')return 23
 return views(id).findIndex(v=>v[10]?.slug===slug)
}
export function jumpTo(id,n){
 if(/^\d{1,3}$/.test(n)&&views(id)[+n])return +n
 return Math.max(0,detailIndex(id,n))
}
export function views(id){
  if(id===-1)return [['全城'],['正俯视'],['中轴线']]
  if(id===35){
    const colours=['黄龙','紫龙','白龙','蓝龙','正龙','蓝龙','白龙','紫龙','黄龙']
    return [['全壁',WX,2.76,WZ-.27,wallAngle,-.052,10.744,2.03,0,37.257],
      ['侧看',WX+1.526,2.439,WZ-.251,wallAngle-1.021,.067,5.871,1.616,.21,8.94],
      ...dragons.map((x,i)=>[colours[i],WX+Math.cos(wallAngle)*x,2.372,WZ+Math.sin(wallAngle)*x-.351,
        wallAngle+(i-4)*.027,.008,3.424,1.664,.153,3.982])]
  }
  if(id===36)return [['全貌',292.62,4.447,-60.035,.016,-.112,16.65,1.353,0,31.93],
    ['券门',285.381,1.842,-61.557,-.25,.012,5.982,1.664,0,7.4],
    ['垂莲',295.28,4.326,-59.201,-.287,-.179,3.38,1.665,.49,3.172],
    ['门楼',287.93,5.331,-60.012,.932,.159,8.39,1.566,.66,11.74],...added(36)]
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
  if(id===33||id===34)face[1]=7.75
  if(id>=37){
    const tight={
      37:[-.346,.254,28.4,1.428,42.53,.009,28.1,1.198],
      38:[-.291,.383,26.95,1.217,39.7,-.082,25.63,.803],
      39:[-.39,.537,33.312,1.396,42,.131,30.82,.81],
      40:[-.357,.528,24.63,1.493,33,.131,23.77,.635],
      41:[-.384,.292,28.2,1.428,42.3,.026,27.2,1.226],
      42:[-.284,.287,28.2,1.428,42.3,.038,27.2,1.226],
      43:[-.378,.659,20.09,1.268,23.2,.022,16.17,.514],
      44:[-.206,.154,17.551,1.105,19.02,-.061,14.27,1.042],
      45:[-.348,.578,21.637,1.022,24.89,-.142,12.71,.679],
      46:[-.257,.362,21.429,1.28,27.11,-.021,20.37,1.18],
      47:[-.308,.398,15.294,1.014,20.6,-.091,12.878,.892],
      48:[-.432,.464,24.292,1.374,28.99,.021,22.11,1.036],
      49:[-.605,.502,20.68,1.068,24.1,.037,15.98,.987],
      50:[.613,.504,20.68,1.072,24.1,.037,15.98,.987]
    }
    const [az,el,size,focus,width,fp,fs,fl]=tight[id]
    general.splice(0,9,x,h*.46,z,yaw+az,el,size,focus,0,width)
    face.splice(0,9,x,h*.473,z,yaw,fp,fs,fl,0,width*.872)
    if(id===39){face[2]+=7;face[6]=.563}
    if(id===40){face[2]+=3.133;face[6]=.517}
    if(id===43){face[2]+=3.178;face[6]=.28;face[5]=11.753;face[8]=12.33}
    if(id===45){face[1]+=1.03;face[2]+=1.212;face[6]=.576;face[5]=12.381;face[8]=14.29}
    if(id===44){general[2]+=2.57;general[6]=.855}
    if(id===47){general[1]+=1.052;face[1]=h*.607;general[2]+=1.22}
    if(id>=49){face[2]+=4.581;face[6]=.783}
  }

  const choices=[[id===10?'全园':'全貌',...(main[id]||general)],...(specials[id]||[['正面',...face],['鸟瞰',...high]])]
  const outlet=outletShot(id)
  if(outlet)choices.push(outlet)
  if(id===5)choices.push(['九龙',0,1.651,-74.17,PI+.087,.679,18.12,1.47,.126,8.98],
    ['双龙',0,.661,-78.715,PI-.149,1.041,4.952,1.645,.261,4.26])
  if(id!==3&&roofStops.includes(id))choices.push(['檐角'])
  for(const sh of added(id)){
    if(id===3&&sh[10].slug==='plaque'||id===2&&sh[10].slug==='lion')choices[2]=sh
    else choices.push(sh)
  }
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
export const roofStops=[0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,20,21,22,23,24,25,26,27,29,30,31,32,33,34,37,38,39,40,41,42,44,45,46,47,48,49,50]
export const roofName=id=>id===0?'午门正楼':id===10?'钦安殿':id>=11&&id<=13?entry(id).name+'城楼':id>=24&&id<=27?'紫禁城角楼':entry(id).name
export const roofIndex=id=>id===3?14:roofStops.includes(id)?views(id).findIndex(row=>row[0]==='檐角'):-1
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
  s.span=clamp(s.span,subject(s.place,s.framing)||s.place===3&&(s.framing===3||s.framing>=11)||ridgeView(s.place,s.framing)||rainView(s)||s.place===5&&s.framing>=5||s.place===35||s.place===36?.32:1.75,5600)
  s.x=clamp(s.x,-455,455);s.z=clamp(s.z,-562,579)
  s.y=clamp(s.y,.16,57)
  const minimum=Math.asin(clamp((.85-s.y)/(s.lens*s.span),-.897,.991))
  s.pitch=clamp(s.pitch,Math.max(s.place===3&&s.framing>=23?-1.535:-.94,minimum),Math.PI*.499994)
  return s
}
