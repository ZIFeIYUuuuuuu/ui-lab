import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "density",
  data: {
    type: "fetch",
    value: new URL("./assets/0939a889acfd0121fec158.json", import.meta.url).href,
    transform: [
      {
        type: "kde",
        field: "y",
        groupBy: ["x"],
        size: 20
      }
    ]
  },
  encode: { x: "x", y: "y", color: "x", size: "size" },
  tooltip: false
});
chart.render();
