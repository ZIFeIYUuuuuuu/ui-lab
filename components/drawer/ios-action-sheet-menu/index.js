export function mount(root,params){
  root.innerHTML='<button class="open">文件操作 ···</button><dialog aria-label="文件操作"><div class="group"><small>设计规范.pdf</small><button>分享</button><button>复制链接</button><button>删除</button></div><button class="cancel">取消</button></dialog>'
  const trigger=root.querySelector('.open'),dialog=root.querySelector('dialog')
  function close(action){
    if(dialog.classList.contains('leaving'))return
    dialog.classList.add('leaving')
    dialog.addEventListener('animationend',()=>{dialog.close();dialog.classList.remove('leaving');trigger.focus();if(action)root.dispatchEvent(new CustomEvent('sheet-action',{detail:action,bubbles:true}))},{once:true})
  }
  trigger.onclick=()=>dialog.showModal()
  for(const button of dialog.querySelectorAll('button'))button.onclick=()=>close(button.textContent)
  dialog.oncancel=e=>{e.preventDefault();close()}
  dialog.onclick=e=>{if(e.target===dialog)close()}
  if(params.get('preview')==='card')dialog.showModal()
}
