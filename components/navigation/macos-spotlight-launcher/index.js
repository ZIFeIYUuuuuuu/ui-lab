const entries = [
 ['Safari','应用程序','网页浏览器','safari 浏览器','➤','#168ff0'],
 ['备忘录','应用程序','记录与整理笔记','notes beiwanglu','▤','#dba923'],
 ['下载','文件夹','个人收藏中的文件夹','downloads xiazai','▾','#448ed1'],
 ['系统设置','应用程序','管理 Mac 偏好设置','settings xitongshezhi','⚙','#637087']
]
export function mount(root){
 root.innerHTML='<header><span aria-hidden="true">⚲</span><input aria-label="聚焦搜索" placeholder="聚焦搜索" autocomplete="off"></header><section><nav aria-label="搜索结果"></nav><article aria-live="polite"></article></section>'
 const input=root.querySelector('input'),nav=root.querySelector('nav'),detail=root.querySelector('article')
 let selected=0, rows=[]
 function render(){
  const query=input.value.trim().toLowerCase()
  const calc=query.match(/^(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)$/)
  rows=entries.filter(row=>{
   let pos=0
   for(const char of (row[0]+row[3]).toLowerCase())if(char===query[pos])pos++
   return pos===query.length
  })
  if(calc){const a=Number(calc[1]),b=Number(calc[3]);const result={'+':a+b,'-':a-b,'*':a*b,'/':a/b}[calc[2]]
   rows=[[Number.isFinite(result)?String(Number(result.toPrecision(12))):'未定义','计算器',query,'','=',' #e29438']]
  }
  nav.replaceChildren()
  rows.forEach(([name,type,, ,icon,color],i)=>{
   const btn=document.createElement('button')
   btn.innerHTML='<i></i><span></span><small></small>';btn.firstChild.textContent=icon;btn.firstChild.style.background=color;btn.children[1].textContent=name;btn.lastChild.textContent=type;btn.classList.toggle('on',selected===i);btn.onclick=()=>{selected=i;render();input.focus()};nav.append(btn)
  })
  const row=rows[selected]
  detail.innerHTML=row?'<i></i><strong></strong><small></small>':'没有匹配结果'
  if(row){detail.firstChild.textContent=row[4];detail.firstChild.style.background=row[5];detail.children[1].textContent=row[0];detail.lastChild.textContent=row[2]}
 }
 input.oninput=()=>{selected=0;render()}
 input.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)&&rows.length){e.preventDefault();selected=(selected+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;render()}}
 render()
}
