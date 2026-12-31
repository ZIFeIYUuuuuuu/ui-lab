import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "boxplot",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/b1c8773e7cc65c347f1b50.json", import.meta.url).href
  },
  encode: {
    x: "species",
    y: "flipper_length_mm",
    color: "sex",
    series: "sex"
  }
});
chart.render();
