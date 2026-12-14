import {walkable,walks} from './walk.js'
import {entry,places,route,numbers,sourceLink} from './atlas.js'
import {rainStops} from './dragon.js'
import {tabletKey} from './tablet.js'
import {tabletRecord,tabletLinks} from './tablet-records.js'
import {relation,panoUrl,photographs} from './viewsources.js'
import {looks,postStudies,courtStudies,vessels,subject,detailIndex,boards,animals,roomsInTour,views,rainStopIndex,rainView,roofStops,ridgeView,roofIndex} from './shots.js'
import {procession,notes} from './figures.js'
import {exhibits,exhibitAt} from './exhibits.js'
const hallFocus=[
  ['三台御路','从下到上，三段白石台阶之间留有平台。细看中间的御路，栏杆上的望柱、坡面上的云龙和台壁上的排水螭首，各有不同的做法。'],
  ['云龙御路石','顺着长尾往上找，龙身从海水江崖间盘起。试着把视角压低，观察龙鳞、五爪和云头投在石面上的阴影。再往北到保和殿，殿后还有一块著名的大石雕。'],
  ['太和殿明间','面向宝座，左右各有三根贴金云龙柱。宝座前陈设宝象、甪端、仙鹤和香亭。匾额上的四字自右向左读作“建極綏猷”。'],
  ['贴金云龙柱','六根直径约一米的金柱上，以沥粉勾出凸起的云龙，再贴上深浅不同的金箔。转动视角，看纹饰如何沿圆柱延展。'],
  ['金漆宝座','宝座通高 172.5 厘米，座宽 158.5 厘米。椅背与扶手盘龙相接，身后另有七扇云龙纹座屏。'],
  ['蟠龙藻井','在明间仰望，两道方框交叠成八角，内侧逐层收进圆井。蟠龙探首，口下悬一颗大珠，周围有六颗小珠。']
]
export const $=id=>document.getElementById(id)
export const pad=n=>String(n).padStart(2,'0')
const icon=key=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><use href="#ico-'+key+'"/></svg>'
function el(tag,cls,content){
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(content)node.textContent=content
  return node
}
function button(label,onClick,cls=''){
  const e=el('button',cls,label);e.onclick=onClick;return e
}
function link(title,href,cls=''){
  const e=el('a',cls,title)
  e.href=href;e.target='_blank';e.rel='noopener noreferrer'
  return e
}
function comparison(p){
 return link('建筑核对录 · 依据与未核项','survey.html#'+p.slug,'source')
}
let noticeID
export function notice(s,time=2240){
  clearTimeout(noticeID)
  $('notice').textContent=s
  $('notice').hidden=false
  noticeID=setTimeout(()=>$('notice').hidden=true,time)
}
import {source as tabletSource,license as tabletLicense} from './inscription.js'
function attribution(){
  const t=el('p','note')
  t.append('神武门院名题字取自 Nikolaj Potanin 2012 年拍摄的 ',link('Exit from the Forbidden City',tabletSource),
    '。原照及经透视矫正、提取墨迹后生成的题字贴图按 ',link('CC BY-SA 2.0',tabletLicense),' 提供。')
  return t
}
// Full controls become visible only after handoff. Keep their vector artwork
// in this bundle instead of increasing the critical entry document.
function mountIcons(){
  const defs=document.querySelector('.symbols defs')
  if(defs&&!defs.firstElementChild)defs.innerHTML=`
    <symbol viewBox="0 0 24 24" id="ico-sun"><circle cx="12" cy="12" r="4.4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.22 4.22l2.12 2.12m11.32 11.32 2.12 2.12m0-15.56-2.12 2.12M6.34 17.66l-2.12 2.12"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-sunset"><path d="M2 16h20M5 20h14M6 16a6 6 0 0 1 12 0M12 3v3M1.6 11l2.3 1M22.4 11l-2.3 1M4.55 6.46l1.91 1.91m12.99-1.91-1.91 1.91"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-rain"><path d="M5 14a4 4 0 0 1 .8-8 6.2 6.2 0 0 1 11.5 1.7 3.6 3.6 0 0 1 1.3 7H18M8 14l-1 3m6-3-2 6m6-3-1 3M6 20l-.4 1"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-snow"><path d="M12 1v22M2.5 6.5l19 11m0-11-19 11M9 3l3 3 3-3M9 21l3-3 3 3M2.7 10.3l4.2-1.2-1.1-4.2m12.4 14.2-1.1-4.2 4.2-1.2M5.8 19.1l1.1-4.2-4.2-1.2m18.6-3.4-4.2-1.2 1.1-4.2"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-eave"><path d="M1 15c5 1 10-4 12-9 2 5 5 7 10 8m-22 1c9 5 17 2 22-1M8 17v4m8-4v4M2 11l2 1m2-2 1.5 1.3m1.5-4 1.4 1.3"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-hide" ><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-show"><path d="M3 8h5V3m8 0v5h5M3 16h5v5M16 21v-5h5"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-info"><circle cx="12" cy="12" r="9.25"/><path d="M12 11v6m0-10v.4"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-close"><path d="m5.5 5.5 13 13m0-13-13 13"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-search"><circle cx="10.25" cy="10.25" r="6.8"/><path d="m15.4 15.4 5.8 5.8"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-drop"><path d="M12 2C9 7 5 10 5 14a7 7 0 0 0 14 0c0-4-4-7-7-12ZM8 14q0 3 3 3"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-pan"><path d="M12 2v20M2 12h20M8.5 5.5 12 2l3.5 3.5m-7 13L12 22l3.5-3.5M5.5 8.5 2 12l3.5 3.5m13-7L22 12l-3.5 3.5"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-orbit"><path d="M5 15.7c-2.1-1-3-2.4-3-3.7 0-3 4.5-5 10-5s10 2 10 5-4.5 5-10 5H9m3-3.2L9 17l3 3.2M12 3v7.5"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-pin"><path d="M19 10c0 5-7 11.5-7 11.5S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-plus"><path d="M5 12h14M12 5v14"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-minus"><path d="M5 12h14"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-walk"><circle cx="13" cy="4.1" r="2"/><path d="m5 13 1.8-3 4.7-1.8 3.7 4.2L19 14m-7.5-5.8-1.2 6.2 4.2 2.8L16 22m-5.7-7.6-1.5 3.9L5 21.4"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-reset"><path d="M3.5 4v6H9M4 9a8.5 8.5 0 1 1 .35 6.4"/><path d="m9.25 14.5 2.75-5 2.75 5Z"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-city"><path d="m2 10 10-5.5L22 10l-10 5.5L2 10Zm0 4 10 5.5L22 14M5.5 8 15 13.5M9.5 14l9-5.7"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-prev"><path d="m14.5 5-7 7 7 7"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-next"><path d="m9.5 5 7 7-7 7"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-arrow"><path d="M3 12h17m-6.5-6.5L20 12l-6.5 6.5"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-external"><path d="M7 17 18 6m-9 0h9v9"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-list"><path d="M7.5 5.5h13m-13 6.5h13m-13 6.5h13"/><circle cx="3" cy="5.5" r=".65"/><circle cx="3" cy="12" r=".65"/><circle cx="3" cy="18.5" r=".65"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-book"><path d="M12 6C8.5 3.8 5.5 3.6 2 4.7v14.6c4-1.1 6.9-1.2 10 1 3.1-2.2 6-2.1 10-1V4.7C18.5 3.6 15.5 3.8 12 6Zm0 0v14.3"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-camera"><path d="M2 8h5l1.8-3h6.4L17 8h5v12H2Z"/><circle cx="12" cy="13.5" r="3.6"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-map"><path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zm6-2v15m8-12v15"/></symbol>
    <symbol viewBox="0 0 24 24" id="ico-scale"><path d="M3 9h18v8H3zm4 0v4m5-4v3m5-3v4"/></symbol>
  `
  $('needle').innerHTML=`
            <circle cx="28" cy="28" r="26" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width=".8"/>
            <path d="M2 28h3m46 0h3M28 51v3" stroke="currentColor" stroke-width="1.2"/>
            <text x="28" y="13" fill="currentColor" font-size="10" text-anchor="middle">北</text>
            <path d="M28 16 22.8 30 28 28.2 33.2 30Z" fill="#f0805c"/>
            <path d="M28 45 22.8 30 28 28.2 33.2 30Z" fill="#fff2d4"/>
          `
  const controls={
    outer:['next','朝檐角看'],inner:['prev','朝正脊看'],
    day:['sun','日景',true],evening:['sunset','夕照',true],rain:['rain','下雨',true],snow:['snow','下雪',true],
    tags:['pin','建筑标注'],help:['info','操作与资料'],immerse:['hide','隐藏界面'],restore:['show','显示界面'],
    toRain:['drop'],toSnow:['snow','看乾清门旁的红墙白雪','红墙白雪'],toRoof:['eave','飞檐细看',true],
    in:['plus','放大'],out:['minus','缩小'],dragMode:['pan','拖动方式','平移'],
    recenter:['reset','当前视角复位'],home:['city','全景复位','全城'],
    previous:['prev','上一站'],route:['map','打开导览','导览'],next:['next','下一站']
  }
  for(const [id,[art,label,caption]] of Object.entries(controls)){
    const node=$(id)
    if(node.querySelector('svg'))continue
    if(label){node.setAttribute('aria-label',label);node.title=label}
    node.insertAdjacentHTML('afterbegin',icon(art))
    if(caption)node.append(el('span','',caption===true?label:caption))
  }
  $('route').title='导览与搜索（/）'
}
// All browse and search destinations come from the same waypoint catalogue.
// Build the index on first use, never before the initial 3D frame.
const axial=new Set(route.map(p=>p.id))
const sideGates=places.filter(p=>['zhongzuo','zhongyou','houzuo','houyou'].includes(p.slug))
const isSideGate=id=>sideGates.some(p=>p.id===id)
const inGarden=p=>p.zone==='御花园'||p.zone==='御苑'||p.name==='坤宁门'
const gardenLane=p=>Math.abs(p.x)<8?'中路':p.x>0?'东路':'西路'
const southFirst=(a,b)=>b.z-a.z||a.x-b.x
const districtOf=p=>axial.has(p.id)?'中轴线':inGarden(p)?'御花园':p.zone==='城垣'?'城墙与角楼':
  p.zone==='宁寿宫区'||p.zone==='内廷外东路'?'宁寿宫区':p.zone.startsWith('外朝')?'外朝两翼':'内廷两翼'
const districtOrder=['中轴线','外朝两翼','内廷两翼','宁寿宫区','御花园','城墙与角楼']
const groupBy=(items,key)=>{
  const sets=new Map()
  for(const item of items){
    const k=key(item)
    if(!sets.has(k))sets.set(k,[])
    sets.get(k).push(item)
  }
  return sets
}
function neighbours(id,walking){
  if(id<0)return route.map(p=>p.id)
  const p=entry(id),original=walks.find(row=>row.includes(id))
  if(original&&original.length>1)return original
  // A newly added site is still reachable before an itinerary is set.
  const local=places.filter(t=>districtOf(t)===districtOf(p)&&(!walking||walkable(t.id)))
  const unassigned=local.filter(t=>!walks.some(path=>path.includes(t.id)))
  if(unassigned.length>1)return unassigned.sort(southFirst).map(t=>t.id)
  return (local.length>1?local:places.filter(t=>!walking||walkable(t.id))).sort(southFirst).map(t=>t.id)
}
const shortName=id=>id===10?'钦安殿':entry(id).name
const locationName=(id,q)=>q?.kind==='plaque'?tabletRecord(q.a).location:id===45&&String(q?.a?.ref||'').startsWith('承光门')?'承光门':shortName(id)
// Known traditional characters on the signs, plus common search words.
const cjkMap=Object.fromEntries('門门 調调 聯联 對对 筆笔 寬宽 積积 輕轻 難难 脩修 讀读 鑒鉴 時时 錫锡 訓训 孫孙 當当 圍围 茲兹 艱艰 於于 祐佑 後后 宮宫 園园 銅铜 龍龙 獅狮 雲云 鳳凤 寶宝 極极 壽寿 養养 欽钦 華华 寧宁 內内 東东 閣阁 臺台 廣广 圖图 體体 長长 樓楼 貞贞 獻献 萬万 暉晖 飾饰 書书 順顺 軒轩 齋斋 橋桥 啟启 圓圆 處处 觀观 淵渊 義义 運运 協协 綏绥 執执 無无 為为 絳绛 瓊琼 額额 鐘钟 攬揽 簷檐 牆墙 風风 飛飞 獸兽 盤盘 觸触 鏤镂 繪绘 塗涂 綠绿 盞盏 轆辘 轉转 簾帘 區区 畫画 廳厅 階阶 橫横 龕龛 雙双 徳德 爲为 甯宁 寕宁 竪竖 豎竖 輝辉 藝艺 會会 歸归 樂乐 謹谨 題题 簽签 來来 釋释 壇坛 煕熙 側侧 館馆 儲储 範范 寫写'.split(' ').map(pair=>[...pair]))
const clean=s=>Array.from(s.normalize('NFKC').toLowerCase().replace(/[\s，。、·・｜|,「」『』“”‘’《》【】()（）._\-/]+/g,''),c=>cjkMap[c]||c).join('')
const regular=t=>t.replaceAll('羲和','熙和').replaceAll('对联','楹联').replaceAll('牌匾','匾额').replaceAll('水缸','门海').replaceAll('大缸','门海')
  .replaceAll('狮子','狮').replaceAll('千龙出水','千龙吐水').replaceAll('龙头戏水','千龙吐水')
  .replaceAll('檐兽','走兽').replaceAll('灵兽','走兽').replaceAll('盘龙柱','云龙柱')
  .replaceAll('蟠龙柱','云龙柱').replaceAll('斗拱','斗栱').replaceAll('屋檐','飞檐')
