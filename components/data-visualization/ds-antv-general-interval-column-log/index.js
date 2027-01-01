import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const EPSILON = 1e-6;
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  data: {
    type: "fetch",
    value: new URL("./assets/5d376bfdc943d4b2001b30.csv", import.meta.url).href
  },
  encode: {
    x: "letter",
    y: "frequency",
    // Log scale cant' map zero, set a value close to zero.
    y1: EPSILON
  },
  scale: { y: { type: "log" } },
  axis: { y: { labelFormatter: (d) => d === EPSILON ? 0 : d } }
});
chart.render();
