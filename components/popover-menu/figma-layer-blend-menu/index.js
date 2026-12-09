customElements.define('figma-layer-blend-menu',class extends HTMLElement{
  connectedCallback(){
    const modes=['Normal','Multiply','Screen','Overlay','Difference','Luminosity'];
    let selected='Multiply';
    this.innerHTML='<figure><div class="base"></div><div class="ink"></div><figcaption></figcaption></figure><section><strong>混合模式</strong><nav></nav></section>';
    const preview=mode=>{this.querySelector('.ink').style.mixBlendMode=mode.toLowerCase();this.querySelector('figcaption').textContent=mode};
    const nav=this.querySelector('nav');
    for(const mode of modes){
      const b=document.createElement('button');b.textContent=mode;
      b.setAttribute('aria-pressed',mode===selected);
      b.onmouseenter=b.onfocus=()=>preview(mode);
      b.onclick=()=>{selected=mode;for(const item of nav.children)item.setAttribute('aria-pressed',item===b);preview(mode)};
      nav.append(b);
    }
    nav.onmouseleave=nav.onfocusout=()=>preview(selected);
    preview(selected);
  }
});
