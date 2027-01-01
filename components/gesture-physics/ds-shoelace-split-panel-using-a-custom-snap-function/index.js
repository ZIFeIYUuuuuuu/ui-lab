import "../../_shared/system-stage.js";
import "@shoelace-style/shoelace/dist/themes/light.css";
import "@shoelace-style/shoelace/dist/components/split-panel/split-panel.js";
{
const container = document.querySelector('.split-panel-snapping-fn');
  const splitPanel = container.querySelector('sl-split-panel');
  splitPanel.snap = ({ pos, size }) => (pos < size / 2) ? 100 : (size - 100);
}
