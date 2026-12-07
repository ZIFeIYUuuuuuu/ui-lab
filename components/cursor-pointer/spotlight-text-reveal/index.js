export function mount(root){
root.innerHTML="<small>OPTICAL STUDIES</small><h1>Penumbra</h1><aside aria-hidden=\"true\"><code>X 024　/　Y 048</code><strong>Penumbra</strong><code>PLATE　·　FIG 01</code></aside><button aria-pressed=\"false\">演示光束</button>";
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

const beam=root.querySelector('aside'),button=root.querySelector('button');
function move(x,y){beam.style.setProperty('--x',x+'%');beam.style.setProperty('--y',y+'%')}
root.onpointermove=e=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 const r=root.getBoundingClientRect();
 move(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height);
 beam.style.opacity=1;
};
root.onpointerleave=()=>beam.style.opacity=.42;
button.onclick=()=>{
 const active=button.getAttribute('aria-pressed')!=='true';
 button.setAttribute('aria-pressed',active);
 beam.classList.toggle('sweep',active);move(50,50);
 beam.style.opacity=active?1:.42;
};
}
