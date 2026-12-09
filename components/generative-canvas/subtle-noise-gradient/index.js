const query = new URLSearchParams(location.search)
document.documentElement.toggleAttribute('data-compact', query.get('embed') === '1' || query.get('preview') === 'card')
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const palettes = [
  ['#858f9f','#526879','#e7e4dc','#adb9c7'],
  ['#9a8983','#705e5e','#e9dbbe','#c1a498'],
  ['#302e41','#201f2d','#93879c','#5b566e']
]
const grain = document.createElement('canvas')
grain.width = grain.height = 128
const noise = grain.getContext('2d')
const pixels = noise.createImageData(128,128)
for(let i=0;i<pixels.data.length;i+=4){
  const value = Math.random() < .5 ? 0 : 255
  pixels.data.fill(value,i,i+3)
  pixels.data[i+3] = Math.random()*13
}
noise.putImageData(pixels,0,0)
const texture = ctx.createPattern(grain,'repeat')
let palette = 0
let phase = 0
let previous = 0
let frame
function draw(){
  const {width:w,height:h} = canvas
  ctx.fillStyle = palettes[palette][0]
  ctx.fillRect(0,0,w,h)
  for(let i=1;i<4;i++){
    const x = w*(.5+.43*Math.cos(phase+i*2))
    const y = h*(.5+.52*Math.sin(phase*.8+i*2))
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(-.35+i*.12)
    ctx.scale(w*.78,h*.94)
    const glow = ctx.createRadialGradient(0,0,0,0,0,1)
    glow.addColorStop(0,palettes[palette][i])
    glow.addColorStop(1,palettes[palette][i]+'00')
    ctx.fillStyle = glow
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  ctx.fillStyle = texture
  ctx.fillRect(0,0,w,h)
}
function tick(now){
  phase += previous ? Math.min(now-previous,80)*.00018 : 0
  previous = now
  draw()
  frame = requestAnimationFrame(tick)
}
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const pause = document.querySelector('.pause')
function play(active){
  cancelAnimationFrame(frame)
  previous = 0
  frame = active ? requestAnimationFrame(tick) : null
  pause.textContent = active ? '暂停':'继续'
}
const buttons = [...document.querySelectorAll('.palette')]
function select(index){
  palette = index
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
  draw()
}
buttons.forEach((button,i)=>button.onclick=()=>select(i))
new ResizeObserver(()=>{
  canvas.width = Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))
  canvas.height = Math.round(canvas.clientHeight*Math.min(devicePixelRatio,2))
  draw()
}).observe(canvas)
pause.onclick = ()=>play(!frame)
motion.onchange = ()=>play(!motion.matches)
select(0)
play(!motion.matches)
