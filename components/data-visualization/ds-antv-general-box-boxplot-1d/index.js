import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  inset: 6,
  autoFit: true
});
chart.options({
  type: "boxplot",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/169c37aeb64969ebe48d6d.json", import.meta.url).href,
    transform: [{ type: "filter", callback: (d) => d.Expt === 1 }]
  },
  encode: { y: "Speed" },
  style: { boxFill: "#aaa", pointStroke: "#000" }
});
chart.render();
