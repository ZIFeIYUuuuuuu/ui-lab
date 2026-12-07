customElements.define('ai-prompt-composer', class extends HTMLElement {
  connectedCallback() {
    if (this.firstChild) return;
    this.innerHTML = `<output aria-live="polite"></output><div class="compose"><div class="chips"></div><textarea rows="1" aria-label="消息" placeholder="想讨论什么？"></textarea><div class="actions"><button title="添加附件" aria-label="添加附件">＋</button><input type="file" multiple hidden><select aria-label="对话模式"><option>标准模式</option><option>深入思考</option></select><button class="send" aria-label="发送消息" title="发送 · ⌘Enter">↑</button></div></div>`;
    const [attach,send] = this.querySelectorAll('button');
    const files = this.querySelector('input');
    const draft = this.querySelector('textarea');
    const chips = this.querySelector('.chips');
    const attachments = new Map();
    const update = () => {
      draft.style.height = 'auto';
      draft.style.height = draft.scrollHeight + 'px';
      send.disabled = !draft.value.trim() && !attachments.size;
    };
    attach.onclick = () => files.click();
    files.onchange = () => {
      for (const file of files.files) {
        const chip = document.createElement('button');
        attachments.set(chip,file);
        chip.textContent = file.name + ' ×';
        chip.setAttribute('aria-label','移除 ' + file.name);
        chip.onclick = () => { attachments.delete(chip); chip.remove(); update(); draft.focus(); };
        chips.append(chip);
      }
      files.value = '';
      update();
    };
    draft.oninput = update;
    draft.onkeydown = event => {
      if (!event.isComposing && (event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        send.click();
      }
    };
    send.onclick = () => {
      const detail = {text:draft.value.trim(),files:[...attachments.values()],mode:this.querySelector('select').value};
      if (!this.dispatchEvent(new CustomEvent('prompt-submit',{bubbles:true,cancelable:true,detail}))) return;
      this.querySelector('output').textContent = '已提交 · ' + (detail.text || detail.files[0].name);
      draft.value = '';
      attachments.clear();
      chips.replaceChildren();
      update();
      draft.focus();
    };
    update();
  }
});
