import {entry,places,route,numbers,sourceLink} from './atlas.js'
import {views} from './shots.js'
import {procession} from './figures.js'
import {exhibits,exhibitAt} from './exhibits.js'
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
let noticeID
export function notice(s,time=2240){
  clearTimeout(noticeID)
  $('notice').textContent=s
  $('notice').hidden=false
  noticeID=setTimeout(()=>$('notice').hidden=true,time)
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
        this.go(3,3);this.figure=i
      }else this.identify(0,true)
    }
    $('tags').onclick=()=>this.setTags(!this.showPins)
    $('route').onclick=()=>this.guide()
    $('details').onclick=()=>this.details()
    $('toRain').onclick=()=>this.go(3,11)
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
    $('day').onclick=()=>api.lighting(0)
    $('evening').onclick=()=>api.lighting(1)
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
    const id=this.id<0||this.id>=12?(by>0?0:11):(this.id+by+12)%12
    this.go(id,this.api.pov()?'walk':0)
  }
  go(id,idx=0){this.close();this.api.go(id,idx)}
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
    $('hint').textContent=walk?(mobile?'推动摇杆行走 · 单指环顾四周':'W A S D 行走 · Shift 加速 · 拖动环顾四周'):
      (mobile?'单指旋转 · 双指缩放和平移 · 点建筑查看介绍':'拖动旋转 · 滚轮缩放 · 点击建筑查看介绍')
    const exhibit=id===3&&exhibitAt(idx)
    const rain=id===3&&idx>=11
    $('toRain').hidden=id!==3||walk||rain||idx>1
    $('name').textContent=rain?'千龙吐水':exhibit?exhibit[0]:p.name
    if(exhibit)$('district').textContent='太和殿'
    $('name').classList.toggle('long',p.name.length>4)
    $('details').setAttribute('aria-label','查看'+(rain?'千龙吐水':exhibit?exhibit[0]:p.name)+'介绍')
    const choices=views(id)
    $('views').replaceChildren(...choices.slice(0,5).map(([name],i)=>{
      const btn=button(name,()=>this.go(id,i))
      btn.setAttribute('aria-pressed',String(idx===i))
      return btn
    }))
    if(rain){
      $('district').textContent='太和殿 · 三台'
      $('name').classList.add('long')
      const group=choices.slice(11).map(([label],j)=>{
        const b=button(label,()=>this.go(3,11+j))
        b.setAttribute('aria-pressed',String(idx===11+j))
        return b
      })
      const play=button(this.api.playing()?'暂停':'播放',()=>{play.textContent=this.api.toggleWater()?'暂停':'播放'})
      play.id='waterPlay';this.waterPlay=play
      const flow=button(this.api.strong()?'大雨':'小雨',()=>{flow.textContent=this.api.flow()?'大雨':'小雨'})
      flow.title='切换出水量'
      $('views').replaceChildren(button('返回',()=>this.go(3)),...group,flow)
      if(!this.api.software())$('views').append(play)
      $('hint').textContent=this.api.software()?'兼容模式展示静态水流 · 点击雨量切换':'点击雨量改变水势 · 拖动观察螭首'
    }else if(exhibit){
      $('views').replaceChildren(
        button('太和殿',()=>this.go(3,0)),button('丹陛',()=>this.go(3,4)),
        button('上一件',()=>this.go(3,idx===5?4+exhibits.length:idx-1)),
        button('下一件',()=>this.go(3,idx===4+exhibits.length?5:idx+1)))
    }else if(walk){
      const back=button('退出漫游',()=>this.go(id),'leave')
      const start=button('回到起点',()=>this.go(id,'walk'))
      start.insertAdjacentHTML('afterbegin',icon('reset'))
      back.insertAdjacentHTML('afterbegin',icon('prev'))
      $('views').replaceChildren(back,start)
      if(mobile||innerWidth<890)notice('推摇杆行走，拖动画面看四周',3200)
    }else if(onRoute){
      const stroll=button('漫游',()=>this.go(id,'walk'),'stroll')
      stroll.insertAdjacentHTML('afterbegin',icon('walk'))
      stroll.setAttribute('aria-label','地面漫游')
      stroll.title='从这里出发，步行游览'
      $('views').append(stroll)
    }
    $('previous').title='上一站 · '+entry(onRoute?(id+11)%12:11).name
    $('next').title='下一站 · '+entry(onRoute?(id+1)%12:0).name
    $('announce').textContent=p.name+'，'+(walk?'地面漫游':choices[idx][0])+'，'+p.form
    document.title=p.name+' · 紫禁城中轴入画'
    this.setTags(id===-1||id===3&&(idx===3||idx===4))
  }
  frame(cam){
    if(!cam)return
    $('needle').style.transform='rotate('+cam.yaw+'rad)'
    if(this.immersed)return
    const {w,h}=cam
    if(this.showPins&&this.id===3&&this.idx===3)this.drawFigure(cam)
    else if(this.showPins&&this.id===3&&this.idx===4)this.drawExhibits(cam)
    else if(this.showPins){
      const narrow=w<620,short=h<521
      const used=[],shown=new Set()
      const candidates=[this.id,0,3,7,11,10,2,1,9,4,5,6,8,12,13,15,14,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34]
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
    if(this.id!==3||this.idx!==3||this.immersed||!this.showPins||cam.span>26)return false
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
    const small=cam.h<480||cam.w<=640,half=small?72:81
    const minY=cam.h<460?61:cam.w<680?105:123
    if(d<.01||top<minY||top>cam.h-109||X<10||X>cam.w-48){
      tag.hidden=true;return
    }
    const mid=Math.max(half+8,Math.min(cam.w-half-11,X))
    tag.style.setProperty('--offset',Math.round(X-mid)+'px')
    tag.style.top=Math.round(top)+'px'
    tag.style.left=Math.round(mid)+'px'
    tag.hidden=false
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
  guide(){
    const b=this.panel('中轴导览','自南向北  ·  十二站')
    const whole=button('全城总览',()=>this.go(-1),'outline')
    whole.insertAdjacentHTML('afterbegin',icon('city'))
    const r=el('div','row')
    const side=button('两翼与城垣',()=>this.more(),'outline')
    r.append(whole,side);b.append(r)
    for(let p of route){
      const c=button('',()=>this.go(p.id),'choice')
      c.setAttribute('aria-current',String(this.id===p.id))
      c.append(el('span','index',pad(p.id+1)),el('span','',p.name),el('span','group',p.zone))
      c.insertAdjacentHTML('beforeend',icon('next'));b.append(c)
    }
  }
  more(){
    const b=this.panel('两翼与城垣','中轴之外  ·  二十三处')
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
    group('内廷东西',[19,20,21,22,23,31,32])
    group('四角与城墙',[24,25,26,27,12,13,28])
    const row=el('div','row');row.append(button('返回中轴导览',()=>this.guide(),'outline'));b.append(row)
  }
  details(id=this.id){
    const p=entry(id)
    if(this.id===3&&id===3&&this.idx>=11){
      const body=this.panel('千龙吐水','太和殿  ·  三台排水')
      body.append(el('p','','看螭首上卷的鼻子下方，雨水从张开的嘴里排出。水柱越过石壁，落到下一层台面。切到“列水”，沿栏杆看过去，再切到“三台”观察不同高度的排水。'),
        el('p','note','点击“大雨”或“小雨”改变水势。造型、数量和水量均为示意，水流按重力抛物线估算。'),
        link('故宫博物院 · 太和殿',sourceLink(p),'source'))
      const row=el('div','row')
      row.append(button('回到太和殿',()=>this.go(3),'outline'),button('近看螭首',()=>this.go(3,11),'action'))
      body.append(row);return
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
    if(id===3&&this.idx===3){
      body.append(el('h3','','从檐角向内看'),el('p','note',procession.join('、')+'。点走兽上方的名称可以放大观察，两侧的箭头沿斜脊逐一切换。'))
    }
    body.append(link('故宫博物院 · 建筑资料',sourceLink(p),'source'))
    body.lastElementChild.insertAdjacentHTML('beforeend',icon('external'))
    const row=el('div','row')
    if([0,3,5,11,14,24,25,26,27].includes(id)){
      row.append(button(this.measure?'隐藏尺度':'标示高度',()=>{
        this.close()
        if(this.measure){this.measure=false;$('ruler').hidden=true;return}
        this.go(id,0);this.measure=true;this.api.overlay()
      },'outline'))
    }
    const alt=id===3?3:1
    row.append(button(id<0?'从午门出发':'看'+views(id)[alt][0],()=>this.go(id<0?0:id,id<0?0:alt),'action'))
    body.append(row)
    if(id>=0&&id<12&&(!this.api.pov()||id!==this.id)){
      const s=el('div','row')
      const start=button('在'+p.name+'前漫游',()=>this.go(id,'walk'),'outline')
      start.insertAdjacentHTML('afterbegin',icon('walk'))
      s.append(start);body.append(s)
    }
    if(id===3){const flow=el('div','row');flow.append(button('千龙吐水 · 近看螭首',()=>this.go(3,11),'outline'));body.append(flow);this.exhibitList(body)}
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
    b.innerHTML='<dl class="terms"><dt>旋转</dt><dd>单指或鼠标拖动，也可用方向键</dd><dt>缩放</dt><dd>双指捏合、滚轮或加减按钮</dd><dt>平移</dt><dd>双指同向拖动，或按右键拖动</dd><dt>近看</dt><dd>双击建筑细节，围绕该处观察</dd><dt>漫游</dt><dd>在中轴十二站选择漫游。推左侧摇杆或按 W A S D 行走，拖动画面看四周。按住 Shift 加速，点上一站或下一站切换起点</dd><dt>建筑志</dt><dd>点建筑或左下方名称看介绍</dd><dt>复位</dt><dd>右侧圆箭头回到当前观察点，点全城或按 Home 键回到总览</dd><dt>沉浸</dt><dd>按 H 隐藏或显示控件</dd></dl>'
    const row=el('div','row')
    row.append(button('保存当前画面',()=>{this.close();this.api.capture()},'action'))
    b.append(row,el('div','divider'),el('h3','','示意沙盘 · 非测绘复原'))
    b.append(el('p','note','以一米为场景单位，参照故宫博物院公布的尺寸与形制。建筑轮廓主要依据开放地图，缺少测绘数据的构件、色彩、陈设、树木及城外远景采用推定造型。未复原室内。漫游视点高约 1.65 米，路径依据模型估计，不代表实际开放范围或游览路线。'))
    const lines=el('p','note')
    const local=(title,url)=>link(title,url)
    lines.append(local('故宫导览','https://www.dpm.org.cn/Visit.html'),' · ',local('太和殿','https://www.dpm.org.cn/explore/building/236465.html'),' · ',local('太和殿柱网','https://www.dpm.org.cn/explode/others/210282.html'),' · ',local('宫墙','https://www.dpm.org.cn/explore/building/236441.html'))
    const map=el('p','note')
    const download=local('下载轮廓数据','./plan.json');download.download='palace-plan.json'
    map.append(local('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'),'。建筑轮廓、道路、水系及其衍生数据按 ',local('ODbL 1.0','https://opendatacommons.org/licenses/odbl/1-0/'),' 提供。',download)
    const art=el('p','note')
    art.append('石材、灰泥和天空材质取自 ',local('Poly Haven','https://polyhaven.com'),'（CC0）。题字使用 ',local('Ma Shan Zheng','https://github.com/google/fonts/tree/main/ofl/mashanzheng'),'（',local('OFL','./OFL.txt'),'）。')
    b.append(lines,map,art,el('p','note','当前渲染方式为 '+this.api.backend()+'。'))
  }
}
