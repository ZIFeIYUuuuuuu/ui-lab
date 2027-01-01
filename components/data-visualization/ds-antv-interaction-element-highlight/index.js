import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  data: {
    type: "fetch",
    value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href
  },
  transform: [{ type: "sortX", by: "y", reverse: true, slice: 5 }],
  encode: { x: "letter", y: "frequency" },
  axis: { y: { labelFormatter: ".0%" } },
  interaction: { elementHighlight: { background: true } }
});
chart.render();
