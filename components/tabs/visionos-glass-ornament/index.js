const views=[['◉','空间','沉浸环境','暮色山谷'],['♧','收藏','个人收藏','林间微光'],['◷','最近','最近浏览','海岸晨雾']]
export function mount(root){
 root.innerHTML='<nav aria-label="视图"><i></i></nav><article aria-live="polite"><small></small><h1></h1><p></p></article>'
 const nav=root.firstChild,article=root.lastChild
 function select(i){
  const [,label,group,title]=views[i]
  nav.style.setProperty('--index',i);root.dataset.view=i
  article.children[0].textContent=group;article.children[1].textContent=title;article.children[2].textContent=label
  Array.from(nav.querySelectorAll('button')).forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 }
 views.forEach(([icon,label],i)=>{const b=document.createElement('button');b.textContent=icon;b.setAttribute('aria-label',label);b.title=label;b.onclick=()=>select(i);nav.append(b)})
 select(0)
}
