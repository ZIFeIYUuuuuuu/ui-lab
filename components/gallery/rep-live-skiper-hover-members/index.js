const nav = document.querySelector('nav')
const label = document.querySelector('section')
const pointer = nav.querySelector('i')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let current
function select(button) {
  if (current === button) return
  current?.classList.remove('selected')
  current = button
  button?.classList.add('selected')
  const previous = label.lastElementChild
  const title = document.createElement('h1')
  if (button) title.style.color = 'var(--accent)'
  const name = button?.firstChild.alt ?? 'SKIPER-UI'
  for (const char of name) {
    const span = document.createElement('span')
    span.textContent = char
    title.append(span)
  }
  label.append(title)
  const direction = button ? 1 : -1
  for (const row of [previous, title]) {
    if (!row) continue
    const entering = row === title
    const animations = [...row.children].map((letter, index) => {
      const frames = [`translateY(${direction * (entering ? 100 : -100)}%)`, 'translateY(0)']
      return letter.animate({ transform: entering ? frames : frames.reverse() }, {
        duration: reduced.matches ? 0 : 540,
        delay: reduced.matches ? 0 : Math.abs(index - Math.floor(row.children.length / 2)) * 50,
        fill: 'both', easing: 'cubic-bezier(.16,1,.3,1)'
      }).finished
    })
    if (!entering) Promise.all(animations).then(() => row.remove())
  }
}
for (const [id, name] of [[1,'faffa'],[4,'kaint'],[5,'Att'],[2,'Bamb'],[6,'Sira'],[7,'Koka'],[3,'Pappi'],[8,'Sawad'],[9,'Khatam']]) {
  const button = document.createElement('button')
  const image = new Image()
  image.src = new URL(`./assets/img${id}.png`, import.meta.url).href
  image.alt = name
  button.append(image)
  nav.append(button)
  button.onpointerenter = button.onfocus = () => select(button)
}
nav.onpointermove = event => {
  const box = nav.getBoundingClientRect()
  pointer.style.translate = `${event.clientX - box.left}px ${event.clientY - box.top}px`
}
nav.onpointerleave = nav.onfocusout = () => select(null)
select(null)
