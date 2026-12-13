import {C,M,TAU,sides} from './geometry.js'
import {sculpt} from './ceramic.js'
import {vat} from './vessels.js'
import {roof} from './roof.js'
import {band,porcelain} from './screen.js'

// Huangjimen: an arched wall gate, with seven secondary roofs arranged
// around the central gate tower. The rear wall cap is a separate structure.
const red=0xbb452e,red2=0xaf3625,green=0x21785c,glaze=M.enamel
const gold=0xeaa348,olive=0x8b6633,shadow=0x762b20,slab=0xe1d6c2
const top=6.85,thickness=3.21
function wall(g,left,right){
  const x=(left+right)/2,w=right-left
  g.box(x,1.095,0,w,top-1.095,thickness,red,M.plaster,3.86)
  g.box(x,0,0,w-.009,1.1,thickness,slab,M.marble,1.51)
  for(const [y,h,e,c] of [[0,.191,.427,0xc5b9a4],[.191,.124,.318,0xd1c3ac],[.315,.191,.15,0xb5ab9a],[.502,.191,.312,slab],[.693,.489,.144,0xb9b09d],[1.175,.096,.167,0xac9c84],[1.265,.166,.296,slab]]){
    g.box(x,y*.774,0,w,(h+.005)*.774,thickness+e,c,M.marble,1.51)
  }
}
export function ring(g,l,v){
  const {bead:B,thread:T,scroll:curl}=sculpt(g,1,l)
  B(0,.037,0,.163,.159,.063,olive,10)
  for(let s of sides){
    B(s*.068,.059,.057,.076,.067,.039,gold,8)
    B(s*.058,.061,.097,.033,.027,.017,olive,8)
    T([[0,.07,.12],[s*.054,.113,.106],[s*.159,.13,.03]],.017,gold)
    curl(.084*s,.002,.07,.046,1,.014,gold)
  }
  B(0,.003,.08,.071,.052,.058,C.gold)
  const r=Array.from({length:27},(_,i)=>[.141*Math.cos(i*TAU/26),.146*Math.sin(i*TAU/26)-.149,.148+.04*Math.sin(i*TAU/26)])
  T(r,.02,0xb97d34,1,8,1)
}
function portal(g,x,r,Y,closed=x!==0){
  // A continuous barrel vault with its own brick voussoirs and a pair of
  // nail-studded gates set back from the facade.
  const steps=g.level>1?38:g.level?21:13,d=thickness*.5
  const X=(i,R=r)=>x-R*Math.cos(i*Math.PI/steps),H=(i,R=r)=>Y+R*Math.sin(i*Math.PI/steps)
  for(let i=0;i<steps;i++){
    const a=i*Math.PI/steps,b=(i+1)*Math.PI/steps
    const n=[Math.cos((a+b)*.5),-Math.sin((a+b)*.5),0]
    const u=X(i),v=X(i+1),h=H(i),j=H(i+1)
    g.quad([u,h,d],[v,j,d],[v,j,-d],[u,h,-d],0x9c6449,M.wall,[0,0,.67,2.16],.739,n)
    for(let s of sides){
      const L=d*s
      g.quad([u,h,L],[v,j,L],[v,top,L],[u,top,L],red,M.plaster,[u/3.86,h/3.86,v/3.86,j/3.86,v/3.86,top/3.86,u/3.86,top/3.86],1,[0,0,s])
      const f=L+s*.013,t=r+.148
      if(g.level)g.quad([u,h,f],[v,j,f],[X(i+1,t),H(i+1,t),f],[X(i,t),H(i,t),f],i%3?0xb04835:0xa94232,M.plaster,[0,0,.232,.257],.97,[0,0,s])
    }
    if(closed)for(const s of sides){
      const L=s>0?.016:-.225
      g.quad([u,h,L],[v,j,L],[v,Y-.012,L],[u,Y-.012,L],s>0?red2:0x822c21,M.wood,undefined,.763,[0,0,s])
    }
  }
  if(!closed){
    // The central leaves are folded against the reveals. Keep both the
    // sightline and the walking collision open between the two courts.
    g.box(0,.023,0,r*2,.179,.693,slab,M.marble)
    for(const s of sides)g.at((r-.129)*s,0,-.718,-Math.PI*.5*s,()=>{
      g.box(0,.129,0,1.674,3.009,.164,red2,M.wood)
      g.box(0,.126,-.058,1.736,.113,.217,shadow,M.wood)
      if(g.level){
        for(let j=0;j<9;j++)for(let i=0;i<9;i++){
          const u=-.721+i*.18, y=.381+j*.333
          if(y>Y+Math.sqrt(Math.max(0,r*r-(u+.813)**2))-.123)continue
          g.oval(u,y,.083,.043,.043,.036,0xba8751,M.bronze,6)
        }
        for(let k=0;k<5;k++)g.box(0,.342+k*.605,-.128,1.716,.113,.117,red,M.wood)
      }
    })
    return
  }
  g.box(x,.072,-.105,r*2,Y-.071,.241,red2,M.wood,1.04)
  g.box(x,.018,.031,r*2,.121,.482,olive,M.stone)
  if(g.level){
    // In the yard, the wooden back and the crossbar face the visitor.
    for(const side of sides){
      const U=x+side*r*.5
      g.box(U,.133,-.284,r-.023,.169,.138,0x713121,M.wood)
      for(let i=0;i<=6;i++)g.box(x+side*(i+.05)*r/7,.266,-.231,.009,Y+Math.sqrt(Math.max(0,r*r-(i*r/7)**2))-.331,.021,0x632f23,M.wood)
      g.box(x+side*.067,.146,-.276,.124,Y+r-.236,.144,0x772c24,M.wood)
    }
    g.box(x,Y*.693,-.344,2*r+.106,.134,.148,0x896347,M.wood)
    for(let i of [-.873,-.218,.218,.873])g.box(x+r*i,Y*.693-.043,-.391,.087,.234,.133,0x644f37,M.bronze)
  }
  if(g.level){
    g.box(x,.127,.073,.041,Y+r-.129,.071,0x62342a,M.wood)
    for(let s of sides){
      for(let j=0;j<9;j++){
        const y=.36+j*(Y+r-.452)/8
        for(let i=0;i<9;i++){
          const u=(i+.49)*r/9
          if(y>Y+Math.sqrt(r*r-u*u)-.076)continue
          g.oval(x+s*u,y,.144,.049,.049,.044,0xc29551,M.bronze,g.level>1?7:5)
        }
      }
      g.piece('门钹',x+s*.249,1.713,.184,.361,0,(m,l)=>ring(m,l,s),.66,7)
      for(let i=0;i<7;i++)g.box(x+s*(i+.11)*r/7,.157,.138,.009,Y-.163,.013,shadow,M.wood)
    }
  }
}
function lotus(g,l){
  const {bead:B,sweep:f,thread:T,scroll:curl}=sculpt(g,1,l)
  f([[0,0,0,.039],[0,.135,0,.071],[0,.288,0,.059],[0,.843,0,.059],[0,.92,0,.084]],gold,9)
  B(0,.097,0,.114,.154,.118,0xf0ae49,9)
  for(let j=0;j<8;j++){
    const a=TAU*j/8,x=Math.cos(a),z=Math.sin(a)
    f([[x*.075,.142,z*.075,.021],[x*.118,.116,z*.118,.037],[x*.09,.01,z*.09,.023],[x*.071,-.072,z*.071,.003]],j%2?gold:0xffd079,6)
  }
  if(l){
    for(let v of sides){
      T([[0,.158,.034],[v*.093,.369,.081],[v*.236,.446,.086],[v*.327,.671,.076],[v*.52,.775,.056]],.037,green)
      curl(v*.148,.536,.041,.129,1,.026,gold,.22,v)
    }
  }
}
function kiosk(g,X,w,y,isMain,main=0){
  const z=1.47
  g.at(X,0,z,0,()=>{
    const k=main?1:isMain?.943:.658
    g.box(0,y-1.27*k,.244,w,1.24*k,1.062,red,M.plaster,2)
    band(g,w,y-1.26*k,.782,.303*k,.12,Math.round(w/.71),green)
    band(g,w,y-.953*k,.789,.385*k,.126,Math.round(w/.714),0x2e7866,true)
    g.box(0,y-.564*k,.7,w,.397*k,.425,0x176754,glaze)
    porcelain(g,w*.962,y-.545*k,.88,k,Math.max(3,Math.round(w/(.67*k))))
    g.box(0,y-.14*k,.718,w+.147,.151*k,.79,green,glaze)
    for(let v of sides){
      const x=(w*.5-.125)*v
      g.piece('垂莲柱',x,y-1.722*k,.973,1.177,0,(m,l)=>lotus(m,l),.931,3.6)
    }
    roof(g,{w:w+(isMain?.732:.393),d:isMain?2.77:2.08,y,h:isMain?.815:.483,kind:isMain?'hip':'straight',scale:isMain?.574:.411,lift:isMain?.177:.072,ornament:isMain?.71:0})
  })
}
export {wall as highWall,portal as archedPassage,kiosk as glazedHood}
function buildGate(g,l){
  const ports=[[-7.22,1.595,1.968],[0,1.828,2.11],[7.22,1.595,1.968]]
  let left=-12.145
  for(const [x,r,Y] of ports){
    wall(g,left,x-r)
    portal(g,x,r,Y)
    left=x+r
  }
  wall(g,left,12.145)
  for(const a of [0,Math.PI])g.at(0,0,0,a,()=>{
    kiosk(g,0,5.57,5.922,true,1)
    for(let v of sides){
      kiosk(g,v*7.22,4.86,5.328,true)
      kiosk(g,v*3.793,1.992,4.64,false)
      kiosk(g,v*10.82,2.35,4.58,false)
    }
  })
  for(const v of sides)vat(g,v*3.929,.06,4.339,false,.952,{single:true,angle:-.003,code:'portal'})
}
function wings(g){
  for(const v of sides)wall(g,v<0?-40.145:12.145,v<0?-12.145:40.145)
  g.box(0,top-.161,0,80.337,.191,3.61,red2,M.plaster,1.47)
  g.box(0,top-.24,0,80.32,.108,3.493,0x23725e,M.enamel,1.61)
  roof(g,{w:80.3,d:4.27,y:top,h:.946,kind:'straight',scale:.69,lift:.033})
}
export function eastGate(world){
  world.add('皇极门',292.62,-61.67,15.29,36,(g,l)=>g.at(292.62,0,-61.67,0,()=>buildGate(g,l)),{y:4.131})
  world.add('皇极门翼墙',292.62,-61.67,42,36,g=>g.at(292.62,0,-61.67,0,()=>wings(g)),{y:4,detail:1})
}
