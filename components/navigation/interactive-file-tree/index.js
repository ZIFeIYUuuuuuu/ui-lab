export function mount(root) {
  root.innerHTML = '<div class="bar">⌘　ui-lab / workbench</div><div class="explorer"><div class="tree" role="tree" aria-label="源码目录"></div><div class="path"><small>当前路径</small><output></output></div></div>'
  const tree = root.querySelector('.tree')
  function select(button) {
    tree.querySelectorAll('button').forEach(node => {node.tabIndex=-1;node.setAttribute('aria-selected','false')})
    button.tabIndex=0
    button.setAttribute('aria-selected','true')
    root.querySelector('output').textContent=button.dataset.path
  }
  function build(parent,entries,path) {
    for (const [name,children] of Object.entries(entries)) {
      const button=document.createElement('button')
      button.setAttribute('role','treeitem')
      button.dataset.path=path+name
      parent.append(button)
      let group
      if (children) {
        group=document.createElement('div')
        group.className='group'
        group.setAttribute('role','group')
        const inner=document.createElement('div')
        group.append(inner)
        parent.append(group)
        build(inner,children,path+name+'/')
      }
      function expand(open) {
        group.classList.toggle('closed',!open)
        group.inert=!open
        button.setAttribute('aria-expanded',String(open))
        button.textContent=(open?'⌄　':'›　')+name+'/'
      }
      if (children) expand(name==='src')
      else button.textContent='·　'+name
      button.onclick=()=>{select(button);if(group)expand(group.inert)}
      button.onkeydown=e=>{
        if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
        e.preventDefault()
        const visible=[...tree.querySelectorAll('button')].filter(node=>!node.closest('[inert]'))
        let target
        if(e.key==='ArrowRight' && group){if(group.inert)expand(true);else target=group.querySelector('button')}
        if(e.key==='ArrowLeft'){if(group&&!group.inert)expand(false);else target=button.closest('.group')?.previousElementSibling}
        if(e.key==='ArrowDown')target=visible[visible.indexOf(button)+1]
        if(e.key==='ArrowUp')target=visible[visible.indexOf(button)-1]
        if(target){select(target);target.focus()}
      }
    }
  }
  build(tree,{src:{'sound-scene':{'scene.js':null,'board.css':null},'main.jsx':null,'desktop.css':null,'ThemeEditor.jsx':null},'index.html':null},'workbench/')
  select([...tree.querySelectorAll('button')].find(node=>node.dataset.path.endsWith('main.jsx')))
}
