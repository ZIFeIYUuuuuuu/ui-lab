const nav = document.createElement('nav')
nav.id = 'demo'
for (const name of ['Twitter', 'LinkedIn', 'Facebook', 'Instagram']) {
  const link = document.createElement('a')
  link.href = '#'
  link.setAttribute('aria-label', name)
  const line = document.createElement('div')
  line.setAttribute('aria-hidden', 'true')
  for (const [index, letter] of [...name].entries()) {
    const span = document.createElement('span')
    span.style.transitionDelay = index * 25 + 'ms'
    span.textContent = letter
    line.append(span)
  }
  link.append(line, line.cloneNode(true))
  nav.append(link)
}
document.querySelector('#root').append(nav)
