class TiltMetallicCard extends HTMLElement {
  connectedCallback() {
    const engraving = Array.from({ length: 34 }, (_, i) =>
      `<ellipse cx="115" cy="110" rx="78" ry="31" transform="rotate(${i * 5.3} 115 110)"/>`
    ).join('');
    this.innerHTML = `<article tabindex="0" aria-label="Atelier 会员卡"><svg viewBox="0 0 230 220" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-width="1">${engraving}</g></svg><small>ATELIER MEMBERSHIP</small><h2>Atelier.</h2><footer><span>永久会员</span><span>Nº 00148</span></footer></article>`;
    const plate = this.firstElementChild;
    const reset = () => {
      plate.style.transform = '';
      plate.style.removeProperty('--light');
    };
    this.onpointermove = event => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return reset();
      const rect = this.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      plate.style.transform = `rotateX(${(0.5-y)*12}deg) rotateY(${(x-0.5)*14}deg)`;
      plate.style.setProperty('--light', (x*70+y*15)+'%');
    };
    this.onpointerleave = this.onpointercancel = reset;
  }
}
customElements.define('tilt-metallic-card', TiltMetallicCard);
