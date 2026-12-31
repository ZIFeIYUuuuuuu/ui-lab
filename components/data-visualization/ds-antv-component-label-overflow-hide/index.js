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
    value: new URL("./assets/0eb8135b11465badf54b24.json", import.meta.url).href
  },
  encode: { x: "letter", y: "frequency", color: "steelblue" },
  axis: { y: { labelFormatter: ".0%" } },
  labels: [
    {
      text: "frequency",
      position: "inside",
      formatter: ".0%",
      transform: [{ type: "overflowHide" }]
    }
  ]
});
chart.render();
