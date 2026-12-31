import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  inset: 6,
  autoFit: true
});
chart.options({
  type: "boxplot",
  data: {
    type: "fetch",
    value: new URL("./assets/169c37aeb64969ebe48d6d.json", import.meta.url).href
  },
  encode: { x: "Expt", y: "Speed" },
  tooltip: {
    items: [
      { name: "min", channel: "y" },
      { name: "q1", channel: "y1" },
      { name: "q2", channel: "y2" },
      { name: "q3", channel: "y3" },
      { name: "max", color: "red", channel: "y4" }
    ]
  }
});
chart.render();
