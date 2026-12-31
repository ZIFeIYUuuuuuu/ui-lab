import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/b1c8773e7cc65c347f1b50.json", import.meta.url).href
  },
  transform: [
    { type: "groupColor", y: "count" },
    { type: "stackY" },
    { type: "normalizeY" }
  ],
  axis: { y: { labelFormatter: ".0%" } },
  encode: { color: "sex" },
  labels: [{ text: "sex", position: "inside" }],
  tooltip: { items: [{ channel: "y", valueFormatter: ".0%" }] }
});
chart.render();
