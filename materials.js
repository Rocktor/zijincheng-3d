import {couplets,encomium,outerHuangji} from './words.js'
import {wellPaint} from './well-paint.js'
import {gardenPaint} from './garden-paint.js'
import {bridgeMaps} from './bridge-relief.js'
import {M,TAU,rng} from './geometry.js'
// Painted patterns are generated here. The north inscription is sampled separately.
import {paintBoard,layer,signs} from './tablet.js'
export {signs}
export const SZ=256
export function textures(inscription,tiles){
  return prepareTextures([inscription,tiles]).next().value
}
// Start the seed-dependent surfaces while the lettering file is still on
// the wire. No partial texture is ever passed to the full-detail scene.
export function* prepareTextures(input){
  const c=typeof document==='undefined'?new OffscreenCanvas(SZ,SZ):document.createElement('canvas');c.width=c.height=SZ
  const ctx=c.getContext('2d',{willReadFrequently:true})
  const random=rng(7723),out=[]
  function fill(col,x=0,y=0,w=256,h=256){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
  function line(col,size,...p){
    ctx.strokeStyle=col;ctx.lineWidth=size;ctx.beginPath()
    ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])
    ctx.stroke()
  }
  function frame(col,size,x,y,w,h){ctx.strokeStyle=col;ctx.lineWidth=size;ctx.strokeRect(x,y,w,h)}
  function disc(x,y,r,col,edge,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,TAU)
    if(col){ctx.fillStyle=col;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
  }
  function fade(colors,x,y,w,h,horiz=false){
    const g=ctx.createLinearGradient(x,y,horiz?x+w:x,horiz?y:y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));fill(g,x,y,w,h)
  }
  // The horizontal weights are shared by every row in an octave. Keep
  // them in Float64 until the original Float32 accumulation, preserving
  // all rounding, particle seeds and edge wrapping of the old texture.
  const knots=new Float64Array(64*64),rows=new Float64Array(64*SZ),noise=new Float32Array(SZ*SZ)
  const waiting=[]
  function coat(i,field,amount,seed){
    const data=ctx.getImageData(0,0,SZ,SZ).data
    if(field){
      // rng returns its unsigned 32-bit state divided by 2^32, so restoring
      // it here preserves the exact sequence, including clamped rounding.
      const resumed=seed!==undefined,rand=resumed?rng(seed*4294967296):random
      for(let j=0;j<data.length;j+=4){
        const v=((resumed&&j===0?seed:rand())-.53)*amount+field[j>>2]
        data[j]+=v;data[j+1]+=v;data[j+2]+=v
      }
    }
    out[i]=new Uint8Array(data.buffer)
  }
  function glaze(i,amount=0,age=0,board){
    const m=noise
    m.fill(0)
    if(age>0)for(let f=4;f<=64;f*=2){
      const s=SZ/f
      for(let j=0;j<s*s;j++)knots[j]=random()-.5
      for(let y=0;y<s;y++){
        for(let x=0,j=y*SZ;x<s;x++){
          const a=knots[y*s+x],b=knots[y*s+(x+1)%s]
          for(let u=0;u<f;u++)rows[j++]=a*(1-u/f)+b*(u/f)
        }
      }
      for(let y=0,j=0;y<SZ;y++){
        const a=(y/f|0)*SZ,b=(a+SZ)%(s*SZ),v=y%f/f
        for(let x=0;x<SZ;x++)m[j++]+=(rows[a+x]*(1-v)+rows[b+x]*v)*age
      }
    }
    if(board!==undefined){
      const seed=random()
      for(let j=1;j<m.length;j++)random()
      waiting.push({i,board,field:m.slice(),amount,seed})
    }else coat(i,amount+age>0?m:null,amount)
  }
  const gild='#f9ca65',shine='#ffeda4',blue='#123969',green='#167163',deep='#711f19'
  function cloud(x,y,s,col='#ebc270',width=2){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath()
    ctx.moveTo(-26,7);ctx.bezierCurveTo(-11,9,-20,-9,-6,-4);ctx.bezierCurveTo(3,-22,25,-7,14,1)
    ctx.bezierCurveTo(24,-6,20,10,28,6);ctx.bezierCurveTo(22,18,15,8,7,8)
    ctx.bezierCurveTo(2,13,-2,10,-10,10);ctx.closePath()
    ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
    ctx.beginPath();ctx.arc(5,0,5,0,TAU*.86);ctx.stroke();ctx.restore()
  }
  function dragon(x,y,size,gold=gild,brown='#a66524'){
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100)
    ctx.lineCap='round';ctx.lineJoin='round'
    const points=t=>[Math.cos(t*TAU*1.38+2.25)*(80-t*64),Math.sin(t*TAU*1.38+2.25)*(80-t*62)]
    const a=Array.from({length:101},(_,i)=>points(i/100))
    line(brown,15,...a.flat());line(gold,11,...a.flat())
    for(let i=0;i<98;i+=2){
      const [u,v]=a[i],theta=i/100*TAU*1.38+2.25
      const C=Math.cos(theta),S=Math.sin(theta)
      line(brown,1.8,u+C*5,v+S*5,u-C*2+S*3,v-S*2-C*3,u-C*5,v-S*5)
      line(gold,2.3,u+C*5,v+S*5,u+C*13-S*6,v+S*13+C*6)
    }
    for(let i of [13,24,47,66]){
      const [a0,b]=a[i],c=Math.cos(i/100*TAU*1.38+2.25),s=Math.sin(i/100*TAU*1.38+2.25)
      const f=a0+c*23-s*11,h=b+s*23+c*11
      line(gold,5,a0,b,a0+c*17,b+s*17,f,h)
      for(let j=-2;j<3;j++)line(gold,2,f,h,f+Math.cos(j*.47+i)*11,h+Math.sin(j*.47+i)*11)
    }
    for(let s of [-1,1]){
      line(gold,5,s*12,-7,s*28,-31,s*29,-46)
      line(gold,3,s*27,-29,s*36,-35)
      line(gold,2,s*8,17,s*35,22,s*44,16,s*48,8)
      disc(9*s,0,9,gold);disc(10*s,2,3,brown)
    }
    disc(0,14,11,gold);line(brown,3,-6,17,0,20,6,17)
    ctx.restore()
  }
  function flowers(x,y,r,n,c1,c2){
    for(let j=0;j<n;j++)disc(x+r*.6*Math.cos(j*TAU/n),y+r*.6*Math.sin(j*TAU/n),r*.37,c1,c2,1)
    disc(x,y,r*.34,c2)
  }
  fill('#fff');glaze(M.plain)
  // A channel contains a concave pan tile, the adjacent roll tile, glazing and horizontal laps.
  for(let i=0;i<8;i++){
    const x=i*32
    fade(['#986f4d','#c49760','#ffe6a9','#fff6bf','#e9bf7c','#a97852','#735043','#cb9b66','#ffdd92','#fffbd8','#fbe0b1','#f4c98a','#f2cb95','#f0c188','#d4ab77','#ad7b4f'],x,0,32,256,true)
    for(let y=0;y<256;y+=32){
      const z=y+(i%2)*.25
      fill('#581f0c85',x,z,32,1.5);fill('#fffdd399',x,z+2,32,.9)
      fill('rgba(83,36,17,'+random()*.09+')',x,z+3,32,28)
    }
  }
  glaze(M.tiles,15,13)
  function slab(i,nx,ny,shift,grey,contrast,dirt,groove){
    const w=256/nx,h=256/ny
    fill('#807a71')
    for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
      const x=i*w+(j%2)*shift*w,y=j*h,t=Math.round(grey+contrast*random())
      fill('rgb('+t+','+(t-1)+','+(t-3)+')',x+groove,y+groove,w-groove,h-groove)
      fill('#fff9ee72',x+groove,y+groove,w-groove,.8)
      fill('#24212226',x+w-1.2,y+groove,1.2,h-groove)
    }
    glaze(i,17,dirt)
  }
  slab(M.wall,4,12,.5,206,45,14,.9)
  slab(M.stone,3,6,.5,216,36,12,1)
  slab(M.pave,6,12,.5,189,53,24,1.65)
  slab(M.marble,3,3,0,227,27,10,.7)
  slab(M.stair,4,1,0,227,24,14,1)
  fill('#efeee9')
  for(let i=0;i<75;i++)line('#5323120b',random()*2.1,i*4,0,i*4+random()*1.9,256)
  glaze(M.wood,7,11)
  fill('#eeeeea');glaze(M.plaster,13,17)
  // A scrolling lotus ground, bands of blue and green, gilded frames, and circular dragon motifs.
  for(const mat of [M.beam,M.brocade]){
    fill(mat===M.beam?green:blue)
    for(let j=0;j<9;j++)for(let i=0;i<9;i++)cloud(i*32,j*32,.55,'#c0d5a760',1.8)
    for(let b of [0,236]){fill('#122644',0,b,256,20);fill(gild,0,b+6,256,4);fill(shine,0,b+14,256,2)}
    for(let j of [0,1]){
      ctx.save();if(j){ctx.translate(256,0);ctx.scale(-1,1)}
      ctx.beginPath();ctx.moveTo(0,24);ctx.lineTo(40,24);ctx.lineTo(73,128);ctx.lineTo(40,232);ctx.lineTo(0,232);ctx.closePath()
      ctx.fillStyle=mat===M.beam?blue:green;ctx.fill();ctx.strokeStyle=gild;ctx.lineWidth=3;ctx.stroke()
      for(let k=0;k<4;k++)line(gild,1.6,13+k*6,35,43+k*6,128,13+k*6,221)
      flowers(16,128,19,6,gild,blue);ctx.restore()
    }
    ctx.save();ctx.translate(128,128);ctx.scale(mat===M.beam?.584:.71,1)
    disc(0,0,97,mat===M.beam?blue:green,gild,4);disc(0,0,91,null,gild,1.7);dragon(0,0,95);ctx.restore()
    glaze(mat,20,24)
  }
  function lattice(x,y,w,h,small=12){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();fill('#391e1e',x,y,w,h)
    for(let i=-25;i<=26;i++){
      let u=x+i*small
      line('#c64127',2,u,y,u+h*.58,y+h)
      line('#cc4b29',2,u,y,u-h*.58,y+h)
      line('#bc3824',2,x,y+i*small*.865,x+w,y+i*small*.865)
    }
    for(let i=0;i<w/small+1;i++)for(let j=0;j<h/(small*.865)+1;j++)disc(x+i*small+(j%2)*small*.5,y+j*small*.865,1.5,gild)
    ctx.restore()
  }
  for(const type of [M.door,M.window,M.lattice]){
    fill(deep);fade(['#4b1b17','#8b221b','#ad3221','#7f1815'],0,0,256,256,true)
    for(let i=0;i<4;i++){
      const x=i*64
      if(type===M.window){
        fill('#34332a',x+4,8,56,173)
        for(let j=0;j<7;j++)line('#be3922',3,x+7+j*8,8,x+7+j*8,181)
        for(let j=0;j<3;j++)fill('#b0442e',x+4,11+78*j,56,4)
      }else{
        lattice(x+6,10,52,136,10)
        frame('#e0813b',1,x+5,9,54,139)
        frame('#c7542e',2,x+5,157,54,82)
        frame('#80321a',2,x+9,162,46,72)
        ctx.save();ctx.translate(x+32,198);ctx.scale(1,1.55);dragon(0,0,20,'#cf6840','#782217');ctx.restore()
      }
      for(let y of [3,148,240]){fill('#cb4c2d',x,y,63,3);for(let j=0;j<3;j++)fill('#eeb961',x+3+j*26,y,5,4)}
      fill('#df613c',x+1,0,2,256);fill('#471610',x+62,0,2,256)
      if(type===M.door){disc(x+(i%2?8:56),154,3.6,gild);disc(x+(i%2?8:56),159,3,null,gild,1)}
    }
    if(type===M.lattice)lattice(0,0,256,256,16)
    glaze(type,9,6)
  }
  for(const mat of [M.gate,M.studded]){
    fill('#9e251b')
    for(let i=0;i<16;i++){
      fill('#591a151e',i*16,0,1,256)
      fill('#ffb66116',i*16+1,0,1,256)
    }
    if(mat===M.gate)for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      let x=15+i*28.1,y=15+j*28.1
      disc(x+2,y+1.6,4.3,'#601b13');disc(x,y,3.8,'#d79337');disc(x-1,y-.9,2.2,shine)
    }
    frame('#581e1a',4,1,1,254,254);glaze(mat,10,9)
  }
  fill('#173357')
  for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)cloud(64*i,64*j,1,gild,3)
  glaze(M.scroll,8)
  fill('#dcf2e1');glaze(M.bronze,23,36)
  fill('#d2dcc0');glaze(M.grass,72,39)
  fill('#c9e4ec')
  for(let i=0;i<340;i++)fill(random()>.5?'#fffffe51':'#2d58503e',random()*256,random()*256,random()*21,.8)
  glaze(M.water,7,20)
  fade(['#ffedb5','#ebac63','#855638','#fbdba6','#fff6d6','#d89b62','#fbe1ab','#c8864b','#ffedcc'],0,0,256,256)
  for(let x=0;x<256;x+=64)cloud(x+32,125,1.13,'#a46c3c',4)
  glaze(M.ridge,17,9)
  for(let mat of [M.rail,M.cloud,M.carving,M.dragon]){
    fill('#e9e6db')
    frame('#b2aca2',5,4,5,248,247);frame('#fffcf6',4,8,10,240,239)
    for(let y=0;y<5;y++)for(let x=0;x<4;x++){
      const X=31+x*64+(y%2?14:-6),Y=26+y*51
      cloud(X,Y+3,.9,'#b6afa1',4.5);cloud(X,Y,.9,'#fffdfa',4)
    }
    if(mat===M.dragon||mat===M.carving)dragon(128,125,118,'#fffcf3','#a39b8e')
    if(mat===M.rail){
      frame('#adaba4',4,24,42,208,172);frame('#fffef7',4,26,45,206,169)
      for(let i=0;i<3;i++)flowers(72+56*i,128,35,7,'#faf7ef','#c4baaa')
    }
    glaze(mat,15,9)
  }
  fill('#b3c59a');for(let i=0;i<1800;i++)disc(random()*256,random()*256,random()*4,random()>.5?'#31432545':'#eef2bc70')
  glaze(M.leaf,32,28)
  fill(blue);frame(gild,12,8,8,240,240);frame(green,12,20,20,216,216)
  for(let x of [28,228])for(let y of [28,228])flowers(x,y,21,8,gild,green)
  disc(128,128,92,green,gild,6);flowers(128,128,80,12,gild,blue);dragon(128,128,53)
  glaze(M.caisson,8,4)
  slab(M.plank,7,1,0,206,38,15,2)
  fill('#471e17');for(let i=0;i<8;i++){
    let u=i*32;fill(i%2?blue:green,u,8,31,238)
    frame(gild,1.8,u+3,32,25,192)
    for(let j=0;j<4;j++)flowers(u+15,52+j*52,10,6,gild,deep)
  }
  glaze(M.rim,11)
  fill('#dfc5af');for(let i=0;i<300;i++)line('#210b0933',random()*3,i,0,i+random()*9,126,i+random()*9,256)
  glaze(M.bark,39,33)
  fill('#dda660');disc(128,128,124,'#d39355','#ffe5a3',10);disc(128,128,104,'#dba557','#94623b',8)
  dragon(128,128,113,'#ffeaab','#91552d');glaze(M.tileFace,12,12)
  fill('#aa9580');for(let i=0;i<8;i++)for(let j=0;j<8;j++)flowers(i*32+16,j*32+16,16,6,'#e0d7c6','#665951')
  glaze(M.pebble,18)
  for(const i of signs.keys()){
    if(i>=50)continue
    if(input){paintBoard(ctx,i);glaze(layer(i),4,3)}
    else glaze(layer(i),4,3,i)
  }
  for(const a of [M.board,M.foil,M.ink,M.vermilion]){fill('#fffefa');glaze(a,4,2)}
  // Opaque, alpha-tested leaf sprays. Long-range foliage uses the same silhouettes.
  for(const broad of [false,true]){
    ctx.clearRect(0,0,256,256)
    ctx.lineCap='round'
    const spray=(x,y,a,L,r,step,tone)=>{
      const dx=Math.cos(a),dy=Math.sin(a),ox=x+dx*L,oy=y+dy*L
      line(step>1?'#7f7356':'#909064',r,x,y,ox,oy)
      if(step>0){
        const count=step===3?6:4
        for(let j=0;j<count;j++){
          const k=(j+1.8)/(count+1.83),side=(j%2?.96:-.96)
          const ang=a+side*(.43+random()*.63)*(j===count-1?.33:1)
          spray(x+dx*L*k,y+dy*L*k,ang,L*(.36+random()*.42),r*.57,step-1,tone+random()*23-9)
        }
      }else{
        const size=broad?2.61:1.83
        for(let j=0;j<19;j++){
          const k=(j+.5)/18,angle=a+(j%2?-1:1)*(.31+random()*.98)
          const X=x+dx*L*k+(random()-.5)*4,Y=y+dy*L*k+(random()-.5)*4
          const t=Math.max(70,Math.min(252,Math.floor(tone+random()*94-40-(Y-112)*.36)))
          const color='rgb('+t+','+Math.min(255,t+4)+','+Math.floor(t*.89)+')'
          const w=(.7+.54*random())*size
          line(color,w,X,Y,X+(3+random()*4)*Math.cos(angle),Y+(3+random()*4)*Math.sin(angle))
        }
      }
    }
    for(let j=0;j<16;j++){
      let a=j*TAU/16+(random()-.5)*.28
      spray(128,134,a,31+random()*23,3.2,3,151+random()*35)
    }
    const data=ctx.getImageData(0,0,256,256).data
    for(let j=0;j<data.length;j+=4){
      if(!data[j+3])data[j]=data[j+1]=data[j+2]=167
      const d=Math.hypot(j/4%256-128,Math.floor(j/1024)-128)
      if(d>115)data[j+3]*=Math.max(0,(126-d)/11)
    }
    out[broad?M.foliage:M.needles]=new Uint8Array(data.buffer)
  }
  fill('#f3eee6');glaze(M.enamel,12,11)
  fill('#f3ede0')
  for(let i=0;i<12;i++){
    const y=i*256/12
    fill('#72341695',0,y,256,.85)
    fill('#fffeebec',0,y+1,256,.85)
    fill('rgba(130,68,32,'+random()*.112+')',0,y+2,256,19)
  }
  glaze(M.roll,14,13)
  const greenScreen=out[M.door].slice()
  for(let i=0;i<greenScreen.length;i+=4){
    const [r,g,b]=[greenScreen[i],greenScreen[i+1],greenScreen[i+2]]
    greenScreen[i]=g;greenScreen[i+1]=Math.round(r*.754);greenScreen[i+2]=Math.round((r+b)*.54)
  }
  out[M.jadeScreen]=greenScreen
  fill('#c5c7c3')
  for(let j=15;j>=-1;j--)for(let i=-1;i<17;i++){
    const X=i*16+(j%2)*8,Y=j*16
    ctx.beginPath();ctx.moveTo(X-8,Y+4)
    ctx.bezierCurveTo(X-7,Y+10,X-5,Y+13,X,Y+16)
    ctx.bezierCurveTo(X+5,Y+13,X+7,Y+10,X+8,Y+4)
    ctx.lineTo(X+8,Y-6);ctx.lineTo(X-8,Y-6);ctx.closePath()
    ctx.fillStyle='#edf0e7';ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#797b6d';ctx.stroke()
    line('#fffdf3',1.05,X-6,Y+6,X-5,Y+9,X,Y+13,X+5,Y+9,X+6,Y+6)
  }
  glaze(M.scales,15,9)
  // Eave-end painting, drawn separately from the underside of the member.
  // Four returns form a continuous geometric meander on the square ends.
  fill('#083945')
  frame('#ecc680',8,10,10,236,236)
  frame('#226b5b',9,24,24,208,208)
  ctx.save();ctx.translate(128,128)
  ctx.lineJoin='miter'
  for(let i=0;i<4;i++){
    line('#f9dda1',17,0,0,0,-79,82,-79,82,-38,39,-38)
    ctx.rotate(Math.PI/2)
  }
  ctx.restore()
  glaze(M.flyFace,19,22)
  // Round shou medallion: the strokes stop just inside the circular border.
  fill('#102643')
  disc(128,128,119,'#163b48','#e2b874',6)
  disc(128,128,103,'#17374a','#ffe3ac',4)
  ctx.save();ctx.translate(128,128)
  for(let i=0;i<2;i++){
    line('#f4d597',8,-7,-85,-7,-2,-81,-2,-81,-21,-33,-21,-33,-39,-76,-39)
    line('#ffdaa0',9,-19,-86,-19,-52,-55,-52,-55,-64,-32,-64,-32,-80)
    line('#ffdaa0',8,-89,11,-8,11,-8,26,-60,26,-60,43,-32,43,-32,74,-68,44)
    line('#f0c77e',7,-9,83,-9,39,-21,39,-21,83)
    ctx.rotate(Math.PI)
  }
  ctx.restore()
  glaze(M.roundFace,18,13)
  // Gold scrolling foliage on indigo, bounded by narrow green fillets.
  fill('#122e4e')
  for(let v of [0,1]){
    const X=v?243:0
    fill('#177669',X,0,13,256)
    fill('#eaba6d',X+5,0,4,256)
  }
  ctx.save();ctx.translate(128,128)
  for(let j=0;j<2;j++){
    for(let d of [1,-1]){
      ctx.save();ctx.scale(d,1)
      ctx.beginPath();ctx.moveTo(0,-125)
      ctx.bezierCurveTo(4,-62,107,-97,95,-17)
      ctx.bezierCurveTo(86,12,54,-5,68,-21)
      ctx.bezierCurveTo(91,-43,59,-72,0,-93)
      ctx.fillStyle='#e9c483';ctx.fill()
      ctx.strokeStyle='#b68846';ctx.lineWidth=3;ctx.stroke()
      ctx.restore()
    }
    flowers(0,-72,31,8,'#ffe79f','#bc7b31')
    ctx.rotate(Math.PI)
  }
  ctx.restore()
  flowers(128,128,53,10,'#ffd588','#9d591f')
  glaze(M.flowerBand,14,17)
  // Gold dragon hexi bands. Four individually mapped panels per half-bay
  // retain line weight without stretching a single square motif across a beam.
  const lake='#12457e',viridian='#117e65',night='#0f2349',wax='#e7bc67',ochre='#945b2b'
  function traverse(points,colour,width){
    ctx.beginPath();ctx.moveTo(...points[0])
    for(const q of points.slice(1))ctx.bezierCurveTo(...q)
    ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.stroke()
  }
  function paintedDragon(X,Y,k,up=false){
    ctx.save();ctx.translate(X,Y);ctx.scale(k,k)
    if(up)ctx.rotate(-Math.PI/2)
    ctx.lineCap='round';ctx.lineJoin='round'
    const rows=[[-123,-69,-98,-104,-53,-68],[-30,-28,-123,-24,-99,38],[-76,93,23,84,56,48],[106,-15,7,-65,10,0],[16,42,71,26,91,-17]]
    const pts=[]
    let a=[-111,-43]
    for(const [i,j,m,n,x,y] of rows){
      const [h,w]=a
      for(let step=0;step<13;step++){
        const t=step/13,u=1-t
        pts.push([h*u*u*u+3*i*u*u*t+3*m*u*t*t+x*t*t*t,w*u*u*u+3*j*u*u*t+3*n*u*t*t+y*t*t*t])
      }
      a=[x,y]
    }
    line(ochre,22,...pts.flat());line(wax,17,...pts.flat())
    for(let j=1;j<pts.length;j++){
      const [a,b]=pts[j],[c,d]=pts[j-1],angle=Math.atan2(b-d,a-c)
      ctx.save();ctx.translate(a,b);ctx.rotate(angle)
      line(ochre,1.6,-3,-7,1,-4,-3,0,1,4,-3,8)
      line(shine,1,-1,-7,2,-4,-1,0,2,4,-1,8)
      line(wax,2,-4,-6,-9,-15,1,-7)
      ctx.restore()
    }
    for(const j of [13,23,39,55]){
      const [a,b]=pts[j],s=j%3?1:-1,t=b>0?1:-1
      const x=a+28*s,y=b+26*t
      line(ochre,10,a,b,x-12,y-22*t,x,y)
      line(gild,7,a,b,x-12,y-22*t,x,y)
      for(let i=-2;i<=2;i++){
        const a=i*.84-.13,u=Math.sin(a)*14,v=Math.cos(a)*16*t
        line(shine,3.3,x,y,x+u,y+v,x+u+4,y+v-6*t)
      }
    }
    for(const v of [-1,1]){
      ctx.save();ctx.translate(82,-27);ctx.scale(1,v)
      traverse([[0,7],[4,32,-23,47,-59,61]],ochre,7)
      traverse([[0,7],[4,32,-23,47,-59,61]],gild,4)
      for(let i=0;i<4;i++){
        const n=6*i
        traverse([[-1,3+n],[-22,2+n,-26,18+n,-62,7+n]],gild,4)
      }
      disc(-4,8,11,wax,ochre,2);disc(1,9,3,night)
      traverse([[7,9],[31,41,40,-11,64,14]],shine,2)
      ctx.restore()
    }
    disc(99,-26,14,gild,ochre,3)
    line(ochre,2,98,-32,103,-25,98,-19)
    ctx.restore()
  }
  function cloudGround(color){
    fill(color)
    for(let j=0;j<7;j++)for(let i=0;i<6;i++){
      cloud(i*49+j%2*15,24+j*34,.86,'#f6cc888c',2.4)
      cloud(i*49+20,13+j*34,.42,'#06162596',2.2)
    }
  }
  function border(){
    for(let v of [-1,1]){
      ctx.save();ctx.translate(0,128);ctx.scale(1,v)
      fill(night,0,106,256,22)
      fill(wax,0,110,256,5);fill(viridian,0,118,256,7)
      fill(shine,0,122,256,2)
      ctx.restore()
    }
  }
  cloudGround('#173f91')
  ctx.beginPath()
  ctx.moveTo(-5,0);ctx.lineTo(44,0);ctx.lineTo(51,40);ctx.lineTo(20,92);ctx.lineTo(40,128)
  ctx.lineTo(20,164);ctx.lineTo(51,216);ctx.lineTo(44,256);ctx.lineTo(-5,256)
  ctx.fillStyle=viridian;ctx.fill()
  for(const [d,col] of [[-16,gild],[-9,lake],[0,shine],[8,night],[14,viridian],[20,gild]]){
    line(col,4,44+d,0,49+d,38,24+d,93,44+d,128,24+d,163,49+d,218,44+d,256)
  }
  paintedDragon(147,129,.781)
  for(const [a,b] of [[95,75],[121,179],[181,45],[217,197],[236,81],[81,199]])cloud(a,b,.68,gild,3)
  border();glaze(M.hexiPanel,30,21)
  cloudGround(viridian)
  for(let i=0;i<3;i++){
    const y=48+i*80
    line(gild,6,0,y-29,61,y-29,79,y,61,y+29,0,y+29)
    line(lake,5,0,y-23,56,y-23,72,y,56,y+23,0,y+23)
    flowers(39,y,18,6,gild,ochre)
  }
  for(const [d,col] of [[0,shine],[9,lake],[14,shine],[24,night],[30,gild]]){
    line(col,4,57+d,0,86+d,49,69+d,88,91+d,128,69+d,168,86+d,208,57+d,256)
  }
  ctx.save();ctx.translate(182,126);ctx.scale(.74,1.1)
  paintedDragon(0,0,.771,true)
  ctx.restore()
  border();glaze(M.hexiFlank,22,29)
  cloudGround('#102961')
  disc(128,128,110,viridian,shine,4)
  disc(128,128,96,lake,gild,5)
  dragon(128,128,111,wax,ochre)
  for(let j=0;j<4;j++){ctx.save();ctx.translate(128,128);ctx.rotate(j*TAU/4);cloud(-79,-76,.82,wax,4);ctx.restore()}
  frame(gild,5,6,4,244,248);frame(viridian,7,14,11,228,234)
  glaze(M.hexiPost,28,25)
  fill('#892d21')
  for(let j=0;j<3;j++){
    cloud(38+j*95,95,1.81,gild,7);cloud(70+j*95,156,1.26,wax,9)
    traverse([[j*95-30,167],[j*95+25,220,49+j*95,53,91+j*95,62]],shine,6)
  }
  border();glaze(M.hexiBand,18,24)
  fill('#f1f6ff')
  glaze(M.snow,13,7)
  bridgeMaps(out)
  if(!input){
    input=yield
    ctx.save()
    for(const item of waiting){
      paintBoard(ctx,item.board)
      coat(item.i,item.field,item.amount,item.seed)
      item.field=null
    }
    ctx.restore()
  }
  const [inscription,tiles]=input
  inscription.forEach((pixels,i)=>{out[M.letter+i]=pixels})
  // The CPU renderer uses the mesh normals and material colour.
  out[M.relief]=new Uint8Array(SZ*SZ*4).fill(255)
  out[M.gilt]=new Uint8Array(SZ*SZ*4).fill(255)
  for(let i=0;i<out[M.gilt].length;i+=4){
    out[M.gilt][i+1]=183;out[M.gilt][i+2]=62
  }
  out[M.powder]=out[M.gilt].slice()
  // Insignia of the Hall of Supreme Harmony. Each tablet has a local
  // traditional CJK typeface even on devices without Chinese system fonts.
  function letter(c,x,y,size){
    ctx.save()
    ctx.font='bold '+size+'px Kai,serif';ctx.textAlign='center'
    ctx.textBaseline='middle';ctx.fillStyle='#342118'
    ctx.fillText(c,x,y+size*.047)
    ctx.restore()
  }
  // In four halls actual ink is drawn from the full, unbroken leaf.
  // Here only the backing and its gentle variation are painted.
  for(let [n,lanes] of couplets.entries())for(const [side,words] of lanes.entries()){
    const b=n===0?'#fbc251':n===1?'#ffbe3e':n===2?'#edbd6a':n===5?'#20272a':'#dca96a'
    fill(b)
    if(n<=3){
      // Qianqing's lettering is an independent mesh, drawn in the area
      // of this unprinted gold leaf ground. Match the entry colour ramp.
      const grade=ctx.createLinearGradient(0,0,0,256)
      grade.addColorStop(0,n<2?'#d8a442':'#bd9857');grade.addColorStop(.7,n<2?'#ecbb58':'#d5b26e');grade.addColorStop(1,n<2?'#d4a345':'#c9a56a')
      ctx.fillStyle=grade;ctx.fillRect(0,0,256,256)
    }else if(n!==5)for(const [j,c] of [...words].entries())letter(c,32+(j%4)*64,32+Math.floor(j/4)*64,n===1?59:57)
    glaze(n<2?M.legend+n*2+side:M.scrolls+(n-2)*2+side,5,4)
  }
  // Woven wave bands and a blue fret surround a cloud medallion carpet.
  for(let i=0;i<2;i++){
    fill(i?'#a77438':'#be945f')
    for(let j=-1;j<13;j++)for(let k=-1;k<15;k++){
      const x=k*23+(j%2)*11.5,y=j*24
      const b=random()>.5
      ctx.save();ctx.translate(x,y);ctx.rotate(random()*.74-.363)
      cloud(1,2,.231,b?'#74483c':'#5d4837',6)
      cloud(0,1,.22,b?'#b26938':'#8b7450',5)
      ctx.restore()
    }
    for(let j=0;j<3;j++){
      const z=6+j*4
      frame(j===1?'#a88557':'#412c21',j===1?3:1.5,z,z,256-z*2,256-z*2)
    }
    for(let j=0;j<4;j++){
      ctx.save()
      ctx.translate(128,128);ctx.rotate(j*TAU/4);ctx.translate(-128,-128)
      for(let k=0;k<14;k++){
        const x=16+k*16
        line('#382927',2,x,18,x+5,18,x+5,25,x+12,25,x+12,21,x+9,21)
        line('#102f51',1.8,x,26,x+2,26,x+2,29,x+14,29,x+14,18,x+9,18)
        if(k%3===0)flowers(x+8,35,4,6,'#4e4846','#c1a376')
      }
      ctx.restore()
    }
    if(i)paintedDragon(128,128,.637,true)
    else{
      for(let k=0;k<8;k++){
        const a=TAU*k/8
        flowers(128+73*Math.sin(a),128+73*Math.cos(a),10,6,k%2?'#7a4a29':'#645453','#d0af73')
      }
      flowers(128,128,27,6,'#b78449','#674633')
      flowers(128,128,14,6,'#344459','#e8c180')
    }
    glaze(i?M.imperialMat:M.hallRug,23,15)
  }
  // Brocade and cloisonné are used on the lacquered pedestals as well
  // as lids and feet. Do not derive them from the masonry materials.
  for(const mat of [M.silk,M.enamelware,M.lacquerPanel,M.silkGold]){
    const bronze=mat===M.enamelware,satin=mat===M.silkGold,lack=mat===M.lacquerPanel
    const back=bronze?'#549da2':lack?'#801917':satin?'#eed15c':'#ddb050'
    const line1=bronze?'#b6d7c0':lack?'#eeb547':satin?'#ffef99':'#ffe183'
    const line2=bronze?'#274a63':lack?'#65201a':satin?'#daa54a':'#b27630'
    fill(back)
    for(let j=-1;j<6;j++)for(let k=-1;k<6;k++){
      const x=k*64+(j%2)*32,y=j*64
      ctx.save();ctx.translate(x,y)
      ctx.scale((k+j)%2?-1:1,1)
      traverse([[-12,29],[-35,4,-13,-36,24,-27],[57,-19,27,24,47,34]],line2,4.5)
      traverse([[-12,29],[-35,4,-13,-36,24,-27],[57,-19,27,24,47,34]],line1,1.65)
      for(let a=0;a<6;a++){
        ctx.rotate(TAU/6);ctx.beginPath();ctx.ellipse(0,15,6,13,.54,0,TAU)
        ctx.fillStyle=line2;ctx.fill();ctx.strokeStyle=line1;ctx.lineWidth=1.5;ctx.stroke()
      }
      flowers(0,0,13,8,line1,bronze?'#295d91':line2)
      disc(0,0,4,bronze?'#ac391e':line1,'#be8332',1)
      ctx.restore()
    }
    if(lack)paintedDragon(125,128,.912,false)
    glaze(mat,12,7)
  }
  fill('#dec7a0')
  ctx.save()
  ctx.font='normal 15px Kai,serif';ctx.textBaseline='middle';ctx.textAlign='center'
  ctx.fillStyle='#312a24';ctx.scale(1,1.44)
  for(let [i,s] of encomium.entries()){
    for(const [j,k] of [...s].entries())ctx.fillText(k,247-14.76*i,13+17.1*j+(i===0?8:i<3?0:i>14?11:6))
  }
  ctx.restore();frame('#ae844f',3,1,1,254,254)
  glaze(M.inscribed,5,7)
  // Gilded repoussé dragon on the lower skirt of a lattice door.
  fill('#682017')
  frame('#a96723',8,7,7,242,242);frame('#edc76b',4,8,8,240,240)
  frame('#ca8930',4,16,16,224,224)
  for(let k=0;k<4;k++){
    ctx.save();ctx.translate(128,128);ctx.rotate(k*TAU/4)
    frame('#deb65c',3,43,43,63,63)
    cloud(71,83,1.7,'#ecc36c',3.6);flowers(85,85,16,7,'#e7ab56','#8b4522')
    ctx.restore()
  }
  disc(128,128,105,'#8a4b20','#dcaa4f',6)
  disc(128,128,98,'#935d27','#ffdc78',3.2)
  for(let j=0;j<30;j++)cloud(128+(random()-.5)*153,128+(random()-.5)*138,.486,'#cb8e3a',3.8)
  paintedDragon(128,128,.737,true)
  glaze(M.doorSkirt,11,9)
  fill('#ecdacc')
  for(let j=-1;j<10;j++)for(let k=-1;k<10;k++){
    const x=k*32,y=j*32
    line('#4c1f17',4,x,y,x+16,y+16,x,y+32,x-16,y+16,x,y)
    line('#78372b',1.8,x,y,x+16,y+16,x,y+32,x-16,y+16,x,y)
    disc(x,y,4,'#582318','#a46433',1)
  }
  glaze(M.brightLattice,9,6)
  fill('#674d37')
  frame('#243c37',18,9,9,238,238);frame('#ceaa6b',3,11,11,234,234)
  frame('#305248',8,24,24,208,208);frame('#b08d48',3,35,35,186,186)
  fill('#384335',39,39,178,178)
  for(let k=0;k<4;k++){
    ctx.save();ctx.translate(128,128);ctx.rotate(k*TAU/4)
    flowers(71,71,15,8,'#d29f54','#714625')
    cloud(40,71,.75,'#c79759',3)
    ctx.restore()
  }
  disc(128,128,78,'#1c3550','#c9a869',4)
  disc(128,128,72,null,'#b38a49',2)
  dragon(128,128,63,'#d9ac5b','#82562d')
  glaze(M.agedCeiling,18,17)
  // Three crossing muntins, with six-lobed flowers at the intersections.
  // Cells repeat continuously across a leaf without stretching it vertically.
  for(const [mat,bg,edge,mid,tip] of [
    [M.linghua,'#282722','#431c18','#943f2a','#d68441'],
    [M.linghuaGlass,'#888474','#442424','#873824','#ce915a'],
    [M.linghuaPaper,'#e3d1ad','#4c281d','#753829','#b06940']]){
    fade([bg,bg,bg,bg],0,0,256,256,true)
    const r=32,dy=32
    for(let j=-2;j<11;j++)for(let i=-2;i<11;i++){
      const x=r*(i+(j%2)*.5),y=j*dy
      for(const [dx,d] of [[r,0],[r*.5,dy],[-r*.5,dy]]){
        line(edge,5.2,x+1,y+1.1,x+dx+1,y+d+1.1)
        line(mid,3.7,x,y,x+dx,y+d)
        line('#d981535c',1.17,x-.8,y-.8,x+dx-.8,y+d-.8)
      }
    }
    for(let j=-1;j<=8;j++)for(let i=-1;i<10;i++){
      const x=(i+(j%2)*.5)*r,y=dy*j
      disc(x,y,5.3,edge,mid,1)
      for(let k=0;k<6;k++){
        const a=k*TAU/6+TAU/12
        const X=x+5.4*Math.cos(a),Y=y+5.9*Math.sin(a)
        disc(X,Y,2.22,mid,tip,1.03)
      }
      disc(x,y,2.7,mid,tip,.7)
    }
    glaze(mat,9,9)
  }
  for(const mat of [M.fangyan,M.paperGrid]){
    fill(mat===M.fangyan?'#312723':'#b9ab92')
    for(let i=-2;i<10;i++)for(const [col,w,d] of [['#53201a',6,2.29],['#982c21',5,0],['#ba5135',1.07,-1.55]]){
       const t=i*32+d
       line(col,w,t,0,t,256);line(col,w,0,t,256,t)
    }
    glaze(mat,13,6)
  }
  // Double diagonal grid with four petals at each meeting. Keep a
  // warm paper backing and a fine gold arris on the round beads.
  fill('#ddd0b8')
  {
    const r=32
    for(let j=-1;j<=8;j++)for(let i=-1;i<=8;i++){
      const x=r*i,y=r*j
      for(let v of [-1,1]){
        line('#51231b',4.67,x,y,x+r,y+v*r)
        line('#a8472a',2.51,x,y-.7,x+r,y+v*r-.7)
      }
      for(let d of [0,16]){
        const a=x+d,b=y+d
        for(let t of [-1,1]){
          disc(a+t*4.8,b,2.818,'#8d3826','#54201a',1.27)
          disc(a,b+t*4.8,2.818,'#8d3826','#54201a',1.27)
        }
        disc(a,b,3.68,'#793121','#d79d56',.873)
      }
    }
    glaze(M.shuang,10,4)
  }
  // The Cining lower doors are simply ruled in gold with a curling
  // lingzhi form in the centre. There is no circular dragon medallion.
  fade(['#6f281c','#9c3723','#a63622','#802616'],0,0,256,256,true)
  const pearl='#f6c768',hue='#d48c3d'
  frame('#481e1c',5,4,4,248,248)
  for(const y of [8,204]){
    const h=y<20?188:44
    frame('#651c16',7,17,y+1,222,h)
    frame(hue,2.8,17,y,222,h)
    frame('#ad452a',6,25,y+8,206,h-16)
    frame(pearl,1.9,31,y+10,194,h-20)
  }
  const branch='M127 41 Q139 49 152 47 C160 52 166 56 172 56 Q184 64 181 70 C209 82 208 112 192 117 Q188 138 164 135 Q138 131 144 112 Q149 101 164 108 Q174 112 166 122 M128 97 Q131 101 146 101 Q167 98 176 107 Q179 113 172 121 M136 101 C130 117 144 128 142 146 Q142 159 128 155'
  ctx.save()
  for(let n=0;n<2;n++){
    if(n){ctx.translate(256,0);ctx.scale(-1,1)}
    for(let [col,width] of [['#552219',4.4],[pearl,2.44]]){
      ctx.strokeStyle=col;ctx.lineWidth=width
      ctx.stroke(new Path2D(branch))
    }
  }
  ctx.restore()
  glaze(M.ruyi,9,10)
  // Unpainted lower brickwork and the narrow lime joints.
  fill('#75685c')
  for(let i=0;i<21;i++)for(let j=-1;j<6;j++){
    const x=51.2*(j+(i%2)*.5),y=i*12.8
    const t=101+Math.floor(random()*45)
    fill('rgb('+(t+10)+','+(t+5)+','+(t+2)+')',x+.45,y+.36,50.37,12.18)
    fill('#cfc4ac57',x+.3,y+.28,50.18,.95)
    fill('#41302b38',x+.05,y+11.03,50.64,.78)
  }
  glaze(M.bond,23,27)
  fill('#723123')
  frame('#431e18',11,7,7,242,242)
  frame('#b14b27',5,13,13,230,230)
  disc(128,128,93,'#803623','#4f1d17',6)
  disc(128,128,91,null,'#a35227',3.2)
  dragon(128,128,84,'#bc6029','#5a2317')
  for(let j=0;j<4;j++){
    ctx.save();ctx.translate(128,128);ctx.rotate(j*TAU/4)
    cloud(71,82,1.2,'#bf653a',3);cloud(76,67,.87,'#bd6933',3)
    ctx.restore()
  }
  glaze(M.redSkirt,12,11)
  fill('#554d3b')
  for(let i=0;i<16;i++){
    const X=i*16
    fill('#261e19',X+4,0,10,256)
    fill('#ae5032',X,0,4,256)
    fill('#722621',X+2,0,4,256)
  }
  glaze(M.slats,11,10)
  fill('#2c604d')
  for(let i=0;i<16;i++)cloud(random()*216,random()*218,1.66,'#7e9847',3.8)
  for(let [x,y,r] of [[73,167,53],[118,90,35],[177,44,28],[46,41,33]]){
    disc(x,y,r+6,'#133d57','#d4aa61',5)
    disc(x,y,r-2,null,'#e6d79c',2.3)
    flowers(x,y,r*.91,8,'#c6b279','#855733')
  }
  line('#e3b769',4,23,19,225,19);line('#f8dd8b',3,37,227,82,230,111,151,139,147,161,88,205,79,228,35)
  glaze(M.cornerPaint,24,19)


  for(let i=1;i<3;i++){
    const grade=ctx.createLinearGradient(0,0,0,256)
    grade.addColorStop(0,'#d0a045');grade.addColorStop(.7,'#e2b151');grade.addColorStop(1,'#cc9a3a')
    ctx.fillStyle=grade;ctx.fillRect(0,0,256,256)
    glaze(M.legend+i+3,7,4)
  }
  // The wainscoting seen behind the crane. One seamless run of
  // quatrefoils, with alternate dark centres and pale green grounds.
  fill('#375c50')
  for(let i=-1;i<=5;i++)for(let j=-1;j<=5;j++){
    const x=i*64+32*(j&1),y=j*64
    for(const [R,c] of [[30,'#243b3f'],[25,'#8b9769'],[21,'#214a49']]){
      ctx.fillStyle=c;ctx.beginPath()
      for(let k=0;k<=8;k++){
        const a=(k+.5)*TAU/8
        ctx.lineTo(x+R*Math.cos(a),y+R*Math.sin(a))
      }
      ctx.fill()
    }
    flowers(x,y,18,6,'#6c9168','#314336')
    disc(x,y,5,'#b09254')
  }
  glaze(M.wainscot,16,7)
  fill('#fff5ea');glaze(M.gold,19,12)
  fill('#c0c2c4')
  frame('#615549',6,0,0,256,256)
  frame('#e5dccc',2,4,4,248,248)
  glaze(M.floor,11,16)
  // Two dragons on the stair runner, one dark and one yellow. The
  // entire stepped surface shares one UV interval from top to bottom.
  fill('#c14530')
  for(let i=0;i<28;i++)cloud(random()*250,random()*225,.26+random()*.45,i%2?'#e4b358':'#803235',2.013)
  const cream='#f8dfa3',indigo='#15344a'
  for(const [x,y,s] of [[41,25,.73],[102,40,.48],[184,20,1],[218,115,.59],[96,208,.781],[19,141,.68],[239,169,.47]]){
    cloud(x,y,s,indigo,10);cloud(x,y,s,cream,5)
  }
  function serpent(golden){
    const ground=golden?'#e8b34d':'#223849',stroke=golden?'#804218':'#132737'
    ctx.save()
    if(golden){ctx.translate(256,251);ctx.rotate(Math.PI)}
    const pts=[]
    for(let k=0;k<=96;k++){
      const t=k/96
      pts.push([77+24*Math.sin(t*6.73)-19*Math.sin(t*10.02),35+t*134])
    }
    line(stroke,18,...pts.flat());line(cream,16,...pts.flat());line(ground,12,...pts.flat())
    for(let i=4;i<96;i+=4){
      const [x,y]=pts[i],[u,v]=pts[i-4],a=Math.atan2(y-v,x-u)
      ctx.save();ctx.translate(x,y);ctx.rotate(a)
      for(const q of [-4,0,4])line(cream,1.379,1,q-2,-1.7,q,1,q+2)
      line(cream,2,0,-6,-6,-11);ctx.restore()
    }
    for(const [k,s] of [[18,1],[29,-1],[52,1],[83,-1]]){
      const [x,y]=pts[k],u=x+s*37,v=y-21
      line(stroke,7,x,y,x+s*19,y+7,u,v)
      line(cream,4,x,y,x+s*19,y+7,u,v)
      for(let j=-2;j<=2;j++)line(cream,1.8,u,v,u+s*12*Math.cos(j*.597+.2),v+12*Math.sin(j*.597+.2))
    }
    const [x,y]=pts[96]
    ctx.translate(x,y);ctx.rotate(-.077)
    for(let s of [-1,1]){
      for(let j=0;j<6;j++)line(j%2?cream:'#4c6949',2.7,-11,7*s,j*-4-21,s*(8+j*1.7),j*-3-32,s*(14-j*1.344))
      line(cream,2.7,-4,7*s,-11,15*s,-22,19*s,-19,13*s)
      line(cream,1.5,16,6*s,27,10*s,34,6*s,46,16*s)
    }
    disc(0,0,13,ground,cream,2)
    for(let s of [-1,1]){
      disc(3,6*s,4,cream,stroke,2)
      disc(5,6*s,1.8,indigo)
    }
    line(cream,5,6,6,14,8,24,7)
    line(cream,8,8,-2,19,-3,24,-1)
    disc(22,-4,1.793,indigo)
    ctx.restore()
  }
  serpent(false);serpent(true)
  disc(128,119,10,cream,indigo,2)
  for(let j=0;j<9;j++){
    ctx.save();ctx.translate(128,119);ctx.rotate(j*TAU/9)
    line(cream,2,0,-9,5,-14,3,-20,9,-23);ctx.restore()
  }
  for(let j=0;j<3;j++)for(let k=-1;k<8;k++){
    const x=k*43-j*8,y=243+j*9
    disc(x,y,31,indigo,cream,4);disc(x,y,22,'#70907c',cream,4);disc(x,y,13,indigo,cream,3)
  }
  for(let j=4;j>=0;j--){
    line(j%2?cream:indigo,5,78+j*7,257,95+j*6,225+j,107+j*3,209+j,128,201+j*5,149-j*3,209+j,161-j*6,225+j,178-j*7,257)
  }
  frame('#904029',4,1,1,254,254)
  glaze(M.carpet,15,11)
  fill('#197455')
  for(let row=-1;row<=4;row++)for(let col=-1;col<=8;col++){
    const x=col*32+(row%2)*16,y=row*64
    let path=[]
    for(let j=0;j<7;j++){
      const t=j*TAU/6
      path.push(x+17.8*Math.sin(t),y+41.85*Math.cos(t))
    }
    line('#9d681e',6,...path);line('#fbcc4d',3.9,...path)
    flowers(x,y,9,6,shine,'#c68735')
  }
  glaze(M.tortoise,11,16)
  for(let i=0;i<2;i++){
    fill('#142d63')
    frame('#deb051',7,4,4,248,248)
    ctx.save();ctx.scale(1,2.6);ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.font='normal 68px Kai,serif';ctx.fillStyle='#ffdb76'
    for(let j=0;j<3;j++)ctx.fillText((i?'千秋亭':'萬春亭')[2-j],51+77*j,51)
    ctx.restore();glaze(M.springName+i,6,4)
  }
  // Engraved gilt foliage and a dark-backed screen motif for the throne.
  fill('#8f451d')
  for(let i=0;i<54;i++)cloud(256*random(),256*random(),.19+random()*.47,'#bc6e29',3)
  frame('#5a2610',8,5,5,246,246);frame('#fede84',3,11,11,234,234)
  for(let v of [-1,1]){
    ctx.save();ctx.translate(128,128);ctx.scale(v,1)
    for(let s of [-1,1]){
      ctx.save();ctx.scale(1,s)
      const stalk=[[0,0],[19,19,48,114,84,80],[141,23,20,2,46,55],[66,79,106,43,71,31]]
      for(let [color,w] of [['#662205',19],['#ec9b31',13],['#ffe078',5]])traverse(stalk,color,w)
      for(let j=0;j<4;j++){
        const x=56+j*13,y=92-j*16
        traverse([[x,y],[x-24,y+9,x-12,y+24,x+5,y+9]],'#ffcf64',4)
      }
      flowers(31,91,17,7,shine,'#bf6919')
      ctx.restore()
    }
    ctx.restore()
  }
  flowers(128,128,56,11,shine,'#ad5917')
  disc(128,128,21,'#ebba66','#e1932e',8)
  glaze(M.fret,18,19)
  fill('#ab561c')
  for(let i=0;i<58;i++)cloud(241*random()+8,251*random()+4,.29+random()*.432,'#dc8528',2)
  for(let i=0;i<2;i++){
    ctx.save()
    if(i) {ctx.translate(256,256);ctx.scale(-1,-1)}
    paintedDragon(124,79,.539)
    ctx.restore()
  }
  flowers(128,128,28,9,'#ffdd6b','#843713')
  frame('#ffc55c',6,6,6,244,244)
  frame('#7e3e16',4,12,12,232,232)
  glaze(M.lacquer,12,16)
  for(let i=0;i<9;i++){
    if(tiles)out[M.screen+i]=tiles[i]
    else{fill('#53868b');glaze(M.screen+i,15,21)}
  }
  // Oxidized bronze, gilding, flower scrolls, hexagonal silk, bell motifs.
  fill('#f4f5ef');glaze(M.copper,7,7)
  fill('#ede9db');glaze(M.volute,9,8)
  fill('#fff9ea');glaze(M.gilded,5,6)
  for(const a of [M.guardBand,M.guardSilk,M.flowerBall,M.sunflower]){
    const band=a===M.guardBand,lace=a===M.guardSilk
    fill(band?'#878277':lace?'#a7a49c':'#9d9b90')
    if(band){
      for(let v of [-1,1]){
        ctx.save()
        if(v===1){ctx.translate(256,256);ctx.rotate(Math.PI)}
        for(let j=0;j<4;j++){
          let x=4+j*62,y=50+j%2*103
          cloud(x,y,1.24,'#454440',12)
          cloud(x-2,y-3,1.24,'#ece7d4',7)
          ctx.beginPath();ctx.moveTo(x-39,y-15);ctx.bezierCurveTo(x-7,y+88,x+51,y+66,x+39,y+1)
          ctx.lineWidth=7;ctx.strokeStyle='#dbd6cc';ctx.stroke()
          flowers(x+14,y+31,18,6,'#fcf6ed','#49483b')
        }
        ctx.restore()
      }
      frame('#443e34',9,2,3,252,250);frame('#d9d3c0',6,4,8,248,241)
    }else{
      const step=lace?64:a===M.sunflower?128:85.333
      for(let row=-1;row<=5;row++)for(let col=-1;col<=5;col++){
        const X=step*(col+row%2*.5),Y=row*step
        const hex=(r,c,w)=>{
          const p=[]
          for(let i=0;i<7;i++)p.push(X+step*r*Math.sin(TAU*i/6),Y+step*r*1.17*Math.cos(TAU*i/6))
          line(c,w*step,...p)
        }
        hex(.569,'#58574c',.096)
        hex(.557,'#e1dbc9',.068)
        hex(.465,'#59584d',.037)
        hex(.419,'#c6c4b9',.028)
        flowers(X,Y,.28*step,7,'#eee8d8','#484336')
        disc(X,Y,step*.1,'#e5ddc6','#524d3f',step*.047)
      }
    }
    glaze(a,17,7)
  }
  for(const m of [M.vatGold,M.vatWear,M.vatCopper,M.vatIron,M.bail])out[m]=out[M.copper]
  // Three groups of small, gilded petals surround each pale lotus.
  // Reduce the repeat on the porcelain shoulder and neck by using
  // a complete, seamless run of eight symmetrically spaced sprays.
  for(const kind of [M.chintz,M.paleBlue,M.inlaid]){
    const pewter=kind===M.chintz,panel=kind===M.inlaid
    const gold='#ddb05e',edge=pewter?'#7a663d':panel?'#704219':'#587984'
    fill(panel?'#afcbbe':pewter?'#8caa99':'#75b8ca')
    if(panel){
      frame('#6d4524',16,6,6,244,244)
      frame('#c19363',5,22,22,212,212)
    }
    const sx=panel?1:6,sy=panel?1:3
    for(let j=panel?0:-1;j<=sy;j++)for(let i=panel?0:-1;i<=sx;i++){
      const x=panel?128:(i+(j%2)*.5)*256/sx,y=panel?128:j*256/sy
      ctx.save();ctx.translate(x,y)
      ctx.scale(panel?3.6:.69,panel?3.6:1.29)
      for(let k=0;k<2;k++){
        ctx.rotate(Math.PI)
        for(const [c,w] of [[edge,2.7],[gold,1.24]]){
          traverse([[1,7],[-3,16,-20,17,-27,9],[-32,-2,-19,-14,-17,-6],[-16,2,-22,6,-23,-1]],c,w)
          traverse([[3,7],[8,14,9,23,21,26],[27,29,31,23,29,18]],c,w)
        }
        flowers(0,26,6.5,7,'#e2c464',edge)
        flowers(17,14,4.5,5,edge,'#ddb871')
      }
      for(let j=0;j<11;j++){
        ctx.rotate(TAU/11);ctx.beginPath();ctx.ellipse(0,6.2,2.04,6.8,.13,0,TAU)
        ctx.fillStyle=j%2?'#e8c986':'#f7dfb1';ctx.fill()
        ctx.strokeStyle='#96702c';ctx.lineWidth=.84;ctx.stroke()
      }
      disc(0,0,4,pewter?'#b04822':'#edc872','#94633b',1.1)
      ctx.restore()
      if(panel)break
    }
    glaze(kind,12,13)
  }
  // Fret border and paired indigo cloud terminals on the throne platform.
  fill('#b18249')
  frame('#67411e',3,4,4,248,248)
  for(let j=0;j<4;j++){
    ctx.save();ctx.translate(128,128);ctx.rotate(TAU*j/4);ctx.translate(-128,-128)
    line('#382324',1.8,11,9,245,9,245,26,10,26)
    for(let i=0;i<13;i++){
      const x=11+i*18
      line('#462621',2,x,10,x,22,x+13,22,x+13,14,x+4,14,x+4,18,x+9,18)
      line('#402121',1.7,x+13,14,x+17,14,x+17,25)
    }
    for(let v of [-1,1]){
      ctx.save();if(v<0)ctx.transform(0,1,1,0,0,0)
      const p=[[30,30],[40,30,123,30,121,30],[96,32,86,36,78,42],[63,56,43,53,46,44],[48,39,55,45,59,40],[50,34,42,35,38,43],[31,53,39,64,45,65],[30,82,32,94,30,120]]
      for(const [c,w] of [['#674126',6],['#e9c284',4],['#162e46',2]]){traverse(p,c,w);ctx.fillStyle=c;ctx.fill()}
      ctx.restore()
    }
    ctx.restore()
  }
  glaze(M.throneMat,27,14)
  out[M.chased]=out[M.fret]
  out[M.surround]=out[M.foil]
  out[M.mirrorOrb]=out[M.plain]
  for(const [i,col] of outerHuangji.entries()){
    fill('#465a7c')
    for(const [j,c] of [...col].entries()){
      ctx.save()
      ctx.font='bold 76px Kai,serif';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle='#f3dfac';ctx.fillText(c,(.5+j%3)*256/3,(.5+Math.floor(j/3))*256/3+3)
      ctx.restore()
    }
    glaze(M.extCouplet+i,8,3)
  }
  // Amber rosettes on a celadon hexagonal dado, under the sill windows.
  fill('#194b3c')
  for(let i=-1;i<=4;i++)for(let j=-1;j<=4;j++){
    const x=64*i,y=64*j+Math.abs(i%2)*32
    ctx.save();ctx.translate(x,y);ctx.scale(1.133,.99)
    for(const [k,r,c] of [[2.2,37,'#ae802b'],[1.4,33,'#bb9147'],[2,28,'#23654b'],[2,23,'#784d17'],[2,20,'#b89145']]){
      ctx.beginPath()
      for(let a=0;a<=6;a++)ctx[a?'lineTo':'moveTo'](Math.cos(a*TAU/6)*r,Math.sin(a*TAU/6)*r)
      ctx.strokeStyle=c;ctx.lineWidth=k;ctx.stroke()
    }
    for(let a=0;a<6;a++){
      ctx.rotate(TAU/6);disc(0,11,4.67,'#9a6e23','#ccb155',1.1)
    }
    disc(0,0,6.67,'#266b4c','#c29952',1.73)
    ctx.restore()
  }
  glaze(M.hexWall,19,14)
  // Keep the seeded wear on existing materials unchanged.
  for(let i=50;i<Math.min(54,signs.length);i++){paintBoard(ctx,i);glaze(layer(i),4,3)}
  // West / east returns have different lengths. Paint the central
  // half of a beam and one end separately so the outline can change
  // width without stretching the two end rosettes over the entire bay.
  {
    const ink='#241d23',ash='#aec6af',bronze='#c59a59',paper='#e3c896',edge='#70644f'
    const indigo='#455177',moss='#426961',ocher='#774331'
    const edgeBands=()=>{
      for(const s of [1,-1]){
        ctx.save();ctx.translate(0,s===1?0:256);ctx.scale(1,s)
        for(const [a,h,c] of [[0,15,ink],[4,3,paper],[8,5,moss],[15,3,bronze],[18,2,ink]])fill(c,0,a,256,h)
        ctx.restore()
      }
    }
    const outline=(x,y,R,n)=>{
      const path=[]
      for(let k=0;k<=n;k++)path.push(x+R*Math.sin(k*TAU/n),y+R*Math.cos(k*TAU/n))
      line(ink,7,...path);line(ash,3,...path)
    }
    const curl=(X,Y,r,a,d)=>{
      const p=[]
      for(let j=0;j<=29;j++){
        const t=j/29,u=t*TAU*1.187+a,h=r*(1-.899*t)
        p.push(X+Math.cos(u)*h,Y+Math.sin(u)*h*d)
      }
      line(ink,9,...p);line(ash,3.3,...p)
    }
    ctx.save()
    ctx.lineJoin=ctx.lineCap='round'
    fade(['#303052','#525672','#3f4773','#393c59'],0,0,256,256)
    for(const s of [-1,1]){
      ctx.save();ctx.translate(0,128);ctx.scale(1,s)
      for(const [k,c] of [[0,ink],[3,paper],[5,edge],[10,moss],[13,ash],[17,ink],[19,bronze],[22,ocher]]){
        ctx.beginPath();ctx.moveTo(4+k,0);ctx.lineTo(28+k,93-k);ctx.lineTo(257,93-k);ctx.lineTo(257,-1);ctx.closePath()
        ctx.fillStyle=c;ctx.fill()
      }
      ctx.restore()
    }
    ctx.save()
    ctx.translate(133,139);ctx.scale(.764,.829)
    paintedDragon(0,0,.939)
    ctx.restore()
    for(const [x,y,k] of [[50,105,.43],[72,70,.34],[112,150,.39],[144,95,.54],[191,174,.44],[192,77,.65],[228,155,.52],[74,169,.34]])cloud(x,y,k,'#dcce99',3)
    disc(256,121,18,bronze,ink,3.3);disc(254,118,10,paper,edge,2.3)
    for(const s of [-1,1])traverse([[255,121+s*23],[244,124+s*26,244,121+s*35,251,120+s*48]],paper,2.8)
    fill('#72849d45');edgeBands()
    glaze(M.xuanHeart,26,21)
    fade(['#2e4b41','#567268','#49605b','#3c4947'],0,0,256,256)
    for(const [x,w,c] of [[6,3,ink],[10,4,paper],[15,2,ink],[18,3,bronze],[95,4,paper],[101,4,ink],[108,2,ash]])fill(c,x,10,w,236)
    ctx.save();ctx.translate(57,128);ctx.scale(.404,1)
    outline(0,0,92,8)
    disc(0,0,78,indigo,ink,5)
    for(let t=0;t<8;t++){
      ctx.rotate(TAU/8)
      line(ink,5,0,-42,21,-61,0,-77,-21,-61,0,-42)
      line(paper,3,0,-44,17,-61,0,-73,-17,-61,0,-44)
      disc(0,-58,7,bronze,edge,3)
    }
    flowers(0,0,51,8,'#d6bb83',ink)
    disc(0,0,14,moss,paper,4);disc(0,0,8,bronze)
    ctx.restore()
    for(const [j,a,c] of [[124,17,ink],[131,16,indigo],[139,12,ash],[144,5,bronze],[152,11,ink],[246,17,indigo],[249,4,paper]]){
      line(c,a,j,21,j-19,128,j,235)
    }
    ctx.save();ctx.translate(193,128);ctx.scale(.483,1)
    // Petals turn in alternate directions like the cut-out scrolls
    // in the close frontal view. Their dark outlines remain at distance.
    for(let j=0;j<8;j++){
      ctx.save();ctx.rotate(j*TAU/8)
      curl(0,-70,j%2?26:31,.516,j%2?-1:1)
      ctx.restore()
    }
    outline(0,0,48,8)
    for(let j=0;j<8;j++){
      ctx.rotate(TAU/8)
      disc(0,-29,14,paper,ink,4)
    }
    disc(0,0,21,indigo,ink,4);disc(0,0,13,bronze,ash,4)
    ctx.restore()
    fill('#515e7939');edgeBands()
    ctx.restore()
    glaze(M.xuanWing,23,18)
  }
  // The model of the Wenyuan Ge pattern is redrawn from the Museum's
  // coloured elevation study. The stepped lines carry into the end batten.
  // Linear shading in the renderer supplies the shadow under the eave.
  {
    const cyan='#3a645e',blue='#283c60',gold='#d7ae67',ivory='#e1d7b9',verm='#9d4431',ink='#253733'
    ctx.save()
    fill(cyan)
    for(let i=0;i<3;i++){
      const x=16+i*41,y=42+54*(i%2)
      cloud(x,y,.42,ivory,3)
      cloud(x+5,y+104,.45,gold,3)
    }
    for(const [c,w] of [[ink,10],[gold,7],[verm,4],[ivory,1.5]])
      line(c,w,2,67,27,67,27,171,82,171,82,82,57,82,57,132,44,132,44,35,101,35,101,199,8,199)
    fill('#954331',106,26,147,204)
    function book(x,y,W,h,v){
      const t=-9,u=-19
      ctx.save()
      ctx.fillStyle=v?'#274165':'#35577c';ctx.beginPath()
      ctx.moveTo(x,y);ctx.lineTo(x+W,y);ctx.lineTo(x+W+t,y+u);ctx.lineTo(x+t,y+u);ctx.lineTo(x+t,y+h+u);ctx.lineTo(x,y+h);ctx.closePath();ctx.fill()
      line(ink,2,x,y+h,x+t,y+h+u,x+t,y+u,x+W+t,y+u,x+W,y)
      fill(blue,x,y,W,h);fill(ivory,x+3,y+4,W-5,h-8)
      for(let j=8;j<h-5;j+=4)line('#aa936e',1.4,x+4,y+j,x+W-4,y+j)
      line(gold,1.5,x+t+4,y+u+5,x+W-16,y+u+5)
      line(ink,2,x,y,x+W,y,x+W,y+h,x,y+h,x,y)
      ctx.restore()
    }
    book(199,147,44,44,1);book(196,107,43,40);book(200,64,36,42,1)
    book(155,127,42,44);book(150,74,43,53,1);book(123,166,41,43,1);book(165,168,41,39)
    ctx.translate(126,119);ctx.rotate(.35);book(0,0,33,45);ctx.restore()
    for(const y of [4,246]){
      fill(ink,0,y-4,256,14);fill(gold,0,y,256,3);fill('#668b80',0,y+4,256,3)
      for(let a=9;a<256;a+=32)flowers(a,y===4?18:235,8,'#8e4234',ivory)
    }
    fill('#6f614841')
    glaze(M.books,21,17)
    // A linked open lattice, in the faded mineral red of the upper storey.
    // One repeat spans four interlocking eight-sided lights and diamonds.
    ctx.save()
    fill('#231d1e')
    for(const [c,t] of [['#351b16',9],['#bc8563',6],['#daae8b',2.2]]){
      for(let l=-1;l<=4;l++)for(let j=-1;j<=4;j++){
        const x=j*64+32,y=l*64+32
        const k=13.25
        line(c,t,x+k,y-32,x+32,y-k,x+32,y+k,x+k,y+32,x-k,y+32,x-32,y+k,x-32,y-k,x-k,y-32,x+k,y-32)
        line(c,t,x-13,y-13,x,y-22,x+13,y-13,x+22,y,x+13,y+13,x,y+22,x-13,y+13,x-22,y,x-13,y-13)
        for(const a of [-1,1])for(const b of [-1,1])
          line(c,t,x+a*12,y+b*13,x+a*23,y+b*23)
      }
    }
    ctx.restore()
    glaze(M.copperSash,14,11)
  }
  for(let i=54;i<signs.length;i++){paintBoard(ctx,i);glaze(layer(i),4,3)}
  // Slender lanceolate blades growing alternately from hanging shoots.
  // Keep the stem in register at V=0 and V=1 so it can run several metres.
  {
    const R=rng(10011932)
    ctx.save()
    ctx.clearRect(0,0,256,256)
    ctx.lineCap='round'
    const stems=[[-67,.641],[-37,.928],[.5,1.009],[43,.772],[73,.573]]
    for(const [d,m] of stems){
      const t=R()*TAU
      const x=y=>128+d+12*Math.sin(y*TAU/256+t)
      for(let j=-1;j<20;j++)line('#8b885c',3*m,x(j*16),j*16,x(j*16+16),j*16+16)
      for(let j=0;j<22;j++){
        const y=j*256/22,J=x(y),s=j%2?-1:1,L=(34+45*R())*m
        const c=(110+135*R())|0,e=s*(.236+.593*R()),w=(3+4*R())*m
        for(const start of [y,y-256]){
          ctx.save();ctx.translate(J,start);ctx.rotate(e)
          ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-w,L*.183,-w*1.245,L*.54,e*21,L)
          ctx.bezierCurveTo(w*1.323,L*.578,w*.856,L*.272,0,0)
          ctx.fillStyle='rgb('+c+','+Math.min(255,c+6)+','+Math.round(c*.783)+')';ctx.fill()
          ctx.restore()
        }
      }
    }
    ctx.restore()
    const data=ctx.getImageData(0,0,256,256).data
    for(let j=0;j<data.length;j+=4)if(!data[j+3])data[j]=data[j+1]=data[j+2]=157
    out[M.willow]=new Uint8Array(data.buffer)
  }
  gardenPaint(ctx,{fill,line,frame,disc,cloud,glaze})
  wellPaint(ctx,{fill,line,frame,disc,glaze})
  zhonghePaint(ctx,{fill,line,frame,disc,glaze})
  return out
}

