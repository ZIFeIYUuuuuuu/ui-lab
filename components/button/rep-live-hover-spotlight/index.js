const button = document.querySelector('button')
button.onpointermove = event => {
  button.style.setProperty('--x', event.clientX - button.getBoundingClientRect().left + 'px')
}
button.onpointerleave = () => button.style.removeProperty('--x')
