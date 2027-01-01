import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "cell",
  data: {
    type: "fetch",
    value: new URL("./assets/f3223b8d655b004607d11d.json", import.meta.url).href
  },
  scale: { color: { type: "ordinal" } },
  encode: { x: "x", y: "y", color: "index" },
  style: { stroke: "#000", inset: 2 },
  animate: { enter: { type: "fadeIn" } }
});
chart.render();
