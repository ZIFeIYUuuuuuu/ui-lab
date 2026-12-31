import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const scale = {
  color: {
    palette: "cool",
    offset: (t) => t * 0.8 + 0.1
  }
};
chart.options({
  type: "spaceLayer",
  data: {
    type: "fetch",
    value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href,
    format: "csv"
  },
  children: [
    {
      type: "interval",
      transform: [{ type: "sortX", reverse: true, by: "y" }],
      encode: { x: "letter", y: "frequency", color: "letter" },
      scale
    },
    {
      type: "interval",
      x: 300,
      y: 50,
      width: 300,
      height: 300,
      coordinate: { type: "theta" },
      transform: [{ type: "stackY" }],
      legend: false,
      scale,
      encode: { y: "frequency", color: "letter" }
    }
  ]
});
chart.render();
