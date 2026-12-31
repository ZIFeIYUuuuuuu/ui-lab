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
    value: new URL("./assets/d9e07fcd412508a16871ee.json", import.meta.url).href
  },
  encode: { x: (d) => new Date(d.date), y: "close" },
  labels: [
    {
      text: "close",
      transform: [
        {
          type: "overlapHide"
        }
      ]
    }
  ]
});
chart.render();
