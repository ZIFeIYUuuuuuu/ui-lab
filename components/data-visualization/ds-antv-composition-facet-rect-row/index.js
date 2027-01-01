import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  paddingLeft: 60,
  paddingBottom: 60,
  autoFit: true
});
chart.options({
  type: "facetRect",
  data: {
    type: "fetch",
    value: new URL("./assets/235a848e43fa02a0fa0925.json", import.meta.url).href
  },
  encode: { x: "series" },
  children: [
    {
      type: "point",
      inset: 10,
      encode: { x: "x", y: "y" },
      style: { stroke: "#000" }
    }
  ]
});
chart.render();
