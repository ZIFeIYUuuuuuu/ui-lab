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
    value: new URL("./assets/8199ddcdbbe5f8aff920fb.json", import.meta.url).href
  },
  transform: [
    {
      type: "groupX",
      y: "max"
    }
  ],
  encode: { x: "clarity", y: "price", color: "clarity" },
  axis: { y: { labelFormatter: "~s" } },
  tooltip: { items: [{ channel: "y", valueFormatter: "~s" }] }
});
chart.render();
