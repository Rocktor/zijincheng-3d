// A small, optional WebAssembly inner loop for the CPU depth renderer.
// Generate the module locally from its numerical operations. No extra
// runtime request, compiler, external library or privileged API required.
// Coordinates and edge stepping use f64. Depth storage rounds to f32.
// ImageData uses the same ties-to-even clamping as Uint8ClampedArray.
export function rasterKernel(){
 const u=n=>n<128?[n]:[(n&127)|128,...u(n>>>7)]
 const list=(...fields)=>[u(fields.length),...fields]
 const section=(code,payload)=>[code,u(payload.flat(Infinity).length),payload]
 const f64=124,i32=127
 const d=n=>[0x44,...new Uint8Array(new Float64Array([n]).buffer)]
 const signed=n=>n<64?[n]:[(n&127)|128,...signed(n>>>7)]
 const i=n=>[0x41,signed(n)]
 const paramsI='minX maxX minY maxY width atlas stride size mask filtered'.split(' ')
 const paramsD='X Y u v U V det ds dj a b k l o t Z w0 w1 left right R G B far'.split(' ')
 const idsI='row pixel steps texel col line rightPos bottomPos cornerPos'.split(' ')
 const idsD='iy ix s j lo hi eS eJ eT stepT ks kj kt skip last z dist fx fy fog light dx dy ax ay mix'.split(' ')
 const vars=[...paramsI,...paramsD,...idsI,...idsD]
 function id(name){
   const j=vars.indexOf(name)
   if(j<0)throw Error('Unknown local '+name)
   return u(j)
 }
 const get=a=>typeof a==='string'?[0x20,id(a)]:a
 const set=(k,v)=>[get(v),0x21,id(k)]
 const op=n=>(...args)=>[args.map(get),n]
 const add=op(0xa0),sub=op(0xa1),mul=op(0xa2),div=op(0xa3),min=op(0xa4),max=op(0xa5)
 const ceil=op(0x9b),floor=op(0x9c),neg=op(0x9a),nearest=op(0x9e)
 const gt=op(0x64),lt=op(0x63),ge=op(0x66),eq=op(0x61),select=op(0x1b)
 const plus=op(0x6a),minus=op(0x6b),times=op(0x6c),and=op(0x71),or=op(0x72)
 const ile=op(0x4c),ieq=op(0x46),nz=op(0x47)
 const number=op(0xb7),int=op([0xfc,2])
 const pixelAt=(pos,channel)=>[get(pos),0x2d,0,channel,0xb8]
 const write=(c,v)=>[get('pixel'),int(nearest(min(d(255),max(d(0),v)))),0x3a,0,c]
 const depth=[get('pixel'),0x2a,2,u(2097152),0xbb]
 const storeDepth=[get('pixel'),get('z'),0xb6,0x38,2,u(2097152)]
 const when=(test,yes,no)=>[get(test),4,64,yes,...(no?[5,no]:[]),11]
 const repeat=(body,again)=>[3,64,body,get(again),13,0,11]
 const clampEdge=(n,e)=>when(gt(n,d(0)),set('lo',max('lo',e)),when(lt(n,d(0)),set('hi',min('hi',e))))
 const rowFails=or(or(and(eq('ds',d(0)),lt('s',d(-.000001))),and(eq('dj',d(0)),lt('j',d(-.000001)))),
                   and(eq('stepT',d(0)),gt(add('s','j'),d(1.000001))))
 const coords=(base,k,o)=>sub(mul(mul(add(add(base,mul(k,'s')),mul(o,'j')),'dist'),number('size')),select(d(.5),d(0),'filtered'))
 const bilinear=[
   set('dx',sub('fx',floor('fx'))),set('dy',sub('fy',floor('fy'))),
   set('ax',sub(d(1),'dx')),set('ay',sub(d(1),'dy')),
   set('rightPos',plus('texel',select(i(0),i(4),ieq('col','mask')))),
   set('bottomPos',plus('texel',select(i(0),times(i(4),'stride'),ieq('line','mask')))),
   set('cornerPos',plus('rightPos',minus('bottomPos','texel'))),
   set('mix',mul(d(.951),sub(d(1),'fog'))),
   [191,205,219].map((sky,c)=>{
     const lerp=(a,b)=>add(mul(pixelAt(a,c),'ax'),mul(pixelAt(b,c),'dx'))
     const value=add(mul(lerp('texel','rightPos'),'ay'),mul(lerp('bottomPos','cornerPos'),'dy'))
     return write(c,add(mul('mix',value),mul('fog',d(sky))))
   })
 ]
 const nearestSample=[
   set('light',mul(sub(d(1),'fog'),add(add(d(1),mul('s','left')),mul('j','right')))),
   ['R','G','B'].map((col,c)=>write(c,add(mul(mul(col,pixelAt('texel',c)),'light'),mul('fog',d([191,203,219][c])))))
 ]
 const colour=[
   storeDepth,
   set('dist',div(d(1),'z')),
   set('fx',coords('a','k','o')),set('fy',coords('b','l','t')),
   set('col',and(int(floor('fx')),'mask')),set('line',and(int(floor('fy')),'mask')),
   set('texel',plus('atlas',times(i(4),plus('col',times('stride','line'))))),
   set('fog',max(d(0),min(mul(sub('dist',d(105)),d(.00138)),'far'))),
   when('filtered',bilinear,nearestSample)
 ]
 const span=[
   set('s',add('s',mul('skip','ds'))),set('j',add('j',mul('skip','dj'))),
   set('steps',plus(i(1),int(sub('last','skip')))),
   set('pixel',times(i(4),plus(plus(times('row','width'),'minX'),int('skip')))),
   repeat([
     set('z',add(add('Z',mul('w0','s')),mul('w1','j'))),
     when(gt('z',depth),colour),
     set('s',add('s','ds')),set('j',add('j','dj')),
     set('pixel',plus('pixel',i(4))),set('steps',minus('steps',i(1)))
   ],nz('steps',i(0)))
 ]
 const scan=[
   set('row','minY'),set('ix',sub(number('minX'),'X')),
   set('stepT',sub(neg('ds'),'dj')),
   set('ks',div(d(1),'ds')),set('kj',div(d(1),'dj')),set('kt',div(d(1),'stepT')),
   repeat([
     set('iy',sub(number('row'),'Y')),
     set('s',div(sub(mul('ix','V'),mul('iy','U')),'det')),
     set('j',div(sub(mul('iy','u'),mul('ix','v')),'det')),
     set('lo',d(0)),set('hi',number(minus('maxX','minX'))),
     set('eS',mul(sub(d(-.000001),'s'),'ks')),set('eJ',mul(sub(d(-.000001),'j'),'kj')),
     set('eT',mul(sub(add('s','j'),d(1.000001)),'kt')),
     clampEdge('ds','eS'),clampEdge('dj','eJ'),clampEdge('stepT','eT'),
     set('skip',ceil('lo')),set('last',floor('hi')),
     when(and(op(0x45)(rowFails),ge('last','skip')),span),
     set('row',plus('row',i(1)))
   ],ile('row','maxY'))
 ]
 // Project complete triangles in the same module. Near-plane crossings
 // use the browser's existing polygon clipper and return in draw order.
 const inI='width height start end sheet detail card wet snow dusk'.split(' ')
 const inD='eyeX eyeY eyeZ co si U V fS unit near cx cy far'.split(' ')
 const tmpI='p m useDetail tx ty level mip size atlas stride minX maxX minY maxY'.split(' ')
 const tmpD='x y z j divisor X0 Y0 Z0 S0 T0 L0 X1 Y1 Z1 S1 T1 L1 X2 Y2 Z2 S2 T2 L2 u v A B det scale ny gain red green blue a b left right'.split(' ')
 vars.splice(0,vars.length,...inI,...inD,...tmpI,...tmpD)
 const load=(code,align,addr,n)=>[get(addr),code,align,u(n)]
 const byte=n=>load(0x2d,0,'p',n),word=n=>number(load(0x2e,1,'p',n))
 const attr=n=>number(byte(n))
 const shr=op(0x76),divInt=op(0x6e),rem=op(0x70),ilt=op(0x48),igt=op(0x4a)
 const abs=op(0x99),zero=op(0x45)
 const brIf=cond=>[cond,13,0]
 const project=[0,1,2].map(index=>{
   const n=index*16
   return [
     set('x',sub(word(n),'eyeX')),set('y',sub(word(n+2),'eyeY')),set('z',sub(word(n+4),'eyeZ')),
     set('j',add(mul('si','x'),mul('co','z'))),
     set('X'+index,mul('fS',sub(mul('co','x'),mul('si','z')))),
     set('Y'+index,mul('fS',sub(mul('V','j'),mul('U','y')))),
     set('Z'+index,div(sub(mul(neg('U'),'j'),mul('V','y')),'unit')),
     set('divisor',select(d(4096),d(128),ieq(byte(n+13),i(170)))),
     set('S'+index,div(word(n+6),'divisor')),set('T'+index,div(word(n+8),'divisor')),
     set('L'+index,attr(n+15))
   ]
 })
 const range=(op,n)=>op(op(n+'0',n+'1'),n+'2')
 const scaleRGB=(r,g,b)=>['red','green','blue'].map((v,k)=>set(v,mul(v,d([r,g,b][k]))))
 const isMat=(...nums)=>nums.map(v=>ieq('m',i(v))).reduce((a,b)=>or(a,b))
 const tint=[
   set('m',byte(13)),set('ny',div(attr(14),d(255))),
   set('gain',select(add(d(.76),mul('ny',d(.11))),div(attr(15),d(224)),or('wet','snow'))),
   set('red',mul(div(attr(10),d(255)),'gain')),
   set('green',mul(div(attr(11),d(255)),'gain')),
   set('blue',mul(div(attr(12),d(255)),add('gain',d(.021)))),
   when(isMat(1,15,67,68),scaleRGB(.913,.826,.8)),
   when(isMat(3,4,5,17,18,19),scaleRGB(.941,.895,.861)),
   when('dusk',scaleRGB(1,.77,.61)),
   when(and('snow',gt('ny',d(.49))),[set('red',d(.865)),set('green',d(.926)),set('blue',d(1))]),
   // Byte lookup immediately after the eight mip descriptors. Keep
   // m unchanged for directional light, lettering and snow.
   set('tx',load(0x2d,0,'m',4194368)),
   set('ty',shr('tx',i(4))),set('tx',rem('tx',i(16))),
   set('useDetail',and(nz('detail',i(0)),ieq('m','card'))),
   when('useDetail',[set('tx',i(0)),set('ty',i(0))]),
   when(and(ieq('card',i(255)),and(igt('m',i(99)),ilt('m',i(109)))),[
     set('useDetail',i(1)),set('tx',rem(minus('m',i(100)),i(3))),set('ty',divInt(minus('m',i(100)),i(3)))
   ]),
   when('useDetail',[set('red',d(.951)),set('green',d(.951)),set('blue',d(.951))])
 ]
 const uvArea=sub(mul(sub('S1','S0'),sub('T2','T0')),mul(sub('S2','S0'),sub('T1','T0')))
 const texAddress=plus(i(4194304),times(i(8),plus(times(i(4),'useDetail'),'mip')))
 const tile=[
   set('level',select('detail','sheet','useDetail')),
   set('scale',mul(mul(mul(abs(div(uvArea,'det')),number('level')),number('level')),select(d(12),d(1),ieq('m',i(1))))),
   set('mip',select(i(3),select(i(2),gt('scale',d(2.4)),gt('scale',d(15))),gt('scale',d(145)))),
   set('size',shr('level',plus('mip',igt('mip',i(1))))),
   set('stride',load(0x28,2,texAddress,4)),
   set('atlas',plus(load(0x28,2,texAddress,0),times(times(plus('tx',times('ty','stride')),'size'),i(4)))),
   set('a',mul('S0','Z0')),set('b',mul('T0','Z0')),
   when(and(and(ieq('m',i(0)),gt('L0',d(0))),zero(or('snow','wet'))),
     [set('left',sub(div('L1','L0'),d(1))),set('right',sub(div('L2','L0'),d(1)))],
     [set('left',d(0)),set('right',d(0))])
 ]
 const pass=[
   'minX','maxX','minY','maxY','width','atlas','stride','size',minus('size',i(1)),and('useDetail',ilt('mip',i(2))),
   'X0','Y0','u','v','A','B','det',div('B','det'),div(neg('v'),'det'),
   'a','b',sub(mul('S1','Z1'),'a'),sub(mul('T1','Z1'),'b'),sub(mul('S2','Z2'),'a'),sub(mul('T2','Z2'),'b'),
   'Z0',sub('Z1','Z0'),sub('Z2','Z0'),'left','right','red','green','blue','far'
 ].map(get)
 const paint=[
   set('p','start'),
   repeat([
     2,64,
     project,
     brIf(lt(range(max,'Z'),'near')),
     when(lt(range(min,'Z'),'near'),[shr(minus('p','start'),i(1)),16,0,12,1]),
     [0,1,2].map(j=>[
       set('Z'+j,div(d(1),'Z'+j)),
       set('X'+j,add(mul('X'+j,'Z'+j),'cx')),
       set('Y'+j,add(mul('Y'+j,'Z'+j),'cy'))
     ]),
     set('minX',int(max(d(0),ceil(range(min,'X'))))),
     set('maxX',int(min(sub(number('width'),d(1)),floor(range(max,'X'))))),
     brIf(ilt('maxX','minX')),
     set('minY',int(max(d(0),ceil(range(min,'Y'))))),
     set('maxY',int(min(sub(number('height'),d(1)),floor(range(max,'Y'))))),
     brIf(ilt('maxY','minY')),
     set('u',sub('X1','X0')),set('v',sub('Y1','Y0')),
     set('A',sub('X2','X0')),set('B',sub('Y2','Y0')),
     set('det',sub(mul('u','B'),mul('v','A'))),
     brIf(lt(abs('det'),d(.002))),
     tint,tile,pass,16,1,
     11,
     set('p',plus('p',i(48)))
   ],ilt('p','end'))
 ]
 const sig=(ints,reals)=>[0x60,list(...ints.map(()=>i32),...reals.map(()=>f64)),0]
 const fn=(ints,reals,code)=>{
   const body=[list([u(ints.length),i32],[u(reals.length),f64]),code,11]
   return [u(body.flat(Infinity).length),body]
 }
 // Expose only a bounded scratch memory (0 to 48 MiB, grown to
 // fit the current mesh), the triangle loop and the span renderer.
 // The only import clips occasional near-plane crossings in JS.
 const mod=new Uint8Array([
   0,97,115,109,1,0,0,0,
   section(1,list(sig(paramsI,paramsD),sig([0],[]),sig(inI,inD))),
   section(2,list([1,101,1,99,0,1])),
   section(3,list(0,2)),section(5,list([1,0,u(768)])),
   section(7,list([1,109,2,0],[1,114,0,1],[1,112,0,2])),
   section(10,list(fn(idsI,idsD,scan),fn(tmpI,tmpD,paint)))
 ].flat(Infinity))
 if(!WebAssembly.validate(mod))throw Error('Invalid CPU raster accelerator')
 // Nibble-aligned opcodes give gzip more identical substrings than base64.
 return Buffer.from(mod).toString('hex')
}
