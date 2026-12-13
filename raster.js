// Perspective-correct software rasterizer for browsers where WebGL 2 is unavailable.
// It reuses the same solids, texture atlas, camera and ray intersections as the GPU path.
import {clamp,M,rng} from './geometry.js'
function pyramid(pixels){
  const levels=[pixels]
  for(let size=128;size>=1;size>>=1){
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
  return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,z,a[3]+(b[3]-a[3])*k,a[4]+(b[4]-a[4])*k]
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
export class Raster{
  constructor(canvas,textures){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    this.maps=textures.map(pyramid);this.dusk=0;this.software=true
    this.backend='兼容模式 · 软件光栅化'
  }
  replaceLayers(first,layers){
    layers.forEach((layer,i)=>this.maps[first+i]=pyramid(layer))
  }
  render(world,cam,visible){
    const {canvas,ctx,maps,dusk,snow,wet,strong}=this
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
    let R,G,B,Ao,mat,tree,snowCover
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
      const ds=V/det,dj=-v/det
      const scale=Math.abs(((q[3]-p[3])*(r[4]-p[4])-(r[3]-p[3])*(q[4]-p[4]))/det)
      const mip=clamp(Math.round(8+.5*Math.log2(scale+.000001)),0,8)
      const tex=maps[mat][mip],size=256>>mip,mask=size-1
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
          rgb[n]=R*tex[idx]*(1-fog)+fog*(dusk?231:187)
          rgb[n+1]=G*tex[idx+1]*(1-fog)+fog*(dusk?177:201)
          rgb[n+2]=B*tex[idx+2]*(1-fog)+fog*(dusk?146:215)
          if(snowCover>0){
            const glow=(.674+.279*Ao)*(.874+.126*tex[idx+2]/255)
            rgb[n]=rgb[n]*(1-snowCover)+snowCover*232*glow
            rgb[n+1]=rgb[n+1]*(1-snowCover)+snowCover*242*glow
            rgb[n+2]=rgb[n+2]*(1-snowCover)+snowCover*255*glow
          }
        }
      }
    }
    for(const mesh of visible){
      const data=mesh.data,bytes=new Uint8Array(data.buffer)
      for(let i=0;i<data.length;i+=21){
        point(A,data,i);point(B1,data,i+7);point(C,data,i+14)
        const z=Math.max(A[2],B1[2],C[2])
        if(z<near)continue
        const K=i*4+20
        mat=bytes[K+3];tree=mat===M.foliage||mat===M.needles||mat===M.willow
        const nx=(bytes[K+4]-127)/126,ny=(bytes[K+5]-127)/126,nz=(bytes[K+6]-127)/126
        const dot=Math.max(0,nx*sun[0]+ny*sun[1]+nz*sun[2])
        Ao=bytes[K+7]/224
        R=bytes[K]/255*Ao*Math.sqrt(.38+(dusk?1.68:1.07)*dot)
        G=bytes[K+1]/255*Ao*Math.sqrt((dusk?.222:.368)+(dusk?.798:.886)*dot)
        B=bytes[K+2]/255*Ao*Math.sqrt(.414+(dusk?.338:.672)*dot)
        if(mat>=M.apron&&mat<M.karst||mat>=M.twin&&mat<M.twin+5)mat=M.marble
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
