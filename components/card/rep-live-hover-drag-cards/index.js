const wall = document.querySelector('main')
let layer = 0
const layout = [
  [25,20,6,144,224], [60,45,12,96,192], [40,20,-6,208,320],
  [40,50,8,192,288], [65,20,18,160,256], [55,35,-3,96,192]
]
layout.forEach(([left,top,angle,small,large], index) => {
  const photo = new Image()
  photo.src = './assets/' + index + '.jpg'
  photo.alt = 'Astro photo ' + (index + 1)
  photo.draggable = false
  photo.style.cssText = `left:${left}%;top:${top}%;rotate:${angle}deg;--small:${small}px;--large:${large}px`
  wall.append(photo)
  let x = 0, y = 0
  photo.onpointerdown = e => {
    photo.setPointerCapture(e.pointerId)
    photo.style.zIndex = ++layer
    const startX = e.clientX - x, startY = e.clientY - y
    photo.onpointermove = event => {
      if (!photo.hasPointerCapture(event.pointerId)) return
      x = event.clientX - startX
      y = event.clientY - startY
      photo.style.translate = x + 'px ' + y + 'px'
    }
  }
  photo.onlostpointercapture = () => {
    photo.onpointermove = null
    const rect = photo.getBoundingClientRect()
    x += Math.max(0, 40 - rect.right) - Math.max(0, rect.left + 40 - innerWidth)
    y += Math.max(0, 40 - rect.bottom) - Math.max(0, rect.top + 40 - innerHeight)
    photo.style.translate = x + 'px ' + y + 'px'
  }
})
