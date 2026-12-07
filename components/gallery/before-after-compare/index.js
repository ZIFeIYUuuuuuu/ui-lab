function pavilion(wire) {
  const floors = Array.from({length: 8}, (_, i) => {
    const y = 57 + i * 15;
    const shift = Math.sin(i * .55) * 12;
    return `<g transform="translate(${shift} ${y})" stroke="${wire ? '#787a76' : '#343536'}" stroke-width=".8">
      <path d="M115 19l122-38 116 27-120 39z" fill="${wire ? '#f1f0ea' : '#e1e0d9'}"/>
      <path d="M115 19l118 28v8L115 27z" fill="${wire ? '#ecebe5' : '#aaa9a3'}"/>
      <path d="M233 47l120-39v8L233 55z" fill="${wire ? '#f4f3ec' : '#393a3a'}"/></g>`;
  }).reverse().join('');
  return `<svg viewBox="0 0 480 226" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="480" height="226" fill="${wire ? '#efeee8' : '#bcbdb7'}"/>${Array.from({length:36}, (_,i)=>`<path d="M${i*24-320} 226l720-226" opacity=".17" stroke="#777"/>`).join('')}${floors}</svg>`;
}
class BeforeAfterCompare extends HTMLElement {
  connectedCallback() {
    this.innerHTML = pavilion(false) + pavilion(true) + '<span>线框草图</span><span>成稿渲染</span><i>‹ ›</i><input type="range" aria-label="线稿显示比例" min="0" max="100" step="1" value="50">';
    const range = this.querySelector('input');
    const update = () => {
      this.style.setProperty('--split', range.value + '%');
      const labels = this.querySelectorAll('span');
      labels[0].style.opacity = Math.min(1, Math.max(0,(range.value*this.clientWidth/100-65)/24));
      labels[1].style.opacity = Math.min(1, Math.max(0,((100-range.value)*this.clientWidth/100-65)/24));
    };
    range.oninput = update;
    range.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      range.valueAsNumber += e.key === 'ArrowRight' ? 5 : -5;
      update();
    };
    update();
  }
}
customElements.define('before-after-compare', BeforeAfterCompare);
