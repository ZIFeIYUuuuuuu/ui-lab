import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "point",
  data: {
    type: "fetch",
    value: new URL("./assets/4d4235c51c57ed4209e351.csv", import.meta.url).href
  },
  transform: [{ type: "sortX", channel: "x" }, { type: "jitterX" }],
  encode: {
    y: "Horsepower",
    x: "Cylinders",
    shape: "hollow",
    color: "Cylinders"
  },
  scale: { x: { type: "point" }, color: { type: "ordinal" } }
});
chart.render();
