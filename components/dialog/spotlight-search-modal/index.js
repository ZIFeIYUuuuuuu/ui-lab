const docs=[
 ['入门指南','安装与启动','安装组件后，引入共享样式并启动本地预览。'],
 ['入门指南','快速开始','从基础组件开始，使用键盘或鼠标体验交互。'],
 ['设计系统','主题配置','通过主题变量调整文字、背景和边框颜色。'],
 ['设计系统','键盘导航','使用方向键选择结果，按回车打开对应文档。']]
const root=document.querySelector('main')
root.innerHTML='<button class="launch">⌕　搜索文档</button><article hidden></article><dialog aria-label="搜索文档"><header><span>⌕</span><input aria-label="搜索关键词" placeholder="搜索文档…" autofocus><button class="close" aria-label="关闭">×</button></header><aside></aside><section></section><footer>↑↓ 选择　·　↵ 打开　·　Esc 关闭</footer></dialog>'
const dialog=root.querySelector('dialog'),input=root.querySelector('input'),list=root.querySelector('section'),recent=root.querySelector('aside')
let tags=JSON.parse(sessionStorage.getItem('spotlight.recent')||'["键盘","主题"]'),selected=0,items=[]
function openSearch(){dialog.showModal();input.focus();render()}
root.querySelector('.launch').onclick=openSearch
root.querySelector('.close').onclick=()=>dialog.close()
function highlight(el,value,q){
 if(!q){el.append(value);return}
 const parts=value.toLowerCase().split(q.toLowerCase())
 let offset=0
 for(const [i,part] of parts.entries()){
 if(i){const mark=document.createElement('mark');mark.textContent=value.slice(offset,offset+q.length);el.append(mark);offset+=q.length}
 el.append(value.slice(offset,offset+part.length));offset+=part.length
 }
}
function render(){
 const q=input.value.trim();recent.replaceChildren('最近搜索　')
 for(const t of tags){const chip=document.createElement('button');chip.textContent=t;chip.onclick=()=>{input.value=t;selected=0;render();input.focus()};recent.append(chip)}
 list.replaceChildren();items=[];let group=''
 for(const [section,title,body] of docs.filter(row=>row.slice(1).some(v=>v.toLowerCase().includes(q.toLowerCase())))){
 if(group!==section){const h=document.createElement('h3');h.textContent=group=section;list.append(h)}
 const btn=document.createElement('button'),label=document.createElement('strong'),desc=document.createElement('small')
 highlight(label,title,q);highlight(desc,body,q);btn.append(label,desc);list.append(btn)
 btn.classList.toggle('selected',items.length===selected);items.push(btn)
 btn.onclick=()=>{if(q){tags=[q,...tags.filter(t=>t!==q)].slice(0,3);sessionStorage.setItem('spotlight.recent',JSON.stringify(tags))}
 const article=root.querySelector('article');article.hidden=false;article.replaceChildren();const heading=document.createElement('h2');heading.textContent=title;article.append(heading,body);dialog.close()}
 }
 if(!items.length)list.textContent='没有找到匹配的文档'
}
input.oninput=()=>{selected=0;render()}
input.onkeydown=e=>{
 if(!items.length)return
 if(e.key==='Enter'){e.preventDefault();items[selected].click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault();items[selected].classList.remove('selected');selected=(selected+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;items[selected].classList.add('selected');items[selected].scrollIntoView({block:'nearest'})
}
const params=new URLSearchParams(location.search)
if(params.get('preview')==='card'||params.get('embed')==='1')openSearch()
