import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href,
    format: "csv"
  },
  transform: [{ type: "sortX", reverse: true }],
  encode: { x: "letter", y: "frequency" },
  axis: { y: { labelFormatter: ".0%" } },
  labels: [
    {
      text: "frequency",
      formatter: ".1%",
      textAlign: (d) => +d.frequency > 8e-3 ? "right" : "start",
      fill: (d) => +d.frequency > 8e-3 ? "#fff" : "#000",
      dx: (d) => +d.frequency > 8e-3 ? -5 : 5
    }
  ]
});
chart.render();
