import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "point",
  coordinate: { type: "polar" },
  data: {
    type: "fetch",
    value: new URL("./assets/8199ddcdbbe5f8aff920fb.json", import.meta.url).href
  },
  transform: [{ type: "jitter" }],
  encode: { x: "clarity", color: "clarity" },
  legend: false
});
chart.render();
