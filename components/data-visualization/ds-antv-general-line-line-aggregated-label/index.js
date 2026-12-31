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
    value: new URL("./assets/8af520ccfef02eae33ecff.csv", import.meta.url).href
  },
  transform: [{ type: "groupX", y: "mean" }],
  encode: {
    x: (d) => new Date(d.date).getFullYear(),
    y: "price",
    color: "symbol"
  },
  labels: [
    {
      text: "price",
      transform: [{ type: "overlapDodgeY" }],
      fontSize: 10
    }
  ],
  tooltip: { items: [{ channel: "y", valueFormatter: ".1f" }] }
});
chart.render();
