// Decode the lossless startup copy of the existing inscription meshes.
// No change in scale, winding, bezels, point count or stroke geometry.
export function unpack(data){
 const v=new DataView(data)
 if(v.getUint32(0,true)!==0x314b4e49)throw Error('题字包格式不符')
 const H=v.getUint32(4,true),P=v.getUint32(8,true),T=v.getUint32(12,true),K=v.getUint32(16,true)
 const size=2*(H+P*2+T)
 if(size+20+K>=data.byteLength||size>8e6||H<3)throw Error('题字包长度异常')
 const b=new Uint8Array(data)
 let cursor=20
 function channel(N){
   const out=new Uint16Array(N)
   let last=0
   for(let i=0;i<N;i++){
     const n=b[cursor+i]|b[cursor+i+N]<<8
     last+=(n>>>1)^-(n&1);out[i]=last
   }
   cursor+=N*2
   return out
 }
 const meta=new Uint16Array(data,cursor,H);cursor+=2*H
 const X=channel(P),Y=channel(P),faces=channel(T)
 const book=new ArrayBuffer(size),words=new Uint16Array(book)
 let h=0,i=0,t=0,n=0
 const copy=()=>words[n++]=meta[h++]
 if(copy()!==0x4a5a||copy()!==1)throw Error('缺少题字')
 const total=copy()
 for(let a=0;a<total;a++){
   copy()
   const count=copy()
   for(let j=0;j<count;j++){
     const rings=copy(),f=copy()
     let nodes=0
     for(let r=0;r<rings;r++)nodes+=copy()
     if(!(nodes>=0&&nodes<=P-i&&f<=T-t))throw Error('题字索引越界')
     while(nodes--){words[n++]=X[i];words[n++]=Y[i++]}
     words.set(faces.subarray(t,t+f),n);n+=f;t+=f
   }
 }
 if(i!==P||t!==T||h!==H||n!==words.length)throw Error('题字数据不完整')
 return {book,font:data.slice(cursor,cursor+K),distance:data.slice(cursor+K)}
}
