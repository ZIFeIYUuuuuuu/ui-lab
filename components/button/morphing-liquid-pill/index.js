const stage = document.querySelector('main');
const params = new URLSearchParams(location.search);
const card = params.get('preview') === 'card';
document.body.classList.toggle('compact', card || params.get('embed') === '1');
document.body.classList.toggle('card', card);
document.querySelector('select').onchange = event => stage.dataset.tone = event.target.value;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function smootherstep(t) {
  t = clamp(t, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Crisp Apple-keynote spring-quintic ease with subtle controlled overshoot
function springQuint(t, overshoot = 0.065) {
  t = clamp(t, 0, 1);
  const s = smootherstep(t);
  const bump = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2.0) * overshoot * (1 - t);
  return s + bump;
}

const button = stage.querySelector('button');
button.onpointermove = event => {
  const bounds = button.getBoundingClientRect();
  button.style.setProperty('--light', (event.clientX - bounds.left) / bounds.width * 100 + '%');
};
button.onclick = () => {
  const confirmed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(confirmed));
  button.querySelector('span').textContent = confirmed ? '✓ 已确认' : '确认';
  if (!reduced.matches) button.animate(Array.from({length: 21}, (_, i) => {
    const strain = 1 - springQuint(i / 20);
    return {transform: 'scale(' + (1 + strain * .08) + ',' + (1 - strain * .12) + ')'};
  }), 380);
};
