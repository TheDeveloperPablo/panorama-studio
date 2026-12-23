document.addEventListener('click', event => {
  const button = event.target.closest('.project-play[data-film]')
  if (!button) return
  const url = new URL(button.dataset.film)
  const embed = url.hostname === 'www.youtube-nocookie.com'
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return
  if (embed ? !/^\/embed\/[a-zA-Z0-9_-]+$/.test(url.pathname) :
      !['media.shawellness.com','lagalianagolfresort.com','www.asiagardens.es'].includes(url.hostname) || !url.pathname.endsWith('.mp4')) return
  const dialog = document.createElement('dialog')
  dialog.className = 'project-film'
  dialog.setAttribute('aria-label', button.getAttribute('aria-label'))
  dialog.innerHTML = '<header><span></span><button type="button" autofocus>Close ×</button></header><a target="_blank" rel="noopener noreferrer">Open film ↗</a>'
  dialog.querySelector('span').textContent = 'Film by ' + button.dataset.credit
  const link = dialog.querySelector('a')
  link.href = embed ? 'https://www.youtube.com/watch?v=' + url.pathname.split('/').pop() : url.href
  const player = document.createElement(embed ? 'iframe' : 'video')
  if (embed) {
    player.title = dialog.getAttribute('aria-label')
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
    player.referrerPolicy = 'strict-origin-when-cross-origin'
    url.searchParams.set('autoplay','1')
  } else {
    player.controls = player.playsInline = player.autoplay = true
  }
  player.src = url.href
  link.before(player)
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  const scroll = window.smoothScrollInstance
  const previousLock = scroll?.scrollLocked
  if (scroll) {
    scroll.scrollLocked = true
    scroll.target = scroll.current
  }
  dialog.onclose = () => {
    dialog.remove()
    if (scroll) scroll.scrollLocked = previousLock
    button.focus({preventScroll:true})
  }
  document.body.append(dialog)
  dialog.showModal()
})
