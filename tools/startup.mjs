// The entry and stylesheet can each recover without reloading the document.
// The fallback on the last try uses the editable ES modules independently.
(() => {
  const later = fn => document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded',fn,{once:true}) : fn()
  const attempts = {runtime:0,styles:0}
  window.addEventListener('error', event => {
    const el = event.target, id = el && el.id
    if (id !== 'runtime' && id !== 'styles') return
    const count = ++attempts[id]
    if (count > 3) {
      later(() => {
        const retry = document.getElementById('retry')
        if (!document.body.classList.contains('loading') || !retry.hidden) return
        document.getElementById('progress').textContent = '连接中断，请在网络恢复后重试。'
        retry.hidden = false
        retry.onclick = () => location.reload()
      })
      return
    }
    if (id === 'runtime') later(() => {
      document.getElementById('progress').textContent = '正在重新连接宫城'
    })
    setTimeout(() => {
      const file = id === 'runtime' ? count === 3 ? 'app.js' : 'palace.js' : 'style.css'
      const path = './'+file+'?retry='+count
      if (id === 'runtime') {
        const next = document.createElement('script')
        next.id = id
        next.type = 'module'
        next.src = path
        el.replaceWith(next)
      } else el.href = path
    }, [0,330,980,1650][count])
  },true)
})()
