const replies = [
  '把长任务拆成几个可独立完成的小步骤。每完成一步，就记录一次结果。',
  '先确定完成标准，再列出下一步能做的具体动作。用每次的结果调整计划。'
];
const actions = [
  ['复制','M8 8h12v13H8z M16 5V3H4v13h2'],
  ['赞','M3 10h3v11H3z M9 10l5-8q3 0 1 7h5q2 0 1 3l-2 8H9z'],
  ['踩','M3 14h3V3H3z M9 14l5 8q3 0 1-7h5q2 0 1-3l-2-8H9z'],
  ['重新生成','M20 9a8 8 0 1 0 0 7 M20 3v6h-6'],
  ['朗读','M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14']
];
export function mount(root){
  root.classList.add('ai-widget','dock');
  root.innerHTML=`<p></p><div class="actions">${actions.map(([label,path])=>`<button title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`).join('')}<small>1/2</small></div><output aria-live="polite"></output>`;
  const message=root.querySelector('p'),status=root.querySelector('output');
  const [copy,up,down,regen,read]=root.querySelectorAll('button');
  let version=0,utterance,copyTimer;
  message.textContent=replies[version];
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(message.textContent);
      copy.querySelector('path').setAttribute('d','M4 12l5 5L20 6');
      copy.classList.add('copied');status.value='已复制';clearTimeout(copyTimer);
      copyTimer=setTimeout(()=>{copy.classList.remove('copied');copy.querySelector('path').setAttribute('d',actions[0][1])},1300);
    }catch{status.value='复制失败，请选择文字复制'}
  };
  for(const button of [up,down]){
    button.setAttribute('aria-pressed','false');
    button.onclick=()=>{
      const selected=button.getAttribute('aria-pressed')==='true';
      for(const item of [up,down])item.setAttribute('aria-pressed',String(item===button&&!selected));
      status.value=selected?'已取消评价':'已'+button.title;
    };
  }
  function stop(){utterance=null;window.speechSynthesis?.cancel();read.setAttribute('aria-pressed','false')}
  read.setAttribute('aria-pressed','false');
  read.onclick=()=>{
    if(utterance){stop();status.value='已停止';return}
    if(!window.speechSynthesis){status.value='浏览器不支持朗读';return}
    const speech=new SpeechSynthesisUtterance(message.textContent);
    utterance=speech;speech.lang='zh-CN';read.setAttribute('aria-pressed','true');status.value='正在朗读';
    speech.onend=speech.onerror=e=>{
      if(utterance!==speech)return;
      utterance=null;read.setAttribute('aria-pressed','false');status.value=e.type==='error'?'语音服务不可用':'朗读结束';
    };
    speechSynthesis.speak(speech);
  };
  regen.onclick=()=>{
    stop();regen.disabled=true;status.value='正在切换版本';
    setTimeout(()=>{
      version=1-version;message.textContent=replies[version];root.querySelector('small').textContent=(version+1)+'/2';
      for(const item of [up,down])item.setAttribute('aria-pressed','false');
      regen.disabled=false;status.value='已切换版本';
    },440);
  };
}
