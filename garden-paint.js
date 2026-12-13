import {M,TAU,rng} from './geometry.js'
// Imperial garden. Only the grid and the kinds of ornament are observed.
// Every flower and gold line here is drawn from paths, without photo tiles.
export function gardenPaint(c,{fill,line,disc,frame,cloud,glaze}){
 const save=(x,y,a,s,fn)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
 const curve=(d,b,w=1,f='')=>{
   const p=new Path2D(d)
   if(f){c.fillStyle=f;c.fill(p)}
   if(b&&w){c.lineWidth=w;c.strokeStyle=b;c.stroke(p)}
 }
 const turn=fn=>{for(let i=0;i<4;i++)save(128,128,TAU*i/4,1,()=>{c.translate(-128,-128);fn(i)})}
 c.save();c.lineCap='round';c.lineJoin='round'
 const ink='#422e23',gold='#edcd7a',lemon='#fff5bd',azure='#263985'
 const edge=(green=false)=>{
   fill(green?'#378676':'#264966')
   const size=green?11:8
   for(let i=0;i<7;i++)frame([ink,'#947c55','#dcce93','#51412d','#b99750',ink,'#b29252'][i],1.9,2+i*1.72,2+i*1.72,252-i*3.44,252-i*3.44)
   frame(green?'#478988':'#517492',size,18,18,220,220)
   frame(ink,1.4,24,24,208,208)
   turn(()=>{
     curve('M27 76 Q37 57 55 48 Q56 36 76 27 L27 27 Z',green?'#3c6564':gold,2,green?'#82aea5':'#643849')
     curve('M30 44 Q52 45 42 34 C30 25 33 42 38 36 M43 41 Q54 40 55 32 L67 32 M32 69 Q33 50 49 46 Q51 50 43 52',green?'#eee1c8':gold,2)
     for(let n=0;n<8;n++)disc(41+n*24.8,18,1.87,lemon)
     for(const s of [0,1,2])curve('M'+(102+s*18)+' 18l8 -4 8 4 -8 4Z',gold,1.2)
   })
 }
 // A raised paw, flared mane, curled tail and five split talons in a blue roundel.
 edge()
 disc(128,128,104,azure,ink,2.2);disc(128,128,100,null,gold,4);disc(128,128,96,null,lemon,1.1)
 turn(()=>{cloud(129,44,.49,gold,2.2);cloud(84,64,.36,gold,2.3);cloud(59,83,.29,lemon,2.5)})
 const trail='M139 105 C179 83 205 109 194 135 Q186 159 158 155 C124 149 121 187 86 177 C47 164 57 111 84 120 Q103 126 83 137 C70 144 70 170 111 198 Q136 214 165 182 C186 164 179 191 171 189'
 curve(trail,ink,21);curve(trail,gold,17);curve(trail,'#a36e36',12);curve(trail,lemon,2)
 for(const [x,y,q,n] of [[161,102,0,6],[196,121,1.5,5],[183,151,2.8,8],[143,159,2.55,9],[100,180,3.36,5],[69,150,-1.84,5],[112,197,.41,7]])for(let i=0;i<n;i++)save(x+4*i*Math.cos(q),y+4*i*Math.sin(q),q,1,()=>{
   curve('M-2 -8Q7 -2 -1 0Q-6 4 -1 7',gold,1.45)
   curve('M0 7 Q-4 15 -9 15L-2 7',ink,.8,gold)
 })
 for(const v of [-1,1])for(const t of [1,-1]){
   c.save();c.translate(128,127);c.scale(v,t)
   const limb=t>0?'M10 22Q23 37 40 20 L61 40':'M9 26 Q14 20 38 36 L49 54'
   curve(limb,ink,12);curve(limb,gold,9);curve(limb,lemon,2)
   save(t>0?61:49,t>0?40:54,.68,1,()=>{
     disc(0,0,6,gold,ink,1)
     for(let i=-2;i<=2;i++)save(0,0,i*.76,1,()=>curve('M0 -2Q8 -5 14 0 Q22 0 22 7 Q18 1 13 4 Q4 3 0 1Z',ink,.95,gold))
   })
   c.restore()
 }
 curve('M106 94 Q106 76 128 76Q150 76 150 94L146 116Q133 136 110 120Z',ink,3,gold)
 for(const v of [-1,1]){
   c.save();c.translate(128,93);c.scale(v,1)
   for(let i=0;i<6;i++)save(15,4,-1.02+i*.42,.84+.16*Math.cos(i*2),()=>curve('M0 -5 C7 -14 28 0 37 -10 C29 10 12 0 3 8Z',ink,1.5,gold))
   curve('M13 -11Q32 -16 40 -27L28 -23L26 -33L21 -22L9 -19',ink,1.4,lemon)
   curve('M0 -7 Q4 -23 23 -19 Q25 -10 12 -2 Q3 1 0 -7',ink,1.4,gold)
   disc(10,-3,6.3,lemon,ink,2);disc(8,-2,3.6,ink);disc(7,-3,1,'#fff')
   curve('M1 5Q17 2 18 10Q19 17 13 19L0 15',ink,1.5,'#ca9346')
   disc(8,10,2.7,ink)
   const whisk='M8 12 C31 5 51 25 53 2 C53 -8 44 -4 49 0'
   curve(whisk,ink,4);curve(whisk,lemon,2.3)
   curve('M0 22Q8 22 16 17 Q17 29 10 31 L0 31',ink,1.1,'#893331')
   curve('M12 20L9 27L6 22L4 25L1 22',lemon,1.6)
   for(let k=0;k<3;k++)save(4+k*5,30,k*-.46,1,()=>curve('M-3 0 Q-7 6 0 19Q0 10 5 0',ink,1.2,gold))
   c.restore()
 }
 glaze(M.parkGold,14,12)
 // Sixteen independent flower portraits. Colours are deliberately subdued
 // in the shade, with differently worn ground and corner rosettes.
 const palette=['#e4b698','#f0d8af','#fff2d0','#c77762','#96b9c0','#f0c5c5','#a4abbd','#cdbb92']
 const blossom=(x,y,r,petals,colour,s)=>{
   save(x,y,s,r/12,()=>{
     for(let j=0;j<petals;j++)save(0,0,TAU*j/petals,1,()=>{curve('M0 0Q-7 -5 -4 -11Q0 -14 4 -11Q7 -6 0 0',ink,.63,colour);line('#b8a780',.56,0,0,1,-9)})
     disc(0,0,3.4,'#c38c44',ink,.7)
     for(let k=0;k<6;k++)disc(2.7*Math.sin(k),2.7*Math.cos(k),.71,lemon)
   })
 }
 for(let j=0;j<4;j++){
  for(let i=0;i<4;i++)save((i%2)*128,(i>>1)*128,0,.5,()=>{
    const h=j*4+i,R=rng(557+73*h)
    edge(true)
    fill(['#7faea6','#7d989d','#557887','#79979a'][i],25,25,206,206)
    turn(()=>{blossom(43,43,11,7,'#e0e0cd',0);curve('M31 65Q39 64 49 51Q58 39 64 39 M46 53Q53 59 61 51Q46 51 46 53',lemon,1.2)})
    disc(128,128,94,'#452d29',gold,2);disc(128,128,91,['#a87342','#966e3d','#936540','#a27856'][j],'#ecd89d',1.4)
    disc(128,128,86,null,'#593d26',2)
    for(let k=0;k<6;k++){
      const x=80+R()*96,y=71+R()*95
      cloud(x,y,R()*.81+.25,'#75613f',1)
    }
    const flower=(a,b,x,y,s,k)=>{
      const X=(x+a)/2+R()*43-20,Y=(y+b)/2
      for(const [w,col] of [[5.7,ink],[3.45,'#434f45'],[.9,'#e1c796']])curve('M'+a+' '+b+' Q'+X+' '+Y+' '+x+' '+y,col,w)
      for(let l=0;l<7;l++){
        const t=R()*.789+.09,u=1-t
        save(u*u*a+2*u*t*X+t*t*x,u*u*b+2*u*t*Y+t*t*y,(l%2?1:-1)*(.61+1.13*R())-.2,.65+.65*R(),()=>{
          curve('M0 0 Q-16 -17 1 -33Q15 -18 0 0Z','#182f40',1.5,['#354263','#1f4051','#526d60','#426278'][R()*4|0])
          curve('M1 -2L1 -29M1 -13L6 -19M1 -18L-5 -24','#a4ad8a',1.05)
        })
      }
      const col=palette[(h+k*(h%3?0:1))%palette.length]
      blossom(x,y,s,5+h%4,col,R()*2)
      if(h%3===0)blossom(x,y,s*.698,6,palette[(h+1)%5],.45)
    }
    const vase=h%5===0||h===14,steps=3+h%4
    for(let k=0;k<steps;k++){
      const a=(k*2.4)+R(),X=124+Math.cos(a)*(21+R()*35),Y=(vase?106:120)+Math.sin(a)*(25+R()*21)
      flower(118+R()*25,vase?153:192,X,Y,15+R()*11,k)
    }
    if(vase){
      curve('M98 146Q128 150 158 146 Q147 156 154 170Q165 195 144 200L147 207H109L112 200Q91 194 102 170Q109 155 98 146Z','#382f2a',2,h%3?'#496888':'#c6cfba')
      line(gold,4,101,152,155,152);line(gold,3,106,198,150,198);blossom(128,178,14,7,h%3?'#fcf9dc':'#344875',2)
    }
  })
  glaze(M.parkFlowers+j,18,16)
 }

 // Beam lintels follow the visible polychrome bands. Ivory-edged cut
 // corners, alternating blue/green brocade and a restrained painted centre.
 for(let j=0;j<2;j++){
   const cream=j?'#d6cead':'#ab9263', body=j?'#5e8b76':'#215854',royal=j?'#365c78':'#263f5d'
   fill(body)
   for(const y of [22,64,106,148,190,232])for(const x of [0,42,84,126,168,210,252]){
     line('#6a5341',3.8,x,y-20,x-21,y,x,y+22,x+21,y,x,y-20)
     line(cream,1.8,x,y-20,x-21,y,x,y+22,x+21,y,x,y-20)
     disc(x,y,6,royal,cream,1.7)
     for(let i=0;i<4;i++)disc(x+Math.sin(i*TAU/4)*9,y+Math.cos(i*TAU/4)*10,2.5,cream)
   }
   for(let i of [1,-1])save(128,128,0,1,()=>{
     c.scale(i,1)
     const s='M-132 -112H-85L-55 -48L-85 0L-55 48L-85 112H-132Z'
     curve(s,ink,16,royal);curve(s,cream,8)
     cloud(-104,1,.483,cream,3.8);cloud(-100,-71,.55,cream,3.5);cloud(-100,71,.55,cream,3.5)
     const e='M-126 -125H128M-128 -112H128'
     curve(e,ink,13);curve(e,cream,5)
     curve('M-128 125H128M-128 112H128',ink,13);curve('M-128 125H128M-128 112H128',cream,5)
   })
   const cartouche='M47 127 Q59 35 85 54L98 31H158L170 54Q197 35 209 127 Q197 221 169 201L157 225H98L85 201Q59 221 47 127Z'
   curve(cartouche,ink,12,j?'#819674':'#365869');curve(cartouche,cream,6)
   if(j){
     for(let i=0;i<4;i++){
       const x=82+i*28,y=i===2?76:115-i*3
       curve('M112 201Q144 150 '+x+' '+y,'#4c5643',5)
       curve('M112 201Q144 150 '+x+' '+y,cream,2)
       blossom(x,y,i===2?21:14,7,i%2?'#eee9c7':'#cfa979',i)
     }
     for(const v of [1,-1])save(128,168,0,1,()=>{
       c.scale(v,1)
       curve('M-1 4Q-36 -40 -46 -9 Q-23 14 -1 4Z',ink,2,royal)
       curve('M-4 4L-42 -11',cream,2)
     })
   }else{
     for(let i=0;i<4;i++)save(128,128,TAU*i/4,.92,()=>{
       const s='M-29 -22L-4 -74Q13 -75 22 -49Q-25 -52 -10 -26Q8 -10 36 -32Q32 -3 10 0'
       curve(s,ink,12);curve(s,cream,6)
     })
     disc(128,128,16,'#927044',lemon,5)
   }
   glaze(M.parkBand+j,17,23)
   // The vermilion and the old green ceiling ribs have different ends.
   fill(j?'#c93e30':'#804f38')
   turn(()=>{
     line(ink,13,0,4,256,4);line(gold,4,0,7,256,7)
     line(ink,10,0,3,41,71,0,123);line('#c7a770',5,0,3,41,71,0,123)
   })
   for(let k=0;k<9;k++)for(let m=0;m<4;m++){
     const x=k*31,y=32+64*m
     line(j?'#eac489':'#b4915f',2,x,y-24,x+16,y,x,y+25,x-15,y,x,y-24)
     disc(x,y,3.25,j?'#fbe6a4':'#bb8d63')
   }
   for(const s of [1,-1])save(128,128,0,1,()=>{
     c.scale(s,1);curve('M-128 -128H-93L-75 0L-93 128H-128Z',ink,5,j?'#335584':'#374951')
     curve('M-119 -95L-83 0L-119 95Z',gold,4,cream)
     blossom(-104,0,18,7,royal,1)
   })
   glaze(M.parkRib+j,21,21)
 }
 fill('#37533e')
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)save(i*128+64,j*128+64,TAU/8,.53,()=>{
   for(let a=0;a<8;a++)save(0,0,TAU*a/8,1,()=>{
     curve('M-24 -20 Q-53 -54 0 -118 Q53 -54 24 -20Z',ink,5,'#4d5f83')
     curve('M-4 -29Q-34 -53 0 -95Q34 -53 4 -29Z',gold,5,'#bb7553')
     line(lemon,3,0,-40,0,-78)
   })
   blossom(0,0,31,6,'#f4cf78',0)
 })
 glaze(M.parkJoint,18,12)
 // Round drum pavilions. A double-phoenix medallion, two paint
 // treatments and the same construction. None of the paths are image crops.
 for(let east=0;east<2;east++){
   const honey=east?'#d2a75a':'#e6c985',shine=east?'#f6dd88':'#f7e3a1',black=east?'#331f1d':'#211f27'
   fill('#1c342f')
   for(let [w,f] of [[7,'#32201a'],[10,honey],[12,'#394e49'],[20,east?'#683a2b':'#514c3a'],[24,black],[27,east?'#ae9482':'#898ca7']])fill(f,w,w,256-2*w,256-2*w)
   for(let i=0;i<4;i++)save(128,128,i*TAU/4,1,()=>{
      curve('M-97 -42Q-97 -96 -42 -97M-97 -70Q-75 -77 -71 -96L-97 -96Z',black,2,'#665e62')
      curve('M-96 -90Q-77 -86 -88 -78Q-95 -76 -91 -82M-91 -95Q-77 -90 -77 -96',honey,1.7)
   })
   disc(128,128,85,'#654125',black,2.4)
   disc(128,128,81.5,black,shine,2.1)
   disc(128,128,77.5,null,honey,1.3)
   for(let u=0;u<2;u++)save(128,128,u*Math.PI+(east?-.21:.23),1,()=>{
     const wing=u?honey:shine
     for(let j=0;j<5;j++){
       curve('M-45 7Q'+(-68-2*j)+' '+(-10-6*j)+' '+(-50+j*6)+' '+(-46-4*j)+'Q'+(-43+j*3)+' -26 -26 -16Z',black,1.3,wing)
       curve('M-42 1Q-56 -23 '+(-50+j*6)+' '+(-40-4*j),black,1)
     }
     curve('M-45 8C-40 -25 -8 -17 -19 -35C-24 -42 -29 -27 -32 -20C-35 -37 -29 -52 -14 -46Q-6 -44 -2 -40L12 -39L-2 -35C-1 -4 -23 6 -39 16Z',black,1.8,wing)
     disc(-14,-40,2.8,black);disc(-13,-41,.87,lemon)
     curve('M-13 -46Q-30 -66 -47 -42Q-39 -57 -21 -56L-11 -53L-8 -62L-4 -48Z',black,1.3,honey)
     curve('M-27 -13Q-41 -10 -35 5Q-10 -4 -4 -26Q-17 -21 -17 -17Z',black,2,wing)
     for(let j=0;j<3;j++)curve('M-34 '+(1-j*4)+'Q-22 '+(-5-j*4)+' '+(-13-j*3)+' -19',black,.98)
     for(let i=0;i<3;i++){
       const p='M-42 '+(4+i*3)+'Q'+(-63+i*4)+' '+(2+i*10)+' '+(-62+i*7)+' '+(25+i*9)+'Q-45 '+(53+i*6)+' -11 '+(43+i*8)+'Q-23 '+(40+i*7)+' -23 '+(43+i*6)
       curve(p,black,7);curve(p,honey,4.35);curve(p,shine,1.27)
     }
     curve('M-41 12C-54 36 -14 45 -12 25C-11 14 -22 15 -23 23Q-24 29 -17 23',black,8)
     curve('M-41 12C-54 36 -14 45 -12 25C-11 14 -22 15 -23 23Q-24 29 -17 23',wing,4.8)
     curve('M-10 -6Q2 -5 -6 8M-29 12Q-23 5 -23 9',wing,2)
   })
   glaze(M.springFeng+east,22,17)
 }
 // Gold line on the lower skirt. The three-dimensional rails and beads
 // are separate from the brushwork. A single board fits between the stiles.
 fill('#872d21')
 for(const [k,c0] of [[5,'#411910'],[10,'#b25537'],[16,'#6e2117'],[21,'#8b2a20']])fill(c0,k,k,256-2*k,256-2*k)
 for(let v of [1,-1])save(128,128,0,1,()=>{
   c.scale(v,1)
   const d='M0 -87Q14 -87 24 -83T44 -82Q60 -91 67 -79L83 -70V52Q65 82 39 87Q20 89 17 75C15 65 28 61 30 70C32 59 23 53 18 53Q8 53 0 44'
   for(let [w,col] of [[9,'#4d1b13'],[6.6,'#b68029'],[3.7,'#fed97f'],[1.4,'#ffeaa5']])curve(d,col,w)
   curve('M0 44Q11 39 22 46T44 49Q57 49 56 60Q53 75 34 69M0 53Q9 51 14 62Q8 76 18 87','#ebbd53',3.72)
 })
 glaze(M.springDoor,18,11)
 c.clearRect(0,0,256,256)
 // One repeat of a six-petal lattice. The apertures are discarded by
 // the colour and shadow passes so daylight survives from both directions.
 for(let i=-1;i<=2;i++)for(let j=-1;j<=2;j++){
   const x=i*128+(j&1)*64,y=j*128
   for(let a=0;a<6;a++)save(x,y,0,.89,()=>{
     c.scale(1,1.1547);c.rotate(TAU*a/6)
     const d='M5 0Q33 -12 72 0Q36 12 5 0M7 -1L66 -1'
     for(let [w,col] of [[10,'#411615'],[6,'#8a3228'],[2,'#c07044']])curve(d,col,w)
     curve('M10 -2Q30 -7 66 -1','#b66047',1.8)
   })
   disc(x,y,11,'#582721');disc(x,y,8.4,'#d0923b');disc(x-1.7,y-2.1,4.6,'#ffd478')
 }
 glaze(M.springLace,9,9)
 c.restore()
}
