import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/aebfb0b21a84a0541bb24d.csv", import.meta.url).href
  },
  interaction: { tooltip: { shared: true } },
  children: [
    {
      type: "link",
      scale: { y: { labelFormatter: ".0%" } },
      transform: [{ type: "groupX", y: "min", y1: "max" }],
      encode: { x: "state", y: "population" },
      style: { stroke: "#000" },
      tooltip: false
    },
    {
      type: "point",
      scale: { color: { palette: "spectral" } },
      encode: { x: "state", y: "population", shape: "point", color: "age" },
      tooltip: {
        title: "state",
        items: ["population"]
      }
    }
  ]
});
chart.render();
