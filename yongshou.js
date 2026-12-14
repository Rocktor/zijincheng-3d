import {C,M,sides} from './geometry.js'
import {hall} from './halls.js'
import {deck,rail} from './stone.js'
import {vat} from './vessels.js'

// Yongshou Palace still has its early Ming two-court plan. The survey
// footprint 40631817 is skipped in district.js. Overall sizes follow that
// footprint and the neighbouring Changchun Palace. They are not measured.
export const yongshouHall={x:-95.4,z:-241.86,deck:.94}
// The deck stops short of the west side hall, which is the nearer one.
const deckW=28.2,deckD=14.5,run=2.26
// Three flights share one landing. The carved slab is in the middle one.
const flights=17.2,stringer=4.3,carved=2.2
export const yongshouScreen=21.3

// The museum photograph shows a low balustrade closed on all four sides
// around the carved slab. Visitors use the steps on either side of it.
function slabRails(g){
  const h=yongshouHall.deck,front=deckD/2,x=carved/2+.47,s=.68
  for(const v of sides)rail(g,[v*x,h+.09,front+.16],[v*x,.14,front+run],{s,gap:1.7})
  rail(g,[-x,h,front-.02],[x,h,front-.02],{s,gap:1.6})
  rail(g,[-x,.03,front+run+.17],[x,.03,front+run+.17],{s,gap:1.6})
}

// A plain marble slab in a moulded frame. A small seated beast guards each
// end of the base. Their weathered detail is not legible in the museum
// photograph, so only the posture is modelled.
function beast(g){
  const stone=0xe7dfcf
  g.box(0,0,0,.42,.14,.62,C.stone,M.marble,1.2)
  if(!g.level){g.box(0,.14,0,.3,.66,.46,stone,M.plain);return}
  g.oval(0,.4,-.07,.15,.24,.2,stone,M.plain,8)
  g.oval(0,.53,.08,.13,.2,.13,stone,M.plain,8)
  g.oval(0,.73,.1,.14,.13,.13,stone,M.plain,8)
  g.oval(0,.84,.17,.11,.1,.12,stone,M.plain,8)
  g.oval(0,.8,.28,.07,.055,.06,stone,M.plain,6)
  g.oval(0,.42,-.27,.05,.13,.05,stone,M.plain,6)
  for(const v of sides){
    g.oval(v*.075,.93,.12,.03,.04,.03,stone,M.plain,5)
    g.rod([v*.078,.5,.17],[v*.078,.16,.2],.042,stone,M.plain,6)
    g.oval(v*.078,.17,.23,.05,.035,.065,stone,M.plain,6)
    g.oval(v*.13,.3,-.05,.07,.13,.15,stone,M.plain,6)
  }
}
function screenWall(g){
  const stone=0xe9e2d2,pale=0xf6f1e6,l=g.level
  g.box(0,0,0,4.7,.17,1,C.stone,M.marble,1.6)
  g.box(0,.17,0,4.42,.2,.8,stone,l?M.cloud:M.plain,1.3)
  g.box(0,.37,0,4.62,.13,.94,C.stone,M.marble,1.6)
  g.box(0,.5,0,3.5,2.3,.42,stone,M.plain)
  g.box(0,2.8,0,3.64,.15,.52,C.stone,M.marble,1.6)
  for(const t of sides){
    // The smooth centre and the border panels are repeated on both faces.
    const z=t*.211
    g.box(0,1.02,z,2.42,1.38,.03,pale,M.plain)
    if(!l)continue
    for(const i of [-1,0,1]){
      g.box(i*1.1,2.47,z,.92,.2,.03,C.stone,M.cloud,1.1)
      g.box(i*1.1,.66,z,.92,.2,.03,C.stone,M.cloud,1.1)
    }
    for(const v of sides)g.box(v*1.46,1.02,z,.3,1.38,.03,C.stone,M.cloud,1.1)
  }
  for(const v of sides)g.at(v*2.06,.5,0,0,()=>beast(g))
  const a=2.9,b=1.45,s=.56
  for(const t of sides){
    rail(g,[-a,.02,t*b],[a,.02,t*b],{s,gap:3.2})
    rail(g,[t*a,.02,-b],[t*a,.02,b],{s,gap:2.6})
  }
}

export function yongshou(world){
  const {x,z,deck:h}=yongshouHall
  world.add('永寿宫',x,z,19.96,67,g=>g.at(x,0,z,0,()=>{
    deck(g,deckW,deckD,h,{stairs:flights,run,center:carved,lanes:[-stringer,stringer],back:true,rear:5.4})
    // Doors in the centre bay, front and back. The other bays have sill
    // walls with lattice windows. There is no veranda.
    g.at(0,h,0,0,()=>hall(g,{w:24.18,d:11.71,n:[4.7,4.75,5.28,4.75,4.7],m:3,edge:2.683,eave:6.49,scale:.592,
      kind:'gable',height:12.18,ornament:1.27,beasts:5,portico:false,mode:'study',sill:0xb9b0a0}))
    slabRails(g)
    for(const v of sides)vat(g,v*11.6,.06,12.9,false,.9,{iron:true,code:'永寿宫前'})
  }),{range:.68,y:5.86})
  world.add('永寿宫石影壁',x,z+yongshouScreen,4.8,67,g=>g.at(x,0,z+yongshouScreen,0,()=>screenWall(g)),{y:1.6,range:.6})
}
