import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "vector",
  data: {
    type: "fetch",
    value: new URL("./assets/3e75f804b43dfba650a4ca.json", import.meta.url).href
  },
  encode: {
    x: "longitude",
    y: "latitude",
    rotate: ({ u, v }) => Math.atan2(v, u) * 180 / Math.PI,
    size: ({ u, v }) => Math.hypot(v, u),
    color: ({ u, v }) => Math.hypot(v, u)
  },
  scale: { size: { range: [6, 20] }, color: { palette: "viridis" } },
  axis: { x: { grid: false }, y: { grid: false } },
  legend: false,
  tooltip: { title: { channel: "color", valueFormatter: ".1f" } }
});
chart.render();
