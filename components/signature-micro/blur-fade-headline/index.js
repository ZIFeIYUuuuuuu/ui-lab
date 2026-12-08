const root = document.querySelector('main')
const button = root.querySelector('button')
const params = new URLSearchParams(location.search)
document.body.dataset.preview = params.get('preview') || (params.has('embed') ? 'embed' : 'full')
const pace = root.querySelector('select')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function replay() {
  root.querySelectorAll('h1 span').forEach((word, index) => {
    word.getAnimations().forEach(animation => animation.cancel())
    if (reduced.matches) return
    const duration = Number(pace.value)
    word.animate([{opacity:0, filter:'blur(10px)', transform:'translateY(10px)'}, {opacity:1, filter:'blur(0)', transform:'none'}], {duration, delay:index * duration * .22, easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'})
  })
}
button.onclick = pace.onchange = replay
reduced.addEventListener('change', replay)
replay()
