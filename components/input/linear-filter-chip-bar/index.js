customElements.define('linear-filter-chip-bar', class extends HTMLElement {
  connectedCallback(){
    const issues=[['修复搜索焦点','进行中',3,'界面'],['更新快捷键','进行中',3,'体验'],['整理图标资源','待处理',2,'界面'],['优化面板布局','待处理',3,'界面'],['调整菜单间距','进行中',1,'体验']];
    const fields=['状态','优先级','标签'], values=['进行中','中','界面'];
    const filters=new Map([[0,true],[1,true]]);
    this.innerHTML='<header><strong>◈　Issues</strong><small></small></header><nav></nav><aside popover></aside><section></section>';
    const nav=this.querySelector('nav'), menu=this.querySelector('aside');
    const render=()=>{
      nav.replaceChildren();
      for(const [i,positive] of filters){
        const chip=document.createElement('span');
        chip.innerHTML=`<label>${fields[i]}</label><button>${i===1?(positive?'高于':'不高于'):(positive?'是':'不是')}</button><label>${values[i]}</label><button aria-label="移除${fields[i]}">×</button>`;
        chip.children[1].onclick=()=>{filters.set(i,!positive);render();nav.children[[...filters.keys()].indexOf(i)].children[1].focus()};
        chip.lastChild.onclick=()=>{filters.delete(i);render()};
        nav.append(chip);
      }
      const add=document.createElement('button');add.textContent='+ 筛选';nav.append(add);add.disabled=filters.size===3;
      add.onclick=()=>{
        menu.replaceChildren();
        fields.forEach((field,i)=>{if(filters.has(i))return;const option=document.createElement('button');option.textContent=field+' · '+values[i];option.onclick=()=>{filters.set(i,true);menu.hidePopover();render()};menu.append(option)});
        menu.showPopover();const r=add.getBoundingClientRect();menu.style.left=Math.min(r.left,innerWidth-menu.offsetWidth-4)+'px';menu.style.top=Math.min(r.bottom+4,innerHeight-menu.offsetHeight-4)+'px';
      };
      const rows=issues.filter(row=>[...filters].every(([i,positive])=>(i===1?row[2]>2:row[i+1]===values[i])===positive));
      this.querySelector('small').textContent=rows.length+' 项事项';
      this.querySelector('section').innerHTML=rows.map(row=>`<article><small>UI-${124+issues.indexOf(row)}</small> ${row[0]} <em>${row[3]}</em></article>`).join('')||'<article>没有匹配的事项</article>';
    };render();
  }
});
