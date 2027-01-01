import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  paddingTop: 40,
  autoFit: true
});
chart.options({
  type: "wordCloud",
  data: {
    type: "fetch",
    value: new URL("./assets/b80454efa12fc2b597e81a.json", import.meta.url).href
  },
  layout: {
    spiral: "rectangular",
    fontSize: [20, 100]
  },
  encode: { color: "text" }
});
chart.render();
