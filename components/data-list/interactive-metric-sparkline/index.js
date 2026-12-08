// Daily totals for the illustrative series ending November 30.
const totals = [216,238,228,251,255,241,272,286,267,294,314,289,305,321,300,332,348,339,324,351,366,348,377,362,391,379,423,405,431,452];
export function mount(root, values = totals) {
  const fill = 'area-' + crypto.randomUUID();
  root.innerHTML = `<article class="metric"><header><h2>每日访问量</h2><nav aria-label="时间范围"><button>7 天</button><button>30 天</button></nav></header><strong></strong><time></time><svg viewBox="0 0 400 84" tabindex="0" role="group" aria-label="每日访问趋势，使用左右键浏览"><defs><linearGradient id="${fill}" x2="0" y2="1"><stop stop-color="#6e98e0" stop-opacity=".3"/><stop offset="1" stop-color="#6e98e0" stop-opacity=".02"/></linearGradient></defs><path fill="url(#${fill})"/><path fill="none" stroke="#537bbd" stroke-width="2.5"/><g><line y1="0" y2="84" stroke="#abc0de" stroke-dasharray="3 3"/><circle r="4" fill="#537bbd" stroke="white" stroke-width="2"/></g></svg></article>`;
  const svg = root.querySelector('svg');
  const buttons = [...root.querySelectorAll('button')];
  let points, series, selected;
  function show(index, cursor) {
    selected = index;
    root.querySelector('strong').textContent = series[index].toLocaleString();
    root.querySelector('time').textContent = '11 月 ' + (31-series.length+index) + ' 日';
    const [x,y] = points[index];
    svg.querySelector('g').style.opacity = Number(cursor);
    svg.querySelector('g').setAttribute('transform', 'translate('+x+' 0)');
    svg.querySelector('circle').setAttribute('cy',y);
  }
  function range(count, active) {
    buttons.forEach(b => b.ariaPressed = String(b === active));
    series = values.slice(-count);
    const low = Math.min(...series);
    const span = Math.max(...series)-low || 1;
    points = series.map((v,i) => [5+390*i/Math.max(1,series.length-1),75-66*(v-low)/span]);
    let line = 'M'+points[0];
    points.slice(1).forEach(([x,y],i) => {
      const [px,py] = points[i];
      const mid = (px+x)/2;
      line += ` C${mid},${py} ${mid},${y} ${x},${y}`;
    });
    const [area,curve] = svg.querySelectorAll('path');
    curve.setAttribute('d',line);
    area.setAttribute('d',line+' L395,84 H5 Z');
    show(series.length-1,false);
  }
  buttons.forEach((b,i) => b.onclick = () => range(i ? 30 : 7,b));
  svg.onpointermove = event => {
    const pos = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    show(Math.max(0,Math.min(series.length-1,Math.round((pos.x-5)/390*(series.length-1)))),true);
  };
  svg.onpointerleave = svg.onblur = () => show(series.length-1,false);
  svg.onkeydown = event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      show(Math.max(0,Math.min(series.length-1,selected+(event.key==='ArrowLeft'?-1:1))),true);
    }
  };
  buttons[0].click();
}
