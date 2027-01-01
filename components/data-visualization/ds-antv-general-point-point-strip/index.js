import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "point",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/4d4235c51c57ed4209e351.csv", import.meta.url).href
  },
  transform: [{ type: "sortX", channel: "x" }],
  encode: {
    y: "Horsepower",
    x: "Cylinders",
    // color: 'Cylinders',
    shape: "line",
    size: 20
  },
  scale: {
    x: { type: "point" },
    y: { zero: true },
    color: { type: "ordinal" }
  }
});
chart.render();
