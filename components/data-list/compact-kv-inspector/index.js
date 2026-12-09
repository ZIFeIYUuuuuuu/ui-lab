export function mount(root){
  root.classList.add('control','inspector')
  root.innerHTML='<header><h2>矩形属性</h2><button class="reset">↺ 复位</button></header><section><div class="stage"><div class="shape"></div></div><div class="fields"></div></section>'
  const shape=root.querySelector('.shape'), resets=[]
  for(const [icon,name,prop,initial,min,max] of [['W','宽度','width',82,1,140],['H','高度','height',62,1,120],['R','圆角','borderRadius',12,0,70],['%','不透明度','opacity',100,0,100]]){
    const row=document.createElement('div')
    row.innerHTML='<button></button><input type="number">'
    const handle=row.firstElementChild,input=row.lastElementChild
    handle.textContent=icon
    handle.setAttribute('aria-label','拖动调节'+name)
    input.setAttribute('aria-label',name)
    input.min=min;input.max=max
    let value,origin,start
    function apply(n){
      value=Math.min(max,Math.max(min,Math.round(n)))
      input.value=value
      shape.style[prop]=prop==='opacity'?value/100:value+'px'
    }
    resets.push(()=>apply(initial));apply(initial)
    handle.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return
      handle.setPointerCapture(e.pointerId);start=e.clientX;origin=value
    }
    handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))apply(origin+e.clientX-start)}
    handle.ondblclick=()=>{input.focus();input.select()}
    input.ondblclick=()=>input.select()
    input.oninput=()=>{if(input.value!=='' && input.validity.valid)apply(input.valueAsNumber)}
    input.onchange=input.onblur=()=>apply(Number.isFinite(input.valueAsNumber)?input.valueAsNumber:value)
    input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
    root.querySelector('.fields').append(row)
  }
  root.querySelector('.reset').onclick=()=>resets.forEach(reset=>reset())
}