const studyNames={14:'仙人走兽',16:'正脊大吻',17:'勾头与滴水',20:'飞椽与檐椽'}
const hallNames={21:'三台御路',22:'御路石龙',23:'太和殿明间',24:'贴金云龙柱',25:'金漆宝座',26:'蟠龙藻井'}
// The physical lettering follows the viewer's right-to-left reading order.
// Route order and palette indices are independent of the order of the leaves.
const readingCache=new Map()
function reading(id){
  if(readingCache.has(id))return readingCache.get(id)
  const leaves=[]
  let overview=-1
  for(const [i,v]of views(id).entries()){
    const a=v[10]?.a
    if(!a?.lettering)continue
    if(a.hand==='right'||a.hand==='left')leaves.push({i,pair:a.pair,hand:a.hand,title:v[10].title})
    else overview=i
  }
  leaves.sort((x,y)=>Number(x.pair==='rear')-Number(y.pair==='rear')||Number(x.hand==='left')-Number(y.hand==='left'))
  const result=overview>=0&&leaves.length?{overview,leaves,groups:groupBy(leaves,t=>t.pair)}:null
  readingCache.set(id,result)
  return result
}
const letterRows=(items,book)=>[items[book.overview],...book.leaves.map(a=>items[a.i])]
const isStudy=v=>v?.kind==='study'&&v.a?.inside
const throneStudy=(id,v)=>id===7&&isStudy(v)&&['band','screens'].includes(v.slug)
const readingLabel='殿内楹联'
function readingWords(q){
  const a=q.a
  const aliases=['书法','殿内','书迹','御笔','楹联','联幅']
  if(a.screen)aliases.push('屏联','座屏','屏风','养心殿明间','木字')
  for(const name of ['乾隆','康熙'])if(a.story?.includes(name))aliases.push(name)
  if(!a.hand)return aliases.concat(['全景','全联','联文']).join(' ')
  const right=a.hand==='right',side=right?'右':'左'
  const place=a.pair==='front'?'前':a.pair==='rear'?'后':''
  const verse=a.story?.match(/「([^」]+)」/)?.[1]
  return [...aliases,side+'联',side+'幅',right?'上联':'下联',place+side,place+'联'+side,verse].filter(Boolean).join(' ')
}
function readingCredit(){
  return link('殿内书迹 · 图像来源与处理说明','CREDITS.html#brushwork','source')
}
function describe(p,i,v){
  const {id}=p,q=v[10],k=q?.kind,spout=rainView({place:id,framing:i}),ridge=ridgeView(id,i)
  let title=q?.title||v[0],kind='沿途视角',tags=''
  if(id===35&&i>=2){
    kind='逐龙细看'
    title='第'+(i-1)+'龙 · '+title
  }else if(k==='plaque'){
    kind='内外匾额'
    title=(q.a.inside?'内匾 · ':'外匾 · ')+title
    tags=tabletRecord(q.a).tags
  }else if(q?.a?.lettering){
    kind=readingLabel
    tags=readingWords(q)
  }else if(throneStudy(id,q)){
    kind='殿内与陈设'
    tags=q.slug==='screens'?'御座 宝座 座屏 屏风 五扇屏 五扇屏风 殿内':'正大光明 匾下五龙 五龙横饰 金龙 殿内'
  }else if(k==='room'||id===3&&i===23){
    kind='殿内与陈设'
    title=id===3?hallNames[i]:title
    tags='进殿 殿内 明间 内景 室内 '+p.name+'内'
  }else if(k==='lion'||k==='bronze'||/獬豸|跪象|卷鼻|麒麟|绣球|火焰鬃|卷须|尾焰|节甲|云龙鞍鞯/.test(title)){
    kind='铜狮与瑞兽'
    tags='铜器 '+(k==='lion'?'狮子 铜狮':id===45?'铜兽 承光门 铜象 顺贞门内 金象':id===44?'铜兽 獬豸':id===38?'铜兽 麒麟':'铜兽')
  }else if(k==='vessel'){
    kind='门海'
    tags='铜器 水缸 门海 缸'
  }else if(spout){
    kind='台基与排水'
    title=id===3?['排水螭首','千龙吐水','汉白玉三台'][i-11]:id===50?'池壁出水口':'螭首吐水'
    tags='下雨 雨景 龙头 吐水 排水口 螭首'+(id===3&&i===12?' 千龙吐水':'')
  }else if(id===6&&i===4){
    kind='沿途视角'
    title='红墙白雪'
    tags='下雪 雪景 红墙'
  }else if(ridge||id===3&&i>=14&&i<=20||/脊|宝顶|滴水|斗栱|瓦当|额枋|盝顶|合角吻|檐下华板/.test(title)){
    kind='飞檐与屋脊'
    if(id===3)title=studyNames[i]||title
    if(ridge){
      if(id!==3)title='仙人走兽'
      tags='檐角 走兽 脊兽 屋顶'
    }else if(/滴水/.test(title))tags='瓦当 瓦片'
  }else if(id===3&&(hallNames[i]||q?.a?.inside)){
    kind=i<23?'台基与石雕':'殿内与陈设'
    title=hallNames[i]||title
    tags=i===24?'金柱 盘龙柱 龙柱':i===22?'丹陛石 石雕 龙纹':i>=23?'宝座':''
  }else if(id===3&&exhibitAt(i)){
    kind='丹陛陈设'
    tags='铜器'
  }else if(id===11&&i===2){
    kind='内外匾额'
    title='故宫博物院题字'
    tags='北门 北面 城台 院名 馆名 郭沫若 郭沫若题字 题字 五字 横题 左起 从左向右'
  }else if(id===5&&i===6||/石雕|石龙|龙纹|丹陛|双龙戏水|望柱|穿花龙|石座|九龙|石阶|石栏|柱础|御路石|搔首狮|莲座|须弥座|宫门石狮/.test(title)){
    kind='石雕与栏杆'
    if(id===5&&i===5)title='九龙大石雕'
    if(id===5&&i===6)title='双龙与海水江崖'
    tags='石刻 雕刻 石雕'
  }else if(/炉|铜亭|铜座|日晷|承盘|铜象|瓷缸/.test(title)){
    kind='院中陈设'
    tags='铜器'
  }else if(/古柏|人字柏|连理柏|老干|树池|庭树|石狮水法|芙蓉|古槐|春柳|山石|垂柳|十八槐|槐荫道|方池|鱼藻|湖石|单券石桥|盆沿浮雕|仰首蟠龙/.test(title)){
    kind='庭树与水景'
    tags=/柏|老干|树|槐|柳/.test(title)?'园林 古树 树木':'园林 水景'
  }else if(/贴金盘龙|天花|井板|双龙戏珠|龙口衔珠|团龙彩画/.test(title)){
    kind='亭内仰望'
    tags='藻井 彩画'
  }else if(k==='study'){
    kind=q.a?.inside?'殿内与陈设':'建筑细部'
  }
  if(isSideGate(id))tags+=' 三台四门 侧门 '+p.form
  if(q?.slug==='flanks')tags+=' 侧门 四角 四门 掖墙 太和殿两翼'
  if(id===10&&i>=5)tags+=' 钦安殿'
  if(q?.a?.ref)tags+=' '+q.a.ref
  return {id,i,kind,title,tags,slug:q?.slug,spout,location:q?locationName(id,q):null}
}
let catalogue
function allViews(){
  if(catalogue)return catalogue
  catalogue=new Map()
  for(const p of [entry(-1),...places]){
    const items=views(p.id).map((v,i)=>describe(p,i,v))
    catalogue.set(p.id,items)
  }
  return catalogue
}
function placeRows(id){return allViews().get(id)}
const districtName=p=>axial.has(p.id)?'中轴 · '+p.zone:inGarden(p)?'御花园'+gardenLane(p):p.zone
function searchData(){
  const rows=[]
  const record=(p,i,title,context,tags,isPlace=false)=>{
    const name=clean(title),location=clean(p.name),slug=clean(p.slug)
    const terms=[title,context,p.name,p.slug,...tags.split(/\s+/)].filter(Boolean)
      .flatMap(t=>[regular(clean(t)),regular(clean(p.name+t))]).join(' ')
    rows.push({id:p.id,i,title,context,name,location,slug,terms,isPlace})
  }
  for(const p of [entry(-1),...places]){
    const district=p.id<0?'紫禁城':districtName(p)
    const tags=isSideGate(p.id)?'三台四门 侧门 掖墙 角门 太和殿两翼 '+(p.x>0?'东侧甬道':'西侧甬道'):p.id<0?'全城 总览 全景 城图 地图':p.id===0?'南门':p.id===11?'北门':p.id===10?'御苑':p.id===1?'金水河':''
    record(p,0,p.id<0?'全城总览':p.name,district,p.form+' '+tags,true)
    const items=placeRows(p.id),book=reading(p.id)
    // Equal search scores should put the start of a couplet ahead of its left leaf.
    const ordered=book?[...items.filter(a=>a.kind!==readingLabel),...letterRows(items,book)]:items
    for(const a of ordered.slice(1)){
      const context=(a.location||p.name)+(a.kind==='内外匾额'?'':' · '+a.kind)
      record(p,a.i,a.title,context,a.tags+' '+(a.slug||''))
    }
    if(walkable(p.id))record(p,'walk',p.name+'漫游',district,'散步 步行 行走 walk')
  }
  return rows
}
function searchKeys(text){
  return text.normalize('NFKC').split('#').at(-1).trim().split(/[\s，、,·｜|\/]+/).filter(Boolean).map(k=>regular(clean(k))).filter(Boolean)
}
function rank(row,words){
  let score=0
  for(const word of words){
    if(!row.terms.includes(word)&&!row.name.includes(word))return -1
    score+=row.isPlace&&(row.slug===word||row.location===word)?115:row.name===word?100:row.name.startsWith(word)?65:row.name.includes(word)?52:
      row.location===word?29:row.location.includes(word)?20:9
  }
  return score+(row.isPlace?12:row.i==='walk'?-8:0)
}
export {searchData,searchKeys,rank,boardGroups,boardLabel}
function boardGroups(){
  const hasGarden=t=>inGarden(entry(t.id))&&!axial.has(t.id)
  return [
    ['中轴线',boards.filter(t=>!t.inside&&axial.has(t.id))],
    ['殿内横匾',boards.filter(t=>t.inside)],
    ['两翼与宫门',boards.filter(t=>!t.inside&&!axial.has(t.id)&&!hasGarden(t))],
    ['御花园',boards.filter(t=>!t.inside&&hasGarden(t))]
  ]
}
function boardLabel(t){
  const {location,sign}=tabletRecord(t)
  return t.inside?location+' · '+sign:sign
}
// A rapid drag can make a mobile browser suppress its next synthetic click.
// On the fixed HUD only, complete a stationary single-finger tap at touchend.
// The canvas, joystick, links and scrollable dialogs keep their own gestures.
function touchButtons(hud){
  let press
  // A second finger landing on the canvas must also cancel a pending tap.
  document.addEventListener('touchstart',e=>{
    const button=e.target.closest?.('button'),t=e.touches[0]
    press=button&&hud.contains(button)&&!button.disabled&&e.touches.length===1?
      {button,id:t.identifier,x:t.clientX,y:t.clientY,time:e.timeStamp}:null
  },{capture:true,passive:true})
  const within=t=>t&&t.identifier===press.id&&Math.hypot(t.clientX-press.x,t.clientY-press.y)<10
  hud.addEventListener('touchmove',e=>{
    if(press&&(e.touches.length!==1||!within(e.touches[0])))press=null
  },{passive:true})
  hud.addEventListener('touchcancel',()=>{press=null},{passive:true})
  hud.addEventListener('touchend',e=>{
    if(!press)return
    const t=e.changedTouches[0],{button,time}=press
    const tap=!e.touches.length&&within(t)&&e.timeStamp-time<650
    press=null
    if(!tap||!e.cancelable||document.elementFromPoint(t.clientX,t.clientY)?.closest('button')!==button)return
    e.preventDefault()
    button.click()
  },{passive:false})
}
export class Interface{
  constructor(api){
    this.api=api;this.id=3;this.idx=0;this.showPins=false;this.immersed=false
    this.buttons=places.map(p=>{
      const e=button(p.name,()=>this.go(p.id), 'tag')
      e.hidden=true;e.setAttribute('aria-label','前往'+p.name)
      $('pins').append(e);return e
    })
    this.exhibitTags=exhibits.map(([name],i)=>{
      const e=button(name,()=>this.go(3,i+5),'tag vessel')
      e.hidden=true;e.setAttribute('aria-label','近看'+name)
      $('pins').append(e);return e
    })
    this.figure=0
    this.magnified=false
    mountIcons()
    this.setupGuide()
    touchButtons($('interface'))
    $('dragMode').onclick=()=>{
      if(api.pov())return
      api.setPanFirst?.(!(api.panFirst?.()??true))
      this.syncMode(true)
    }
    $('outer').onclick=()=>this.identify(-1)
    $('inner').onclick=()=>this.identify(1)
    $('beast').onclick=()=>{
      if(this.magnified){
        const i=this.figure
        this.go(this.id,this.idx);this.figure=i
      }else this.identify(0,true)
    }
    $('tags').onclick=()=>{this.showLabels=!this.showPins;this.setTags(this.showLabels)}
    $('route').onclick=()=>this.guide()
    $('details').onclick=()=>this.details()
    $('toRain').onclick=()=>this.rainTour()
    $('toSnow').onclick=()=>this.go(6,4)
    $('toRoof').onclick=()=>this.go(this.id,roofIndex(this.id))
    $('flow').onclick=()=>api.flow()
    $('waterPlay').onclick=()=>{api.toggleWater();this.conditions()}
    $('previous').onclick=()=>this.step(-1)
    $('next').onclick=()=>this.step(1)
    $('help').onclick=$('credits').onclick=()=>this.help()
    $('immerse').onclick=$('restore').onclick=()=>this.immerse(!this.immersed)
    $('close').onclick=()=>this.close()
    $('panel').addEventListener('click',e=>{if(e.target===$('panel'))this.close()})
    $('brand').onclick=$('home').onclick=()=>this.go(-1)
    $('recenter').onclick=()=>this.go(this.id,api.pov()?'walk':this.idx)
    $('in').onclick=()=>api.zoom(.71)
    $('out').onclick=()=>api.zoom(1.405)
    for(const id of ['day','evening','rain','snow'])$(id).onclick=()=>api.setWeather(id)
    $('north').onclick=()=>api.north()
  }
  setupGuide(){
    this.stack=[]
    this.recent=[]
    this.pinOrder=Array.from(new Set([0,3,7,11,10,2,1,9,4,5,6,8,...places.map(p=>p.id)]))
    const panel=$('panel')
    $('panelBack').onclick=()=>this.back()
    panel.addEventListener('click',event=>{
      this.panelOrigin=event.target.closest('button,a,input')
    },true)
    panel.addEventListener('close',()=>{
      if(!panel.open){this.stack=[];this.panelOrigin=null}
    })
    panel.addEventListener('cancel',event=>{
      const input=panel.querySelector('input[type="search"]')
      if(input?.value){
        event.preventDefault()
        input.value=''
        input.dispatchEvent(new Event('input'))
        input.focus({preventScroll:true})
      }else if(this.stack.length){
        event.preventDefault()
        this.back()
      }
    })
    document.addEventListener('keydown',event=>{
      if(event.defaultPrevented||event.isComposing||event.repeat||event.altKey||event.ctrlKey||event.metaKey||
         !this.api.live()||panel.open||event.target.matches?.('input,textarea,select,[contenteditable]'))return
      if(event.key==='/'){
        event.preventDefault()
        if(this.immersed)this.immerse(false)
        this.guide('places',true)
      }
    })
  }
  close(){
    if(!$('panel').open)return
    this.stack=[]
    this.panelOrigin=null
    $('panel').close()
  }
  heading(title,sub,kind){
    $('panelTitle').textContent=title
    $('eyebrow').textContent=sub
    $('eyebrow').hidden=!sub
    $('panel').dataset.page=kind
    const last=this.stack.at(-1),button=$('panelBack')
    button.hidden=!last
    button.title=last?'返回'+last.title:''
    button.setAttribute('aria-label',button.title||'返回上一级')
  }
  back(){
    const panel=$('panel'),older=this.stack.pop()
    if(!older)return this.close()
    this.heading(older.title,older.sub,older.kind)
    $('panelBody').replaceChildren(...older.nodes)
    this.panelOrigin=null
    panel.scrollTop=older.top
    const focus=older.anchor?.isConnected?older.anchor:$('panelTitle')
    focus.focus({preventScroll:true})
  }
  panel(title,sub,kind='story'){
    const panel=$('panel'),body=$('panelBody')
    if(!panel.open)this.stack=[]
    else{
      // Keep the actual nodes. Going back restores a typed query, the user's
      // scroll position, keyboard focus and expanded groups without a refetch.
      const anchor=this.panelOrigin||document.activeElement
      if(this.stack.length>=12)this.stack.shift()
      this.stack.push({title:$('panelTitle').textContent,sub:$('eyebrow').textContent,
        kind:panel.dataset.page,nodes:[...body.childNodes],top:panel.scrollTop,anchor})
    }
    this.panelOrigin=null
    this.heading(title,sub,kind)
    body.replaceChildren()
    if(!panel.open)panel.showModal()
    $('panelTitle').focus({preventScroll:true})
    panel.scrollTop=0
    return body
  }
  setTags(on){
    this.showPins=on
    $('tags').setAttribute('aria-pressed',String(on))
    if(!on){
      for(const e of [...this.buttons,...this.exhibitTags])e.hidden=true
      $('procession').hidden=true
    }
    this.api.overlay()
  }
  immerse(on){
    this.immersed=on
    $('interface').hidden=on
    $('restore').hidden=!on
    document.body.classList.toggle('immersed',on)
    $('pins').hidden=on
    if(on){this.measure=false;$('ruler').hidden=true}
    this.close()
    if(!on)this.api.overlay()
  }
  neighbour(by){
    const list=neighbours(this.id,this.api.pov())
    const i=this.id<0?(by>0?-1:0):list.indexOf(this.id)
    return list[(i+by+list.length)%list.length]
  }
  step(by){this.station(this.neighbour(by))}
  station(id){this.go(id,this.api.pov()&&walkable(id)?'walk':0)}
  go(id,idx=0){
    if(idx!=='walk'&&!views(id)[idx])return
    this.close()
    this.api.go(id,idx)
  }
  choose(id,i){
    if(i==='walk')return this.go(id,i)
    if(rainView({place:id,framing:i})&&this.api.mode()!=='rain')this.api.setWeather('rain',false)
    if(id===6&&i===4&&this.api.mode()!=='snow')this.api.setWeather('snow',false)
    this.go(id,i)
  }
  rainTour(id=this.id){
    const k=rainStopIndex(id)
    if(k<0||rainView({place:this.id,framing:this.idx})&&this.id===id&&this.api.mode()==='rain')return this.drainage()
    if(this.api.mode()!=='rain')this.api.setWeather('rain',false)
    this.go(id,k)
  }
  drainage(){
    const b=this.panel('雨中寻龙','石雕水口 · '+rainStops.length+' 处','album')
    b.append(el('p','','选地点后切到雨景。换站仍会下雨，可在右上角切回日景。'))
    const groups=groupBy(rainStops,id=>districtOf(entry(id)))
    for(const key of new Set([...districtOrder,...groups.keys()])){
      if(!groups.has(key))continue
      const grid=el('div','sides')
      for(const id of groups.get(key)){
        const item=button(shortName(id),()=>this.choose(id,rainStopIndex(id)))
        item.setAttribute('aria-current',String(this.id===id&&rainView({place:id,framing:this.idx})))
        grid.append(item)
      }
      b.append(el('h3','',key),grid)
    }
    const pool=el('div','row')
    pool.append(button('堆秀山 · 石狮水法',()=>{this.api.setWeather('rain',false);this.go(54,detailIndex(54,'jet'))},'outline'))
    b.append(pool,el('p','note','“千龙吐水”是三大殿台基排水的著名景象。其他院落按模型中石台基的高度、栏杆和台阶分布推定排水口，不代表逐个实测的位置和数量。'))
  }
  conditions(){
    const {id,idx,api}=this,walk=api.pov()
    const sky=api.mode(),rain=sky==='rain',snow=sky==='snow',storm=rain||snow
    const spout=rainView({place:id,framing:idx})
    const q=subject(id,idx)
    const intimate=!walk&&(q?.kind==='plaque'||q?.kind==='room'||q?.a?.inside||id===3&&idx>=23&&idx<=26||id===11&&idx===2)
    $('interface').classList.toggle('interior',!!intimate)
    const focused=!!q||id===3&&idx>=21||id===35&&idx>=2
    const jet=!walk&&id===54&&['jet','basin','mouth','relief'].includes(q?.slug)
    const flow=$('flow'),play=$('waterPlay')
    $('weatherBar').hidden=!(storm||jet&&!api.software())
    flow.hidden=!storm
    const strength=(api.strong()?'大':'小')+(snow?'雪':'雨')
    const other=(api.strong()?'小':'大')+(snow?'雪':'雨')
    flow.textContent='转'+other
    flow.title='当前'+strength+'，切换为'+other
    flow.setAttribute('aria-label',flow.title)
    play.textContent=api.playing()?'暂停':'播放'
    play.hidden=!!api.software()
    play.title=play.textContent+(jet&&!storm?'水法':snow?'下雪':'下雨')+'动画'
    play.setAttribute('aria-label',play.title)
    const mayDrain=rainStops.includes(id)
    const list=rain&&(spout||!mayDrain)
    $('toRain').hidden=walk||snow||focused||rain&&spout||!(rain||id===3&&idx<2||spout)
    $('rainLabel').textContent=list?'雨中寻龙':id===3?'千龙吐水':id===50?'池壁出水':'螭首吐水'
    $('toRain').title=list?'选一处看排水':'切到雨景，近看'+shortName(id)+'出水'
    $('toSnow').hidden=!snow||walk||focused||id===6&&idx===4
    $('toRoof').hidden=storm||walk||!roofStops.includes(id)||idx!==0&&!(id===3&&idx===1)
    if(spout){
      $('name').textContent=id===50?'池壁石蟠首':rain?(id===3?'千龙吐水':'螭首吐水'):'排水螭首'
      this.contextHint=rain?'在右上角切换雨量，看水势变化':'切换到下雨，看石雕水口如何排水'
    }
    if(id===6&&idx===4){
      $('name').textContent=snow?'红墙白雪':'宫墙'
      $('district').textContent='乾清门 · 横街'
    }
    this.syncMode()
    document.body.classList.toggle('snow',snow)
    const name=$('name').textContent,place=entry(id).name
    $('name').classList.toggle('long',name.length>4)
    $('details').setAttribute('aria-label','查看'+name+'介绍')
    $('details').title='查看'+name+'介绍'
    const suffix=walk?'漫游':name===place?'':name
    const title=(snow?'雪中':rain?'雨中':sky==='evening'?'夕照':'')+place+(suffix?' · '+suffix:'')+' · 紫禁城中轴入画'
    if(document.title!==title)document.title=title
  }
  syncMode(changed=false){
    const mode=$('dragMode'),walk=this.api.pov()
    mode.hidden=walk
    if(walk)return
    const mobile=matchMedia('(pointer:coarse)').matches
    const pan=this.api.panFirst?.()??true
    const current=pan?'平移':'旋转',alternate=pan?'旋转':'平移'
    mode.querySelector('use').setAttribute('href','#ico-'+(pan?'pan':'orbit'))
    mode.querySelector('span').textContent=current
    mode.title='当前拖动'+current+'，点此切换为'+alternate
    mode.setAttribute('aria-label',mode.title)
    mode.setAttribute('aria-pressed',String(!pan))
    const gesture=mobile?'单指'+current+' · 双指缩放和旋转':
      pan?'拖动平移 · 右键旋转 · 滚轮对准缩放':'拖动旋转 · 点“旋转”切回平移'
    const hint=mobile?gesture:pan?'拖动平移 · 右键旋转 · W/S 缩放 · A/D 左右移':'拖动旋转 · W/S 缩放 · A/D 左右移'
    $('hint').textContent=changed?gesture:this.contextHint||hint
    if(changed&&getComputedStyle($('hint')).display==='none')this.tip(gesture,1850)
  }
  tip(message,time){
    this.tipMessage=message
    notice(message,time)
  }
  label(id,idx){
    const p=entry(id),api=this.api,walk=api.pov(),choices=views(id)
    if($('notice').textContent===this.tipMessage)$('notice').hidden=true
    const wasWalking=this.walking
    this.id=id;this.idx=idx;this.measure=this.measureNext===id;this.measureNext=null;this.walking=walk
    this.figure=0;this.magnified=false
    $('procession').hidden=true
    for(const e of this.exhibitTags)e.hidden=true
    $('ruler').hidden=true
    $('walkPad').hidden=!walk
    const mobile=matchMedia('(pointer:coarse)').matches
    this.contextHint=''
    if(walk)$('hint').textContent=mobile?'推摇杆行走 · 单指环顾':'WASD 行走 · ← → 转身 · Shift 加速'
    const main=neighbours(id,walk)
    const title=(name,zone,count)=>{
      $('name').textContent=name
      $('district').textContent=zone
      $('counter').textContent=count
      $('counter').hidden=!count
    }
    const progress=(at,total)=>pad(at+1)+' / '+pad(total)
    title(p.name,walk?'漫游起点':p.zone,id<0?'总览':progress(main.indexOf(id),main.length))
    $('recenter').title=(walk?'回到漫游起点':'当前视角复位')+(mobile?'':' (R)')
    $('recenter').setAttribute('aria-label',$('recenter').title)
    const row=$('views')
    const turnKey=row.querySelector('button[data-turn]:focus-visible')?.dataset.turn
    row.replaceChildren()
    const add=(text,fn,selected,cls='')=>{
      const e=button(text,fn,cls)
      if(selected!=null)e.setAttribute('aria-pressed',String(selected))
      row.append(e)
      return e
    }
    const visit=(text,j)=>Number.isInteger(j)&&j>=0&&choices[j]?add(text,()=>this.choose(id,j),idx===j):null
    const byKey=(text,key)=>visit(text,detailIndex(id,key))
    const explore=(text='选景')=>{
      const b=add(text,()=>this.near(id),null,'explore')
      b.title='查看'+p.name+'全部视角'
      b.setAttribute('aria-haspopup','dialog')
      b.insertAdjacentHTML('beforeend',icon('list'))
      return b
    }
    const up=()=>{
      const e=add('返回',()=>this.go(id),null,'leave')
      e.title='返回'+p.name+choices[0][0]
      e.insertAdjacentHTML('afterbegin',icon('prev'))
    }
    const start=()=>{
      if(!walkable(id))return
      const e=add('漫游',()=>this.go(id,'walk'),null,'stroll')
      e.insertAdjacentHTML('afterbegin',icon('walk'))
      e.setAttribute('aria-label','地面漫游')
      e.title='从'+p.name+'出发步行游览'
    }
    const stepping=(list,here,choose,menu,unit='处')=>{
      if(list.length>1)add('上一'+unit,()=>choose(list[(here+list.length-1)%list.length]))
      menu()
      if(list.length>1)add('下一'+unit,()=>choose(list[(here+1)%list.length]))
    }
    const series=(list,unit='处')=>{
      const here=list.indexOf(idx)
      if(here<0||list.length<2)return explore()
      stepping(list,here,i=>this.choose(id,i),()=>explore(),unit)
    }
    const q=subject(id,idx),roof=ridgeView(id,idx)
    const rain=rainView({place:id,framing:idx}),exhibit=id===3&&exhibitAt(idx)
    if(walk){
      const back=add('退出漫游',()=>this.go(id),null,'leave')
      back.insertAdjacentHTML('afterbegin',icon('prev'))
      const first=add('回到起点',()=>this.go(id,'walk'))
      first.insertAdjacentHTML('afterbegin',icon('reset'))
      add('换起点',()=>this.guide())
      if((mobile||innerWidth<890)&&!wasWalking&&!this.walkHint){
        this.tip('推摇杆行走，拖动画面看四周',2400)
        this.walkHint=true
      }
    }else if(id<0){
      choices.forEach(([t],j)=>visit(t,j))
      add('从午门出发',()=>this.go(route[0].id),null,'stroll')
    }else if(q?.a?.lettering&&reading(id)){
      const {overview,leaves,groups}=reading(id)
      const n=leaves.findIndex(v=>v.i===idx)
      title(q.title,p.name,n<0?'殿内':((q.a.screen?'屏联 ':'楹联 ')+progress(n,leaves.length)))
      visit('回明间',detailIndex(id,'inside'))?.classList.add('leave')
      if(n<0){
        if(groups.size>1){
          for(const [pair,items]of groups){
            const t=pair==='front'?'前联':'后联'
            const e=visit('读'+t,items[0].i)
            e.title='从'+items[0].title+'读起'
          }
        }else{
          for(const item of leaves)visit(item.hand==='right'?'读右幅':'读左幅',item.i)
        }
        byKey('看匾','motto')
        explore()
        this.contextHint='面向御座，从右幅读到左幅'
      }else{
        const turn=(caption,dir)=>{
          const leaf=leaves[(n+dir+leaves.length)%leaves.length]
          const e=visit(caption,leaf.i)
          e.title=caption+' · '+leaf.title
          e.setAttribute('aria-description',leaf.title)
          e.dataset.turn=String(dir)
        }
        if(leaves.length>2)turn('上一幅',-1)
        visit('看全联',overview)
        turn(leaves.length===2?(leaves[n].hand==='right'?'读左幅':'读右幅'):'下一幅',1)
        const info=add('释文',()=>this.details())
        info.title='读'+q.title+'的释文与来源'
        info.setAttribute('aria-haspopup','dialog')
        this.contextHint='先右后左 · 点“释文”看题字与出处'
      }
    }else if(throneStudy(id,q)){
      title(q.title,p.name,'明间')
      byKey('回明间','inside')?.classList.add('leave')
      byKey('看匾','motto')
      byKey('楹联','couplets')
      if(q.slug==='band')byKey('御座','screens')
      else byKey('五龙','band')
      explore()
    }else if(q){
      const {kind,a,slug}=q
      const counter={plaque:'匾额',room:'殿内',vessel:'门海',study:'细看',bronze:'瑞兽',lion:'铜狮'}
      title(q.title,locationName(id,q),counter[kind]||'细看')
      up()
      if(kind==='plaque'){
        const list=boardGroups().flatMap(([,items])=>items)
        const n=list.indexOf(a)
        if(n>=0)$('counter').textContent='匾额 '+progress(n,list.length)
        stepping(list,n,e=>this.go(e.id,detailIndex(e.id,tabletKey(e))),()=>add('匾目',()=>this.album()),'匾')
        this.contextHint=tabletRecord(a).direction+'读 · 点匾名看释文和出处'
        if(a.inside){
          const door=byKey('进殿','inside')
          if(door&&reading(id)){
            if(id===19){
              byKey('屏联','couplets')
              this.contextHint='点座屏的任一侧近看御笔'
            }else{
              door.title='进明间看楹联和御座'
              this.contextHint='点“进殿”看楹联和御座'
            }
          }
        }
        else if(a.i===11)visit('院名',2)
        else byKey('内匾','motto')
      }else if(kind==='room'){
        if(reading(id)){
          byKey(id===19?'屏联':'楹联','couplets')
          if(detailIndex(id,'screens')>=0)byKey('御座','screens')
          else byKey('看匾','motto')
          add('殿目',()=>this.album('room'))
        }else stepping(roomsInTour,roomsInTour.indexOf(id),k=>this.go(k,detailIndex(k,'inside')),()=>add('殿目',()=>this.album('room')),'殿')
        explore()
      }else if(kind==='lion'){
        const set=['lion','cub','face','male','ball'].map(k=>detailIndex(id,k)).filter(k=>k>=0)
        series(set)
        add('各处瑞兽',()=>this.album('lion'))
      }else if(kind==='bronze'){
        if(id===44){byKey('火鬃','fire');byKey('钩爪','claw')}
        if(id===38)byKey('火鬃','fire')
        explore()
        add('各处瑞兽',()=>this.album('lion'))
      }else if(kind==='vessel'){
        byKey('缸身','vat');byKey('衔环','bail');byKey('缸口','rim')
        add('各处门海',()=>this.album('vessel'))
      }else{
        if(slug==='flanks'||slug==='courts'||isSideGate(id))add('四门',()=>this.flankMenu())
        const post=id===3&&a.inside
        const group=choices.map((v,k)=>({k,q:v[10]})).filter(t=>t.q?.kind===kind&&!t.q.a?.lettering&&!throneStudy(id,t.q)&&
          (!!t.q.a?.inside===!!a.inside)&&(!post||!!t.q.a?.dais===!!a.dais)).map(t=>t.k)
        if(group.length>1)$('counter').textContent='细看 '+progress(group.indexOf(idx),group.length)
        series(group)
        if(post)visit(a.dais?'宝座':'金柱',a.dais?25:24)
        else if(a.inside)byKey('明间','inside')
        else if(group.length<2&&detailIndex(id,'plaque')>=0)byKey('看匾','plaque')
      }
    }else if(id===35&&idx>=2){
      const list=choices.map((_,i)=>i).slice(2)
      title(choices[idx][0],'九龙壁',progress(idx-2,list.length))
      up()
      stepping(list,idx-2,i=>this.go(id,i),()=>explore(),'龙')
      visit('正龙',choices.findIndex(v=>v[0]==='正龙'))
      this.contextHint='点龙身切换 · 点名称看介绍'
    }else if(rain){
      title('排水螭首',shortName(id)+(id===50?' · 池壁':' · 台基'),'排水')
      up()
      if(id===3){
        for(const j of [11,12,13])visit(choices[j][0],j)
        add('各处',()=>this.drainage())
      }else stepping(rainStops,rainStops.indexOf(id),i=>this.rainTour(i),()=>add('雨中寻龙',()=>this.drainage()))
    }else if(roof||id===3&&idx>=14&&idx<=20){
      title(id===3?choices[idx][0]:'仙人走兽',shortName(id),'飞檐')
      up()
      if(id===3){
        const list=choices.map((_,i)=>i).filter(i=>i===3||i>=14&&i<=20)
        series(list)
        add('各处飞檐',()=>this.corners())
      }else{
        stepping(roofStops,roofStops.indexOf(id),i=>this.go(i,roofIndex(i)),()=>add('各处飞檐',()=>this.corners()))
        explore()
      }
      if(roof)this.contextHint='点兽名放大 · 两侧箭头逐一看'
    }else if(exhibit){
      title(exhibit[0],p.name,'丹陛')
      up()
      visit('丹陛',4)
      series(choices.map((_,i)=>i).filter(i=>exhibitAt(i)),'件')
    }else if(id===3&&hallNames[idx]){
      title(hallNames[idx],p.name,idx<23?'三台':'明间')
      up()
      if(idx===24){byKey('六柱','posts');byKey('鳞甲','scales');byKey('龙爪','talon')}
      else if(idx===25){visit('殿内',23);byKey('椅圈','chair');byKey('座毯','dais')}
      else if(idx===23){visit('金柱',24);visit('宝座',25);visit('藻井',26)}
      else if(idx===26){visit('殿内',23);visit('金柱',24);visit('宝座',25)}
      else{visit('御路',21);visit('石龙',22);visit('殿内',23)}
      if(idx===23&&reading(id))byKey('楹联','couplets')
      else explore()
    }else if(id===5&&[5,6].includes(idx)){
      title(idx===5?'九龙大石雕':'双龙与海水江崖',p.name,'殿后')
      up();visit('殿后',2);visit('石雕',5);visit('双龙',6);explore()
    }else{
      // Always keep the same two anchors on the right. A wider catalogue
      // changes only the entries in the guide, never the number of controls.
      visit(choices[0][0],0)
      if(id===35){
        visit('侧看',1);add('逐龙',()=>this.go(id,2))
        this.contextHint='点龙身逐条近看 · 点名称看介绍'
      }else if(id===11&&idx===2){
        title('故宫博物院','神武门北面','院名')
        byKey('门名','plaque')
        add('匾目',()=>this.album())
        this.contextHint='院名从左向右读 · 门名在上方城楼'
      }else if(id===10){
        if(idx===4)title('人字柏','天一门内','御花园')
        else if(idx)title(choices[idx][0],p.name,'园中')
        visit(idx?choices[idx][0]:'钦安殿',idx||1)
        add('三路',()=>this.gardenMenu())
      }else{
        const primary=new Map()
        const track=(label,k)=>{
          if(typeof k==='string')k=detailIndex(id,k)
          if(k>0&&choices[k]&&!primary.has(k))primary.set(k,label)
        }
        if(idx)track(choices[idx][0],idx)
        if(id===11)track('门额',2)
        if(id===36)track('垂莲',2)
        if(id===5)track('石雕',5)
        if(id===54)track('水法','jet')
        if(id===45)track('跪象','kneeling')
        if(id===34)track('断虹桥','bridge')
        if(id===52||id===53)track('盘龙','well')
        track('看匾','plaque');track('殿内','inside')
        track('铜狮','lion');track('瑞兽','bronze')
        track('门海','vat')
        track(choices[1]?.[0],1);track(choices[2]?.[0],2)
        for(const [k,t]of [...primary].slice(0,2))visit(t,k)
      }
      if(choices.length>3||id===35)explore()
      start()
    }
    if(turnKey)row.querySelector('[data-turn="'+turnKey+'"]')?.focus({preventScroll:true})
    $('previous').title='上一站 · '+entry(this.neighbour(-1)).name
    $('next').title='下一站 · '+entry(this.neighbour(1)).name
    for(const btn of [$('previous'),$('next')])btn.setAttribute('aria-label',btn.title)
    document.querySelector('.journey').setAttribute('aria-label',walk?'漫游路线':axial.has(id)||id<0?'中轴导览':districtOf(p)+'导览')
    this.conditions()
    const name=$('name').textContent
    $('announce').textContent=p.name+'，'+(walk?'地面漫游':name===p.name?choices[idx][0]:name)
    const key=walk?'walk':idx
    const caption=name===p.name?(walk?'漫游':idx?choices[idx][0]:''):name
    this.recent=[{id,i:key,title:caption?p.name+' · '+caption:p.name},...this.recent.filter(r=>r.id!==id||r.i!==key)].slice(0,6)
    this.setTags(this.showLabels!==false&&(roof||id===3&&idx===4||id===-1||this.showLabels===true&&!idx&&!walk))
  }
  frame(cam){
    if(!cam)return
    $('needle').style.transform='rotate('+cam.yaw+'rad)'
    if(this.immersed)return
    const {w,h}=cam
    if(this.showPins&&ridgeView(this.id,this.idx))this.drawFigure(cam)
    else if(this.showPins&&this.id===3&&this.idx===4)this.drawExhibits(cam)
    else if(this.showPins){
      const narrow=w<620,short=h<521
      const used=[],shown=new Set()
      const candidates=[this.id,...this.pinOrder]
      for(const id of candidates){
        if(id<0||shown.has(id))continue
        if(cam.span>655&&shown.size>=(w<520?7:short?8:13))break
        const p=entry(id),e=this.buttons[id]
        const [X,Y,d]=cam.project(p.x,p.h,p.z)
        const pointY=Y-18,half=p.name.length*(narrow?6:7)+14
        if(d<cam.dist*.22||d>cam.dist*1.77+30||X-half<8||X+half>w-9||pointY<(short?61:narrow?89:109)||pointY>h-(short?83:w<=890?170:130))continue
        if(X+half>w-79&&pointY>h*.13&&pointY<h*.83)continue
        if(used.some(([x,y,r])=>Math.abs(X-x)<half+r+8&&Math.abs(pointY-y)<(short?31:39)))continue
        if(d>cam.dist*1.4&&cam.span<65&&id!==this.id)continue
        used.push([X,pointY,half])
        e.style.left=Math.round(X)+'px';e.style.top=Math.round(pointY)+'px'
        e.hidden=false;e.classList.toggle('current',id===this.id)
        shown.add(id)
      }
      this.buttons.forEach((n,i)=>{if(!shown.has(i))n.hidden=true})
    }
    if(this.measure)this.drawMeasure(cam)
  }
  identify(step,closeup=this.magnified){
    const marks=this.api.markers()
    if(!marks?.length)return
    this.figure=(this.figure+step+marks.length)%marks.length
    this.magnified=closeup
    if(closeup)this.api.sculpture(marks[this.figure])
    else this.api.overlay()
  }
  pointToFigure(cam,x,y){
    if(!ridgeView(this.id,this.idx)||this.immersed||!this.showPins||cam.span>26)return false
    const marks=this.api.markers()
    if(!marks?.length)return false
    let best=-1,d=0
    for(let i=0;i<marks.length;i++){
      const [X,Y,z]=cam.project(...marks[i])
      const r=Math.hypot(x-X,(y-Y)*.607)
      if(z>0&&r<Math.max(23,.36*cam.focal/z)&&(best<0||r<d)){best=i;d=r}
    }
    if(best<0)return false
    this.identify(best-this.figure,this.magnified||best===this.figure)
    return true
  }
  drawFigure(cam){
    const tag=$('procession')
    const p=this.api.markers()?.[this.figure]
    if(!p||cam.span>26){tag.hidden=true;return}
    const [X,Y,d]=cam.project(...p),name=procession[this.figure]
    const top=Y-Math.max(12,cam.focal*.416/d)-19
    // The mobile weather and compass controls move between rows. Use
    // their rendered edges instead of assuming a fixed header height.
    tag.hidden=false
    const box=e=>e.getBoundingClientRect()
    const half=tag.offsetWidth/2,height=tag.offsetHeight
    const topTools=box(document.querySelector('.tools'))
    const orbit=box(document.querySelector('.orbit'))
    const weather=box($('weatherBar'))
    const upper=[$('toRoof'),$('toSnow'),$('toRain')].filter(e=>!e.hidden).map(box)
    const x1=Math.max(5,...upper.map(b=>b.right))+half+6
    const x2=Math.min(weather.width?weather.left:cam.w-5,orbit.left)-half-6
    const ceiling=Math.max(topTools.bottom,box($('brand')).bottom)+height+7
    const below=Math.max(ceiling,weather.bottom+height+7,...upper.map(b=>b.bottom+height+7))
    const panelY=box(document.querySelector('.console')).top-8
    const edge=top>orbit.top-3&&top<orbit.bottom+height+3?orbit.left-7:cam.w-8
    const mid=Math.max(half+8,Math.min(edge-half,X))
    const docked=d<.01||top<below||top>panelY||Math.abs(X-mid)>half-10
    const dockX=x1<=x2?Math.max(x1,Math.min(cam.w*.5,x2)):cam.w*.5
    const dockY=x1<=x2?ceiling:below
    tag.classList.toggle('docked',docked)
    tag.style.setProperty('--offset',Math.round(X-mid)+'px')
    tag.style.top=Math.round(docked?dockY:top)+'px'
    tag.style.left=Math.round(docked?dockX:mid)+'px'
    const button=$('beast')
    const action=this.magnified?'返回脊兽全景':'近看'
    button.title=this.magnified?'返回脊兽全景 · '+name:action+name
    button.setAttribute('aria-label',button.title)
    button.innerHTML=name+icon(this.magnified?'minus':'plus')
  }
  drawExhibits(cam){
    const occupied=[],edge=cam.w<650?26:30
    const bottom=cam.h-(cam.h<=520?78:cam.w<891?168:155)
    const points=exhibits.map(([, [x,,z]],i)=>cam.project(x,[10.6,11.82,10.25,10.46,10.9,9.9][i],z))
    for(let i=0;i<this.exhibitTags.length;i++){
      const e=this.exhibitTags[i],[X,Y,D]=points[i]
      // Fan out the captions without moving their anchor on the 3D object.
      const partner=[-1,2,1,5,-1,3][i]
      const mate=points[partner],paired=mate&&Math.abs(X-mate[0])<2*edge+6&&Math.abs(Y-mate[1])<92
      const dir=paired?(X>mate[0]||X===mate[0]&&i>partner?1:-1):0
      const left=Math.max(edge+4,Math.min(cam.w-edge-4,X+(edge+6)*dir))
      const lift=paired?34:17
      const y=Y-lift
      e.hidden=D<0||X<2||X>cam.w-2||y<(cam.h<=520?79:120)||y>bottom
        ||(left>cam.w-87&&y>cam.h*.22&&y<cam.h*.69)
        ||occupied.some(([a,b])=>Math.abs(a-left)<2*edge&&Math.abs(b-y)<47)
        ||points.some(([u,v],k)=>i!==k&&Math.abs(u-left)<edge&&v<y+2&&v>y-35)
      if(e.hidden)continue
      e.style.left=Math.round(left)+'px';e.style.top=Math.round(y)+'px'
      e.style.setProperty('--stem',Math.hypot(X-left,lift)+'px')
      e.style.setProperty('--angle',Math.atan2(left-X,lift)+'rad')
      e.style.setProperty('--drop',lift+'px')
      e.style.setProperty('--nudge',X-left+'px')
      occupied.push([left,y])
    }
  }
  drawMeasure(cam){
    const p=entry(this.id)
    const R=$('ruler')
    const tx=p.id===28?0:p.w*.574
    const a=p.x+tx*Math.cos(cam.yaw),b=p.z-tx*Math.sin(cam.yaw)
    const height=p.id===0?12:p.h
    const [x,y,d]=cam.project(a,height,b),[X,Y,D]=cam.project(a,0,b)
    R.hidden=d<=0||D<=0||Y-y<40||Y<0||y>cam.h||X<0||x>cam.w
    if(R.hidden)return
    const left=cam.w-74
    const lx=Math.min(left,Math.max(52,x)),rx=Math.min(left,Math.max(52,X))
    R.querySelector('path').setAttribute('d','M'+(lx-9)+' '+y+'h18m-9 0L'+rx+' '+Y+'m-9 0h18')
    const s=R.querySelector('span')
    s.textContent=(p.id===0?'墩台 ':'')+Number(height).toFixed(p.id===0||p.id===11||p.id===14?0:2)+' m'
    s.style.left=((lx+rx)*.5)+'px'
    s.style.top=((y+Y)*.5)+'px'
  }
  corners(){
    const b=this.panel('各处飞檐','沿着屋脊 · '+roofStops.length+' 处','album')
    b.append(el('p','','点走兽上方的名称放大，两侧箭头逐只看。切换宫殿可选“上一处”或“下一处”。'))
    const groups=groupBy(roofStops,id=>districtOf(entry(id)))
    for(const key of new Set([...districtOrder,...groups.keys()])){
      if(!groups.has(key))continue
      const grid=el('div','sides')
      for(const id of groups.get(key)){
        const item=button(shortName(id),()=>this.go(id,roofIndex(id)))
        item.setAttribute('aria-current',String(this.id===id&&ridgeView(id,this.idx)))
        grid.append(item)
      }
      b.append(el('h3','',key),grid)
    }
    b.append(el('p','note','太和殿为十兽特例，仙人在前，垂兽在后。各处造型、用色和部分走兽数量参考公开图文与建筑等级推定。'))
  }
  craft(){
    const b=this.panel('建筑细看','循着构件  ·  由近及远')
    const group=(name,items)=>{
      b.append(el('h3','',name))
      const grid=el('div','sides')
      for(const [title,id,j] of items){
        const c=button(title,()=>this.choose(id,j))
        c.setAttribute('aria-current',String(this.id===id&&this.idx===j))
        grid.append(c)
      }
      b.append(grid)
    }
    group('太和殿 · 从御路到宝座',hallFocus.map(([t],j)=>[['三台御路','石龙','殿内','贴金云龙柱','宝座','藻井'][j],3,21+j]))
    group('御座前的陈设',courtStudies.map(([slug,t])=>[t,3,detailIndex(3,slug)]))
    group('太和殿 · 沥粉贴金',postStudies.map(([slug,t])=>[t,3,detailIndex(3,slug)]))
    const compare=el('div','row')
    compare.append(button('各处飞檐 · 看'+roofStops.length+'处檐角',()=>this.corners(),'action'))
    b.append(compare)
    group('飞檐 · 仰看与俯瞰',[['仙人走兽',3,3],['脊上',3,14],['垂兽',3,15],['正脊大吻',3,16],['勾头滴水',3,17],['斗栱',3,18],['套兽',3,19],['彩椽',3,20],['宝顶',4,2]])
    group('皇极门前 · 琉璃',[['九龙壁',35,0],['正龙',35,6],['垂莲柱',36,2]])
    group('中轴沿线',[['桥拱',1,2],['铜狮',2,2],['丹陛陈设',3,4],['九龙大石雕',5,5],['红墙',6,4],['万春亭',10,2],['人字柏',10,4],['故宫博物院题字',11,2]])
  }
  album(page='plaque'){
    const groups=boardGroups()
    const title={plaque:'匾额寻踪',room:'殿内陈设',vessel:'门海与铜器',lion:'宫门瑞兽'}
    const line={plaque:boards.length+' 方内外匾额',room:roomsInTour.length+' 处明间与御座',vessel:vessels.length+' 处门海与院内陈设',lion:'铜狮、跪象与瑞兽'}
    const b=this.panel(title[page],line[page],'album')
    const grid=(heading,rows)=>{
      const block=el('div','sides smallList')
      for(const [id,slug,label,reading] of rows){
        const k=typeof slug==='number'?slug:detailIndex(id,slug)
        if(k<0||!views(id)[k])continue
        const node=button(label,()=>this.go(id,k))
        if(reading){node.title=reading;node.setAttribute('aria-description',reading)}
        node.setAttribute('aria-current',String(this.id===id&&k===this.idx))
        block.append(node)
      }
      if(block.childElementCount)b.append(el('h3','',heading),block)
    }
    if(page==='plaque'){
      b.append(el('p','note','按汉文读序列名。直匾从上往下读，横匾从右往左读。点开后再点匾名，可看释文和依据。'))
      for(const [heading,rows]of groups){
        grid(heading,rows.map(t=>[t.id,tabletKey(t),boardLabel(t),tabletRecord(t).reading]))
      }
      const extra=el('div','row')
      extra.append(button('另看神武门城台 · 故宫博物院题字',()=>this.go(11,2),'outline'))
      b.append(extra,el('p','note','匾目依通行字释读。书法异体以照片为准。细笔、印文与部分满、蒙文仅示意。'),link('匾额与九龙壁的图像来源','CREDITS.html','source'))
    }else if(page==='room'){
      const here=roomsInTour.indexOf(this.id)
      if(here>=0){
        const row=el('div','row adjacentRooms')
        for(const d of [-1,1]){
          const id=roomsInTour[(here+d+roomsInTour.length)%roomsInTour.length]
          row.append(button((d<0?'上一殿':'下一殿')+' · '+entry(id).name,()=>this.go(id,detailIndex(id,'inside')),'outline'))
        }
        b.append(row)
      }
      grid('进入明间',roomsInTour.map(i=>[i,'inside',entry(i).name]))
      const letters=roomsInTour.filter(id=>reading(id))
      grid('殿内楹联与屏联',letters.map(id=>[id,'couplets',entry(id).name+(id===19?' · 屏联':'')]))
      const seatViews=['leaves','poem','octagon','golden']
      for(const p of places){
        if(p.id===3)continue
        const rows=placeRows(p.id).filter(a=>a.kind==='殿内与陈设'&&a.slug&&a.slug!=='inside'&&!seatViews.includes(a.slug)).map(a=>[p.id,a.slug,a.title])
        if(rows.length)grid(p.name+' · 殿内细看',rows)
      }
      grid('太和殿 · 御座周围',[[3,24,'贴金云龙柱'],[3,25,'金漆宝座'],[3,26,'蟠龙藻井'],[3,'posts','明间六柱']])
      grid('座屏与诗屏',looks.filter(a=>seatViews.includes(a[1])).map(([id,slug,t])=>[id,slug,entry(id).name+' · '+t]))
      if(letters.length)b.append(readingCredit())
      b.append(el('p','note','室内陈设参照公开资料和全景。尺寸、背面及被遮挡的构件仍有推定。'))
    }else if(page==='vessel'){
      grid('门海 · 缸身、衔环与缸口',vessels.map(id=>[id,'vat',shortName(id)+' · 门海']))
      grid('丹陛陈设',exhibits.map(([name],i)=>[3,i+5,'太和殿 · '+name]))
      grid('铜炉、铜亭与日晷',looks.filter(([,slug,t])=>/香炉|铜亭|日晷/.test(t)).map(([id,slug,t])=>[id,slug,shortName(id)+' · '+t]))
      grid('天一门 · 炉耳与兽足',looks.filter(([id,slug])=>id===44&&['smokewindow','ear','leg','pedestal','chasing'].includes(slug)).map(([id,slug,t])=>[id,slug,t]))
      b.append(el('p','note','宫院陈设会随时期调整。位置参照全景与照片，缸身纹理、磨损及被遮挡的细节为推定。'))
    }else{
      grid('雌狮抚幼 · 雄狮踏球',animals.filter(a=>a.side===-1&&a.kind==='guardian').map(a=>[a.id,'lion',entry(a.id).name]))
      grid('承光门 · 铜镀金跪象',[[45,'kneeling','东象'],[45,'westcast','西象'],[45,'trunk','络首与卷鼻'],[45,'saddle','云龙鞍鞯']])
      grid('角与蹄爪',animals.filter(a=>a.side===1&&a.kind==='auspice').map(a=>[a.id,'bronze',entry(a.id).name+' · '+a.type]))
    }
    if(!this.stack.length){
      const row=el('div','row')
      row.append(button('浏览其他主题',()=>this.guide('themes'),'outline'))
      b.append(row)
    }
  }
  subjectPanel(id,q){
    const p=entry(id),{a,kind,slug,title}=q
    const b=this.panel(title,locationName(id,q)+' · '+p.zone)
    if(kind==='plaque'){
      const record=tabletRecord(a)
      const limit=record.columns===1?'未核出的款印与细笔只作示意。':'这里只释读汉文。其他文字及印文未逐字核定。'
      b.append(el('p','',record.reading),el('p','',record.note),
        el('p','note','释文用通行字，原匾的书写细节请参看实景。'+limit))
      for(const [label,url] of tabletLinks(a))b.append(link(label+' ↗',url,'source'))
      b.append(link('底图、作者与改编说明','CREDITS.html#letters','source'))
    }else if(kind==='room'){
      b.append(el('p','',p.story),el('p','note','此视角呈现明间。柱距、家具比例与光线参考全景估计，屏后及两侧室内未完整重建。'))
    }else if(a.lettering){
      const text=a.story.match(/^「([^」]+)」[。]?\s*(.*)$/s)
      if(text){
        b.append(el('p','note','释文'),el('p','inscription',text[1]))
        if(text[2])b.append(el('p','',text[2]))
      }else b.append(el('p','',a.story))
    }else if(kind==='vessel'||kind==='study'){
      b.append(el('p','',a.story),el('p','note',kind==='study'?'轮廓与位置参照公开资料和全景，尺寸及遮挡处为推定。':'缸形、铺首和护栏参照公开照片。磨损和划痕为模拟，实际陈设可能随时间变动。'))
    }else{
      b.append(el('p','',kind==='bronze'?a.type==='麒麟'?'慈宁门前的麒麟有一对角，足下有分开的蹄瓣。':'天一门的獬豸头顶独角，足下有爪。':
        (a.gilded?'近看鎏金下露出铜色的起伏。':'看鬃毛上的螺旋与铸铜表面的斑驳。')+'面向宫门，东侧雄狮足下是绣球，西侧雌狮正抚着仰卧的幼狮。'),el('p','note','据公开资料建模。鬃纹、项饰和背面细节为推定。'))
    }
    if(id===19&&(a.inside||kind==='room'))b.append(link('座屏与陈设 · 材质和出处','CREDITS.html#yangxin','source'))
    if(id===21&&(a.inside||kind==='room'))b.append(link('皇极殿明间 · 材质与来源','CREDITS.html#huangji','source'))
    if(id!==19&&(a.lettering||reading(id)&&(kind==='room'||kind==='plaque'&&a.inside)))b.append(readingCredit())
    if(id===3&&a.inside&&!a.lettering)b.append(link('金柱与宝座 · 制作依据','CREDITS.html#gold','source'))
    if(kind==='plaque')b.append(comparison(p))
    else if(a.ref&&panoUrl(a.ref))b.append(link('全景故宫 · '+a.ref+' ↗',panoUrl(a.ref),'source'))
    else if(a.ref==='石狮水法')b.append(link('北京市园林绿化局 · 图文参考 ↗',photographs[a.ref],'source'))
    else if(a.ref&&photographs[a.ref])b.append(link('实拍参考 · '+a.ref+' ↗',photographs[a.ref],'source'))
    else this.realLink(b,id,kind==='room'||a.inside)
    if(kind!=='plaque')b.append(comparison(p),link('故宫博物院 · 建筑资料',sourceLink(p),'source'))
    const row=el('div','row')
    if(a.lettering&&reading(id)){
      const leaves=reading(id).leaves
      const current=detailIndex(id,slug),i=leaves.findIndex(t=>t.i===current)
      const next=leaves[(i+1)%leaves.length]
      row.append(button('回明间',()=>this.go(id,detailIndex(id,'inside')),'outline'),button((i<0?'先读':'再读')+next.title,()=>this.go(id,next.i),'action'))
    }else if(throneStudy(id,q)){
      row.append(button('回明间',()=>this.go(id,detailIndex(id,'inside')),'outline'),button('选景',()=>this.near(id),'action'))
    }else if(reading(id)&&(kind==='room'||kind==='plaque'&&a.inside)){
      row.append(button(id===19?'看屏联':'看楹联',()=>this.go(id,reading(id).overview),'action'),button(kind==='room'?'殿目':'匾目',()=>this.album(kind),'outline'))
    }else if(id===3&&kind==='study'&&a.inside)row.append(button('看龙首',()=>this.go(3,24),'outline'),button('回明间',()=>this.go(3,23),'action'))
    else if(kind==='study')row.append(button('回到建筑',()=>this.go(id),'outline'),button('选景',()=>this.near(id),'action'))
    else row.append(button('回到建筑',()=>this.go(id),'outline'),button('同类导览',()=>this.album(kind==='bronze'?'lion':kind),'action'))
    b.append(row)
  }
  realLink(b,id,inside=false){
    const ref=relation(id,inside)
    if(ref)b.append(link('全景故宫 · '+ref[0]+' ↗',ref[1],'source'))
  }
  gardenMenu(){
    const b=this.panel('御花园','中路、东路与西路')
    const group=(title,list)=>{
      const grid=el('div','sides smallList')
      for(const item of list){
        const [id,key,label]=Array.isArray(item)?item:[item]
        const i=key?detailIndex(id,key):0
        if(i<0||!views(id)[i])continue
        const btn=button(label||entry(id).name,()=>key?this.choose(id,i):this.station(id))
        btn.setAttribute('aria-current',String(this.id===id&&this.idx===i))
        grid.append(btn)
      }
      b.append(el('h3','',title),grid)
    }
    group('亭内仰望',[[52,'well','万春亭 · 盘龙'],[53,'ceiling','千秋亭 · 双凤'],[49,'ceiling','澄瑞亭 · 金龙'],[50,'grid','浮碧亭 · 百花']])
    group('山石与水',[[54,'jet','石狮水法'],[54,'relief','盆沿浮雕'],[50,'pool','芙蓉出水'],[49,'pool','单券石桥']])
    group('井亭与铜象',[[61,'sky','井上天窗'],[62,'beam','斑竹彩画'],[45,'kneeling','铜镀金跪象'],[45,'saddle','云龙鞍鞯']])
    group('天一门内外',[[44,'cypress','门外连理柏'],[44,'tripod','御路铜香炉'],[44,'bronze','门前獬豸'],[44,'clouds','云鹤影壁'],[44,'plaque','天一门匾'],[44,'goutou','勾头与滴水']])
    group('钦安殿',[[10,'twins','双龙戏水'],[10,'steps','六龙丹陛'],[10,'censer','铜方炉'],[10,'crown','盝顶宝顶'],[10,'eastwing','东香亭'],[10,'vat','月台铜缸'],[10,'finial','龙纹望柱'],[10,'fengpost','凤纹望柱']])
    for(const title of ['中路','东路','西路']){
      const stops=places.filter(p=>inGarden(p)&&gardenLane(p)===title).sort(southFirst).map(p=>p.id)
      group(title,stops)
    }
    const row=el('div','row')
    row.append(button('从坤宁门漫游',()=>this.go(46,'walk'),'action'))
    b.append(row)
  }
  guide(page='places',focus=false,id=this.id){
    const p=entry(id),walk=this.api.pov()
    const body=this.panel('游览紫禁城',(id!==this.id?'查看地点':walk?'漫游起点':'当前位置')+' · '+p.name,'guide')
    const box=el('div','finder')
    const field=el('input')
    field.type='search'
    field.autocomplete='off'
    field.enterKeyHint='search'
    field.placeholder='搜索地点、匾额或构件'
    field.setAttribute('aria-label',field.placeholder)
    const clear=button('清空',()=>{field.value='';update();field.focus({preventScroll:true})},'clear')
    clear.hidden=true
    box.insertAdjacentHTML('afterbegin',icon('search'))
    box.append(field,clear)
    const nav=el('div','guideTabs')
    nav.setAttribute('role','group')
    nav.setAttribute('aria-label','导览分类')
    const list=el('div','guideList'),results=el('div','guideList')
    const count=el('div','resultCount')
    count.setAttribute('role','status')
    const active=el('div','guideContent')
    const categories=[['places','地点'],['themes','主题'],['near','本处']]
    const change=(key,initial=false)=>{
      page=key
      field.value=''
      nav.hidden=list.hidden=false
      results.hidden=count.hidden=clear.hidden=true
      for(const c of nav.children)c.setAttribute('aria-pressed',String(c.dataset.section===page))
      list.replaceChildren()
      if(page==='places')this.placeMenu(list)
      else if(page==='themes')this.topics(list)
      else this.nearList(list,id)
      $('panel').scrollTop=0
      if(!initial)nav.querySelector('[aria-pressed="true"]').focus({preventScroll:true})
    }
    for(const [key,label] of categories){
      const b=button(label,()=>change(key))
      b.dataset.section=key
      if(key==='near')b.title='查看'+p.name+'全部视角'
      nav.append(b)
    }
    body.append(box,nav,active)
    active.append(list,count,results)
    change(page,true)
    const update=()=>{
      const words=searchKeys(field.value),searching=words.length>0
      clear.hidden=!field.value
      list.hidden=searching
      nav.hidden=searching
      count.hidden=results.hidden=!searching
      results.replaceChildren()
      $('panel').scrollTop=0
      if(!searching)return
      const data=this.searchable??=searchData()
      const found=data.map(row=>[row,rank(row,words)]).filter(a=>a[1]>=0).sort((a,b)=>b[1]-a[1])
      count.textContent=found.length?'全城找到 '+found.length+' 项':'没有找到匹配的地点或细节'
      if(!found.length){
        const suggest=el('div','suggest')
        for(const term of ['匾额','走兽','水缸','云龙柱']){
          suggest.append(button(term,()=>{field.value=term;update();field.focus({preventScroll:true})},'outline'))
        }
        results.append(el('p','note','试试建筑名或构件名，也可以把两者分开输入，如“太和殿 金柱”。'),suggest)
        return
      }
      let n=0
      const batch=()=>{
        const end=Math.min(n+24,found.length)
        for(;n<end;n++){
          const [row]=found[n]
          const {i,title,context}=row
          const move=()=>row.isPlace?this.station(row.id):this.choose(row.id,i)
          const text=walk?(row.isPlace&&walkable(row.id)?'漫游 · ':i==='walk'?'':'观察 · '):''
          const c=this.listRow(title,text+context,move)
          c.setAttribute('aria-current',String(this.id===row.id&&i===(walk?'walk':this.idx)))
          results.append(c)
        }
        if(n<found.length){
          const next=button('再看 '+Math.min(24,found.length-n)+' 项',()=>{
            const k=results.childElementCount-1
            next.remove()
            batch()
            results.children[k]?.focus()
          },'outline showMore')
          results.append(next)
        }
      }
      batch()
      const first=found[0][0]
      if(first.id>=0&&found.length<=3&&found.every(([r])=>r.id===first.id)){
        const id=first.id,related=placeRows(id).filter(a=>!found.some(([r])=>r.i===a.i))
        const group=groupBy(related,a=>a.kind)
        const more=el('div','sides smallList')
        const order=new Set(['沿途视角','殿内与陈设','内外匾额','飞檐与屋脊',...group.keys()])
        for(const key of order){
          if(!group.has(key)||more.childElementCount>=4)continue
          const rows=group.get(key)
          const {title,i}=rows[0]
          more.append(button(i?title:entry(id).name+'全貌',()=>this.choose(id,i)))
        }
        if(more.childElementCount)results.append(el('h3','localGroup','也在'+entry(id).name),more)
      }
    }
    field.addEventListener('input',update)
    field.addEventListener('keydown',e=>{
      if(e.isComposing||e.keyCode===229||results.hidden)return
      const first=results.querySelector('button.listRow')
      if(e.key==='Enter'){e.preventDefault();first?.click()}
      if(e.key==='ArrowDown'&&first){e.preventDefault();first.focus()}
    })
    results.addEventListener('keydown',e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key)||e.isComposing)return
      const item=e.target.closest('button.listRow')
      if(!item)return
      e.preventDefault()
      const next=e.key==='ArrowDown'?item.nextElementSibling:item.previousElementSibling||field
      next?.focus()
    })
    if(focus)field.focus({preventScroll:true})
  }
  listRow(title,context,action){
    const b=button('',action,'listRow')
    b.append(el('span','rowTitle',title),el('span','rowNote',context))
    b.insertAdjacentHTML('beforeend',icon('next'))
    return b
  }
  placeMenu(b){
    const walk=this.api.pov()
    const quick=el('div','quick')
    quick.append(button('全城总览',()=>this.go(-1),'outline'),button('两翼与城垣',()=>this.more(),'outline'),button('御花园',()=>this.gardenMenu(),'outline'))
    b.append(quick)
    if(walk)b.append(el('p','note walkNote','选地点可换漫游起点。查看构件或全城总览会退出漫游。'))
    const header=el('h3','tabHeading','中轴线')
    header.append(el('span','tabAside','由南向北 · '+route.length+' 站'))
    b.append(header)
    for(const [i,p] of route.entries()){
      const c=button('',()=>this.station(p.id),'choice')
      c.setAttribute('aria-current',String(this.id===p.id))
      c.append(el('span','index',pad(i+1)),el('span','',p.name),el('span','group',p.zone))
      c.insertAdjacentHTML('beforeend',icon('next'))
      b.append(c)
    }
    if(this.recent.length>1){
      b.append(el('h3','','最近看过'))
      for(const row of this.recent.slice(1)){
        b.append(this.listRow(row.title,row.i==='walk'?'漫游':entry(row.id).zone,()=>this.go(row.id,row.i)))
      }
    }
    b.append(link('建筑核对录 · 查看所有地点的参考资料 ↗','survey.html','source'))
  }
  topics(b){
    const group=(title,items)=>{
      b.append(el('h3','tabHeading',title))
      for(const a of items)b.append(this.listRow(...a))
    }
    group('建筑与纹饰',[
      ['匾额寻踪',boards.length+' 方内外匾额',()=>this.album()],
      ['殿内陈设','明间、楹联与御座',()=>this.album('room')],
      ['各处飞檐',roofStops.length+' 处檐角与脊兽',()=>this.corners()],
      ['建筑细看','御路石龙、金柱和藻井',()=>this.craft()],
      ['石雕与栏杆','御路石、望柱和须弥座',()=>this.collection('stone')],
      ['九龙壁','全壁与九条琉璃龙',()=>this.go(35)]
    ])
    group('宫门与庭院',[
      ...(sideGates.length?[['三台四门','两侧甬道、门窗与掖墙',()=>this.flankMenu()]]:[]),
      ['宫门瑞兽','铜狮、跪象与獬豸',()=>this.album('lion')],
      ['门海与铜器',vessels.length+' 处门海与院内陈设',()=>this.album('vessel')],
      ['庭树与水景','连理柏、十八槐与池石',()=>this.collection('garden')],
      ['御花园','中路、东路与西路',()=>this.gardenMenu()]
    ])
    group('天气与水景',[
      ['雨中寻龙','切到雨景，近看各处排水',()=>this.drainage()],
      ['红墙白雪','切到雪景，前往乾清门',()=>this.choose(6,4)],
      ['石狮水法','堆秀山下的两座石盆',()=>this.go(54,detailIndex(54,'jet'))]
    ])
  }
  flankMenu(){
    const b=this.panel('三台四门','太和殿至保和殿 · 两侧甬道','album')
    const row=(id,key,title)=>{
      const i=key?detailIndex(id,key):0
      if(i<0)return
      const name=title||views(id)[i][10]?.title||views(id)[i][0]
      const e=this.listRow(name,entry(id).name,()=>this.choose(id,i))
      e.setAttribute('aria-current',String(id===this.id&&i===this.idx))
      b.append(e)
    }
    row(3,'flanks','俯看三台四门')
    for(const [heading,side]of [['东侧甬道',1],['西侧甬道',-1]]){
      const sites=sideGates.filter(p=>p.x*side>0).sort(southFirst)
      if(!sites.length)continue
      b.append(el('h3','tabHeading',heading+' · 从南到北'))
      for(const p of sites){
        const m=this.listRow(p.name,p.form,()=>this.station(p.id))
        m.setAttribute('aria-current',String(p.id===this.id&&!this.idx))
        b.append(m)
        const grid=el('div','sides smallList')
        for(const key of ['plaque','portal','slope','lattice','flowers','return']){
          const i=detailIndex(p.id,key)
          if(i<0)continue
          const e=button(key==='plaque'?'看匾':views(p.id)[i][10]?.title||views(p.id)[i][0],()=>this.choose(p.id,i))
          e.setAttribute('aria-current',String(this.id===p.id&&this.idx===i))
          grid.append(e)
        }
        b.append(grid)
      }
    }
    b.append(el('h3','tabHeading','沿三台转一圈'))
    for(const [id,key]of [[3,'eaststeps'],[4,'longsteps'],[5,'courts'],[3,'weststeps']])row(id,key)
  }
  collection(topic){
    const stone=topic==='stone'
    const names=stone?['石雕与栏杆','台基与石雕']:['庭树与水景']
    const points=places.flatMap(p=>placeRows(p.id)).filter(a=>names.includes(a.kind))
    const b=this.panel(names[0],points.length+' 个视角','album')
    for(const [id,rows] of groupBy(points,a=>a.id)){
      const grid=el('div','sides smallList')
      for(const {title,i} of rows){
        const c=button(title,()=>this.choose(id,i))
        c.setAttribute('aria-current',String(this.id===id&&this.idx===i))
        grid.append(c)
      }
      b.append(el('h3','',entry(id).name),grid)
    }
  }
  near(id){this.guide('near',false,id)}
  nearList(b,id){
    const p=entry(id),items=placeRows(id)
    const title=el('h3','tabHeading',p.name)
    title.append(el('span','tabAside',items.length+' 个视角'))
    const top=el('div','row localActions')
    const details=button('地点介绍',()=>this.details(id,true),'outline')
    details.insertAdjacentHTML('afterbegin',icon('book'))
    top.append(details)
    if(walkable(id)){
      const e=button(this.api.pov()&&this.id===id?'退出漫游':'地面漫游',()=>this.go(id,this.api.pov()&&this.id===id?0:'walk'),'action')
      e.insertAdjacentHTML('afterbegin',icon('walk'))
      top.append(e)
    }
    const header=el('div','localHeader')
    header.append(title,top)
    b.append(header)
    const book=reading(id)
    const here=id===this.id?subject(id,this.idx):null
    const indoors=id===this.id&&!this.api.pov()&&(here?.a?.inside||here?.kind==='room'||id===3&&this.idx===23)
    const groups=groupBy(items,v=>v.kind)
    if(sideGates.length&&([3,4,5].includes(id)||isSideGate(id))&&!indoors)b.append(this.listRow('三台四门','两侧甬道、门窗与掖墙',()=>this.flankMenu()))
    const priority=book?[indoors?readingLabel:'沿途视角',readingLabel,'殿内与陈设','内外匾额']:[]
    for(const group of new Set([...priority,...groups.keys()])){
      const entries=groups.get(group)
      if(!entries)continue
      const letters=book&&group===readingLabel
      const points=letters?letterRows(items,book):entries
      const box=el('div','sides smallList'+(letters?' letterGrid':''))
      for(const {title,i}of points){
        const btn=button(title,()=>this.choose(id,i))
        btn.setAttribute('aria-current',String(id===this.id&&i===this.idx&&!this.api.pov()))
        box.append(btn)
      }
      const heading=el('h3','localGroup',id===19&&letters?'座屏御笔':group)
      if(letters)heading.append(el('span','readOrder','面向御座 · 先右后左'))
      b.append(heading,box)
    }
    if(indoors&&[3,4,5].includes(id)&&sideGates.length)b.append(this.listRow('三台四门','两侧甬道、门窗与掖墙',()=>this.flankMenu()))
    if(inGarden(p)){
      const row=el('div','row')
      row.append(button('御花园 · 三路游览',()=>this.gardenMenu(),'outline'))
      b.append(row)
    }
    this.realLink(b,id)
  }
  more(){
    const areas=places.filter(p=>!axial.has(p.id))
    const b=this.panel('两翼与城垣','中轴之外 · '+areas.length+' 处','places')
    const grouped=groupBy(areas,p=>inGarden(p)?'御花园'+gardenLane(p):districtOf(p))
    const order=districtOrder.flatMap(s=>s==='御花园'?['御花园中路','御花园东路','御花园西路']:[s])
    for(const title of new Set([...order,...grouped.keys()])){
      if(!grouped.has(title))continue
      const grid=el('div','sides')
      for(const p of grouped.get(title).sort(southFirst)){
        const c=button(p.name,()=>this.station(p.id))
        c.setAttribute('aria-current',String(p.id===this.id))
        grid.append(c)
      }
      b.append(el('h3','',title),grid)
    }
    b.append(link('建筑核对录 · 查阅全部地点','survey.html','source'))
  }
  details(id=this.id,base=false){
    const p=entry(id),focus=!base&&this.id===id&&subject(id,this.idx)
    if(focus)return this.subjectPanel(id,focus)
    if(!base&&this.id===id&&id===11&&this.idx===2){
      const b=this.panel('故宫博物院','神武门 · 北面城台')
      b.append(el('p','','1971 年，故宫博物院改用郭沫若的题字。这五个字从左向右读。抬头看城楼上檐，另有自上而下书写的门名「神武門」。'),
        link('故宫博物院 · 院名题字沿革','https://www.dpm.org.cn/classify_detail/157426.html','source'),
        link('实拍参考 · 神武门北面',photographs['神武门北面'],'source'),attribution())
      const row=el('div','row')
      row.append(button('看门名',()=>this.go(11,detailIndex(11,'plaque')),'action'),button('匾目',()=>this.album(),'outline'))
      b.append(row)
      return
    }
    if(id===35){
      const b=this.panel('九龙壁','皇极门外  ·  琉璃影壁')
      b.append(el('p','',p.story),el('p','','影壁烧造于乾隆三十七年。壁身长约 29.4 米，九条蟠龙从云水中凸起，最高处离壁面约二十厘米。选择“逐龙”依次看各自的鳞片、爪和火焰宝珠。'),
        el('p','note','龙纹以实物分段照片为底，按轮廓估算浮雕起伏。局部深度、拼缝、须弥座与屋顶尺度有推定。'),
        link('故宫博物院 · 九龙壁',sourceLink(p),'source'))
      this.realLink(b,id)
      b.append(comparison(p),link('原图与浮雕改编 · Francesco Bini · CC BY-SA 4.0','CREDITS.html#dragons','source'))
      const row=el('div','row')
      row.append(button('皇极门',()=>this.go(36),'outline'),button('逐龙近看',()=>this.go(35,2),'action'))
      b.append(row);return
    }
    if(!base&&this.id===id&&id!==3&&ridgeView(id,this.idx)){
      const title=procession[this.figure],marks=this.api.markers(),b=this.panel(title,(id===10?'钦安殿':p.name)+'  ·  仙人走兽')
      b.append(el('p','',notes[this.figure]),el('p','note','此处沙盘刻有骑凤仙人和'+(marks.length-1)+'只走兽，造型、釉色和数量参考公开实景与建筑形制推定。'))
      const row=el('div','row')
      row.append(button('各处飞檐',()=>this.corners(),'outline'),button('看下一只',()=>{this.close();this.identify(1,true)},'action'))
      b.append(row);return
    }
    if(!base&&this.id===5&&id===5&&[5,6].includes(this.idx)){
      const b=this.panel('九龙大石雕','保和殿  ·  殿后御路')
      b.append(el('p','','从横街向南看，石阶正中嵌着一整块巨石。近处是海浪和山峰，云间有九条姿态各异的龙，石边环绕着卷草纹。把视线沿坡面往上移，可以看到它与上层御路相接。'),
        el('p','note','九条龙和海水江崖依实景重新刻画。龙身的盘曲、刻痕和起伏是造型推演。'),
        link('故宫博物院 · 宫中的龙','https://young.dpm.org.cn/node/170','source'))
      const row=el('div','row')
      row.append(button('太和殿石龙',()=>this.go(3,22),'outline'),button(this.idx===5?'近看双龙':'看整块石雕',()=>this.go(5,this.idx===5?6:5),'action'))
      b.append(row);return
    }
    if(!base&&this.id===10&&id===10&&this.idx===4){
      const body=this.panel('人字柏','御花园  ·  天一门内')
      body.append(el('p','','朝北看，柏树从甬路两侧的土槽里长出来，在路中央上方合成一干。西侧斜伸出一根低枝，东侧旧枝的切口就在红色树牌下方。穿过两脚之间的空隙，可以望见钦安殿的丹陛。'),
        el('p','note','故宫《御园赏幽》也称这里的树为连理柏。这里依《故宫学刊》和北京市古树记录，称门内这株为人字柏，门外香炉南边交枝的两树为连理柏。树高、树围与枝条曲线按照片估计。'),
        link('全景故宫 · 天一门北 ↗',panoUrl('天一门北'),'source'),
        link('北京市古树文化智慧化平台 · 故宫人字柏','https://www.bjgswh.com/node/13','source'))
      const row=el('div','row')
      row.append(button('看门外连理柏',()=>this.go(44,detailIndex(44,'cypress')),'outline'),button('钦安殿',()=>this.go(10,1),'action'))
      body.append(row);return
    }
    if(!base&&this.id===id&&id!==3&&rainView({place:id,framing:this.idx})){
      if(id===50){
        const b=this.panel('池壁石蟠首','浮碧亭  ·  池水')
        b.append(el('p','','故宫博物院记载，池水曾从护城河引入，池壁雕有石蟠首出水口。这里按池岸高度演示水流落入池中的弧线。'),el('p','note','出水口的数量、位置和水量尚无实测值。雨天出水是演示效果。'),link('故宫博物院 · 浮碧亭',sourceLink(p),'source'))
        return
      }
      const b=this.panel('排水螭首',p.name+'  ·  台基')
      b.append(el('p','','这处排水口安在石栏望柱下，龙首伸到台基外。下雨时看水柱越过石壁，落到下面的台面。这里的开口、雕饰和落点依照模型的栏杆与台阶推定。'),
        el('p','note','三大殿的台基最能体现“千龙吐水”。各处台基高低不同，落水的弧线也会变化。'))
      const row=el('div','row')
      row.append(button('返回'+p.name,()=>this.go(id),'outline'),button('雨中寻龙',()=>this.drainage(),'action'))
      b.append(row);return
    }
    if(!base&&this.id===3&&id===3&&this.idx>=11&&this.idx<=13){
      const body=this.panel(this.api.mode()==='rain'?'千龙吐水':'排水螭首','太和殿  ·  三台排水')
      body.append(el('p','','看螭首上卷的鼻子下方，雨水从张开的嘴里排出。水柱越过石壁，落到下一层台面。切到“列水”，沿栏杆看过去，再切到“三台”观察不同高度的排水。'),
        el('p','note','选“下雨”就能看到水柱，再点“大雨”或“小雨”改变水势。造型、数量和水量均为示意，水流按重力抛物线估算。'),
        link('故宫博物院 · 太和殿',sourceLink(p),'source'))
      const row=el('div','row')
      row.append(button('回到太和殿',()=>this.go(3),'outline'),button('雨中寻龙',()=>this.drainage(),'action'))
      body.append(row);return
    }
    if(!base&&this.id===3&&id===3&&this.idx>=21&&this.idx<27){
      const i=this.idx,[title,description]=hallFocus[i-21]
      const body=this.panel(title,i<23?'太和殿  ·  汉白玉三台':'太和殿  ·  明间')
      const note=i===24?'直径与数量据故宫博物院资料。龙首、宝珠、鳞片与柱脚据实景重绘，绕柱圈数、背面纹样、爪位和沥粉厚度为推定。':i<23?'台基总高依据故宫博物院公开资料。各段坡度和浮雕布局参照实景重新绘制。':'室内仅表现太和殿明间及周边。金柱数量和直径依据故宫博物院资料，横匾参照照片描摹。陈设、照明和遮挡处细节为推定。'
      body.append(el('p','',description),el('p','note',note),link('故宫博物院 · 太和殿',sourceLink(p),'source'))
      const row=el('div','row')
      body.append(comparison(p))
      if(i>=23&&reading(id))body.append(readingCredit())
      if(i>=23)body.append(link('金柱与宝座 · 制作依据','CREDITS.html#gold','source'),link('全景故宫 · 太和殿宝座 ↗',panoUrl('太和殿宝座'),'source'))
      if(i===23&&reading(id))row.append(button('读楹联',()=>this.go(id,reading(id).overview),'outline'))
      row.append(button('建筑细看',()=>this.craft(),'outline'),button('看'+views(3)[i===26?21:i+1][0],()=>this.go(3,i===26?21:i+1),'action'))
      body.append(row);return
    }
    if(!base&&this.id===3&&id===3&&(this.idx>=14&&this.idx<=20||this.idx===3)){
      const i=this.idx,j=i===3?14:i
      const title=j===14?procession[this.figure]:['垂兽','正脊大吻','勾头与滴水','斗栱','套兽','飞椽与檐椽'][j-15]
      const b=this.panel(title,'太和殿  ·  飞檐细看')
      const intro=[
        notes[this.figure],
        '十只走兽之后，垂兽昂首，双角向后弯，鬣毛顺着脊势展开。看它和行什之间的大小差别。',
        '正脊两端的大吻张口咬住屋脊，背面向上翻卷。太和殿的大吻由十三块琉璃构件拼成，通高 3.40 米，宽 2.68 米。近看侧边，有一条爬龙。',
        '檐口圆形的是勾头，也叫瓦当。它上方凸起的琉璃钉帽遮住固定瓦件的钉子。两枚勾头之间向下垂成尖形的是滴水。下雨时，顺着瓦沟流下的水在尖端滴落。',
        '一攒斗栱由方形的斗和伸出的栱等构件交互叠成。抬头看，层层挑出的栱臂托住屋檐。再看檐口，方形的飞椽头和圆形的檐椽头上下排列。',
        '从仙人脚下往下看，角梁最外端套着一颗张口的兽头。这是套兽。它护住伸出檐角的木构件，位置比脊上的兽低。',
        '檐口上下两排椽头，一方一圆。上排飞椽挑得远，方头绘有金色折线纹。向下退一层，檐椽的圆头绘着团寿纹。沿着椽底往殿内看，还能看到青地描金的花叶。'
      ]
      b.append(el('p','',intro[j-14]))
      if(j===14)b.append(el('p','note',procession.join('、')+'。点走兽上方的名称可放大，两侧箭头逐一切换。'))
      b.append(el('p','note','走兽顺序与大吻高度参照故宫博物院资料。局部曲面、纹饰、色泽和安装细节依据实景照片推定。'))
      b.append(link('故宫博物院 · 太和殿殿顶上的大吻及小兽','https://www.dpm.org.cn/building/talk/223489.html','source'))
      const buttons=el('div','row')
      buttons.append(button('返回太和殿',()=>this.go(3),'outline'),button('看'+views(3)[j===20?14:j+1][0],()=>this.go(3,j===20?14:j+1),'action'))
      b.append(buttons);return
    }
    const exhibit=!base&&this.id===3&&id===3&&exhibitAt(this.idx)
    if(exhibit){
      const body=this.panel(exhibit[0],'太和殿  ·  丹陛陈设')
      body.append(el('p','',exhibit[2]),el('p','note','陈设的位置和装饰细节按资料推定，供外观对照。'))
      body.append(link('故宫博物院 · 太和殿',sourceLink(p),'source'))
      this.exhibitList(body)
      const row=el('div','row')
      row.append(button('回到太和殿',()=>this.go(3),'outline'),button('俯看丹陛',()=>this.go(3,4),'action'))
      body.append(row)
      return
    }
    const body=this.panel(p.name,p.zone+'  ·  '+p.form)
    if(numbers[id]){
      const facts=el('div','facts')
      for(let s of numbers[id])facts.append(el('span','',s))
      body.append(facts)
    }
    body.append(el('p','',p.story))
    this.realLink(body,id)
    if(id===11){
      body.append(link('故宫博物院 · 院名匾额改用郭沫若题字','https://www.dpm.org.cn/classify_detail/157426.html','source'),attribution())
    }
    body.append(comparison(p),link('故宫博物院 · 建筑资料',sourceLink(p),'source'))
    body.lastElementChild.insertAdjacentHTML('beforeend',icon('external'))
    const row=el('div','row')
    if(id<0){
      row.append(button('打开导览',()=>this.guide(),'outline'),button('从午门出发',()=>this.go(route[0].id),'action'))
    }else{
      if(walkable(id)&&(!this.api.pov()||id!==this.id)){
        const start=button('从此漫游',()=>this.go(id,'walk'),'outline')
        start.insertAdjacentHTML('afterbegin',icon('walk'))
        row.append(start)
      }
      if($('panel').dataset.page==='story'&&this.stack.at(-1)?.kind==='guide'){
        row.append(button('返回导览',()=>this.back(),'action'))
      }else row.append(button('全部视角',()=>this.near(id),'action'))
    }
    body.append(row)
    if([0,3,5,11,14,24,25,26,27].includes(id)){
      const scale=el('div','row')
      scale.append(button(this.measure&&this.id===id?'隐藏尺度':'标示高度',()=>{
        this.close()
        if(this.measure&&this.id===id){this.measure=false;$('ruler').hidden=true;return}
        this.measureNext=id
        this.go(id,0)
      },'outline'))
      body.append(scale)
    }
    if(id===36||id===21){
      const row=el('div','row')
      row.append(button('看九龙壁',()=>this.go(35),'outline'),button(id===36?'前往皇极殿':'看皇极门',()=>this.go(id===36?21:36),'outline'))
      body.append(row)
    }
  }
  exhibitList(body){
    const grid=el('div','sides objects')
    for(let i=0;i<exhibits.length;i++){
      const e=button(exhibits[i][0],()=>this.go(3,i+5))
      e.setAttribute('aria-current',String(this.idx===i+5))
      grid.append(e)
    }
    body.append(el('h3','','近看丹陛陈设'),grid)
  }
  local(hit){
    const {part,point:[x,y,z]}=hit
    const hall=this.api.footprint(x,z)
    const name=hall?.[7]||part
    const title=name==='宫苑'?'配院建筑':name
    const area=(z<-110?'内廷':'外朝')+(Math.abs(x)<98?'中路':x>0?'东侧':'西侧')
    const b=this.panel(title,area+'  ·  环境细部')
    const story=hall?'建筑位置依据开放地图轮廓估算。屋面、柱网与高度采用所在院落的示意形制，未逐栋测绘。':'这处构件属于宫城的庭院、廊庑与景观。可以围绕选中的位置旋转，或从导览进入相邻的宫殿。'
    b.append(el('p','',story))
    const row=el('div','row')
    row.append(button('打开导览',()=>this.guide(),'outline'),button('移到这里',()=>{this.close();this.api.focus(hit.point,hall)},'action'))
    b.append(row)
  }
  help(){
    const b=this.panel('游览说明','紫禁城 · 中轴入画','help')
    const info=el('dl','terms')
    const add=(heading,copy)=>info.append(el('dt','',heading),el('dd','',copy))
    const touch=matchMedia('(pointer:coarse)').matches
    const gestures=[
      ['触屏','单指拖动画面平移。双指捏合缩放，转动双指旋转，双击可放大。'],
      ['鼠标','拖动平移，右键拖动或按住 Shift 拖动旋转。滚轮对准要看的地方缩放，双击可放大。']
    ]
    const keys=['看景','按住 W 放大、S 缩小，A 向左移、D 向右移。方向键转动视角，Shift 加方向键平移。可同时按键。按 R 恢复当前视角。']
    if(touch)gestures.push(keys)
    else{gestures.reverse();gestures.unshift(keys)}
    for(const row of gestures)add(...row)
    add('视角','侧边的“平移 / 旋转”显示当前拖动方式，点一下可切换。圆箭头回到当前视角起点，“全城”返回总览。')
    add('导览','按地点逛中轴与两翼，按主题找匾额、飞檐和铜器。选“本处”列出当前地点的全部视角。点左下角的名称读介绍。')
    add('细看','点建筑或构件近看。檐角可点兽名放大，两侧箭头逐只看。若看不到名称，打开右上角的标注。')
    add('漫游','进入地面后，W/S 前进后退，A/D 左右移，← → 转身，Shift 加速。加减键缩放，R 回起点，Esc 退出漫游。触屏推左侧摇杆行走，拖动画面环顾。')
    add('天气','右上角可切换晴日、夕照、下雨和下雪。雨雪可调大小和暂停，换站保留天气。“主题”里可找雨中寻龙、红墙白雪。兼容模式显示静态效果。')
    add('键盘','按 / 搜索，回车前往第一项。Esc 清空搜索、返回上一级或关闭。Home 回全城，H 隐藏或显示界面。')
    b.append(info)
    const row=el('div','row')
    row.append(button('隐藏界面',()=>this.immerse(true),'outline'),button('保存当前画面',()=>{this.close();this.api.capture()},'action'))
    b.append(row,el('div','divider'),el('h3','','示意沙盘 · 非测绘复原'))
    b.append(el('p','note','以一米为场景单位，参照故宫博物院公布的尺寸与形制。建筑轮廓主要依据开放地图，缺少测绘数据的构件、色彩、陈设、树木及城外远景采用推定造型。仅部分殿宇绘有室内，关闭的门不通行。漫游视点高约 1.65 米，路径依据模型估计，不代表实际开放范围或游览路线。'))
    const lines=el('p','note')
    const local=(title,url)=>link(title,url)
    lines.append(local('故宫导览','https://www.dpm.org.cn/Visit.html'),' · ',local('太和殿','https://www.dpm.org.cn/explore/building/236465.html'),' · ',local('太和殿柱网','https://www.dpm.org.cn/explode/others/210282.html'),' · ',local('宫墙','https://www.dpm.org.cn/explore/building/236441.html'))
    const map=el('p','note')
    const download=local('下载轮廓数据','./plan.json');download.download='palace-plan.json'
    map.append(local('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'),'。建筑轮廓、道路、水系及其衍生数据按 ',local('ODbL 1.0','https://opendatacommons.org/licenses/odbl/1-0/'),' 提供。',download)
    const art=el('p','note')
    art.append('石材、灰泥和天空材质取自 ',local('Poly Haven','https://polyhaven.com'),'（CC0）。其他匾额使用 ',local('Ma Shan Zheng','https://github.com/google/fonts/tree/main/ofl/mashanzheng'),'（',local('OFL','./OFL.txt'),'）。')
    b.append(lines,map,art,attribution(),el('p','note','当前渲染方式为 '+this.api.backend()+'。'))
  }
}
