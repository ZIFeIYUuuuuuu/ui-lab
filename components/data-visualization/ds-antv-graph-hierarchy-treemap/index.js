import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
import { schemeTableau10 } from "d3-scale-chromatic";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "treemap",
  data: {
    type: "fetch",
    value: new URL("./assets/225859ad3920a3e837c016.json", import.meta.url).href
  },
  layout: {
    path: (d) => d.name.replace(/\./g, "/"),
    tile: "treemapBinary",
    paddingInner: 1
  },
  encode: { value: "size" },
  scale: { color: { range: schemeTableau10 } },
  style: {
    labelText: (d) => d.data.name.split(".").pop().split(/(?=[A-Z][a-z])/g)[0],
    labelFill: "#000",
    labelPosition: "top-left",
    fillOpacity: 0.5
  }
});
chart.render();
