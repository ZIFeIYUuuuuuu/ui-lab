export function mount(root){
root.innerHTML='<article><div class="sky" aria-hidden="true"></div><small>PERSEIDS　/　英仙座</small><strong>夜空观测站</strong><footer><button class="pause">暂停</button><label>密度 <input type="range" min="2" max="24" value="10"></label></footer></article>';
const sky=root.querySelector('.sky'),range=root.querySelector('input'),pause=root.querySelector('.pause'),motion=matchMedia('(prefers-reduced-motion: reduce)');
function populate(){sky.replaceChildren();for(let n=0;n<Number(range.value);n++){const star=document.createElement('i');star.style.left=Math.random()*150+'%';star.style.setProperty('--duration',3+Math.random()*5+'s');star.style.setProperty('--delay',-Math.random()*10+'s');sky.append(star)}}
function stop(paused){sky.classList.toggle('paused',paused);pause.textContent=paused?'继续':'暂停'}
range.oninput=populate;pause.onclick=()=>stop(!sky.classList.contains('paused'));motion.addEventListener('change',()=>stop(motion.matches));populate();stop(motion.matches);
}