// Zhonghe Hall. The broad diagonal and upright members span several
// small units of the flower lattice. The upper lights are smaller and
// have no broad overlaid members. Keep the flower repeat square in metres.
function zhonghePaint(ctx,{fill,line,frame,disc,glaze}){
 ctx.save()
 ctx.lineCap='round'
 for(let over of [false,true]){
   fill('#79594a')
   for(let j=-1;j<=9;j++)for(let i=-1;i<=7;i++){
     const x=256/6*(i+((j&1)*.5)),y=32*j
     // Six rounded openings encircle each small carved intersection.
     const backing=j%2?'#dfd3c3':'#e8ddcb'
     disc(x,y,20.9,'#bfafa0','#786156',1.44)
     disc(x,y,18.54,backing,'#d4c1aa',1.56)
     disc(x+1,y-.9,14.87,'#f6eedc')
   }
   for(let j=0;j<=8;j++)for(let i=-1;i<=7;i++){
     const x=256/6*(i+((j&1)*.5)),y=32*j
     for(let q=0;q<6;q++){
       const a=q*TAU/6+Math.PI/6
       line('#795140',1.32,x,y,x+8.1*Math.cos(a),y+8.1*Math.sin(a))
     }
     disc(x,y,2.87,'#ac8c61','#86634a',1.1)
     disc(x-.8,y-.9,1.33,'#dcc79b')
   }
   if(over){
     const bar=(x,y,X,Y)=>{
       line('#55312a',9,x,y,X,Y)
       line('#632e23',6.5,x,y,X,Y)
       line('#aa6150',1.2,x-1.9,y-1.2,X-1.9,Y-1.2)
     }
     for(let i=-2;i<=3;i++){
       bar(i*128,0,(i+2)*128,256)
       bar(i*128,0,(i-2)*128,256)
     }
     for(let i=0;i<=2;i++)bar(128*i,-3,128*i,259)
   }
   glaze(over?M.zhonghePaper:M.zhongheLight,8,8)
 }
 // Pale blue textile and border, modelled on the photograph of the
 // dais. The knots and floral repeat are approximations at this scale.
 fill('#e1cda3')
 const ink='#35546d',teal='#6d8b93',buff='#ae8459',ivory='#efe2b8'
 function lotus(x,y,s){
   ctx.save();ctx.translate(x,y);ctx.scale(s,s)
   for(let q=0;q<8;q++){
     ctx.rotate(TAU/8)
     ctx.beginPath();ctx.moveTo(0,-2)
     ctx.bezierCurveTo(-6,-6,-2,-9,0,-13);ctx.bezierCurveTo(3,-8,6,-6,0,-2)
     ctx.fillStyle=q%2?teal:ink;ctx.fill()
     disc(0,-7,1.48,ivory)
   }
   disc(0,0,4.12,buff,ivory,1.31)
   ctx.restore()
 }
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){
   const X=48+x*40,Y=48+y*40
   lotus(X,Y,x===2&&y===2?1.45:(x+y)%2?.481:.78)
   if(x<4&&y<4){
     const m=X+20,n=Y+20
     for(let v of [-1,1]){
       line('#857043',1,m-9,n,m-3,n-2*v,m,n-6*v,m+3,n-2*v,m+9,n)
       disc(m+9*v,n,1.8,ink)
     }
     disc(m,n,2,teal)
   }
 }
 for(const [a,w,c] of [[2,2,ink],[5,1.6,buff],[9,1.6,teal],[18,2,ink],[21,1.3,buff],[25,1,teal]])frame(c,w,a,a,256-2*a,256-2*a)
 for(let j=0;j<4;j++){
   for(let x=15;x<=241;x+=14){
     line(ink,1.12,x-6,12,x+2,12,x+2,15,x,15)
     line(ink,1.12,x-3,14,x-3,16,x+5,16,x+5,12)
     disc(x+3,6.8,1.33,buff)
   }
   ctx.translate(256,0);ctx.rotate(TAU*.25)
 }
 ctx.restore()
 glaze(M.zhongheRug,21,12)
}
