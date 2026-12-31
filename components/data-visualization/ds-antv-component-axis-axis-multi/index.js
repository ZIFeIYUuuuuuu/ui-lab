import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  children: [
    {
      type: "interval",
      data: {
        type: "fetch",
        value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href
      },
      encode: { x: "letter", y: "frequency" },
      axis: { y: { labelFormatter: ".0%" } }
    },
    {
      type: "axisY",
      position: "right",
      scale: {
        y: {
          type: "linear",
          independent: true,
          domain: [0, 10],
          range: [1, 0]
        }
      },
      style: { grid: false }
    }
  ]
});
chart.render();
