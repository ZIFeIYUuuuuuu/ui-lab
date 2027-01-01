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
    value: new URL("./assets/f990e4cd27cb18da189e64.json", import.meta.url).href
  },
  encode: { x: "height", y: "weight", color: "gender" }
});
chart.render();
