// Mesh builder. Local +Z points towards the front of a building. Units are metres.
// Seven 32-bit words per vertex: XYZ, UV, packed linear tint + material, packed normal + occlusion.
export const TAU=Math.PI*2
export const sides=[-1,1]
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const mix=(x,y,t)=>x+(y-x)*t
export const lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k]
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const norm=(p)=>mul(p,1/(Math.hypot(...p)||1))
export const rng=initial=>{
  let n=initial|0
  return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
}
export const M={plain:0,tiles:1,wall:2,stone:3,pave:4,marble:5,wood:6,beam:7,door:8,gate:9,window:10,
  scroll:11,bronze:12,grass:13,water:14,ridge:15,lattice:16,rail:17,cloud:18,carving:19,
  leaf:20,plaster:21,stair:22,brocade:23,caisson:24,dragon:25,plank:26,rim:27,bark:28,studded:29,
  tileFace:30,pebble:31,sign:32,foliage:65,needles:66,enamel:67,roll:68,jadeScreen:69,scales:70,flyFace:71,roundFace:72,flowerBand:73,hexiPanel:74,hexiFlank:75,hexiPost:76,hexiBand:77,snow:78,letter:79,relief:84,gilt:85,legend:86,gold:92,floor:93,carpet:94,tortoise:95,springName:96,fret:98,lacquer:99,screen:100,copper:109,gilded:110,guardBand:111,guardSilk:112,flowerBall:113,sunflower:114,volute:115,extra:116,board:129,foil:130,ink:131,vermilion:132,gardenText:133,scrolls:136,hallRug:146,imperialMat:147,silk:148,enamelware:149,lacquerPanel:150,silkGold:151,inscribed:152,doorSkirt:153,brightLattice:154,agedCeiling:155,linghua:156,linghuaGlass:157,linghuaPaper:158,fangyan:159,paperGrid:160,bond:161,redSkirt:162,slats:163,cornerPaint:164,vatGold:165,vatWear:166,vatCopper:167,vatIron:168,bail:169,powder:170,wainscot:171,chased:172,chintz:173,paleBlue:174,inlaid:175,throneMat:176,mirrorOrb:177,extCouplet:178,hexWall:180,shuang:181,ruyi:182,natureText:183,surround:184,innerGate:185,xuanHeart:188,xuanWing:189,readingRoom:190,books:192,copperSash:193,willow:194,apron:195,karst:200,parkGold:201,parkFlowers:202,parkBand:206,parkRib:208,parkJoint:210,parkText:211,springFeng:220,springDoor:222,springLace:223,spotted:224,wellBeam:226,wellPanel:227,twin:228,courtGate:233,zhonghePaper:237,zhongheLight:238,zhongheRug:239,last:239}
export const C={wall:0xc84932,red:0xb52e1c,rouge:0xe04b2b,post:0xb52e21,deep:0x7c231a,
  tile:0xffb441,gold:0xffce60,light:0xffdf8b,roof:0xffb135,stone:0xf4eee0,shadow:0xb9afa1,
  marble:0xfff9ea,jade:0x267871,green:0x175754,indigo:0x173458,bronze:0x52796d,white:0xffffff,
  dark:0x45271f,earth:0xb6ab98,brick:0x938c82,slate:0x637179}
