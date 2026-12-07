const states = [
  [[20,12,0,1],[20,20,0,1],[20,28,0,1]],
  [[20,20,45,1],[20,20,0,0],[20,20,-45,1]],
  [[14,15,-40,.65],[20,20,0,1],[14,25,40,.65]]
];
const buttons = [...document.querySelectorAll('nav button')];
let current = 0;
function select(index) {
  current = index;
  document.querySelectorAll('.key path').forEach((line,i) => {
    const [x,y,angle,scale] = states[index][i];
    line.style.transform = 'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scaleX('+scale+')';
  });
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',i===index));
}
buttons.forEach((button,i) => button.onclick = () => select(i));
document.querySelector('.key').onclick = () => select((current+1)%3);
select(0);
