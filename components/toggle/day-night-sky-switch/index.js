customElements.define('day-night-sky-switch', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<button role="switch" aria-label="夜间模式" aria-checked="false"><span class="stars" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✦</i></span><span class="cloud"></span><span class="orb"></span></button>'
    const control = this.querySelector('button')
    control.onclick = () => control.setAttribute('aria-checked', String(control.getAttribute('aria-checked') !== 'true'))
  }
})
