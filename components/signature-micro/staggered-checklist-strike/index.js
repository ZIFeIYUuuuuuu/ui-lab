export function mount(root) {
  root.innerHTML = `<section class="list"><header><strong>今日待办</strong><output>0 / 3</output><button class="reset">全部重置</button></header><progress value="0" max="3" aria-label="完成进度"></progress><label><input type="checkbox"><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-9"/></svg><span>整理设计参考</span></label><label><input type="checkbox"><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-9"/></svg><span>校对交互细节</span></label><label><input type="checkbox"><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-9"/></svg><span>交付最终稿</span></label></section>`;
  const inputs = [...root.querySelectorAll('input')];
  function refresh() {
    const done = inputs.filter(input => input.checked).length;
    root.querySelector('output').value = done + ' / ' + inputs.length;
    root.querySelector('progress').value = done;
  }
  root.querySelector('section').onchange = refresh;
  root.querySelector('.reset').onclick = () => {
    inputs.forEach(input => { input.checked = false; });
    refresh();
  };
}
