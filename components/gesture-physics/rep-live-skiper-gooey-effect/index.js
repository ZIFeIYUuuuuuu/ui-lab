for (const shape of document.querySelectorAll('button')) {
  let x = 0, y = 0, startX, startY
  function move(dx, dy) {
    const box = shape.getBoundingClientRect()
    x += Math.max(-box.left, Math.min(innerWidth - box.right, dx))
    y += Math.max(-box.top, Math.min(innerHeight - box.bottom, dy))
    shape.style.transform = `translate(${x}px, ${y}px)`
  }
  shape.onpointerdown = event => {
    shape.setPointerCapture(event.pointerId)
    startX = event.clientX - x
    startY = event.clientY - y
  }
  shape.onpointermove = event => {
    if (shape.hasPointerCapture(event.pointerId)) move(event.clientX - startX - x, event.clientY - startY - y)
  }
  shape.onkeydown = event => {
    const delta = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key]
    if (delta) move(...delta)
  }
  window.addEventListener('resize', () => move(0, 0))
}
