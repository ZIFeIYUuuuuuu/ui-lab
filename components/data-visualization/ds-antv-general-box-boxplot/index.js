import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "boxplot",
  data: {
    type: "fetch",
    value: new URL("./assets/169c37aeb64969ebe48d6d.json", import.meta.url).href
  },
  encode: { x: "Expt", y: "Speed" },
  style: { point: false }
});
chart.render();
