// Ledger of numeric columns in the same order as plan.json. Decimal
// places are carried by control characters that never occur raw in JSON.
// The build rejects any change even to the string representation.
export function packLayout(text){
  const lanes=[[],[],[]]
  let previous=0
  const body=text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[Ee][+-]?\d+)?/g,s=>{
    if(s[0]==='"'||s.length<3)return s
    const digits=s.split('.')[1]?.length||0
    if(digits>2)return s
    const value=Number(s.replace('.',''))
    if((value|0)!==value||(value/10**digits).toFixed(digits)!==s)return s
    let d=value
    if(!digits){d=(value-previous)|0;previous=value}
    lanes[digits].push((d<<1)^(d>>31))
    return String.fromCharCode(1+digits)
  })
  const header=Buffer.alloc(16),parts=[header]
  header.writeUInt32LE(Buffer.byteLength(text),12)
  for(const [i,lane] of lanes.entries()){
    header.writeUInt32LE(lane.length,i*4)
    for(let b=0;b<32;b+=8)parts.push(Buffer.from(lane.map(v=>v>>>b)))
  }
  return Buffer.concat([...parts,Buffer.from(body)])
}
