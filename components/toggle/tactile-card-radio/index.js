let groupNumber = 0;
export function mount(root) {
  groupNumber++;
  root.classList.add("tactile-card-radio");
  root.innerHTML = `<div role="radiogroup" aria-label="部署区域"><label><input type="radio" name="region-${groupNumber}" value="HKG" checked><span class="tick">✓</span><small>HKG</small><b>香港</b><p>亚太东部</p></label><label><input type="radio" name="region-${groupNumber}" value="FRA" ><span class="tick">✓</span><small>FRA</small><b>法兰克福</b><p>欧洲中部</p></label><label><input type="radio" name="region-${groupNumber}" value="SFO" ><span class="tick">✓</span><small>SFO</small><b>旧金山</b><p>美国西部</p></label></div>`;
}
