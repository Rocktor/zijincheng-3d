// The two wells share a structure, but not a painted finish. The bamboo
// nodes in the west rafter pattern wrap around each painted stick.
// Elements and colours derived from DPM 236499, 236530. No image overlays.
import {M,rng,TAU} from './geometry.js'
export function wellPaint(c,{fill,frame,disc,line,glaze}){
 const r=rng(14322), save=(x,y,k,fn)=>{
   c.save();c.translate(x,y);c.rotate(k);fn();c.restore()
 }
 const draw=(path,pen,w=1,f)=>{
   const p=new Path2D(path)
   if(f){c.fillStyle=f;c.fill(p)}
   if(pen){c.strokeStyle=pen;c.lineWidth=w;c.stroke(p)}
 }
 c.save();c.lineCap='round';c.lineJoin='round'
 // Each piece of rafter has a different alignment of the joints.
 for(let variant=0;variant<2;variant++){
   const bark=variant?'#254137':'#523729',light=variant?'#a3c4a0':'#f1d998'
   const g=c.createLinearGradient(0,0,256,0)
   const tones=variant?['#294643','#587758','#9db592','#6c8967','#2e5042']:['#83562a','#c9873b','#dcad6b','#bd8b52','#7d4b23']
   tones.forEach((t,i)=>g.addColorStop(i/4,t))
   fill(g)
   for(let i=0;i<440;i++){
     const x=r()*256,y=r()*256
     c.save();c.globalAlpha=.15+r()*.18
     line(r()>.55?bark:light,.9+r(),x,y,x+3*r(),y+3+46*r());c.restore()
   }
   for(let i=0;i<135;i++){
     const x=r()*256,y=r()*256,w=1+7*r()
     save(x,y,.41-r()*.8,()=>{
       c.beginPath();c.ellipse(0,0,w,.44*w,0,0,TAU)
       c.fillStyle=r()<.74?'#3727157d':'#3d2a15b2';c.fill()
       if(r()<.6)disc(w*.45,0,w*.215,'#f9d7a053')
     })
   }
   for(const y of [32,146])save(0,y,0,()=>{
     draw('M-4 -2 C64 5 135 -6 260 -3',bark,9)
     draw('M-4 -4 C64 2 128 -8 260 -4',light,1.8)
     draw('M-4 3 Q103 11 258 3',bark,2)
     const x=r()*185+37
     save(x,-1,.042,()=>{
       draw('M0 1 Q-2 -10 -31 -16 Q-8 -16 0 -11 Q14 -25 36 -23 Q13 -17 9 1Z',bark,2,tones[1])
       draw('M1 0 Q9 -18 28 -21',light,1.7)
     })
   })
   glaze(M.spotted+variant,21,12)
 }
 // The beam is wider than the paint surface, so draw through a long
 // cartouche in local units. Individual branches escape over its border.
 const ink='#3a3a30',cream='#e0cc9d',brass='#bf9763'
 fill('#56675f')
 c.save();c.scale(.34,1)
 for(const edge of [1,-1])save(0,128,0,()=>{
   c.scale(1,edge)
   line('#40544a',31,0,114,753,114)
   line(cream,3,0,104,753,104);line('#944e32',5,0,99,753,99)
 })
 save(376,128,0,()=>{
   const p='M-317 0 Q-272 -18 -270 -46 C-209 -29 -210 -81 -157 -76 Q-73 -91 0 -81 Q73 -91 157 -76 C210 -81 209 -29 270 -46 Q272 -18 317 0 Q272 18 270 46 C209 29 210 81 157 76 Q73 91 0 81 Q-73 91 -157 76 C-210 81 -209 29 -270 46 Q-272 18 -317 0Z'
   draw(p,ink,16,'#af9d76');draw(p,cream,10);draw(p,brass,4,'#d0c797')
   function sprig(x,y,a,k){
     save(x,y,a,()=>{
       c.scale(k,k)
       draw('M-2 3Q-3 -11 -39 -21 Q-20 -27 -2 -10Q2 -7 -5 -40Q11 -27 8 -8Q23 -30 35 -24 Q8 -12 4 1Z',ink,2,'#4d6b51')
       draw('M0 2 Q-9 -13 -30 -21 M1 0 L0 -29 M2 -2Q12 -15 23 -18','#9ba367',1.8)
     })
   }
   function peony(x,y,a,k){
     save(x,y,a,()=>{
       c.scale(k,k)
       for(let i=0;i<13;i++)save(0,0,TAU*i/13,()=>{
         const c=i%2?'#ddad9f':'#bc7766'
         draw('M-6 -5Q-18 -24 -8 -32 C-7 -35 -5 -26 0 -31Q9 -36 11 -21Q12 -12 6 -3Z','#7d4c40',1.5,c)
         draw('M-9 -28 Q-5 -24 2 -30 M0 -6L-6 -20 M-2 -7L5 -21','#f1cbb2',1.6)
       })
       for(let i=0;i<7;i++)save(0,0,TAU*i/7,()=>{
         draw('M-5 -1Q-12 -14 -5 -21Q-2 -15 5 -20Q13 -7 5 -1Z','#753b32',1.5,'#ae675d')
         disc(0,-6,2.6,'#d4a644')
       })
       disc(0,0,4,cream)
     })
   }
   draw('M-224 23C-174 12 -152 -18 -101 -9 Q-3 15 77 -24 Q152 -59 229 -12',ink,4.3)
   draw('M-172 9 Q-137 29 -101 26 M-61 0 Q-32 -5 -44 -42 M20 -6 Q55 -7 96 28 M103 -35Q165 -23 170 17','#4d6241',2.8)
   for(const p of [[-185,6,-.36,.65],[-154,-7,-1.1,.73],[-43,-19,-.51,.79],[-65,-6,2.02,1],[0,-3,-.63,.92],[37,-13,.33,1.03],[54,4,2.74,.81],[103,23,2.16,.86],[160,-28,.385,.67],[155,-6,1.04,.76],[185,-21,-.3,.55]])sprig(...p)
   for(const p of [[-126,-14,.13,1.24],[-92,31,1.14,.71],[-37,-46,0,.481],[7,12,.22,1.35],[108,-24,.21,1.04],[141,19,.09,.91],[199,-14,.04,.46]])peony(...p)
   for(const v of [-1,1])save(0,0,0,()=>{
    c.scale(v,1)
    draw('M263 -88 Q304 -61 333 -72 Q312 -41 356 -21 L324 0 L356 21 Q312 41 333 72Q304 61 263 88',cream,4)
    draw('M326 -40 Q281 -71 273 -43 C268 -17 313 -42 296 -50 M326 40 Q281 71 273 43 C268 17 313 42 296 50',brass,4)
   })
 })
 c.restore();glaze(M.wellBeam,18,27)
 // Raking shadows at the fret and the carved border of the lower panel.
 fill('#c7c1b5')
 for(let i=0;i<4;i++)frame(['#918b7f','#e4ded1','#a9a599','#d6d0c2'][i],3,2+i*5,3+i*6,252-i*10,250-i*12)
 for(let y of [32,132])for(let j=0;j<5;j++)save(j*43+20,y,0,()=>{
   const p='M0 0H41V88H8V14H31V71H14V31H22V51'
   draw(p,'#908e86',4)
   c.translate(1.23,3.2);draw(p,'#e8e0d0',3.5)
 })
 glaze(M.wellPanel,17,14);c.restore()
}
