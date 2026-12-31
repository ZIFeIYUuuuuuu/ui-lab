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
    value: new URL("./assets/7eca8f6a0f983bf93c2713.csv", import.meta.url).href,
    format: "csv"
  },
  transform: [{ type: "stackY" }, { type: "sortX", by: "y", reverse: true }],
  encode: { x: "state", y: "population", color: "age" },
  axis: { y: { labelFormatter: "~s" } }
});
chart.render();
