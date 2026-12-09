const query = new URLSearchParams(location.search);
document.body.dataset.mode = query.get('preview') === 'card' ? 'card' : query.get('embed') === '1' ? 'embed' : 'default';
const finishes = [['#fff','#3c4751'],['#f4dfbb','#695842'],['#9daab6','#202933']];
document.querySelectorAll('button').forEach((button,i,buttons)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
  const heading=document.querySelector('h1');
  heading.style.setProperty('--light',finishes[i][0]);
  heading.style.setProperty('--dark',finishes[i][1]);
});
document.querySelector('input').oninput=e=>document.querySelector('h1').style.setProperty('--period',(9-e.target.value)+'s');
