import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "cell",
  data: {
    type: "fetch",
    value: new URL("./assets/a50c106815db76b4dcbc8a.json", import.meta.url).href,
    transform: [{ type: "map", callback: (d) => ({ salary: d }) }]
  },
  scale: { color: { type: "quantize", range: ["#eee", "pink", "red"] } },
  legend: { color: { length: 400, labelFormatter: ".0s" } },
  encode: {
    y: (_, i) => i % 5 + 1,
    x: (_, i) => (i / 5 | 0) + 1,
    color: "salary"
  },
  style: { stroke: "#000", inset: 2 },
  animate: { enter: { type: "fadeIn" } }
});
chart.render();
