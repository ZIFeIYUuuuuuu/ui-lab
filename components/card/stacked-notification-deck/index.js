export function mount(root){
 const messages=[['↗','#50789d','隔空投送','林森分享了「海岸.dng」','现在'],['♫','#c16a80','音乐','夜航歌单已下载','2 分钟前'],['✓','#708961','提醒事项','整理今天的取景照片','8 分钟前']];
 root.innerHTML='<header><h2>通知中心</h2><button class="toggle"></button></header><div class="deck"></div>';
 const toggle=root.querySelector('.toggle'),deck=root.querySelector('.deck');
 const cards=messages.map(([icon,color,title,body,time],i)=>{const el=document.createElement(i===0?'button':'div');el.className='notice';el.style.setProperty('--i',i);el.style.setProperty('--color',color);el.innerHTML=`<span class="icon" aria-hidden="true">${icon}</span><span><b>${title}</b><em>${body}</em></span><small>${time}</small>`;deck.append(el);return el});
 function setOpen(open){root.classList.toggle('open',open);toggle.textContent=open?'收起':'3 条通知';toggle.setAttribute('aria-expanded',open);cards[0].setAttribute('aria-expanded',open);cards.slice(1).forEach(el=>el.inert=!open)}
 toggle.onclick=cards[0].onclick=()=>setOpen(!root.classList.contains('open'));setOpen(false)
}
