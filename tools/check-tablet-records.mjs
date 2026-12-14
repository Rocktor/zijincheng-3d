// Run from the project root with node tools/check-tablet-records.mjs.
// Use production data, catalogue buttons, dialog code and ranking, without a renderer.
import assert from 'node:assert/strict'
import {boards,detailIndex,subject,views} from '../shots.js'
import {signs,tabletKey} from '../tablet.js'
import {entry} from '../atlas.js'
import {tabletRecord,tabletLinks} from '../tablet-records.js'
import {Interface,searchData,searchKeys,rank,boardGroups,boardLabel} from '../interface.js'

const rows=searchData()
function find(phrase){
  const words=searchKeys(phrase)
  return rows.map(row=>[row,rank(row,words)]).filter(([,score])=>score>=0)
    .sort((a,b)=>b[1]-a[1]).map(([row])=>row)
}
const routeOf=t=>[t.id,detailIndex(t.id,tabletKey(t))]
const list=boardGroups().flatMap(([,items])=>items)
assert.equal(list.length,68)
assert.deepEqual(new Set(list),new Set(boards))
assert.equal(new Set(list.map(t=>routeOf(t).join('/'))).size,68)
assert.equal(list.filter(t=>t.inside).length,8)
const horizontal=[35,36,37,38,39,40,42,43,48,64]
const expected='午門 - 太和門 太和殿 中和殿 保和殿 乾清門 乾清宮 交泰殿 坤寧宮 欽安殿 神武門 東華門 西華門 體仁閣 弘義閣 武英殿 文華殿 文淵閣 養心殿 慈寧宮 皇極殿 寧壽宮 奉先殿 昭德門 貞度門 景運門 隆宗門 協和門 熙和門 坤寧門 順貞門 天一門 慈寧門 養性殿 位育齋 建極綏猷 正大光明 允執厥中 皇建有極 無為 養心門 中正仁和 仁德大隆 武英門 文華門 澄瑞亭 浮碧亭 德洽六宮 寧壽門 養性門 承光門 延和門 集福門 本仁殿 集義殿 摛藻堂 萬春亭 千秋亭 御景亭 玉翠亭 四神祠 延暉閣 絳雪軒 養性齋 中左門 中右門 後左門 後右門'.split(' ')
expected[1]=''
assert.deepEqual(signs,expected)
const simplified='午门 - 太和门 太和殿 中和殿 保和殿 乾清门 乾清宫 交泰殿 坤宁宫 钦安殿 神武门 东华门 西华门 体仁阁 弘义阁 武英殿 文华殿 文渊阁 养心殿 慈宁宫 皇极殿 宁寿宫 奉先殿 昭德门 贞度门 景运门 隆宗门 协和门 熙和门 坤宁门 顺贞门 天一门 慈宁门 养性殿 位育斋 建极绥猷 正大光明 允执厥中 皇建有极 无为 养心门 中正仁和 仁德大隆 武英门 文华门 澄瑞亭 浮碧亭 德洽六宫 宁寿门 养性门 承光门 延和门 集福门 本仁殿 集义殿 摛藻堂 万春亭 千秋亭 御景亭 玉翠亭 四神祠 延晖阁 绛雪轩 养性斋 中左门 中右门 后左门 后右门'.split(' ')
const extractions={
  '「神武門」牌匾':11,'神武门 上檐':11,'神武門額':11,'中和殿 横匾':38,'皇極殿內匾':43,'仁徳大隆':43,'长春宫 德洽六宮':48,
  '徳洽六宮':48,'乾隆 慈禧':48,'昭徳門匾':24,'無爲':40,'煕和門匾':29,'羲和門匾':29,'坤寕宮匾額':9,
  '文华殿 东配殿':54,'文华殿 西配殿':55,'顺贞门 东门':52,'顺贞门 西门':53,'顺贞门 南门':51,
  '乾清宮 正大光明':37,'太和殿建極綏猷':36,'毓翠亭':60,'清望阁':62,'養性齋 橫匾':64
}
function first(phrase,index){
  const row=find(phrase)[0]
  assert.ok(row,phrase+' 无结果')
  assert.deepEqual([row.id,row.i],routeOf(list.find(t=>t.i===index)),phrase+' 首项为 '+row.title)
}
class Element{
  children=[]
  attrs={}
  constructor(tag){this.tag=tag}
  append(...items){this.children.push(...items)}
  setAttribute(k,v){this.attrs[k]=v}
  get childElementCount(){return this.children.length}
  flatten(){return [this,...this.children.flatMap(e=>typeof e==='string'?[]:e.flatten())]}
}
globalThis.document={createElement:tag=>new Element(tag)}
let clicked,contents,parentTitle
const ui=Object.assign(Object.create(Interface.prototype),{
  id:11,idx:2,stack:[1],
  panel(title){parentTitle=title;contents=new Element('div');return contents},
  go(...args){clicked=args}
})
ui.album()
const buttons=contents.flatten().filter(e=>e.tag==='button')
assert.equal(buttons.length,list.length+1)
for(const [j,t] of list.entries()){
  const {id,i}=t,record=tabletRecord(t),route=routeOf(t),view=subject(...route)
  assert.equal(view.kind,'plaque')
  assert.equal(view.title,expected[i])
  assert.equal(view,views(id)[route[1]][10])
  assert.equal(view.a,t)
  assert.equal(record.horizontal,horizontal.includes(i))
  assert.equal(record.direction,horizontal.includes(i)?'从右向左':'自上而下')
  assert.equal(record.sign,expected[i])
  if(i===48)assert.match(record.note,/乾隆撰句.*慈禧书写.*宫灯.*「六」.*无遮挡图版.*印框/)
  assert.ok(record.note&&record.reading.includes(expected[i]))
  assert.equal(boardLabel(t),t.inside?entry(id).name+' · '+expected[i]:expected[i])
  assert.equal(buttons[j].textContent,boardLabel(t))
  assert.equal(buttons[j].attrs['aria-description'],record.reading)
  buttons[j].onclick()
  assert.deepEqual(clicked,route)
  for(const input of [simplified[i]+'匾',expected[i]+'匾額',simplified[i]+'牌匾',expected[i]+' '+record.layout])first(input,i)
  ui.subjectPanel(id,view)
  assert.equal(parentTitle,expected[i])
  const content=contents.flatten()
  assert.ok(content.find(e=>e.textContent===record.reading))
  assert.ok(content.find(e=>e.textContent===record.note))
  const links=tabletLinks(t)
  for(const [label,url] of links){
    assert.ok(/^https:\/\//.test(url),expected[i]+' '+label)
    assert.ok(content.find(e=>e.href===url),expected[i]+' '+label)
  }
  const path={6:'s5fb36b5c36cf3',17:'1700619084192675',64:'s5e997a9a7deb1',10:'236494.html',11:'Shenwumen_Gate',36:'E44a-1',38:'E44a-2',39:'E44a-3',40:'E44b-2',43:'s5f6bffaf8767f',48:'d33f1a3a23c75ab445a5d8ff8a513499',51:'vpId=3702',52:'vpId=3702',53:'vpId=3702',54:'vpId=3861',55:'vpId=3864'}[i]
  if(i===48)assert.ok(links.some(([,url])=>url.endsWith('/AK-Gugong-Bianer-Image-9-3-1.jpg')),'Missing Changchun lettering plate')
  if(path)assert.ok(links.some(([,url])=>url.includes(path)),expected[i]+' '+path)
}
buttons.at(-1).onclick()
assert.deepEqual(clicked,[11,2])
ui.details()
assert.equal(parentTitle,'故宫博物院')
contents.flatten().find(e=>e.textContent==='看门名').onclick()
assert.deepEqual(clicked,routeOf(list.find(t=>t.i===11)))
for(const [input,i] of Object.entries(extractions))first(input,i)
for(const key of ['故宫博物院题字','神武门 郭沫若','神武門 館名']){
  const result=find(key)[0]
  assert.deepEqual([result.id,result.i],[11,2])
}
assert.equal(find('匾额').length,68)
assert.equal(find('释文').length,68)
assert.equal(find('横匾').length,10)
assert.equal(find('竖匾').length,58)
assert.equal(find('坤宁宫 德洽六宫').length,0)
assert.equal(find('长春宫 敬修内则').length,0)
console.log('匾目检查通过。68 方释文、简繁检索、按钮、释读面板及来源链接逐项对应。58 方直匾，10 方横匾，神武门院名单列。')