const standard=[0,0,1,1],full=[1,1,1,1]
// Keep the same orientation and double precision as
// norm(cross(sub(b,a),sub(c,a))) while avoiding three temporary arrays.
function faceNormal(a,b,c){
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
  const i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
  const x=v*k-w*j,y=w*i-u*k,z=u*j-v*i
  const scale=1/(Math.hypot(x,y,z)||1)
  return [x*scale,y*scale,z*scale]
}
export class Mesh{
  constructor(level=0,cap=3000,staging=null){
    this.level=level;this.markers=[];this.pieces=[];this.data=staging??new Float32Array(cap*21);this.n=0
    this.words=new Uint32Array(this.data.buffer)
    this.bytes=new Uint8Array(this.data.buffer)
    this.tr=[0,0,0,1,0]
  }
  at(x,y,z,rad,draw){
    const old=this.tr
    const [a,b,c,u,v]=old,C=Math.cos(rad),S=Math.sin(rad)
    this.tr=[a+x*u-z*v,b+y,c+x*v+z*u,u*C-v*S,u*S+v*C]
    draw();this.tr=old
  }
  // Keep heavy ornament meshes independent of the whole hall. The frame
  // is captured here, so the close-up and building always use one location.
  piece(name,x,y,z,r,angle,make,scale=1,drop=0,owner){
    const [X,Y,Z,c,s]=this.tr
    const a=X+x*c-z*s,b=Y+y,d=Z+x*s+z*c,t=Math.atan2(s,c)+angle
    this.pieces.push({name,owner,x:a,y:b,z:d,r,scale,drop,make:(mesh,level)=>mesh.at(a,b,d,t,()=>make(mesh,mesh.macro?3:level))})
  }
  mark(x,y,z){
    const [X,Y,Z,c,s]=this.tr
    this.markers.push([X+x*c-z*s,Y+y,Z+x*s+z*c])
  }
  ensure(){
    if(this.n+42<=this.data.length)return
    const next=new Float32Array(this.data.length*2)
    new Uint8Array(next.buffer).set(this.bytes)
    this.data=next;this.bytes=new Uint8Array(next.buffer);this.words=new Uint32Array(next.buffer)
  }
  finish(){
    // Copy bytes, not numbers: a packed colour may share the bit pattern of a NaN.
    return new Float32Array(this.data.buffer.slice(0,this.n*4))
  }
  append(p,u,v,col,mat,n,k){
    const a=this.data,bytes=this.bytes,t=this.tr,i=this.n,j=i*4
    a[i]=t[0]+p[0]*t[3]-p[2]*t[4];a[i+1]=p[1]+t[1];a[i+2]=t[2]+p[0]*t[4]+p[2]*t[3]
    a[i+3]=u;a[i+4]=v
    bytes[j+20]=col>>16;bytes[j+21]=(col>>8)&255;bytes[j+22]=col&255;bytes[j+23]=mat
    bytes[j+24]=Math.round(127+(n[0]*t[3]-n[2]*t[4])*126)
    bytes[j+25]=Math.round(127+n[1]*126)
    bytes[j+26]=Math.round(127+(n[0]*t[4]+n[2]*t[3])*126)
    bytes[j+27]=Math.min(255,Math.round(224*k))
    this.n+=7
  }
  quad(a,b,c,d,col,mat=0,uv=standard,ao=full,normal=null){
    this.ensure()
    const n=normal||faceNormal(a,d,b)
    const N=Array.isArray(n[0]),K=typeof ao==='number',custom=uv.length===8
    this.append(a,uv[0],uv[1],col,mat,N?n[0]:n,K?ao:ao[0])
    this.append(b,uv[2],custom?uv[3]:uv[1],col,mat,N?n[1]:n,K?ao:ao[1])
    this.append(c,custom?uv[4]:uv[2],custom?uv[5]:uv[3],col,mat,N?n[2]:n,K?ao:ao[2])
    // (a,b,c),(c,d,a). Copy the two identical packed corners verbatim,
    // including possible NaN bit patterns in the tint and material bytes.
    const w=this.words,t=this.n
    for(let j=0;j<7;j++){w[t+j]=w[t-7+j];w[t+14+j]=w[t-21+j]}
    this.n+=7
    this.append(d,custom?uv[6]:uv[0],custom?uv[7]:uv[3],col,mat,N?n[3]:n,K?ao:ao[3])
    this.n+=7
  }
  tri(a,b,c,col,mat=0,uv=[0,0,1,0,0,1],k=1,normal=null){
    this.ensure()
    const n=normal||faceNormal(a,c,b)
    const vertex=Array.isArray(n[0])
    this.append(a,uv[0],uv[1],col,mat,vertex?n[0]:n,k)
    this.append(b,uv[2],uv[3],col,mat,vertex?n[1]:n,k)
    this.append(c,uv[4],uv[5],col,mat,vertex?n[2]:n,k)
  }
  box(x,y,z,w,h,d,col,mat=0,unit=0,base=false,k=1){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h
    const A=[l,t,b],B=[r,t,b],D=[l,t,f],E=[r,t,f],F=[l,y,b],G=[r,y,b],H=[l,y,f],J=[r,y,f]
    const top=unit?[0,0,w/unit,d/unit]:standard,front=unit?[0,0,w/unit,h/unit]:standard,side=unit?[0,0,d/unit,h/unit]:standard
    this.quad(A,B,E,D,col,mat,top,k,[0,1,0]);if(h<.0001)return
    let q=k
    if(h>1.5)q=[k*.94,k*.94,k*.79,k*.79]
    this.quad(D,E,J,H,col,mat,front,q,[0,0,1])
    this.quad(B,A,F,G,col,mat,front,q,[0,0,-1])
    this.quad(E,B,G,J,col,mat,side,q,[1,0,0])
    this.quad(A,D,H,F,col,mat,side,q,[-1,0,0])
    if(base)this.quad(H,J,G,F,col,mat,top,k*.79,[0,-1,0])
  }
  // Surface of revolution. Profile tuples are relative height, radius, optional tint.
  lathe(x,y,z,profile,col,mat=0,count=10,ratio=1,k=1){
    const slices=[]
    for(let i=0;i<=count;i++){
      let a=i*TAU/count,c=Math.cos(a),s=Math.sin(a)
      slices.push(profile.map(([h,r])=>[x+r*c,y+h,z+r*s*ratio]))
    }
    const bottom=profile[0][0],size=profile.at(-1)[0]-bottom||1
    for(let i=0;i<count;i++){
      for(let j=0;j<profile.length-1;j++){
        const A=slices[i][j+1],B=slices[i+1][j+1],D=slices[i][j],E=slices[i+1][j]
        let p=profile[j],q=profile[j+1]
        const normal=norm(cross(sub(A,E),sub(B,D)))
        // Sweep normals around the shaft. Keep mouldings crisp vertically, round in section.
        const smooth=(P)=>{
          const k=Math.sqrt(Math.max(0,1-normal[1]*normal[1]))
          const v=norm([P[0]-x,0,(P[2]-z)/(ratio*ratio)])
          return [v[0]*k,normal[1],v[2]*k]
        }
        const u=i/count,U=(i+1)/count,v=1-(q[0]-bottom)/size,V=1-(p[0]-bottom)/size
        const tint=p[2]||col
        if(q[1]===0)this.tri(A,D,E,tint,mat,[u,v,u,V,U,V],k,normal)
        else if(!p[1])this.tri(A,D,B,tint,mat,[u,v,u,V,U,v],k,normal)
        else this.quad(A,B,E,D,tint,mat,[u,v,U,V],k,count>=6?[smooth(A),smooth(B),smooth(E),smooth(D)]:normal)
      }
    }
  }
  post(x,y,z,r,h,col,mat=0,n=10,k=1){
    this.lathe(x,y,z,[[0,r],[h,r*.99],[h,0]],col,mat,n,1,k)
  }
  oval(x,y,z,rx,ry,rz,col,mat=0,n=8,k=1){
    if((this.macro||mat===M.mirrorOrb)&&n>4){
      const q=Math.max(5,Math.round(n*.707))
      const vertex=(i,j)=>{
        let a=i*TAU/n,b=(j/q-.5)*Math.PI,X=Math.cos(a)*Math.cos(b),Y=Math.sin(b),Z=Math.sin(a)*Math.cos(b)
        return [[x+rx*X,y+ry*Y,z+rz*Z],norm([X/rx,Y/ry,Z/rz])]
      }
      for(let i=0;i<n;i++)for(let j=0;j<q;j++){
        const [a,A]=vertex(i,j+1),[b,B]=vertex(i+1,j+1),[c,C]=vertex(i+1,j),[d,D]=vertex(i,j)
        const u=i/n,v=1-(j+1)/q,U=(i+1)/n,V=1-j/q
        if(j===0)this.tri(a,d,b,col,mat,[u,v,u,V,U,v],k,[A,D,B])
        else if(j===q-1)this.tri(a,d,c,col,mat,[u,v,u,V,U,V],k,[A,D,C])
        else this.quad(a,b,c,d,col,mat,[u,v,U,V],k,[A,B,C,D])
      }
      return
    }
    this.lathe(x,y,z,[[-ry,0],[-ry*.7,rx*.71],[0,rx],[ry*.7,rx*.71],[ry,0]],col,mat,n,rz/rx,k)
  }
  rod(a,b,r,col,mat=0,n=6,end=r,k=1){
    const axis=norm(sub(b,a))
    const left=norm(cross(axis,Math.abs(axis[1])>.97?[1,0,0]:[0,1,0])),up=cross(axis,left)
    let A,B,N
    for(let i=0;i<=n;i++){
      const angle=TAU*i/n
      const dir=add(mul(left,Math.cos(angle)),mul(up,Math.sin(angle)))
      const P=add(a,mul(dir,r)),Q=add(b,mul(dir,end))
      if(i)this.quad(B,Q,P,A,col,mat,[(i-1)/n,0,i/n,1],k,n<5?norm(add(N,dir)):[N,dir,dir,N])
      A=P;B=Q;N=dir
    }
  }
  line(path,r,col,mat=0,n=5){
    for(let i=1;i<path.length;i++)this.rod(path[i-1],path[i],r,col,mat,n)
  }
  // X-Z triangulated rings, with UVs linked to world scale.
  plane(rings,y,col,mat=0,unit=1,k=1){
    for(const [points,idx] of rings){
      for(let i=0;i<idx.length;i+=3){
        const a=points[idx[i]],b=points[idx[i+1]],c=points[idx[i+2]]
        this.tri([a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],col,mat,
          [a[0]/unit,a[1]/unit,b[0]/unit,b[1]/unit,c[0]/unit,c[1]/unit],k,[0,1,0])
      }
    }
  }
  wallSegment(x1,z1,x2,z2,draw){
    this.at((x1+x2)*.5,0,(z1+z2)*.5,Math.atan2(z2-z1,x2-x1),()=>draw(Math.hypot(x2-x1,z2-z1)))
  }
}

// Rotate an already local patch about its own X axis. Both the positions
// and packed normals have to be rotated before it joins the parent mesh.
export function tip(g,angle,draw){
 const [x,y,z,u,v]=g.tr,start=g.n,c=Math.cos(angle),s=Math.sin(angle)
 draw()
 const p=g.data,b=g.bytes
 for(let i=start;i<g.n;i+=7){
   const X=p[i]-x,Y=p[i+1]-y,Z=p[i+2]-z
   const along=X*u+Z*v,out=Z*u-X*v,q=out*c-Y*s
   p[i]=x+u*along-v*q;p[i+1]=y+c*Y+s*out;p[i+2]=z+v*along+u*q
   const j=4*i+24,A=b[j]-127,B=b[j+1]-127,D=b[j+2]-127
   const U=A*u+D*v,V=D*u-A*v,W=V*c-B*s
   b[j]=Math.round(127+u*U-v*W);b[j+1]=Math.round(127+c*B+s*V);b[j+2]=Math.round(127+v*U+u*W)
 }
}
