customElements.define('floating-label-field', class extends HTMLElement {
  connectedCallback() {
    if (this.firstChild) return;
    this.innerHTML = '<div class="field"><label><input type="password" autocomplete="new-password" placeholder=" "><span>密码</span></label><button aria-label="清空密码" hidden>×</button><button aria-pressed="false">显示</button></div><small role="status"></small>';
    const input = this.querySelector('input');
    const [clear, reveal] = this.querySelectorAll('button');
    const hint = this.querySelector('small');
    hint.id = crypto.randomUUID();
    input.setAttribute('aria-describedby', hint.id);
    function update() {
      const length = input.value.length;
      hint.textContent = length >= 8 ? '✓ 密码长度符合要求' : length ? '还需 ' + (8 - length) + ' 个字符' : '至少输入 8 个字符';
      input.setCustomValidity(length && length < 8 ? hint.textContent : '');
      input.setAttribute('aria-invalid', String(!input.validity.valid));
      clear.hidden = !length;
    }
    input.oninput = update;
    clear.onclick = () => { input.value = ''; input.dispatchEvent(new Event('input', {bubbles:true})); input.focus(); };
    reveal.onclick = () => {
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      reveal.textContent = visible ? '隐藏' : '显示';
      reveal.setAttribute('aria-pressed', visible);
    };
    update();
  }
});
