import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "line",
  data: {
    type: "fetch",
    value: new URL("./assets/9cc6fa71f924505da8001c.json", import.meta.url).href
  },
  scale: {
    x: { utc: true },
    y: { nice: true },
    color: { palette: "turbo" }
  },
  encode: {
    x: (d) => new Date(d.date),
    y: "value",
    shape: "hvh",
    color: "value",
    series: () => void 0
  },
  style: { gradient: "y", lineWidth: 2, lineJoin: "round" },
  axis: { x: { title: "date" } }
});
chart.render();
