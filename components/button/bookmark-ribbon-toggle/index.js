customElements.define('bookmark-ribbon-toggle', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = '<button aria-pressed="false"><span class="mark" aria-hidden="true"><svg viewBox="0 0 24 30"><defs><clipPath id="ribbon"><path d="M4 2h16v25l-8-5-8 5z"/></clipPath></defs><path d="M4 2h16v25l-8-5-8 5z" fill="none" stroke="currentColor" stroke-width="2"/><rect width="24" height="30" clip-path="url(#ribbon)" fill="currentColor"/></svg><i>✦</i><i>✦</i><i>✦</i></span><span class="label">收藏</span><span class="count"><b>24</b><b>25</b></span></button>'
    const button = this.querySelector('button')
    button.onclick = () => {
      const saved = button.getAttribute('aria-pressed') !== 'true'
      button.setAttribute('aria-pressed', String(saved))
      this.querySelector('.label').textContent = saved ? '已收藏' : '收藏'
      this.querySelectorAll('b').forEach((n,i) => n.setAttribute('aria-hidden', String(i !== Number(saved))))
    }
    this.querySelector('b:last-child').setAttribute('aria-hidden','true')
  }
})
