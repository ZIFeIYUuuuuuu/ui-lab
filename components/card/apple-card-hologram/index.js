export function mount(root) {
  root.innerHTML = `<div class="titanium"><div class="plate"><b>Card</b><svg aria-hidden="true" viewBox="0 0 44 34"><rect x="1" y="1" width="42" height="32" rx="6"/><path d="M1 11h10l6-6V1m26 10H32l-5-6V1M1 23h10l6 6v4m26-10H32l-5 6v4M11 11v12m21-12v12M1 17h10m21 0h11"/></svg><span>Alex Chen</span></div></div><div class="finishes"><button aria-pressed="true">钛金白</button><button aria-pressed="false">深空黑</button></div>`
  const frame = root.querySelector('.titanium')
  const plate = frame.firstElementChild
  frame.onpointermove = event => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = frame.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - .5
    const y = (event.clientY - rect.top) / rect.height - .5
    plate.style.transform = `perspective(750px) rotateX(${-y*10}deg) rotateY(${x*12}deg)`
    plate.style.backgroundPosition = `${50+x*90}% center`
  }
  frame.onpointerleave = frame.onpointercancel = () => plate.removeAttribute('style')
  const finishes = root.querySelectorAll('.finishes button')
  finishes.forEach((button,index) => button.onclick = () => {
    plate.classList.toggle('graphite',index === 1)
    finishes.forEach(item => item.setAttribute('aria-pressed',item === button))
  })
}
