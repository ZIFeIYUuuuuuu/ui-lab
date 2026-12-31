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
    value: new URL("./assets/bd6e5b31103acf69885d1a.json", import.meta.url).href
  },
  layout: {
    joint: false
  },
  scale: { color: { range: schemeTableau10 } }
});
chart.render();
