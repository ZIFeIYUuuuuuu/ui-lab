const query = new URLSearchParams(location.search)
document.documentElement.toggleAttribute('data-compact', query.get('embed') === '1' || query.get('preview') === 'card')
for(const link of document.querySelectorAll('nav a')){
  function move(event){
    const rect = link.getBoundingClientRect()
    link.style.setProperty('--edge', event.clientX < rect.left + rect.width/2 ? 'left':'right')
    link.classList.toggle('active',event.type === 'pointerenter')
  }
  link.onpointerenter = move
  link.onpointerleave = move
}
