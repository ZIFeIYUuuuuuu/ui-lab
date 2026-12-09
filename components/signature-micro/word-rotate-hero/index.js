const query = new URLSearchParams(location.search)
document.documentElement.toggleAttribute('data-compact', query.get('embed') === '1' || query.get('preview') === 'card')
const words = ['设计师','工程师','产品团队','独立开发者']
const slot = document.querySelector('.slot')
const pause = document.querySelector('.pause')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let index = 0
let timer
function next(){
  const old = slot.lastElementChild
  slot.style.width = old.offsetWidth + 'px'
  const word = document.createElement('b')
  word.textContent = words[++index % words.length]
  slot.replaceChildren(word)
  slot.offsetWidth
  slot.style.width = word.offsetWidth + 'px'
  if (!motion.matches) {
    word.animate([{transform:'translateY(80%) rotateX(-35deg)',filter:'blur(5px)',opacity:0}, {transform:'none',filter:'blur(0)',opacity:1}],{duration:540,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
}
new ResizeObserver(()=>slot.style.width = slot.lastElementChild.offsetWidth+'px').observe(document.body)
function play(active){
  clearInterval(timer)
  timer = active ? setInterval(next,2800) : null
  pause.textContent = active ? '暂停' : '继续'
}
pause.onclick = ()=>play(!timer)
document.querySelector('.next').onclick = next
motion.onchange = ()=>play(!motion.matches)
play(!motion.matches)
