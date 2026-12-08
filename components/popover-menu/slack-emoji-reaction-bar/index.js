const params = new URLSearchParams(location.search);
document.body.classList.toggle('compact',params.has('embed') || params.get('preview')==='card');
const bar=document.querySelector('#bar'),more=document.querySelector('#more'),chips=document.querySelector('#chips');
const base={'👍':2},mine=new Set();
function toggle(icon){
 if(mine.has(icon))mine.delete(icon);else mine.add(icon);
 draw(icon);more.hidden=true;
}
function button(text,click){const b=document.createElement('button');b.textContent=text;b.onclick=click;return b}
function draw(changed){
 const focused=document.activeElement.dataset.icon;
 chips.replaceChildren();
 for(const icon of new Set([...Object.keys(base),...mine])){
 const b=button(icon+' '+((base[icon]||0)+Number(mine.has(icon))),()=>toggle(icon));b.dataset.icon=icon;b.setAttribute('aria-pressed',mine.has(icon));chips.append(b);if(icon===changed)b.className='pop';if(icon===focused)b.focus();
 }
 if(focused && document.activeElement===document.body)bar.firstChild.focus();
}
for(const icon of ['👍','🔥','✨','👀'])bar.append(button(icon,()=>toggle(icon)));
const extra=button('＋',()=>{more.hidden=!more.hidden;extra.setAttribute('aria-expanded',!more.hidden);if(!more.hidden)more.firstChild.focus()});extra.ariaLabel='更多表情';bar.append(extra);
for(const icon of ['🎉','❤️','🚀','🙌'])more.append(button(icon,()=>{toggle(icon);extra.setAttribute('aria-expanded','false');extra.focus()}));
document.onkeydown=e=>{if(e.key==='Escape'&&!more.hidden){more.hidden=true;extra.setAttribute('aria-expanded','false');extra.focus()}};
draw();
