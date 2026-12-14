// One cue for both renderers. A fast preview and the main view share it.
export function welcome(walk){
 const cue=document.getElementById('welcome')
 if(!cue||cue.dataset.ready)return
 cue.dataset.ready=1
 const key='zijincheng.instruction'
 function first(){
   for(const name of ['localStorage','sessionStorage']){
     try{
       const box=window[name]
       if(box.getItem(key))return false
       box.setItem(key,'1')
       return true
     }catch{}
   }
   return true
 }
 const stop=new AbortController()
 const close=()=>{
   cue.hidden=true
   stop.abort()
 }
 const on=(event,fn)=>addEventListener(event,fn,{signal:stop.signal,capture:true,passive:true})
 for(const event of ['pointerdown','wheel','keydown','click'])on(event,e=>{
   // A press on the close button must not pick the object behind it.
   if(!cue.contains(e.target)||event==='click')close()
 })
 function show(){
   if(!cue.hidden||document.hidden)return
   if(!first())return close()
   const touch=matchMedia('(pointer:coarse)').matches
   cue.firstElementChild.textContent=walk?
     touch?'推摇杆行走 · 拖动环顾':'WASD 行走 · 拖动环顾':
     touch?'单指平移 · 双指缩放、旋转':'拖动平移 · 滚轮缩放 · 右键旋转'
   cue.hidden=false
   setTimeout(close,8000)
 }
 if(document.hidden)on('visibilitychange',show)
 else show()
}
