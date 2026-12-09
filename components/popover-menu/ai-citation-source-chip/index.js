const sources = [
  ['developer.mozilla.org','MDN','键盘可访问性','所有可点击的操作都应支持键盘。'],
  ['w3.org','W3C','Focus Visible','键盘用户需要看到当前焦点的位置。'],
  ['web.dev','web.dev','Animations and performance','优先使用 transform 和 opacity 制作动画。']
];
export function mount(root) {
  root.classList.add('ai-widget','citation');
  const chip = n => `<button aria-label="查看来源 ${n}" aria-expanded="false">[${n}]</button>`;
  root.innerHTML = `<p>为键盘用户保留完整的操作路径${chip(1)}，并让每一步的焦点都清晰可见${chip(2)}。添加过渡时，可优先使用透明度与位移${chip(3)}。</p><aside hidden></aside>`;
  const card = root.querySelector('aside');
  let timer, active;
  function hide() {
    card.hidden = true;
    active?.setAttribute('aria-expanded','false');
    active = null;
  }
  function place() {
    if (!active) return;
    const box = active.getBoundingClientRect();
    card.style.left = Math.max(8, Math.min(box.left, innerWidth-card.offsetWidth-8))+'px';
    card.style.top = Math.max(6, Math.min(innerHeight-card.offsetHeight-6, box.top>card.offsetHeight+8 ? box.top-card.offsetHeight-5 : box.bottom+5))+'px';
  }
  function delay(){clearTimeout(timer);timer=setTimeout(hide,180)}
  root.querySelectorAll('button').forEach((button,i)=>{
    function show(){
      clearTimeout(timer);hide();active=button;
      const [domain,brand,title,excerpt]=sources[i];
      card.innerHTML=`<small><strong>${brand.slice(0,1)}</strong>${domain}</small><b>${title}</b><span>${excerpt}</span>`;
      card.hidden=false;button.setAttribute('aria-expanded','true');place();
    }
    button.onpointerenter=button.onfocus=button.onclick=show;
    button.onpointerleave=delay;
    button.onblur=()=>{if(!card.matches(":hover"))delay()};
  });
  card.onpointerenter=()=>clearTimeout(timer);
  card.onpointerleave=delay;
  document.addEventListener('pointerdown', e=>{if(!root.contains(e.target)||e.target.tagName==='P')hide()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  window.addEventListener('resize',place);
  window.addEventListener('scroll',place,true);
}
