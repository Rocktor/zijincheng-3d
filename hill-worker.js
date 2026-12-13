// One request per worker. Transfer the exact word stream without
// round-tripping packed tint, normal or AO through JSON.
import {prepareSurface} from './hill-source.js'
self.onmessage=e=>{
  if(e.data!==2&&e.data!==3)return
  const s=prepareSurface(e.data)
  s.tag='@hill-build-id@'
  self.postMessage(s,[s.data.buffer])
  self.close()
}
