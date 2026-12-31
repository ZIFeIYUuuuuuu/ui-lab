import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "rect",
  data: {
    type: "fetch",
    value: new URL("./assets/871beee332cf46c5fe93d2.json", import.meta.url).href
  },
  encode: { x: "rate" },
  transform: [{ type: "binX", y: "count" }],
  style: { inset: 0.5 }
});
chart.render();
