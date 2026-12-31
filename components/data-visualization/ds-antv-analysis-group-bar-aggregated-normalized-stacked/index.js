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
    value: new URL("./assets/df0a1c5cd53c00f2471f91.csv", import.meta.url).href,
    transform: [
      {
        type: "filter",
        callback: (d) => d.year === 2e3
      }
    ]
  },
  transform: [
    { type: "groupX", y: "sum" },
    { type: "stackY" },
    { type: "normalizeY" }
  ],
  encode: { x: "age", y: "people", color: "sex" },
  scale: { color: { type: "ordinal", range: ["#ca8861", "#675193"] } },
  axis: { y: { labelFormatter: ".0%" } },
  labels: [{ text: "people", position: "inside", fill: "white" }],
  tooltip: { items: [{ channel: "y", valueFormatter: ".0%" }] }
});
chart.render();
