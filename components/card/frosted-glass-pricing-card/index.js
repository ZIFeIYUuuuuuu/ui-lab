const query = new URLSearchParams(location.search);
document.body.dataset.mode = query.get('preview') === 'card' ? 'card' : query.get('embed') === '1' ? 'embed' : 'default';
document.querySelectorAll('button').forEach((button,i,buttons)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
  document.querySelectorAll('strong').forEach((price,j)=>{
    price.textContent=[[29,69],[290,690]][i][j];
    price.nextElementSibling.textContent=i?' / 年':' / 月';
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)price.parentNode.animate([{opacity:.25,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240});
  });
});
