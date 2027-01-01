import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
import { schemeTableau10 } from "d3-scale-chromatic";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "forceGraph",
  data: {
    type: "fetch",
    value: new URL("./assets/3bfe684a932ab863f095c2.json", import.meta.url).href
  },
  scale: { color: { range: schemeTableau10 } }
});
chart.render();
