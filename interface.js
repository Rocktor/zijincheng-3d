import {walkable,nextWalk} from './walk.js'
import {entry,places,route,numbers,sourceLink} from './atlas.js'
import {rainStops} from './dragon.js'
import {signs,tabletKey} from './tablet.js'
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
    $('outer').onclick=()=>this.identify(-1)
    $('inner').onclick=()=>this.identify(1)
    $('beast').onclick=()=>{
      if(this.magnified){
        const i=this.figure
        this.go(this.id,this.idx);this.figure=i
      }else this.identify(0,true)
    }
    $('tags').onclick=()=>this.setTags(!this.showPins)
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
    if(matchMedia('(pointer:coarse)').matches)$('hint').textContent='单指旋转 · 双指缩放和平移 · 点建筑查看介绍'
  }
  close(){if($('panel').open)$('panel').close()}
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
  step(by){
    if(this.api.pov())return this.go(nextWalk(this.id,by),'walk')
    const id=this.id<0||this.id>=12?(by>0?0:11):(this.id+by+12)%12
    this.go(id,0)
  }
  go(id,idx=0){this.close();this.api.go(id,idx)}
  rainTour(id=this.id){
    const k=rainStopIndex(id)
    if(k<0||rainView({place:this.id,framing:this.idx})&&this.id===id&&this.api.mode()==='rain')return this.drainage()
    if(this.api.mode()!=='rain')this.api.setWeather('rain',false)
    this.go(id,k)
  }
  drainage(){
    const b=this.panel('雨中寻龙','石雕水口  ·  '+rainStops.length+' 处')
    b.append(el('p','','选择一座宫殿，近看它的排水兽。换到别处，雨仍会落在宫墙、瓦垄和庭院里。'))
    for(const [label,group] of [['外朝',rainStops.slice(0,4)],['内廷与御花园',rainStops.slice(4,10)],['两翼宫院',rainStops.slice(10)]]){
      const grid=el('div','sides objects')
      for(const id of group){
        const item=button(id===10?'钦安殿':entry(id).name,()=>{
          this.api.setWeather('rain',false)
          this.go(id,rainStopIndex(id))
        })
        item.setAttribute('aria-current',String(this.id===id))
        grid.append(item)
      }
      b.append(el('h3','',label),grid)
    }
    const pool=el('div','row')
    pool.append(button('堆秀山 · 石狮水法',()=>{this.api.setWeather('rain',false);this.go(54,detailIndex(54,'jet'))},'outline'))
    b.append(pool,el('p','note','“千龙吐水”是三大殿台基排水的著名景象。其他院落按模型中石台基的高度、栏杆和台阶分布推定排水口，不代表逐个实测的位置和数量。'))
    const links=el('div','row');links.append(button('回到导览',()=>this.guide(),'outline'))
    b.append(links)
  }
  conditions(){
    const {id,idx,api}=this,walk=api.pov()
    const sky=api.mode(),rain=sky==='rain',snow=sky==='snow'
    const spout=rainView({place:id,framing:idx}),close=id===3&&idx>=14&&idx<=20
    const hall=id===3&&!walk&&idx<=1
    const jet=!walk&&id===54&&['jet','basin','mouth','relief'].includes(subject(id,idx)?.slug)
    $('weatherBar').hidden=!(rain||snow||jet&&!api.software())
    $('flow').hidden=!(rain||snow)
    $('flow').textContent=(api.strong()?'大':'小')+(snow?'雪':'雨')
    $('waterPlay').textContent=api.playing()?'暂停':'播放'
    $('waterPlay').hidden=!!api.software()
    $('toRain').hidden=snow||walk||!rain&&!hall&&!spout||close
    const next=spout&&rain||!rainStops.includes(id)
    const label=next?'雨中寻龙':id===3?'千龙吐水':'本处吐水'
    $('toRain').title=next?'各处排水导览':'近看'+entry(id).name+'排水兽'
    $('rainLabel').textContent=label
    $('toSnow').hidden=!snow||walk||close||id===6&&idx===4
    const hasCorner=id!==3&&roofStops.includes(id)&&!walk&&idx===0&&!rain&&!snow
    $('toRoof').hidden=!hall&&!(id===3&&idx===3)&&!hasCorner
    if(spout){
      $('name').textContent=id===50?'池壁石蟠首':rain?(id===3?'千龙吐水':'螭首吐水'):'排水螭首'
      $('details').setAttribute('aria-label','查看'+$('name').textContent+'介绍')
      $('hint').textContent=rain?'点雨量切换水势 · 拖动观察螭首':'切换到下雨，看螭首如何排水'
    }
    if(id===6&&idx===4){
      $('name').textContent=snow?'红墙白雪':'宫墙'
      $('district').textContent='乾清门 · 横街'
    }
    document.body.classList.toggle('snow',snow)
    const focus=subject(id,idx)
    const place=focus?.kind==='plaque'&&focus.a.i>=51?focus.title:entry(id).name
    const nextTitle=(snow?'雪中':rain?'雨中':'')+place+' · 紫禁城中轴入画'
    if(document.title!==nextTitle)document.title=nextTitle
  }
  label(id,idx){
    this.id=id;this.idx=idx;this.measure=false
    this.figure=0;this.magnified=false
    $('procession').hidden=true
    for(const e of this.exhibitTags)e.hidden=true
    $('ruler').hidden=true
    const p=entry(id)
    const onRoute=id>=0&&id<12
    $('counter').textContent=onRoute?pad(id+1)+' / 12':id<0?'总览':'别院'
    const walk=this.api.pov()
    $('district').textContent=walk?'漫游起点':p.zone
    $('walkPad').hidden=!walk
    const mobile=matchMedia('(pointer:coarse)').matches
    $('hint').textContent=walk?(mobile?'推动摇杆行走 · 单指环顾四周':'WASD 行走 · ← → 转身 · Shift 加速'):
      (mobile?'单指旋转 · 双指缩放和平移 · 点建筑查看介绍':'拖动旋转 · 滚轮缩放 · 点击建筑查看介绍')
    const exhibit=id===3&&exhibitAt(idx)
    const rain=rainView({place:id,framing:idx}),roof=id===3&&idx>=14&&idx<=20
    $('toRain').hidden=id!==3||walk||rain||idx>1
    $('name').textContent=rain?'千龙吐水':exhibit?exhibit[0]:p.name
    if(exhibit)$('district').textContent='太和殿'
    $('name').classList.toggle('long',p.name.length>4)
    $('details').setAttribute('aria-label','查看'+(rain?'千龙吐水':exhibit?exhibit[0]:p.name)+'介绍')
    const choices=views(id),special=subject(id,idx)
    $('views').replaceChildren(...choices.slice(0,5).filter(q=>!q[10]||q===choices[2]&&(id===2||id===3)).map(([name],i)=>{
      const btn=button(name,()=>this.go(id,i))
      btn.setAttribute('aria-pressed',String(idx===i))
      return btn
    }))
    if(id===10&&idx===4){
      $('name').textContent='人字柏'
      $('district').textContent='御花园  ·  天一门内'
      $('details').setAttribute('aria-label','查看人字柏介绍')
    }
    const walkButton=()=>{
      const stroll=button('漫游',()=>this.go(id,'walk'),'stroll')
      stroll.insertAdjacentHTML('afterbegin',icon('walk'))
      stroll.setAttribute('aria-label','地面漫游')
      stroll.title='从这里出发，步行游览'
      return stroll
    }
    if(walk){
      const back=button('退出漫游',()=>this.go(id),'leave')
      const start=button('回到起点',()=>this.go(id,'walk'))
      start.insertAdjacentHTML('afterbegin',icon('reset'))
      back.insertAdjacentHTML('afterbegin',icon('prev'))
      $('views').replaceChildren(back,start)
      if(mobile||innerWidth<890)notice('推摇杆行走，拖动画面看四周',3200)
    }else if(special){
      this.showSubject(id,idx,special)
    }else if(id===35){
      const spot=idx>=2?idx-2:4,here=idx>=2
      const once=(text,k)=>{
        const e=button(text,()=>this.go(35,k))
        e.setAttribute('aria-pressed',String(k===idx))
        return e
      }
      $('name').textContent=here?choices[idx][0]:'九龙壁'
      $('district').textContent=here?'九龙壁 · 第'+['一','二','三','四','五','六','七','八','九'][spot]+'龙':'皇极门外'
      $('details').setAttribute('aria-label','查看九龙壁介绍')
      const list=here?[once('全壁',0),button('上一龙',()=>this.go(35,2+(spot+8)%9)),once('正龙',6),button('下一龙',()=>this.go(35,2+(spot+1)%9))]:
        [once('全壁',0),once('侧看',1),once('正龙',6),once('逐龙',2)]
      $('views').replaceChildren(...list,button('皇极门',()=>this.go(36)))
      $('hint').textContent=here?'拖动转看高浮雕 · 左右换龙':'点击龙身逐条近看 · 拖动旋转'
    }else if(id===36){
      $('views').append(button('门海',()=>this.go(36,detailIndex(36,'vat'))),button('九龙壁',()=>this.go(35)))
    }else if(id!==3&&ridgeView(id,idx)){
      const k=roofStops.indexOf(id),link=d=>{const a=roofStops[(k+d+roofStops.length)%roofStops.length];this.go(a,roofIndex(a))}
      $('district').textContent=(id===10?'钦安殿':p.name)+' · 檐角'
      $('name').textContent='仙人走兽'
      $('name').classList.add('long')
      $('details').setAttribute('aria-label','查看走兽介绍')
      $('views').replaceChildren(button('返回',()=>this.go(id)),button('上一处',()=>link(-1)),button('各处飞檐',()=>this.corners()),button('下一处',()=>link(1)))
      $('hint').textContent='点名称放大 · 箭头切换走兽'
    }else if(id===5&&idx>=5){
      const title=idx===5?'九龙大石雕':'双龙与海水江崖'
      $('district').textContent='保和殿 · 殿后'
      $('name').textContent=title
      $('name').classList.toggle('long',true)
      $('details').setAttribute('aria-label','查看'+title+'介绍')
      $('views').replaceChildren(button('返回',()=>this.go(5)),button('殿后',()=>this.go(5,2)),...choices.slice(5,8).map(([label],j)=>{
        const b=button(label,()=>this.go(5,5+j))
        b.setAttribute('aria-pressed',String(idx===5+j))
        return b
      }))
      $('hint').textContent='拖动旋转 · 放大看龙鳞与卷云'
    }else if(rain&&id!==3){
      $('district').textContent=p.name+(id===50?' · 池壁':' · 台基')
      $('name').classList.add('long')
      const k=rainStops.indexOf(id)
      $('views').replaceChildren(button('返回',()=>this.go(id)),button('上一处',()=>this.rainTour(rainStops[(k+rainStops.length-1)%rainStops.length])),button('雨中寻龙',()=>this.drainage()),button('下一处',()=>this.rainTour(rainStops[(k+1)%rainStops.length])))
    }else if(rain){
      $('district').textContent='太和殿 · 三台'
      $('name').classList.add('long')
      const group=choices.slice(11,14).map(([label],j)=>{
        const b=button(label,()=>this.go(3,11+j))
        b.setAttribute('aria-pressed',String(idx===11+j))
        return b
      })
      $('views').replaceChildren(button('返回',()=>this.go(3)),...group)
    }else if(id===3&&(idx===24||idx===25)){
      const title=hallFocus[idx-21][0]
      $('district').textContent='太和殿 · 明间'
      $('name').textContent=title
      $('name').classList.add('long')
      $('details').setAttribute('aria-label','查看'+title+'介绍')
      this.goldMenu(idx)
      $('hint').textContent=idx===24?'拖动绕柱 · 缩放细看贴金纹样':'拖动旋转 · 细看宝座两旁陈设'
    }else if(id===3&&idx>=21&&idx<27){
      const [title]=hallFocus[idx-21]
      $('district').textContent=idx<23?'太和殿 · 三台':'太和殿 · 明间'
      $('name').textContent=title
      $('name').classList.toggle('long',title.length>4)
      $('details').setAttribute('aria-label','查看'+title+'介绍')
      $('views').replaceChildren(button('返回',()=>this.go(3)),...choices.slice(21,27).map(([label],j)=>{
        const b=button(label,()=>this.go(3,21+j))
        b.setAttribute('aria-pressed',String(idx===21+j))
        return b
      }))
      $('hint').textContent='拖动旋转 · 可放大观察纹饰'
    }else if(roof){
      $('district').textContent='太和殿 · 飞檐'
      $('name').textContent=choices[idx][0]
      $('details').setAttribute('aria-label','查看'+choices[idx][0]+'介绍')
      $('views').replaceChildren(button('返回',()=>this.go(3)),...choices.slice(14,21).map(([label],j)=>{
        const b=button(label,()=>this.go(3,14+j))
        b.setAttribute('aria-pressed',String(idx===14+j))
        return b
      }))
      $('hint').textContent=idx===14?'点名称放大 · 箭头切换走兽':'拖动旋转 · 点左下名称看构件说明'
    }else if(exhibit){
      $('views').replaceChildren(
        button('太和殿',()=>this.go(3,0)),button('丹陛',()=>this.go(3,4)),
        button('上一件',()=>this.go(3,idx===5?4+exhibits.length:idx-1)),
        button('下一件',()=>this.go(3,idx===4+exhibits.length?5:idx+1)))
    }else if(walkable(id)){
      if(id===3)$('views').append(button('石龙',()=>this.go(3,22)),button('殿内',()=>this.go(3,23)))
      if(id===5)$('views').append(button('九龙',()=>this.go(5,5)))
      $('views').append(walkButton())
    }
    if(!walk&&!special&&(id===35||id===36)&&idx===0)$('views').append(walkButton())
    if(!special&&!walk&&!rain&&!roof&&!ridgeView(id,idx)&&id>=0&&idx<5&&id!==35&&id!==36){
      const r=$('views')
      const more=(label,k)=>{
        const index=detailIndex(id,k)
        if(index<0||r.childElementCount>=7)return
        const btn=button(label,()=>this.go(id,index))
        const walk=r.querySelector('.stroll')
        r.insertBefore(btn,walk)
      }
      if(id!==3&&r.childElementCount>=6&&detailIndex(id,'plaque')>0){
        const extra=[...r.children].find(e=>['三大殿','后三宫','横街','广场','回望','甬路'].includes(e.textContent)&&e.getAttribute('aria-pressed')==='false')
        extra?.remove()
      }
      if(id!==3)more('看匾','plaque')
      if(id!==2)more('铜狮','lion')
      more('瑞兽','bronze')
      if(id!==3)more('殿内','inside')
      if(vessels.includes(id)||looks.some(a=>a[0]===id)||choices.length>r.childElementCount+1){
        const extra=['广场','横街','三大殿','后三宫','甬路','御道','回望','吐水','红墙','鸟瞰','门前','正面','宝顶','殿后','殿前','宫门','桥上','檐角','铜狮','瑞兽','看匾','殿内']
        const n=id===3?8:7
        for(const t of extra){
          if(r.childElementCount<n)break
          const drop=[...r.children].find(e=>e.textContent===t&&e.getAttribute('aria-pressed')!=='true')
          drop?.remove()
        }
        if(r.childElementCount<n){
          const btn=button('细看',()=>this.near(id))
          btn.title='全部视角与陈设'
          r.insertBefore(btn,r.querySelector('.stroll'))
        }
      }
    }
    $('previous').title='上一站 · '+entry(walk?nextWalk(id,-1):onRoute?(id+11)%12:11).name
    $('next').title='下一站 · '+entry(walk?nextWalk(id,1):onRoute?(id+1)%12:0).name
    $('announce').textContent=p.name+'，'+(walk?'地面漫游':choices[idx][0])+'，'+p.form
    this.conditions()
    this.setTags(id===-1||id===3&&idx===4||ridgeView(id,idx))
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
      const candidates=[this.id,0,3,7,11,10,2,1,9,4,5,6,8,12,13,15,14,16,17,18,19,20,21,35,36,22,23,24,25,26,27,28,29,30,31,32,33,34]
      for(const id of candidates){
        if(id<0||shown.has(id))continue
        if(cam.span>655&&shown.size>=(w<520?7:short?8:13))break
        const p=entry(id),e=this.buttons[id]
        const [X,Y,d]=cam.project(p.x,p.h,p.z)
        const pointY=Y-18,half=p.name.length*(narrow?6:7)+14
        if(d<cam.dist*.22||d>cam.dist*1.77+30||X-half<8||X+half>w-9||pointY<(short?61:narrow?89:109)||pointY>h-(short?83:w<=890?170:130))continue
        if(X+half>w-79&&pointY>h*.19&&pointY<h*.72)continue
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
  panel(title,sub){
    const panel=$('panel')
    $('panelTitle').textContent=title
    $('eyebrow').textContent=sub
    const body=$('panelBody');body.replaceChildren()
    if(!panel.open)panel.showModal()
    panel.scrollTop=0
    return body
  }
  corners(){
    const b=this.panel('各处飞檐','沿着屋脊  ·  '+roofStops.length+' 处')
    b.append(el('p','','选择一处檐角，点名称近看仙人和走兽。用左右箭头沿脊逐只看，或用下方的上一处、下一处换一座建筑。'))
    for(const [label,list] of [['中轴',roofStops.filter(k=>k<12)],['两翼宫院',roofStops.filter(k=>k>=14&&k<=23||k>=29&&k<=42||k===47||k===48)],['御花园',roofStops.filter(k=>k>=43&&k!==47&&k!==48)],['城门与角楼',roofStops.filter(k=>k===12||k===13||k>=24&&k<=28)]]){
      const grid=el('div','sides')
      for(const id of list){
        const item=button(id===10?'钦安殿':entry(id).name,()=>this.go(id,roofIndex(id)))
        item.setAttribute('aria-current',String(this.id===id));grid.append(item)
      }
      b.append(el('h3','',label),grid)
    }
    b.append(el('p','note','太和殿为十兽特例，仙人在前，垂兽在后。各处造型、用色和部分走兽数量参考公开图文与建筑等级推定。'))
    const row=el('div','row')
    row.append(button('返回建筑细看',()=>this.craft(),'outline'));b.append(row)
  }
  craft(){
    const b=this.panel('建筑细看','循着构件  ·  由近及远')
    const group=(name,items)=>{
      b.append(el('h3','',name))
      const grid=el('div','sides')
      for(const [title,id,j] of items){
        const c=button(title,()=>this.go(id,j))
        c.setAttribute('aria-current',String(this.id===id&&this.idx===j))
        grid.append(c)
      }
      b.append(grid)
    }
    group('太和殿 · 从御路到宝座',hallFocus.map(([t],j)=>[['三台御路','石龙','殿内','盘龙金柱','宝座','藻井'][j],3,21+j]))
    group('御座前的陈设',courtStudies.map(([slug,t])=>[t,3,detailIndex(3,slug)]))
    group('太和殿 · 沥粉贴金',postStudies.map(([slug,t])=>[t,3,detailIndex(3,slug)]))
    const compare=el('div','row')
    compare.append(button('各处飞檐 · 看'+roofStops.length+'处檐角',()=>this.corners(),'action'))
    b.append(compare)
    group('飞檐 · 仰看与俯瞰',[['仙人走兽',3,3],['脊上',3,14],['垂兽',3,15],['正脊大吻',3,16],['勾头滴水',3,17],['斗栱',3,18],['套兽',3,19],['彩椽',3,20],['宝顶',4,2]])
    group('皇极门前 · 琉璃',[['九龙壁',35,0],['正龙',35,6],['垂莲柱',36,2]])
    group('中轴沿线',[['桥拱',1,2],['铜狮',2,2],['丹陛陈设',3,4],['九龙大石雕',5,5],['红墙',6,4],['万春亭',10,2],['人字柏',10,4],['神武门额',11,2]])
    const row=el('div','row')
    row.append(button('返回中轴导览',()=>this.guide(),'outline'),button('雨中寻龙',()=>this.drainage(),'outline'));b.append(row)
  }
  near(id){
    const p=entry(id),b=this.panel(p.name,p.zone+'  ·  细看')
    if(id===10||id>=43&&id!==47&&id!==48){
      const row=el('div','row')
      row.append(button('御花园 · 三路游览',()=>this.gardenMenu(),'outline'));b.append(row)
    }
    const sets=new Map()
    for(const [k,v] of views(id).entries()){
      const q=v[10]
      const group=q?.kind==='vessel'?'门海':q?.kind==='plaque'||q?.kind==='room'?'匾额与明间':q?.kind==='lion'||q?.kind==='bronze'?'宫门瑞兽':
        q?.kind==='study'?(id===34&&['bridge','lionpost','raised','lotuspost','bloom','sophora','willow','road'].includes(q.slug)?'断虹桥与十八槐':id===23&&['fengmen','lotus','chengsu','blossom','qianxing'].includes(q.slug)?'门与琉璃':'建筑与陈设'):id===3&&k>=21?'御路与明间':id===3&&k>=14?'屋顶与檐下':id===3&&k>=11?'雨中寻龙':id===3&&k>=5?'丹陛陈设':'沿途视角'
      if(!sets.has(group))sets.set(group,el('div','sides smallList'))
      const t=q?.kind==='plaque'?(q.a.inside?'内匾 · ':'外匾 · ')+q.title:q?.title||v[0]
      const item=button(t,()=>this.go(id,k))
      item.setAttribute('aria-current',String(k===this.idx))
      sets.get(group).append(item)
    }
    for(const [t,box] of sets)b.append(el('h3','',t),box)
    const r=el('div','row')
    r.append(button('中轴导览',()=>this.guide(),'outline'),button('建筑介绍',()=>this.details(id),'action'))
    b.append(r)
    this.realLink(b,id)
  }
  album(page='plaque'){
    const plaques=page==='plaque',inside=page==='room',vats=page==='vessel'
    const b=this.panel(plaques?'匾额寻踪':inside?'殿内陈设':vats?'宫前陈设':'宫门瑞兽',
      plaques?boards.length+' 方匾额  ·  由殿外到殿内':inside?'八座宫殿  ·  明间与御座':vats?'门海、丹陛与影壁':'从外朝到内廷  ·  铜狮与瑞兽')
    const r=el('div','row tourMenu')
    r.append(button('导览',()=>this.guide(),'outline'))
    for(const [k,t] of [['plaque','看匾额'],['room','进殿'],['lion','看瑞兽'],['vessel','宫前陈设']]){
      r.append(button(t,()=>this.album(k),k===page?'action':'outline'))
    }
    b.append(r)
    const grid=(title,rows)=>{
      const block=el('div','sides smallList')
      if(title)b.append(el('h3','',title))
      for(let [id,slug,label] of rows){
        const k=detailIndex(id,slug)
        const node=button(label,()=>this.go(id,k))
        node.setAttribute('aria-current',String(this.id===id&&k===this.idx))
        block.append(node)
      }
      b.append(block)
    }
    if(plaques){
      const items=rows=>rows.map(t=>[t.id,tabletKey(t),t.i>=51?signs[t.i]:t.inside?entry(t.id).name+' · '+signs[t.i]:t.id===10?'钦安殿':entry(t.id).name])
      grid('中轴线',items(boards.filter(t=>!t.inside&&t.id<12)))
      grid('殿内横匾',items(boards.filter(t=>t.inside)))
      const garden=id=>id>=43&&id!==47&&id!==48
      grid('两翼与宫门',items(boards.filter(t=>!t.inside&&t.id>=12&&!garden(t.id))))
      grid('御花园',items(boards.filter(t=>!t.inside&&garden(t.id))))
      b.append(el('p','note','字形依据照片描摹或比照补绘。部分满、蒙文只模拟布局，尚待释读校勘。'),link('匾额与九龙壁的图像来源','CREDITS.html','source'))
    }else if(inside){
      grid('进入明间',roomsInTour.map(i=>[i,'inside',entry(i).name]))
      b.append(el('p','note','室内陈设参照公开资料和全景。尺寸、背面及被遮挡的构件仍有推定。'))
    }else if(vats){
      grid('门海 · 缸口与衔环',vessels.map(id=>[id,'vat',entry(id).name+' · 门海']))
      grid('廊庑、丹陛与影壁',looks.map(([id,slug,t])=>[id,slug,entry(id).name+' · '+t]))
      b.append(el('p','note','宫院陈设会随时期调整。位置参照全景与照片，缸身纹理、磨损及被遮挡的细节为推定。'))
    }else{
      grid('雌狮抚幼 · 雄狮踏球',animals.filter(a=>a.side===-1&&a.kind==='guardian').map(a=>[a.id,'lion',entry(a.id).name]))
      grid('承光门 · 铜镀金跪象',[[45,'kneeling','东象'],[45,'westcast','西象'],[45,'trunk','络首与卷鼻'],[45,'saddle','云龙鞍鞯']])
      grid('角与蹄爪',animals.filter(a=>a.side===1&&a.kind==='auspice').map(a=>[a.id,'bronze',entry(a.id).name+' · '+a.type]))
    }
  }
  goldMenu(j){
    const dais=subject(3,j)?.a?.dais
    const items=courtStudies.map(([slug],i)=>[['珐琅','仙鹤','龙毯','宝象','甪端','香亭','椅圈','座毯'][i],detailIndex(3,slug)])
    const others=items.slice(3,6).some(([,k])=>k===j)||items[1][1]===j
    const options=dais||j===25?(others?[['殿内',23],['宝座',25],items[1],...items.slice(3,6),['金柱',24]]:[['殿内',23],['宝座',25],...items.slice(6),items[0],items[2],items[1]]):
      [['殿内',23],['龙首',24],...postStudies.map(([slug,t])=>[t,detailIndex(3,slug)])]
    $('views').replaceChildren(...options.map(([title,i])=>{
      const c=button(title,()=>this.go(3,i))
      c.setAttribute('aria-pressed',String(j===i));return c
    }))
  }
  showSubject(id,j,q){
    const {title,slug,kind,a}=q
    $('counter').textContent=kind==='plaque'?pad(boards.indexOf(a)+1)+' / '+boards.length:kind==='room'?'殿内':kind==='vessel'?'门海':kind==='study'?'细看':a.gilded?'鎏金':'铜兽'
    $('district').textContent=id===10?'钦安殿':entry(id).name
    $('name').textContent=title
    $('name').classList.toggle('long',title.length>=4)
    $('details').setAttribute('aria-label','查看'+title+'介绍')
    const row=$('views')
    row.replaceChildren(button('返回',()=>this.go(id)))
    const add=(text,k)=>{
      const i=detailIndex(id,k)
      if(i<0)return
      const c=button(text,()=>this.go(id,i))
      c.setAttribute('aria-pressed',String(j===i));row.append(c)
    }
    if(kind==='plaque'){
      const r=boards.filter(v=>!!v.inside===!!a.inside),n=r.indexOf(a)
      const step=d=>{
        const b=r[(n+d+r.length)%r.length]
        this.go(b.id,detailIndex(b.id,tabletKey(b)))
      }
      row.append(button('上一匾',()=>step(-1)),button('匾目',()=>this.album()),button('下一匾',()=>step(1)))
      if(a.inside)add('进殿','inside')
      else add('内匾','motto')
    }else if(kind==='room'){
      const n=roomsInTour.indexOf(id)
      const step=d=>{const k=roomsInTour[(n+d+roomsInTour.length)%roomsInTour.length];this.go(k,detailIndex(k,'inside'))}
      row.append(button('上一殿',()=>step(-1)),button('殿内',()=>this.album('room')),button('下一殿',()=>step(1)))
      add('看匾','motto')
      if(id===19)add('诗屏','poem')
      if(id===21)add('座屏','leaves')
    }else if(kind==='lion'){
      for(const [t,k] of [['雌狮','lion'],['幼狮','cub'],['狮首','face'],['雄狮','male'],['绣球','ball']])add(t,k)
      row.append(button('各处',()=>this.album('lion')))
    }else if(kind==='vessel'){
      for(const [t,k] of [['缸身','vat'],['衔环','bail'],['缸口','rim']])add(t,k)
      row.append(button('各处',()=>this.album('vessel')))
    }else if(kind==='study'){
      if(id===3&&a.inside){this.goldMenu(j);$('hint').textContent='拖动旋转 · 点名称看实景出处';return}
      if(id===19&&a.inside){
        for(const [t,k] of [['明间','inside'],['诗屏','poem'],['翎扇','cases'],['陈设','stand'],['看匾','motto']])add(t,k)
        $('hint').textContent='拖动旋转 · 点名称看出处'
        return
      }
      const short={blooms:'九花',lamp:'方灯',fold:'狮座',wood:'屏门',poem:'诗屏',cases:'翎扇',stand:'陈设',hood:'抱厦',lattice:'槛窗',smoke:'铜炉',dial:'日晷',golden:'四柱',leaves:'座屏',octagon:'藻井',socket:'石座',south:'柱联',backgate:'回望',phoenix:'龙凤',bay:'槛窗',fire:'火鬃',wind:'风窗',shutter:'次间',paper:'菱花',flues:'烟囱',wall:'矮墙',terrace:'月台',burner:'香炉',shrine:'铜亭',stone:'御路',screen:'影壁',flower:'团花',east:'山墙',rear:'柱列'}
      const choices=looks.filter(([owner,k])=>owner===id&&(id!==19||!['poem','cases','stand'].includes(k)))
      const vat=vessels.includes(id)
      // Long rows used to run beneath both the name and the guide.
      // Keep keyboard and touch targets stable when changing scale.
      if(choices.length+(vat?1:0)>4||choices.some(([,k,t])=>(short[k]||t).length>3)&&choices.length>2){
        const step=dir=>{
          const here=choices.findIndex(([,k])=>k===slug)
          const next=choices[(here+dir+choices.length)%choices.length]
          if(next)this.go(id,detailIndex(id,next[1]))
        }
        row.append(button('上一处',()=>step(-1)),button('选景',()=>this.near(id)),button('下一处',()=>step(1)))
        $('counter').textContent='细看 · '+pad(1+choices.findIndex(([,k])=>k===slug))+' / '+pad(choices.length)
      }else{
        for(const [,k,t] of choices)add(short[k]||t,k)
        row.append(button('选景',()=>this.near(id)))
      }
      if(vat)add('门海','vat')
    }else row.append(button('各处瑞兽',()=>this.album('lion')))
    $('hint').textContent='拖动旋转 · 缩放细看 · 点名称查看介绍'
  }
  subjectPanel(id,q){
    const p=entry(id),{a,kind,slug,title}=q
    const b=this.panel(title,p.name+' · '+p.zone)
    if(kind==='plaque'){
      const status=a.i===32?'按故宫博物院南面近照重绘两列金字和云头漆框。上端方印仅做轮廓，印文、金层厚度和框背尚未核实。':a.i===10?'欽安殿匾按斜侧与正面照片重绘。两列金字分别起稿，末笔、磨损与右列的细小转折仍属推定。':
        a.i>=56?'匾的位置、边框和两种文字的分布参照故宫博物院建筑照片。汉字用霞鹜文楷繁体补绘，右侧笔画只示意轮廓，尚不能据以释读。':a.i>=54?'这块匾按文华殿院内全景定位置和版式，字形用霞鹜文楷繁体补绘，尚未逐笔核定。':a.i>=51?'按承光门全景中可辨的字距和笔形补绘。右列为轮廓示意，不能据以释读。':a.i===50?'按全景中的两列与印位排布，借用養性殿、養心門实拍字形补绘。右列末字尚待核对。':
        [20,21,22,23,26,46,47,49].includes(a.i)?'满、蒙文中的部分笔画按版面推定，暂不能作为文字底本。':
        [0,2,3,5,6,7,8,11,13,18,19,27,31,33,34,35,36,37,38,39,40,41,42,43].includes(a.i)?'根据实景照片提取并整理字形轮廓。':'按照片结合书体字形补绘，细笔和边饰仍待校对。'
      b.append(el('p','',a.inside?'殿内横匾「'+title+'」，从右向左读。':(a.i>=51?title:id===10?'钦安殿':p.name)+'的外檐匾额。转向侧面，可以看到匾框的层次和题字高出匾心的厚度。'),
        el('p','note',status+' 木框、彩饰和悬挂角度依据照片推定。'),link('底图、作者与改编说明','CREDITS.html#letters','source'))
    }else if(kind==='room'){
      b.append(el('p','',p.story),el('p','note','此视角呈现明间。柱距、家具比例与光线参考全景估计，屏后及两侧室内未完整重建。'))
    }else if(kind==='vessel'||kind==='study'){
      b.append(el('p','',a.story),el('p','note',kind==='study'?'轮廓与位置参照公开资料和全景，尺寸及遮挡处为推定。':'缸形、铺首和护栏参照公开照片。磨损和划痕为模拟，实际陈设可能随时间变动。'))
    }else{
      b.append(el('p','',kind==='bronze'?a.type==='麒麟'?'慈宁门前的麒麟有一对角，足下有分开的蹄瓣。':'天一门的獬豸头顶独角，足下有爪。':
        (a.gilded?'近看鎏金下露出铜色的起伏。':'看鬃毛上的螺旋与铸铜表面的斑驳。')+'面向宫门，东侧雄狮足下是绣球，西侧雌狮正抚着仰卧的幼狮。'),el('p','note','据公开资料建模。鬃纹、项饰和背面细节为推定。'))
    }
    if(id===19&&(a.inside||kind==='room'))b.append(link('座屏与陈设 · 材质和出处','CREDITS.html#yangxin','source'))
    if(id===21&&(a.inside||kind==='room'))b.append(link('皇极殿明间 · 材质与来源','CREDITS.html#huangji','source'))
    if(id===3&&a.inside)b.append(link('金柱与宝座 · 制作依据','CREDITS.html#gold','source'))
    if(a.ref&&panoUrl(a.ref))b.append(link('全景故宫 · '+a.ref+' ↗',panoUrl(a.ref),'source'))
    else if(a.ref==='石狮水法')b.append(link('北京市园林绿化局 · 图文参考 ↗',photographs[a.ref],'source'))
    else if(a.ref&&photographs[a.ref])b.append(link('实拍参考 · '+a.ref+' ↗',photographs[a.ref],'source'))
    else this.realLink(b,id,kind==='room'||a.inside)
    b.append(comparison(p),link('故宫博物院 · 建筑资料',sourceLink(p),'source'))
    const row=el('div','row')
    if(id===3&&kind==='study'&&a.inside)row.append(button('看龙首',()=>this.go(3,24),'outline'),button('回明间',()=>this.go(3,23),'action'))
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
        const btn=button(label||entry(id).name,()=>this.go(id,i))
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
    group('中路',[46,44,10,45])
    group('东路',[58,61,52,50,51,60,54])
    group('西路',[59,56,62,53,49,43,55,57])
    const row=el('div','row')
    row.append(button('中轴导览',()=>this.guide(),'outline'),button('从南门漫游',()=>this.go(46,'walk'),'action'))
    b.append(row)
  }
  guide(){
    const b=this.panel('中轴导览','自南向北  ·  十二站')
    const whole=button('全城总览',()=>this.go(-1),'outline')
    whole.insertAdjacentHTML('afterbegin',icon('city'))
    const r=el('div','row')
    const side=button('两翼与城垣',()=>this.more(),'outline')
    r.classList.add('tourMenu')
    r.append(whole,side,button('御花园',()=>this.gardenMenu(),'outline'),button('匾额寻踪',()=>this.album(),'outline'),button('殿内陈设',()=>this.album('room'),'outline'),button('宫门瑞兽',()=>this.album('lion'),'outline'),button('宫前陈设',()=>this.album('vessel'),'outline'),button('九龙壁',()=>this.go(35),'outline'),button('建筑细看',()=>this.craft(),'outline'),button('雨中寻龙',()=>this.drainage(),'outline'));b.append(r)
    for(let p of route){
      const c=button('',()=>this.go(p.id),'choice')
      c.setAttribute('aria-current',String(this.id===p.id))
      c.append(el('span','index',pad(p.id+1)),el('span','',p.name),el('span','group',p.zone))
      c.insertAdjacentHTML('beforeend',icon('next'));b.append(c)
    }
  }
  more(){
    const b=this.panel('两翼与城垣','中轴之外  ·  '+(places.length-route.length)+' 处')
    const group=(title,ids)=>{
      b.append(el('h3','',title))
      const grid=el('div','sides')
      for(const id of ids){
        const p=entry(id),c=button(p.name,()=>this.go(id))
        c.setAttribute('aria-current',String(id===this.id));grid.append(c)
      }
      b.append(grid)
    }
    group('外朝东西',[14,15,16,17,18,29,30,33,34])
    group('内廷东西',[19,20,35,36,21,22,23,31,32])
    group('宫门与别院',[37,38,39,40,41,42,47,48])
    group('御花园中路',[46,44,45])
    group('御花园东路',[58,61,52,50,51,60,54])
    group('御花园西路',[59,56,62,53,49,43,55,57])
    group('四角与城墙',[24,25,26,27,12,13,28])
    b.append(link('建筑核对录 · 查阅全部地点','survey.html','source'))
    const row=el('div','row');row.append(button('返回中轴导览',()=>this.guide(),'outline'));b.append(row)
  }
  details(id=this.id){
    const p=entry(id),focus=this.id===id&&subject(id,this.idx)
    if(focus)return this.subjectPanel(id,focus)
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
    if(this.id===id&&id!==3&&ridgeView(id,this.idx)){
      const title=procession[this.figure],marks=this.api.markers(),b=this.panel(title,(id===10?'钦安殿':p.name)+'  ·  仙人走兽')
      b.append(el('p','',notes[this.figure]),el('p','note','此处沙盘刻有骑凤仙人和'+(marks.length-1)+'只走兽，造型、釉色和数量参考公开实景与建筑形制推定。'))
      const row=el('div','row')
      row.append(button('各处飞檐',()=>this.corners(),'outline'),button('看下一只',()=>{this.close();this.identify(1,true)},'action'))
      b.append(row);return
    }
    if(this.id===5&&id===5&&this.idx>=5){
      const b=this.panel('九龙大石雕','保和殿  ·  殿后御路')
      b.append(el('p','','从横街向南看，石阶正中嵌着一整块巨石。近处是海浪和山峰，云间有九条姿态各异的龙，石边环绕着卷草纹。把视线沿坡面往上移，可以看到它与上层御路相接。'),
        el('p','note','九条龙和海水江崖依实景重新刻画。龙身的盘曲、刻痕和起伏是造型推演。'),
        link('故宫博物院 · 宫中的龙','https://young.dpm.org.cn/node/170','source'))
      const row=el('div','row')
      row.append(button('太和殿石龙',()=>this.go(3,22),'outline'),button(this.idx===5?'近看双龙':'看整块石雕',()=>this.go(5,this.idx===5?6:5),'action'))
      b.append(row);return
    }
    if(this.id===10&&id===10&&this.idx===4){
      const body=this.panel('人字柏','御花园  ·  天一门内')
      body.append(el('p','','朝北看，柏树从甬路两侧的土槽里长出来，在路中央上方合成一干。西侧斜伸出一根低枝，东侧旧枝的切口就在红色树牌下方。穿过两脚之间的空隙，可以望见钦安殿的丹陛。'),
        el('p','note','故宫《御园赏幽》也称这里的树为连理柏。这里依《故宫学刊》和北京市古树记录，称门内这株为人字柏，门外香炉南边交枝的两树为连理柏。树高、树围与枝条曲线按照片估计。'),
        link('全景故宫 · 天一门北 ↗',panoUrl('天一门北'),'source'),
        link('北京市古树文化智慧化平台 · 故宫人字柏','https://www.bjgswh.com/node/13','source'))
      const row=el('div','row')
      row.append(button('看门外连理柏',()=>this.go(44,detailIndex(44,'cypress')),'outline'),button('钦安殿',()=>this.go(10,1),'action'))
      body.append(row);return
    }
    if(this.id===id&&id!==3&&rainView({place:id,framing:this.idx})){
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
    if(this.id===3&&id===3&&this.idx>=11&&this.idx<=13){
      const body=this.panel(this.api.mode()==='rain'?'千龙吐水':'排水螭首','太和殿  ·  三台排水')
      body.append(el('p','','看螭首上卷的鼻子下方，雨水从张开的嘴里排出。水柱越过石壁，落到下一层台面。切到“列水”，沿栏杆看过去，再切到“三台”观察不同高度的排水。'),
        el('p','note','选“下雨”就能看到水柱，再点“大雨”或“小雨”改变水势。造型、数量和水量均为示意，水流按重力抛物线估算。'),
        link('故宫博物院 · 太和殿',sourceLink(p),'source'))
      const row=el('div','row')
      row.append(button('回到太和殿',()=>this.go(3),'outline'),button('雨中寻龙',()=>this.drainage(),'action'))
      body.append(row);return
    }
    if(this.id===3&&id===3&&this.idx>=21&&this.idx<27){
      const i=this.idx,[title,description]=hallFocus[i-21]
      const body=this.panel(title,i<23?'太和殿  ·  汉白玉三台':'太和殿  ·  明间')
      const note=i===24?'直径与数量据故宫博物院资料。龙首、宝珠、鳞片与柱脚据实景重绘，绕柱圈数、背面纹样、爪位和沥粉厚度为推定。':i<23?'台基总高依据故宫博物院公开资料。各段坡度和浮雕布局参照实景重新绘制。':'室内仅表现太和殿明间及周边。金柱数量和直径依据故宫博物院资料，横匾参照照片描摹，楹联按释文排写，陈设与照明为示意。'
      body.append(el('p','',description),el('p','note',note),link('故宫博物院 · 太和殿',sourceLink(p),'source'))
      const row=el('div','row')
      body.append(comparison(p))
      if(i>=23)body.append(link('金柱与宝座 · 制作依据','CREDITS.html#gold','source'),link('全景故宫 · 太和殿宝座 ↗',panoUrl('太和殿宝座'),'source'))
      row.append(button('建筑细看',()=>this.craft(),'outline'),button('看'+views(3)[i===26?21:i+1][0],()=>this.go(3,i===26?21:i+1),'action'))
      body.append(row);return
    }
    if(this.id===3&&id===3&&(this.idx>=14&&this.idx<=20||this.idx===3)){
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
    const exhibit=this.id===3&&id===3&&exhibitAt(this.idx)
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
    const close=el('div','row tourMenu')
    for(const [tag,k] of [['看外匾','plaque'],['看内匾','motto'],['进殿','inside'],['看铜狮','lion'],['看瑞兽','bronze'],['看门海','vat'],...looks.filter(v=>v[0]===id).map(v=>[v[2],v[1]])]){
      const index=detailIndex(id,k)
      if(index>=0)close.append(button(tag,()=>this.go(id,index),'outline'))
    }
    if(close.childElementCount)body.append(close)
    if(id===11){
      body.append(link('故宫博物院 · 院名匾额改用郭沫若题字','https://www.dpm.org.cn/classify_detail/157426.html','source'),attribution())
    }
    body.append(comparison(p),link('故宫博物院 · 建筑资料',sourceLink(p),'source'))
    body.lastElementChild.insertAdjacentHTML('beforeend',icon('external'))
    const row=el('div','row')
    if([0,3,5,11,14,24,25,26,27].includes(id)){
      row.append(button(this.measure?'隐藏尺度':'标示高度',()=>{
        this.close()
        if(this.measure){this.measure=false;$('ruler').hidden=true;return}
        this.go(id,0);this.measure=true;this.api.overlay()
      },'outline'))
    }
    const alt=id===3?3:id===11?2:1
    row.append(button(id<0?'从午门出发':'看'+views(id)[alt][0],()=>this.go(id<0?0:id,id<0?0:alt),'action'))
    body.append(row)
    if(walkable(id)&&(!this.api.pov()||id!==this.id)){
      const s=el('div','row')
      const start=button('在'+p.name+'前漫游',()=>this.go(id,'walk'),'outline')
      start.insertAdjacentHTML('afterbegin',icon('walk'))
      s.append(start);body.append(s)
    }
    if(id===36||id===21){
      const row=el('div','row')
      row.append(button('看九龙壁',()=>this.go(35),'outline'),button(id===36?'前往皇极殿':'看皇极门',()=>this.go(id===36?21:36),'outline'))
      body.append(row)
    }
    if(id!==3&&roofStops.includes(id)){
      const row=el('div','row')
      row.append(button('看本处檐角',()=>this.go(id,roofIndex(id)),'outline'),button('各处飞檐',()=>this.corners(),'outline'))
      body.append(row)
    }
    if(id!==3&&rainStops.includes(id)){
      const row=el('div','row')
      row.append(button(id===50?'看池壁出水口':'看'+p.name+'台基吐水',()=>this.rainTour(id),'outline'))
      body.append(row)
    }
    if(id===3){const flow=el('div','row');flow.append(button('千龙吐水',()=>this.rainTour(),'outline'),button('飞檐细看',()=>this.go(3,14),'outline'),button('御路石龙',()=>this.go(3,22),'outline'),button('太和殿内',()=>this.go(3,23),'outline'));body.append(flow);this.exhibitList(body)}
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
    const b=this.panel('游览说明','紫禁城  ·  中轴入画')
    b.innerHTML='<dl class="terms"><dt>天气</dt><dd>右上切换日景、夕照、下雨或下雪。雨雪可调整大小、暂停或播放，换站保留天气。下雨时可近看本地台基吐水，从导览的「雨中寻龙」切换宫院。雪中选红墙白雪。兼容模式展示静态效果。</dd><dt>精雕</dt><dd>打开“导览”中的“建筑细看”，由御路石龙走进太和殿，看云龙柱、宝座和藻井。点底部标题读构件说明。</dd><dt>飞檐</dt><dd>各殿可选飞檐细看。太和殿可逐个观察走兽、垂兽、大吻、瓦当、斗栱、套兽和彩椽。点左下角名称看构件说明。</dd><dt>旋转</dt><dd>单指或鼠标拖动，也可用方向键</dd><dt>缩放</dt><dd>双指捏合、滚轮或加减按钮</dd><dt>平移</dt><dd>双指同向拖动，或按右键拖动</dd><dt>近看</dt><dd>双击建筑细节，围绕该处观察</dd><dt>漫游</dt><dd>在各处的全貌页或建筑介绍里选择漫游。推左侧摇杆或按 WASD 行走。按住 ← → 连续转身，也可拖动画面环顾四周。按住 Shift 加速，点上一站或下一站切换同一段路线上的起点</dd><dt>建筑志</dt><dd>点建筑或左下方名称看介绍</dd><dt>复位</dt><dd>右侧圆箭头回到当前观察点，点全城或按 Home 键回到总览</dd><dt>沉浸</dt><dd>按 H 隐藏或显示控件</dd></dl>'
    const row=el('div','row')
    row.append(button('保存当前画面',()=>{this.close();this.api.capture()},'action'))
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
