export function mount(root){
 const releases=[['2.8','12.08','新功能','多人批注','在同一张画布上讨论和回复。'],['2.7','11.24','优化','更快的预览','切换画板时保留上一帧预览。'],['2.6','11.10','修复','离线同步','恢复连接后继续上传草稿。']];
 root.innerHTML='<header><h2>版本动态</h2><nav aria-label="更新类型"></nav></header>'+releases.map(([v,date,type,title,desc])=>`<article data-type="${type}"><time><b>v${v}</b>${date}</time><div class="line"><div class="item"><span>${type}</span><strong>${title}</strong><p>${desc}</p></div></div></article>`).join('');
 for(const label of ['全部',...releases.map(row=>row[2])]){const button=document.createElement('button');button.textContent=label;button.setAttribute('aria-pressed',label==='全部');root.querySelector('nav').append(button);button.onclick=()=>{for(const b of root.querySelectorAll('button'))b.setAttribute('aria-pressed',b===button);for(const row of root.querySelectorAll('article'))row.hidden=label!=='全部'&&row.dataset.type!==label}}
}
