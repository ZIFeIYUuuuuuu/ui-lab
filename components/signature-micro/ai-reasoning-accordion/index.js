export function mount(root) {
  root.classList.add('ai-widget','reason');
  root.innerHTML = `<button class="trigger" aria-expanded="false"><i></i><span aria-live="polite">已思考 4.2 秒</span><b>⌄</b></button>
    <div class="steps" inert><div><ol><li>提取问题中的时间范围</li><li>对照三个来源的观测记录</li><li>整理一致结论，标注差异</li></ol></div></div>
    <hr><button class="simulate">模拟思考中</button>`;
  const [trigger,simulate] = root.querySelectorAll('button');
  const steps = root.querySelector('.steps');
  trigger.onclick = () => {
    steps.inert = !steps.inert;
    trigger.setAttribute('aria-expanded', String(!steps.inert));
  };
  simulate.onclick = () => {
    simulate.disabled = true;
    trigger.classList.add('busy');
    trigger.querySelector('span').textContent = '正在思考';
    setTimeout(() => {
      trigger.classList.remove('busy');
      trigger.querySelector('span').textContent = '已思考 2.0 秒';
      simulate.disabled = false;
    },2000);
  };
}
