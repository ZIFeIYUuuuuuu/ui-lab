const defaults = ['Design system','Typography','Motion','Accessibility','Interaction','Research'];
customElements.define('searchable-multi-combobox', class extends HTMLElement {
  connectedCallback() {
    if (this.firstChild) return;
    this.innerHTML = `<div class="selection"></div><div class="search"><input role="combobox" aria-label="搜索项目标签" aria-autocomplete="list" placeholder="搜索标签…"><button aria-label="清空所有标签">清空</button></div><div role="listbox" aria-label="项目标签" aria-multiselectable="true" hidden></div>`;
    const input = this.querySelector('input');
    const list = this.querySelector('[role=listbox]');
    const chips = this.querySelector('.selection');
    const selected = new Set();
    let active = -1;
    list.id = crypto.randomUUID();
    input.setAttribute('aria-controls', list.id);
    const close = () => {
      list.hidden = true;
      input.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
    };
    const toggle = value => {
      if (selected.has(value)) selected.delete(value); else selected.add(value);
      refresh();
    };
    const refresh = () => {
      chips.replaceChildren();
      for (const value of selected) {
        const chip = document.createElement('button');
        chip.textContent = value + ' ×';
        chip.onclick = () => {toggle(value); input.focus();};
        chips.append(chip);
      }
      this.dispatchEvent(new CustomEvent('selection-change',{bubbles:true,detail:[...selected]}));
      if (!list.hidden) open();
    };
    const open = () => {
      list.replaceChildren();
      const query = input.value.trim().toLowerCase();
      for (const value of this.options || defaults) {
        let i = 0;
        for (const char of value.toLowerCase()) if (char === query[i]) i++;
        if (i !== query.length) continue;
        const row = document.createElement('div');
        row.id = list.id + '-' + list.children.length;
        row.setAttribute('role','option');
        row.setAttribute('aria-selected',selected.has(value));
        row.textContent = value;
        row.onmousedown = e => e.preventDefault();
        row.onclick = () => toggle(value);
        list.append(row);
      }
      if (!list.children.length) list.textContent = '没有匹配的标签';
      list.hidden = false;
      input.setAttribute('aria-expanded','true');
      const row = list.children[active];
      if (row) {
        row.className = 'active';
        input.setAttribute('aria-activedescendant',row.id);
        row.scrollIntoView({block:'nearest'});
      } else input.removeAttribute('aria-activedescendant');
    };
    input.onfocus = input.onclick = open;
    input.onblur = close;
    input.oninput = () => {active = 0; open();};
    input.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Backspace' && !input.value && selected.size) toggle([...selected].pop());
      if (e.key.startsWith('Arrow') && ['ArrowUp','ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (list.hidden) open();
        const count = list.children.length;
        if (count) active = active < 0 ? (e.key === 'ArrowDown' ? 0 : count-1) : (active + (e.key === 'ArrowDown' ? 1 : -1) + count) % count;
        open();
      }
      if (e.key === 'Enter' && !list.hidden && list.children[active]) {e.preventDefault();list.children[active].click();}
    };
    this.querySelector('.search button').onclick = () => {selected.clear();input.value='';refresh();input.focus();};
    close();
  }
});
