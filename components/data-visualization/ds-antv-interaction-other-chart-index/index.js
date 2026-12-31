import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "line",
  interaction: {
    chartIndex: {
      ruleStroke: "#aaa",
      labelDx: 5,
      labelTextAlign: "center",
      labelStroke: "#fff",
      labelLineWidth: 5,
      labelFormatter: (d) => `${d.toLocaleDateString()}`
    },
    tooltip: false
  },
  data: {
    type: "fetch",
    value: new URL("./assets/53232148beb935448e5048.json", import.meta.url).href
  },
  encode: {
    x: (d) => new Date(d.Date),
    y: "Close",
    color: "Symbol",
    key: "Symbol",
    title: (d) => d.Date.toLocaleString()
  },
  axis: { y: { title: "\u2191 Change in price (%)", labelAutoRotate: false } },
  scale: { y: { type: "log" } },
  labels: [
    {
      text: "Symbol",
      selector: "last",
      fontSize: 10
    }
  ]
});
chart.render();
