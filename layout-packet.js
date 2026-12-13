// A reversible transform for decimal coordinates in the full-scene packet.
// Public plan.json stays plain JSON. Untouched tokens, including names,
// credits, signs of zero, and all nonstandard numbers, remain verbatim.
export function layoutText(data){
  const header=new DataView(data.buffer,data.byteOffset,data.byteLength)
  let end=16
  const lanes=[]
  for(let i=0;i<3;i++){
    const count=header.getUint32(i*4,true)
    lanes.push({offset:end,count,used:0,previous:0})
    end+=count*4
    if(end>data.byteLength)throw Error('底图坐标不完整')
  }
  const count=header.getUint32(12,true)
  if(count>4000000||count<data.length-end)throw Error('底图尺寸异常')
  const text=new Uint8Array(count)
  let to=0
  for(let i=end;i<data.length;i++){
    const token=data[i]
    if(token>3||!token){text[to++]=token;continue}
    const digits=token-1,stream=lanes[digits],n=stream.count
    if(stream.used===n)throw Error('底图坐标超出范围')
    const at=stream.offset+stream.used++
    const v=data[at]|data[at+n]<<8|data[at+2*n]<<16|data[at+3*n]<<24
    let value=(v>>>1)^-(v&1)
    if(!digits)value=stream.previous=(stream.previous+value)|0
    if(value<0){text[to++]=45;value=-value}
    // Build the ASCII token directly without per-coordinate strings,
    // retaining all decimal places including zeros after the point.
    const first=to
    for(let j=0;value||j<=digits;j++){
      if(digits&&j===digits)text[to++]=46
      text[to++]=48+value%10
      value=Math.floor(value/10)
    }
    for(let a=first,b=to-1;a<b;a++,b--){
      const t=text[a];text[a]=text[b];text[b]=t
    }
  }
  if(to!==count||lanes.some(a=>a.count!==a.used))throw Error('底图坐标数量不符')
  return new TextDecoder('utf-8',{fatal:true}).decode(text)
}
