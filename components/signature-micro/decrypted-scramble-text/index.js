export function mount(root){
  root.innerHTML='<article><small>CONNECTION STATUS</small><h2 aria-label="SIGNAL LOCKED"><span aria-hidden="true">SIGNAL LOCKED</span></h2><footer><button aria-pressed="true">逐位揭示</button><button aria-pressed="false">中心扩散</button><button>重新解密 ↻</button></footer></article>'
  const output=root.querySelector('h2 span'),value=output.textContent,buttons=root.querySelectorAll('footer button')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let center=false,frame
  function play(){
    cancelAnimationFrame(frame)
    const start=performance.now(),glyphs='01:#%*+=/<>'
    function paint(now){
      const tick=Math.floor((now-start)/38)
      output.textContent=Array.from(value,(ch,i)=>{
        const order=center?Math.abs(i-(value.length-1)/2)*2:i
        return ch===' '||tick>=order+3||reduce.matches?ch:glyphs[(i*7+tick*3)%glyphs.length]
      }).join('')
      if(!reduce.matches&&tick<value.length+3)frame=requestAnimationFrame(paint)
    }
    paint(start)
  }
  buttons.forEach((button,i)=>button.onclick=()=>{if(i<2){center=i===1;buttons[0].setAttribute('aria-pressed',!center);buttons[1].setAttribute('aria-pressed',center)}play()})
  output.parentElement.onpointerenter=play
}
