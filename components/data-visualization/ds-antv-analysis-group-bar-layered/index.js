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
    value: new URL("./assets/df0a1c5cd53c00f2471f91.csv", import.meta.url).href,
    format: "csv",
    transform: [
      {
        type: "filter",
        callback: (d) => d.year === 2e3
      }
    ]
  },
  transform: [{ type: "groupX", y: "sum" }],
  encode: { x: "age", y: "people", color: "sex" },
  scale: { color: { type: "ordinal", range: ["#ca8861", "#675193"] } },
  axis: { y: { labelFormatter: "~s" } },
  style: { fillOpacity: 0.7 },
  tooltip: { items: [{ channel: "y", valueFormatter: "~s" }] }
});
chart.render();
