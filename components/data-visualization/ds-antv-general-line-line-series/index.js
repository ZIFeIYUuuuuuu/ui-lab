import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "line",
  interaction: { tooltip: { filter: (d, i) => i < 10 } },
  data: {
    type: "fetch",
    value: new URL("./assets/fe1026a0c37ea0fe42ccc6.csv", import.meta.url).href
  },
  encode: { x: "date", y: "unemployment", series: "division" }
});
chart.render();
