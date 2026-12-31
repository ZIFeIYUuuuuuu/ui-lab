import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
import { schemeTableau10 } from "d3-scale-chromatic";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "sankey",
  data: {
    type: "fetch",
    value: new URL("./assets/cca0166fce7f464bfb4e8b.json", import.meta.url).href,
    transform: [
      {
        type: "custom",
        callback: (data) => ({ links: data })
      }
    ]
  },
  layout: {
    nodeAlign: "center",
    nodePadding: 0.03
  },
  scale: { color: { range: schemeTableau10 } },
  style: {
    labelSpacing: 3,
    labelFontWeight: "bold",
    nodeLineWidth: 1.2,
    linkFillOpacity: 0.4
  }
});
chart.render();
