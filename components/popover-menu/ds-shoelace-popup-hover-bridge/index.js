import "../../_shared/system-stage.js";
import "@shoelace-style/shoelace/dist/themes/light.css";
import "@shoelace-style/shoelace/dist/components/popup/popup.js";
import "@shoelace-style/shoelace/dist/components/switch/switch.js";
import "@shoelace-style/shoelace/dist/components/range/range.js";
{
const container = document.querySelector('.popup-hover-bridge');
  const popup = container.querySelector('sl-popup');
  const hoverBridge = container.querySelector('sl-switch');
  const distance = container.querySelector('sl-range[label="Distance"]');
  const skidding = container.querySelector('sl-range[label="Skidding"]');

  distance.addEventListener('sl-input', () => (popup.distance = distance.value));
  skidding.addEventListener('sl-input', () => (popup.skidding = skidding.value));
  hoverBridge.addEventListener('sl-change', () => (popup.hoverBridge = hoverBridge.checked));
}
