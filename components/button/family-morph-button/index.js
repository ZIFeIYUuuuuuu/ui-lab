export function mount(root){
root.innerHTML='<article><button class="trigger" aria-label="展开外观菜单" aria-expanded="false">✦</button><section inert><small>工作区外观</small><div></div></section></article>';
const panel=root.querySelector('article'),trigger=root.querySelector('.trigger'),menu=root.querySelector('section');
function toggle(open){panel.classList.toggle('open',open);menu.inert=!open;trigger.textContent=open?'×':'✦';trigger.setAttribute('aria-expanded',open);trigger.setAttribute('aria-label',open?'关闭外观菜单':'展开外观菜单');if(!open)trigger.focus()}
trigger.onclick=()=>toggle(menu.inert);
root.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
for(const [label,color] of [['晨雾','#e7e8e4'],['暮灰','#a6a7aa'],['夜色','#45464b']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{root.style.background=color;toggle(false)};menu.querySelector('div').append(b)}
}
