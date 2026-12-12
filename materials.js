import {M,TAU,rng} from './geometry.js'
// All patterns are generated here. No architectural photos or external texture dependencies.
export const signs=['午門','金水橋','太和門','太和殿','中和殿','保和殿','乾清門','乾清宮','交泰殿','坤寧宮','欽安殿','神武門',
'東華門','西華門','體仁閣','弘義閣','武英殿','文華殿','文淵閣','養心殿','慈寧宮','皇極殿','寧壽宮','奉先殿',
'昭德門','貞度門','景運門','隆宗門','協和門','熙和門','坤寧門','順貞門','故宮博物院']
export const SZ=256
export function textures(){
  const c=document.createElement('canvas');c.width=c.height=SZ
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
  function glaze(i,amount=0,age=0){
    const data=ctx.getImageData(0,0,SZ,SZ).data
    const m=new Float32Array(SZ*SZ)
    if(age>0)for(const f of [4,8,16,32,64]){
      const s=SZ/f,field=Array.from({length:s*s},()=>random()-.5)
      for(let y=0;y<SZ;y++){
        let a=(y/f|0)*s,b=(a+s)%(s*s),v=y%f/f
        for(let x=0;x<SZ;x++){
          const l=x/f|0,r=(l+1)%s,u=x%f/f
          m[x+y*SZ]+=((field[a+l]*(1-u)+field[a+r]*u)*(1-v)+(field[b+l]*(1-u)+field[b+r]*u)*v)*age
        }
      }
    }
    if(amount+age>0)for(let j=0;j<data.length;j+=4){
      const v=(random()-.53)*amount + m[j>>2]
      data[j]+=v;data[j+1]+=v;data[j+2]+=v
    }
    out[i]=new Uint8Array(data.buffer)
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
  for(const [i,word] of signs.entries()){
    fill('#172d73');fade(['#0c2160','#2846a0','#203989','#112d6e'],0,0,256,256,true)
    frame('#f1c463',6,4,3,248,250);frame('#ffeb9e',1,10,7,236,242)
    const wide=word.length===5
    if(wide){fill('#f2dfbb');frame('#b7905f',6,4,9,248,238)}
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='normal '+(wide?44:65)+'px Brush,"Noto Serif CJK SC",serif'
    for(let j=0;j<word.length;j++){
      const x=wide?24+52*j:128,y=wide?128:128+216*((j+.5)/word.length-.5)
      ctx.save();ctx.translate(x,y);ctx.scale(wide?1:2.22,wide?3.7:1)
      ctx.fillStyle='#64381d';ctx.fillText(word[j],1,2)
      ctx.fillStyle=wide?'#332418':shine;ctx.fillText(word[j],0,0);ctx.restore()
    }
    ctx.restore();glaze(M.sign+i,5,3)
  }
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
  return out
}

