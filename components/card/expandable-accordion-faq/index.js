export function mount(root) {
  root.innerHTML = '<section class="faq"><header><h2>常见问题</h2><button class="mode" aria-pressed="false">多开</button></header></section>';
  const host = root.firstElementChild;
  const mode = host.querySelector('.mode');
  const questions = [];
  function expand(button, open) {
    button.setAttribute('aria-expanded', open);
    button.nextElementSibling.inert = !open;
  }
  for (const [title, answer] of [['如何邀请成员？','在成员设置中复制邀请链接，发送给队友。'],['可以离线编辑吗？','离线编辑会保存在本机，联网后自动同步。'],['在哪里导出文件？','打开文件菜单，选择导出格式并下载。']]) {
    const row = document.createElement('div');
    row.innerHTML = `<button class="question">${title}<i aria-hidden="true"></i></button><div class="panel"><div><p>${answer}</p></div></div>`;
    host.append(row);
    const button = row.firstElementChild;
    button.nextElementSibling.id = 'answer-' + crypto.randomUUID();
    button.setAttribute('aria-controls', button.nextElementSibling.id);
    questions.push(button);
    expand(button, questions.length === 1);
    button.onclick = () => {
      const open = button.getAttribute('aria-expanded') === 'false';
      if (mode.ariaPressed === 'false') questions.forEach(item => expand(item,false));
      expand(button, open);
    };
    button.onkeydown = event => {
      const step = {ArrowDown:1,ArrowUp:-1}[event.key];
      if (step) {
        event.preventDefault();
        questions[(questions.indexOf(button)+step+questions.length)%questions.length].focus();
      }
    };
  }
  mode.onclick = () => {
    mode.ariaPressed = String(mode.ariaPressed === 'false');
    if (mode.ariaPressed === 'false') questions.filter(item => item.ariaExpanded === 'true').slice(1).forEach(item => expand(item,false));
  };
}
