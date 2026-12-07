const presets = [1248050,986,2048];
const units = [100,10,1];
const output = document.querySelector('output');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
let mode = 0, value = presets[0];
function render() {
  const decimals = [2,1,0][mode];
  const number = (value/units[mode]).toLocaleString('en-US',{minimumFractionDigits:decimals,maximumFractionDigits:decimals});
  const formatted = (mode===0?'$':'') + number + (mode===1?'%':'');
  output.setAttribute('aria-label',formatted);
  const previous = [...output.children].reverse();
  const nodes = [...formatted].reverse().map((char,i) => {
    if (!/\d/.test(char)) {
      const mark = document.createElement('span');
      mark.textContent = char;
      return mark;
    }
    const digit = previous[i]?.className==='digit' ? previous[i] : document.createElement('span');
    if (!digit.firstChild) {
      digit.className = 'digit';
      digit.innerHTML = '<span class="strip">'+Array.from({length:10},(_,n)=>'<i>'+n+'</i>').join('')+'</span>';
    }
    const strip = digit.firstChild;
    strip.style.transition = reduce.matches?'none':'transform '+(510+i*32)+'ms linear(0,.55 22%,.93 46%,1.012 72%,1)';
    strip.style.transform = 'translateY(-'+char+'em)';
    return digit;
  }).reverse();
  nodes.forEach((node,i)=>{if(output.children[i]!==node)output.insertBefore(node,output.children[i]||null)});
  while(output.children.length>nodes.length)output.lastChild.remove();
  document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{mode=i;value=presets[i];render()});
document.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{
  value += [Math.round((Math.random()-.5)*160*units[mode]),125*units[mode],-80*units[mode]][i];
  render();
});
render();
