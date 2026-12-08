export function mount(root, teams = {Acme:['dashboard','design-system','storefront'],Personal:['portfolio','notes'],Labs:['prototype','playground']}) {
  let team = Object.keys(teams)[0], selected = team, project = teams[team][0]
  root.innerHTML = '<button class="trigger" aria-expanded="false"></button><section hidden><input aria-label="搜索团队或项目" placeholder="⌕　搜索团队或项目…"><div class="columns"><div><small>团队</small><nav></nav></div><div><small>项目</small><nav></nav></div></div></section>'
  const [trigger, panel, search] = [root.firstChild, root.querySelector('section'),root.querySelector('input')]
  const [left,right] = root.querySelectorAll('nav')
  function label(){trigger.textContent = '▲　 '+selected+'　 /　 '+project+'　⌄'}
  function close(){panel.hidden=true;trigger.setAttribute('aria-expanded','false')}
  function render(){
    const matches = value => value.toLowerCase().includes(search.value.trim().toLowerCase())
    const names = Object.keys(teams).filter(t=>matches(t)||teams[t].some(matches))
    if(!names.includes(team)) team=names[0]
    function fill(nav,items,onClick,active){
      nav.replaceChildren()
      for(const item of items){
        const b=document.createElement('button');b.textContent=item;b.classList.toggle('active',item===active);b.onclick=()=>onClick(item);nav.append(b)
      }
      if(!items.length) nav.textContent='无匹配结果'
    }
    fill(left,names,t=>{team=t;render();left.querySelector('.active')?.focus()},team)
    fill(right,(teams[team]||[]).filter(p=>matches(team)||matches(p)),p=>{project=p;selected=team;label();close();trigger.focus()},team===selected?project:null)
  }
  trigger.onclick=()=>{if(!panel.hidden)return close();panel.hidden=false;trigger.setAttribute('aria-expanded','true');search.value='';team=selected;render();search.focus()}
  root.onkeydown=e=>{
    if(panel.hidden)return
    if(e.key==='Escape'){close();trigger.focus();return}
    const items=[...panel.querySelectorAll('button')],index=items.indexOf(e.target)
    if(items.length && ['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();items[(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}
  }
  root.onfocusout=e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))close()}
  document.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close()})
  search.oninput=render;label()
}
