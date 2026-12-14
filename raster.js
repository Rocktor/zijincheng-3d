// Perspective-correct software rasterizer for browsers where WebGL 2 is unavailable.
// It reuses the same solids, texture atlas, camera and ray intersections as the GPU path.
import {clamp,M,rng} from './geometry.js'
import {engraving} from './relief.js'
import {viewTest} from './visibility.js'
import {resource} from './resource.js'
const wordCount=48*21
// Conservative block bounds. Keep source order within and between
// ranges so equal-depth pixels still resolve identically after a drag.
function groups(d){
  const spans=[]
  for(let k=0;k<d.length;k+=wordCount){
    const end=Math.min(d.length,k+wordCount)
    let x=Infinity,y=x,z=x,X=-x,Y=X,Z=Y
    for(let i=k;i<end;i+=7){
      x=Math.min(x,d[i]);y=Math.min(y,d[i+1]);z=Math.min(z,d[i+2])
      X=Math.max(X,d[i]);Y=Math.max(Y,d[i+1]);Z=Math.max(Z,d[i+2])
    }
    spans.push([x,y,z,X,Y,Z])
  }
  return spans
}
// Use the measured aspect of each height field. These mip levels are
// allocated only when one of the reliefs is in view without WebGL.
const plates=new WeakMap(),oxidation=new WeakMap()
function carving(style){
 const surface=engraving(style)
 if(plates.has(surface))return plates.get(surface)
 let {size:w,rows:h,pixels:tex}=surface
 const layers=[{tex,w,h}]
 while(w>2&&h>2){
   const a=w>>1,b=h>>1,n=new Uint8Array(a*b*4)
   for(let j=0;j<b;j++)for(let i=0;i<a;i++){
     const k=8*(i+w*j),s=4*w
     for(let c=0;c<4;c++)n[(j*a+i)*4+c]=(tex[k+c]+tex[k+c+4]+tex[k+s+c]+tex[k+s+c+4]+2)>>2
   }
   w=a;h=b;tex=n
   layers.push({tex,w,h})
 }
 layers.bias=.5*Math.log2(surface.size*surface.rows)
 plates.set(surface,layers)
 return layers
}
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function h2(i,j){
 let x=Math.imul(i,1243261)^Math.imul(j,2169057)
 x=Math.imul(x^(x>>>15),-1804821007)
 return ((x^(x>>>13))>>>0)/4294967296
}
function field(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=smooth(0,1,x-a),v=smooth(0,1,y-b)
 return (h2(a,b)*(1-u)+h2(a+1,b)*u)*(1-v)+(h2(a,b+1)*(1-u)+h2(a+1,b+1)*u)*v
}
// The green-black face, worn belly and preserved gold follow the casting
// as the viewer turns. Cache the alloy mix, never baked lighting.
function leaf(mesh,bytes){
 if(oxidation.has(mesh.data))return oxidation.get(mesh.data)
 const d=mesh.data,a=new Uint8Array(d.length/7),xie=mesh.casting==='xiezhi'
 for(let j=0,k=0;j<d.length;j+=7,k++){
   const p=j*4+20
   if(bytes[p+3]!==M.gilded)continue
   const X=d[j],Y=d[j+1],Z=d[j+2]
   const x=xie?Math.abs(X)-4.09:Math.sign(X+.24)*(Z+415.61),y=Y-(xie?.707:.659),z=xie?Z+367.478:7.411-Math.abs(X+.24)
   const u=x+z*.773,v=y-.443*z,r=z-.411*x,t=y+x*.345
   const grain=field(6*u,6*v)*.31+field(9*r,9*t)*.34+field(25*u,25*v)*.19+field(66*r,66*t)*.16
   const nx=Math.abs(bytes[p+4]-127)/126,ny=(bytes[p+5]-127)/126,ao=bytes[p+7]/224
   let wear
   if(xie){
     const throat=(1-smooth(.105,.184,Math.abs(x)))*smooth(.211,.356,z)*(1-smooth(.724,.84,y))
     const eye=(1-smooth(.021,.043,Math.hypot(Math.abs(x)-.077,y-.96)))*smooth(.43,.506,z)
     const muzzle=smooth(.497,.577,z)*(1-smooth(.844,.909,y))
     const crown=smooth(.989,1.241,y)*(1-smooth(.071,.312,z))
     wear=throat*.446+eye*.181+crown*.244+muzzle*.242+.148*smooth(.106,.194,Math.abs(x))*smooth(.788,.953,y)
     wear+=.082*smooth(.141,.197,Math.abs(x))*(1-smooth(.067,.186,y))
     wear-=.14*(1-smooth(.021,.047,Math.abs(y-1.015)))*smooth(.47,.527,z)
   }else{
     const face=smooth(.237,.443,z)*smooth(.921,1.26,.95+z-y*.354)
     wear=.306*face+.114*(1-smooth(.026,.191,y))+.106*smooth(.264,.391,Math.abs(x))
   }
   const foil=.74*grain+.155+.092*nx+.11*Math.max(0,ny)+.209*(ao-1)-wear
   a[k]=Math.round(255*smooth(.255,.678,foil))
 }
 oxidation.set(mesh.data,a)
 return a
}
function bronze(p,d,i,b,w,sun,wet,dusk,eye){
 const k=i*4+20,nx=(b[k+4]-127)/126,ny=(b[k+5]-127)/126,nz=(b[k+6]-127)/126
 const ao=b[k+7]/224,gold=w[i/7]/255
 const x=eye[0]-d[i],y=eye[1]-d[i+1],z=eye[2]-d[i+2]
 const norm=1/Math.sqrt(x*x+y*y+z*z+.00001),view=(x*nx+y*ny+z*nz)*norm
 const u=2*view*nx-x*norm,v=2*view*ny-y*norm,t=2*view*nz-z*norm
 const facing=Math.max(0,nx*sun[0]+ny*sun[1]+nz*sun[2])
 const bounce=.57+.13*ny+(.549-.112*wet)*facing
 const shine=Math.max(0,u*.261+v*.698+t*.666)
 const highlight=shine**20*(51+32*gold)+smooth(.12,.66,v)*(17+15*gold)+23*(1-smooth(.0,.182,Math.abs(v-.227)))
 const light=(.51+.49*ao)*ao*bounce
 p[5]=(55+181*gold)*light+highlight*ao
 p[6]=((50+131*gold)*light+highlight*ao*.937)*(dusk?.838:1)
 p[7]=((44+48*gold)*light+highlight*ao*.818)*(dusk?.756:1)
}
function shaftMaps({width:w,height:h,values:tex}){
  const result=[{w,h,tex}]
  result.bias=.5*Math.log2(w*h)
  while(w>4&&h>4){
    const W=w>>1,H=h>>1,small=new Uint8Array(W*H)
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const k=2*(i+j*w)
      small[i+W*j]=(tex[k]+tex[k+1]+tex[k+w]+tex[k+w+1]+2)>>2
    }
    w=W;h=H;tex=small;result.push({w,h,tex})
  }
  return result
}
function pyramid(pixels){
  const levels=[pixels]
  for(let size=Math.sqrt(pixels.length/4)>>1;size>=1;size>>=1){
    const a=levels.at(-1),b=new Uint8Array(size*size*4),stride=size*8
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const k=y*2*stride+x*8
      for(let c=0;c<4;c++)b[(x+y*size)*4+c]=(a[k+c]+a[k+4+c]+a[k+stride+c]+a[k+stride+4+c]+2)>>2
    }
    levels.push(b)
  }
  return levels
}
function clipLine(a,b,z){
  const k=(z-a[2])/(b[2]-a[2])
  const result=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,z,a[3]+(b[3]-a[3])*k,a[4]+(b[4]-a[4])*k]
  if(a.length>5)for(let i=5;i<8;i++)result.push(a[i]+(b[i]-a[i])*k)
  return result
}
function clip(A,B,C,near){
  let points=[],prev=C
  for(const p of [A,B,C]){
    if((prev[2]>=near)!==(p[2]>=near))points.push(clipLine(prev,p,near))
    if(p[2]>=near)points.push(p)
    prev=p
  }
  return points
}
// A tile may reject geometry only when its farthest visible sample
// is still in front of the nearest corner. A stale bound is conservative
// because depth only increases as more triangles are rasterised.
function depthTest(depth,w,h,cx,cy,f,eye,a,b,c,near){
 const size=16,W=Math.ceil(w/size),H=Math.ceil(h/size)
 const zmin=new Float32Array(W*H)
 let active=false
 function refresh(){
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
     if(zmin[j*W+i])continue
     let n=Infinity,x1=Math.min(w,(i+1)*size),y1=Math.min(h,(j+1)*size)
     for(let y=j*size;y<y1&&n;y++){
       const end=y*w+x1
       for(let p=y*w+i*size;p<end;p++){if(depth[p]<n)n=depth[p];if(!n)break}
     }
     zmin[j*W+i]=n
     if(n)active=true
   }
 }
 function hidden(q){
   if(!active)return false
   const x=q[0]-eye[0],y=q[1]-eye[1],z=q[2]-eye[2]
   const X=q[3]-eye[0],Y=q[4]-eye[1],Z=q[5]-eye[2]
   const d0=-Math.max(c[0]*x,c[0]*X)-Math.max(c[1]*y,c[1]*Y)-Math.max(c[2]*z,c[2]*Z)
   if(d0<=near)return false
   const d1=-Math.min(c[0]*x,c[0]*X)-Math.min(c[1]*y,c[1]*Y)-Math.min(c[2]*z,c[2]*Z)
   const lo=Math.min(a[0]*x,a[0]*X)+Math.min(a[2]*z,a[2]*Z)
   const hi=Math.max(a[0]*x,a[0]*X)+Math.max(a[2]*z,a[2]*Z)
   const bottom=-Math.min(b[0]*x,b[0]*X)-Math.min(b[1]*y,b[1]*Y)-Math.min(b[2]*z,b[2]*Z)
   const top=-Math.max(b[0]*x,b[0]*X)-Math.max(b[1]*y,b[1]*Y)-Math.max(b[2]*z,b[2]*Z)
   const u=Math.max(0,Math.floor((cx-1+lo*f/(lo<0?d0:d1))/size)),v=Math.min(W-1,Math.floor((cx+1+hi*f/(hi<0?d1:d0))/size))
   const p=Math.max(0,Math.floor((cy-1+top*f/(top<0?d0:d1))/size)),t=Math.min(H-1,Math.floor((cy+1+bottom*f/(bottom<0?d1:d0))/size))
   if(u>v||p>t)return true
   const m=1.00002/d0
   for(let j=p;j<=t;j++)for(let i=u;i<=v;i++)if(zmin[j*W+i]<m)return false
   return true
 }
 return {hidden,refresh}
}
export class Raster{
  constructor(canvas,textures){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    this.maps=textures.map(pyramid);this.dusk=0;this.software=true
    this.backend='兼容模式 · 软件光栅化'
  }
  // Cache a limited 512 px copy only while inside Yangxin. The opening atlas
  // bridges the transfer. Never put hall-specific art in the shared fret slot.
  trackStudy(c,redraw){
    this.inStudy=c.lining?.id===19
    if(!this.inStudy){this.studyMap=null;this.studyFull=false;return}
    if(this.studyFull||this.studyJob)return
    const paint=image=>{
      const card=document.createElement('canvas')
      card.width=card.height=512
      const ctx=card.getContext('2d',{willReadFrequently:true})
      ctx.drawImage(image,0,0,512,512)
      this.studyMap=pyramid(ctx.getImageData(0,0,512,512).data)
    }
    const primer=window.palaceArrival?.inlay
    if(!this.studyMap&&primer?.id===19)paint(primer.img)
    if((this.studyMap&&navigator.connection?.saveData)||performance.now()<this.studyRetry)return
    this.studyJob=resource('./assets/yangxin.webp',r=>r.blob()).then(async blob=>{
      if(!this.inStudy)return
      const img=new Image()
      img.src=URL.createObjectURL(blob)
      try{
        await img.decode()
        if(this.inStudy){paint(img);this.studyFull=true;redraw()}
      }finally{URL.revokeObjectURL(img.src)}
    }).catch(()=>{this.studyRetry=performance.now()+30000}).finally(()=>{this.studyJob=null})
  }
  gilding(data){this.postFields=shaftMaps(data)}
  replaceLayers(first,layers){
    layers.forEach((layer,i)=>this.maps[first+i]=pyramid(layer))
  }
  render(world,cam,visible){
    const {canvas,ctx,dusk,snow,wet,strong}=this
    const maps=this.inStudy&&this.studyMap?this.maps.slice():this.maps
    if(maps!==this.maps)maps[M.chased]=this.studyMap
    const storm=snow||wet,amount=strong?1:.52
    const {a,b,c,eye,span,dist}=cam
    const factor=Math.min(devicePixelRatio||1,Math.sqrt(740000/(cam.w*cam.h)))
    const w=Math.round(cam.w*factor),h=Math.round(cam.h*factor)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const near=Math.max(.1,.003*dist)
    const f=cam.focal*factor,cx=cam.cx*factor,cy=cam.cy*factor
    const sky=ctx.createLinearGradient(0,0,0,h)
    sky.addColorStop(0,snow?'#a5b4c6':wet?'#576c81':dusk?'#725875':span>450?'#b6c2b4':'#5e8ec4')
    sky.addColorStop(.59,snow?'#e2e8ee':wet?'#a2b3c0':dusk?'#ffc894':span>450?'#788e89':'#e9e8df')
    sky.addColorStop(1,'#3d4e47')
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
    const img=ctx.getImageData(0,0,w,h)
    const rgb=img.data,depth=new Float32Array(w*h)
    const sun=dusk?[-.864,.303,.406]:[-.541,.65,.534]
    let R,G,B,Ao,mat,tree,snowCover,cut,gilt,panel,metal,post,style,su,sv,axisX,axisZ,hand
    const slabs=[],fields=this.postTier&&this.postFields
    const A=[],B1=[],C=[]
    function point(dest,src,t){
      const X=src[t]-eye[0],Y=src[t+1]-eye[1],Z=src[t+2]-eye[2]
      dest[0]=(X*a[0]+Z*a[2])*f;dest[1]=-(X*b[0]+Y*b[1]+Z*b[2])*f
      dest[2]=-(X*c[0]+Y*c[1]+Z*c[2])
      dest[3]=src[t+3];dest[4]=src[t+4]
    }
    function tri(p,q,r){
      const Z=1/p[2],Z1=1/q[2],Z2=1/r[2]
      const X=p[0]*Z+cx,Y=p[1]*Z+cy
      const X1=q[0]*Z1+cx,Y1=q[1]*Z1+cy,X2=r[0]*Z2+cx,Y2=r[1]*Z2+cy
      const minX=Math.max(0,Math.ceil(Math.min(X,X1,X2))),maxX=Math.min(w-1,Math.floor(Math.max(X,X1,X2)))
      const minY=Math.max(0,Math.ceil(Math.min(Y,Y1,Y2))),maxY=Math.min(h-1,Math.floor(Math.max(Y,Y1,Y2)))
      if(maxX<minX||maxY<minY)return
      const u=X1-X,v=Y1-Y,U=X2-X,V=Y2-Y
      const det=u*V-v*U
      if(Math.abs(det)<.002)return
      drawn++
      const ds=V/det,dj=-v/det
      const scale=Math.abs(((q[3]-p[3])*(r[4]-p[4])-(r[3]-p[3])*(q[4]-p[4]))/det)
      const level=.5*Math.log2(scale+1e-12)
      const power=maps[mat].length-1
      const mip=clamp(Math.round(power+level),0,power)
      const tile=cut?slabs[style][clamp(Math.round(level+slabs[style].bias),0,slabs[style].length-1)]:null
      const shaft=post&&fields?fields[clamp(Math.round(level+fields.bias),0,fields.length-1)]:null
      const tex=maps[mat][mip],size=1<<(power-mip),mask=size-1
      const a=p[3]*Z,b=p[4]*Z,k=q[3]*Z1-a,l=q[4]*Z1-b,o=r[3]*Z2-a,t=r[4]*Z2-b
      const w0=Z1-Z,w1=Z2-Z
      for(let y=minY;y<=maxY;y++){
        const iy=y-Y,ix=minX-X
        let s=(ix*V-iy*U)/det,j=(iy*u-ix*v)/det
        for(let x=minX,id=y*w+x;x<=maxX;x++,s+=ds,j+=dj,id++){
          if(s<-.000001||j<-.000001||s+j>1.000001)continue
          const depthV=Z+w0*s+w1*j
          if(depthV<=depth[id])continue
          const d=1/depthV
          const tx=(Math.floor((a+k*s+o*j)*d*size)&mask),ty=(Math.floor((b+l*s+t*j)*d*size)&mask)
          const idx=(tx+size*ty)*4
          if((tree||mat===M.springLace)&&tex[idx+3]<96)continue
          depth[id]=depthV
          const fog=clamp((d-dist*.79)*(storm?Math.min(.00587,.249/span):Math.min(.00162,.119/span)),0,.91)
          const n=id*4
          const fogAlpha=1-fog
          let r0,g0,b0
          if(metal){
            const A=(1-s-j)*Z*d,B1=s*Z1*d,C=j*Z2*d
            const grain=.88+tex[idx]*.00052
            r0=grain*(p[5]*A+q[5]*B1+r[5]*C)
            g0=grain*(p[6]*A+q[6]*B1+r[6]*C)
            b0=grain*(p[7]*A+q[7]*B1+r[7]*C)
          }else if(cut||panel){
            const map=cut?tile.tex:tex
            const offset=cut?4*(clamp(Math.floor(((a+k*s+o*j)*d-2*style)*tile.w),0,tile.w-1)+tile.w*clamp(Math.floor((b+l*s+t*j)*d*tile.h),0,tile.h-1)):idx
            const dx=(map[offset]-128)*(panel?.019:.018),dy=(map[offset+1]-128)*(panel?.019:.018)
            const norm=1/Math.sqrt(1+dx*dx+dy*dy)
            let lamp
            if(panel)lamp=(.42+dx*su-dy*sun[1])*norm
            else if(gilt)lamp=(.29+dx*su-dy*sun[1])*norm
            else lamp=(.676+dx*su+dy*sv)*norm
            const depth=map[offset+2],cavity=panel?.409+depth*.00301:.163+map[offset+3]*.00383
            const shade=.699+.37*clamp(lamp,-.53,1.04)
            let val=cavity*shade
            if(gilt){
              const leaf=clamp(.17+depth*.0054,0,1)
              r0=R*val*(179+74*leaf)
              g0=G*val*(93+112*leaf)
              b0=B*val*(26+83*leaf)
            }else{
              val=val*(panel?.927:.879+depth*.00048)
              r0=R*val*251;g0=G*val*251;b0=B*val*246
            }
          }else if(shaft){
            const x=(Math.floor((a+k*s+o*j)*d*shaft.w)%shaft.w+shaft.w)%shaft.w
            const y=clamp(Math.floor((b+l*s+t*j)*d*shaft.h),1,shaft.h-2)
            const l0=x+shaft.w*y,data=shaft.tex
            const across=(data[x?l0-1:l0-1+shaft.w]-data[x+1===shaft.w?l0+1-shaft.w:l0+1])*.004
            const down=(data[l0+shaft.w]-data[l0-shaft.w])*.004
            const height=clamp((data[l0]-47)*.0081,0,1)
            const ux=(axisX+across*axisZ*hand),uz=(axisZ-across*axisX*hand),uy=down
            const n=1/Math.sqrt(ux*ux+uy*uy+uz*uz)
            const incident=(.54*uz+hand*.64*ux+.55*uy)*n
            const slope=(.76*uz-.67*hand*ux+.15*uy)*n
            const highlight=clamp(.32*incident+.17*slope+.135*uy,.0,.47)
            const glint=36*height*Math.max(0,incident)**14+15*Math.max(0,slope)**18
            const light=(.524+highlight+.106*height)*Ao
            r0=(198+35*height)*light+glint
            g0=(127+52*height)*light+glint*.947
            b0=(57+27*height)*light+glint*.514
          }else{
            r0=R*tex[idx];g0=G*tex[idx+1];b0=B*tex[idx+2]
          }
          rgb[n]=r0*fogAlpha+fog*(dusk?231:187)
          rgb[n+1]=g0*fogAlpha+fog*(dusk?177:201)
          rgb[n+2]=b0*fogAlpha+fog*(dusk?146:215)
          if(snowCover>0){
            const glow=(.674+.279*Ao)*(.874+.126*tex[idx+2]/255)
            const cover=cut||panel?snowCover*.419:snowCover
            rgb[n]=rgb[n]*(1-cover)+(cut||panel?r0*.744+59:232)*cover*glow
            rgb[n+1]=rgb[n+1]*(1-cover)+(cut||panel?g0*.762+63:242)*cover*glow
            rgb[n+2]=rgb[n+2]*(1-cover)+(cut||panel?b0*.789+68:255)*cover*glow
          }
        }
      }
    }
    const test=viewTest(cam),zTest=depthTest(depth,w,h,cx,cy,f,eye,a,b,c,near)
    let drawn=0,retest=w*h*.011
    for(const mesh of visible){
      if(mesh.bounds&&(!test(mesh.bounds)||zTest.hidden(mesh.bounds)))continue
      const data=mesh.data,bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength)
      const aged=mesh.casting?leaf(mesh,bytes):null
      const sections=mesh.softBoxes??=groups(data)
      for(let j=0;j<sections.length;j++){
        if(drawn>retest){zTest.refresh();retest+=Math.max(5223,retest*.52)}
        if(!test(sections[j])||zTest.hidden(sections[j]))continue
        const end=Math.min(data.length,(j+1)*wordCount)
        for(let i=j*wordCount;i<end;i+=21){
          point(A,data,i);point(B1,data,i+7);point(C,data,i+14)
          const z=Math.max(A[2],B1[2],C[2])
          if(z<near)continue
          // Reject triangles wholly beyond a single homogeneous clip plane.
          const l=-cx,r=w-cx,u=-cy,t=h-cy
          if(A[0]<l*A[2]&&B1[0]<l*B1[2]&&C[0]<l*C[2]||
             A[0]>r*A[2]&&B1[0]>r*B1[2]&&C[0]>r*C[2]||
             A[1]<u*A[2]&&B1[1]<u*B1[2]&&C[1]<u*C[2]||
             A[1]>t*A[2]&&B1[1]>t*B1[2]&&C[1]>t*C[2])continue
          const K=i*4+20
          mat=bytes[K+3]
          // Other halls keep their existing CPU fallbacks.
          // On Zhonghe use the cast's own colour and relief, not the
          // generic scrolling fret used to seed this texture slot.
          if(mat===M.chased&&Math.abs(data[i])<6.6&&Math.abs(data[i+2]-25.18)<7.29)mat=M.foil
          tree=mat===M.foliage||mat===M.needles||mat===M.willow
          const nx=(bytes[K+4]-127)/126,ny=(bytes[K+5]-127)/126,nz=(bytes[K+6]-127)/126
          const dot=Math.max(0,nx*sun[0]+ny*sun[1]+nz*sun[2])
          Ao=bytes[K+7]/224
          R=bytes[K]/255*Ao*Math.sqrt(.38+(dusk?1.68:1.07)*dot)
          G=bytes[K+1]/255*Ao*Math.sqrt((dusk?.222:.368)+(dusk?.798:.886)*dot)
          B=bytes[K+2]/255*Ao*Math.sqrt(.414+(dusk?.338:.672)*dot)
          const cutout=mat===M.gilt&&bytes[K]>237&&bytes[K+1]>230
          gilt=cutout;cut=mat===M.relief||gilt
          panel=mat>=M.apron&&mat<M.karst||mat>=M.twin&&mat<M.twin+5
          metal=!!aged&&mat===M.gilded
          post=mat===M.powder&&data[i]<200
          if(post){hand=data[i]>0?-1:1;axisX=nx;axisZ=nz}
          if(metal){
            bronze(A,data,i,bytes,aged,sun,+wet,dusk,eye)
            bronze(B1,data,i+7,bytes,aged,sun,+wet,dusk,eye)
            bronze(C,data,i+14,bytes,aged,sun,+wet,dusk,eye)
          }
          if(cut||panel){
            R=bytes[K]/255*(.74+.26*Ao)
            G=bytes[K+1]/255*(.74+.26*Ao)*(dusk?.852:1)
            B=bytes[K+2]/255*(.74+.26*Ao)*(dusk?.68:1)
            if(cut){
              style=clamp(Math.floor(A[3]*.5+.02),0,4)
              if(!slabs[style])slabs[style]=carving(style)
            }
            const ax=data[i+7]-data[i],az=data[i+9]-data[i+2]
            const bx=data[i+14]-data[i],bz=data[i+16]-data[i+2]
            const u1=B1[3]-A[3],v1=B1[4]-A[4],u2=C[3]-A[3],v2=C[4]-A[4]
            const sign=(u1*v2-u2*v1)<0?-1:1
            const tx=sign*(ax*v2-bx*v1),tz=sign*(az*v2-bz*v1)
            const qx=sign*(bx*u1-ax*u2),qz=sign*(bz*u1-az*u2)
            su=(tx*sun[0]+tz*sun[2])/Math.sqrt(tx*tx+tz*tz+1e-20)
            sv=(qx*sun[0]+qz*sun[2])/Math.sqrt(qx*qx+qz*qz+1e-20)
          }
          if(mat===M.water){R=.512;G=.642;B=.648}
          snowCover=mat===M.snow?1:0
          if(storm){
            const overcast=(.902+ny*.093)*(.995-dot*.163)
            R*=overcast*(wet?.849:.99)
            G*=overcast*(wet?.913:1.038)
            B*=overcast*(wet?1.025:1.136)
            if(snow&&mat!==M.water&&mat!==M.caisson&&mat!==M.wood&&mat!==M.door&&mat!==M.plank&&mat<M.flyFace){
              const angle=tree?.694:ny
              const val=clamp((angle-.482-.215*(1-amount))*3.69,0,1)
              snowCover=val*(tree?.67:.902)*(.46+.54*amount)
            }
          }
          if(Math.min(A[2],B1[2],C[2])>=near)tri(A,B1,C)
          else{
            const poly=clip(A,B1,C,near)
            for(let k=2;k<poly.length;k++)tri(poly[0],poly[k-1],poly[k])
          }
        }
      }
    }
    ctx.putImageData(img,0,0)
    if(storm&&ctx.beginPath){
      // Deliberately static in compatibility mode. Use the same sample
      // pattern as the view changes so the storm cannot strobe on drag.
      const seed=rng(17897)
      const count=Math.ceil(w*h*(wet?.00191:.00109)*amount)
      ctx.save()
      ctx.strokeStyle='#dcebf6';ctx.fillStyle='#f5fbff';ctx.lineWidth=.9
      for(let j=0;j<count;j++){
        const x=seed()*w,y=seed()*h,size=.47+seed()**4*1.5
        ctx.globalAlpha=(.128+seed()*.44)*(snow?1:.58)
        ctx.beginPath()
        if(snow){ctx.arc(x,y,size,0,Math.PI*2);ctx.fill()}
        else{ctx.moveTo(x,y);ctx.lineTo(x+2*size,y+size*10);ctx.stroke()}
      }
      ctx.restore()
    }
    world.evict(()=>{},66000000)
  }
}
