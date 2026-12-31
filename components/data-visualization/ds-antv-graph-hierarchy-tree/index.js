import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  insetRight: 80,
  insetLeft: 15,
  autoFit: true
});
chart.options({
  type: "tree",
  coordinate: { transform: [{ type: "transpose" }] },
  data: {
    type: "fetch",
    value: new URL("./assets/c8fcbe34a6e15c05970464.json", import.meta.url).href
  },
  layout: {
    sortBy: (a, b) => a.value - b.value
  },
  style: {
    nodeFill: (d) => d.height === 0 ? "#999" : "#000",
    linkStroke: "#999",
    labelText: (d) => d.data.name || "-",
    labelFontSize: (d) => d.height === 0 ? 7 : 12,
    labelTextAlign: (d) => d.height === 0 ? "start" : "end",
    labelPosition: (d) => d.height !== 0 ? "left" : "right",
    labelDx: (d) => d.height === 0 ? 5 : -5,
    labelBackground: true,
    labelBackgroundFill: "#fff"
  }
});
chart.render();
