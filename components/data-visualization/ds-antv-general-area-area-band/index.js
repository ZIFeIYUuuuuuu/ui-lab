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
    value: new URL("./assets/ba9a7072a51a179f94075c.json", import.meta.url).href
  },
  scale: { color: { palette: "reds" } },
  encode: {
    x: (d) => new Date(d.date),
    y: ["low", "high"],
    color: (d) => d.high - d.low,
    series: () => void 0
  },
  style: { gradient: "x" },
  axis: { x: { title: "date" } }
});
chart.render();
