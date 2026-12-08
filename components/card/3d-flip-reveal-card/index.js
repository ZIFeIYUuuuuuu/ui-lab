const root = document.querySelector('main')
const button = root.querySelector('button')
const params = new URLSearchParams(location.search)
document.body.dataset.preview = params.get('preview') || (params.has('embed') ? 'embed' : 'full')
function flip() {
  const back = root.classList.toggle('on')
  root.querySelectorAll('article').forEach((face, index) => face.inert = index !== Number(back))
  button.setAttribute('aria-pressed', String(back))
}
button.onclick = flip
root.querySelector('section').onclick = event => {
  if (!event.target.closest('a')) flip()
}
