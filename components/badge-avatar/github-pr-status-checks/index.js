customElements.define('github-pr-status-checks', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<header><strong>Pull request checks</strong><small>main ← feature</small></header><details open><summary><b aria-live="polite"></b></summary><section></section></details><footer><button class="retry">↻ 重跑检查</button><button class="merge">合并请求</button></footer>`;
    const names = ['Typecheck','Unit Tests','Build','Preview'];
    const merge = this.querySelector('.merge');
    const retry = this.querySelector('.retry');
    const render = done => {
      this.querySelector('b').textContent = done === 4 ? '4 项检查全部通过' : (4-done)+' 项运行中';
      this.querySelector('section').innerHTML = names.map((name,i)=>`<div><i class="${i<done?'pass':'spin'}">${i<done?'✓':''}</i>${name}<small>${i<done?'Passed':'Running'}</small></div>`).join('');
      merge.disabled = retry.disabled = done < 4;
    };
    render(4);
    retry.onclick = () => {
      let done = 0;
      render(done);
      this.timer = setInterval(()=>{render(++done); if(done===4) clearInterval(this.timer)},520);
    };
    merge.onclick = () => {merge.textContent='已合并'; merge.disabled=retry.disabled=true};
  }
  disconnectedCallback(){clearInterval(this.timer)}
});
