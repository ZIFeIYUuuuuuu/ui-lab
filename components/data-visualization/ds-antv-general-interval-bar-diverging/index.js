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
  encode: {
    x: "age",
    y: (d) => d.sex === 1 ? -d.people : d.people,
    color: "sex"
  },
  scale: { color: { type: "ordinal" }, x: { range: [1, 0] } },
  axis: { y: { labelFormatter: "~s" } },
  legend: {
    color: { labelFormatter: (d) => d === 1 ? "Male" : "Female" }
  },
  tooltip: {
    items: [
      (d) => ({ value: d.people, name: d.sex === 1 ? "Male" : "Female" })
    ]
  }
});
chart.render();
