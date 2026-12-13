// Decode the lossless startup copy of the existing inscription meshes.
// No change in scale, winding, bezels, point count or stroke geometry.
export function unpack(data){
 const v=new DataView(data)
 const format=v.getUint32(0,true),walk=format===0x334b4e49,ear=walk||format===0x324b4e49
 if(!ear&&format!==0x314b4e49)throw Error('题字包格式不符')
 const H=v.getUint32(4,true),P=v.getUint32(8,true),T=v.getUint32(12,true),K=v.getUint32(16,true)
 const size=2*(H+P*2+T)
 if(size+20+K>=data.byteLength||size>8e6||H<3||T%3)throw Error('题字包长度异常')
 const b=new Uint8Array(data)
 let cursor=20
 function channel(N,delta=true,raw=false){
   const out=new Uint16Array(N)
   let last=0
   for(let i=0;i<N;i++){
     const n=b[cursor+i]|b[cursor+i+N]<<8
     const d=(n>>>1)^-(n&1)
     out[i]=raw?n:delta?(last+=d):d
   }
   cursor+=N*2
   return out
 }
 const meta=new Uint16Array(data,cursor,H);cursor+=2*H
 const X=channel(P),Y=channel(P),faces=ear?null:channel(T)
 // INK2 predicts triangle successors in contour order. Keep the old
 // INK1 reader as well. No runtime triangulation or curve reduction.
 const A=ear&&channel(T/3,false,walk),B=ear&&channel(T/3,false),C=ear&&channel(T/3,false)
 const next=ear&&new Uint16Array(P)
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
     for(let r=0;r<rings;r++){
       const count=copy()
       if(!(count>=3&&nodes+count<=P-i))throw Error('题字轮廓越界')
       if(ear){
         const last=nodes+count-1
         for(let k=nodes;k<last;k++)next[k]=k+1
         next[last]=nodes
       }
       nodes+=count
     }
     if(!(nodes<=P-i&&f<=T-t)||f%3)throw Error('题字索引越界')
     for(let k=0;k<nodes;k++){words[n++]=X[i];words[n++]=Y[i++]}
     if(ear){
       let p=0
       for(let k=t/3;k<(t+f)/3;k++){
         // INK3 gives a bounded walk along the current contour. Keep
         // the absolute escape and INK2 relative-index path separate.
         let a
         if(!walk)a=(p+A[k])&65535
         else if(A[k]>=24)a=A[k]-24
         else{
           a=p
           for(let steps=A[k];steps;steps--)a=next[a]
         }
         const b=(next[a]+B[k])&65535,c=(next[b]+C[k])&65535
         if(a>=nodes||b>=nodes||c>=nodes)throw Error('笔画节点越界')
         words[n++]=a;words[n++]=b;words[n++]=c
         p=next[a]=c
       }
     }else{words.set(faces.subarray(t,t+f),n);n+=f}
     t+=f
   }
 }
 if(i!==P||t!==T||h!==H||n!==words.length)throw Error('题字数据不完整')
 return {book,font:data.slice(cursor,cursor+K),distance:data.slice(cursor+K)}
}
