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
    value: new URL("./assets/999028ef726a9d4c19f304.csv", import.meta.url).href
  },
  encode: { x: "country", y: "value", color: "country", size: "gdp" },
  scale: { size: { range: [10, 60] } },
  legend: { size: false },
  axis: { y: { labelFormatter: "~s" } },
  tooltip: { items: ["value", "gdp"] }
});
chart.render();
