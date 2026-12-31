import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "area",
  data: {
    type: "fetch",
    value: new URL("./assets/59393a5c7500e6824d3195.json", import.meta.url).href
  },
  transform: [{ type: "stackY", orderBy: "value" }],
  encode: {
    x: (d) => new Date(d.date),
    y: "unemployed",
    color: "industry",
    shape: "smooth"
  },
  scale: { x: { utc: true } },
  axis: { x: { title: "Date" }, y: { labelFormatter: "~s" } },
  legend: { color: { size: 72, autoWrap: true, maxRows: 3, cols: 6 } }
});
chart.render();
