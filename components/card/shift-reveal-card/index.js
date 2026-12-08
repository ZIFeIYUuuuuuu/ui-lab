export function mount(root){
root.innerHTML='<article><button class="cover" aria-expanded="false"><small>FIELD NOTES　/　VOL. 03</small><strong>静物档案</strong><span>Studio collection　↗</span></button><section inert><p>纸张、光影与建筑表面的十二则观察。</p><button class="save">加入书签</button></section></article>';
const article=root.querySelector('article'),cover=root.querySelector('.cover'),details=root.querySelector('section'),save=root.querySelector('.save');
function reveal(open){article.classList.toggle('open',open);cover.setAttribute('aria-expanded',open);details.inert=!open}
let pinned=false;
cover.onclick=()=>{pinned=!pinned;reveal(pinned)};
article.onpointerenter=e=>{if(e.pointerType==='mouse')reveal(true)};
article.onpointerleave=()=>{pinned=false;reveal(false)};
save.onclick=()=>{save.textContent=save.textContent==='加入书签'?'移除书签':'加入书签'};
}
