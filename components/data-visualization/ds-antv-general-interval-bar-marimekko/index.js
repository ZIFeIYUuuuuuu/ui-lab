import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  paddingLeft: 0,
  paddingRight: 0,
  autoFit: true
});
chart.options({
  type: "interval",
  data: {
    type: "fetch",
    value: new URL("./assets/14a4fcb33c33d517d7b8d0.csv", import.meta.url).href
  },
  transform: [
    { type: "flexX", reducer: "sum" },
    { type: "stackY" },
    { type: "normalizeY" }
  ],
  encode: { x: "market", y: "value", color: "segment" },
  axis: { y: false },
  scale: { x: { paddingOuter: 0, paddingInner: 0.01 } },
  tooltip: { items: ["value"] },
  labels: [
    {
      text: "segment",
      x: 5,
      y: 5,
      textAlign: "start",
      textBaseline: "top",
      fontSize: 10,
      fill: "#fff"
    },
    {
      text: "value",
      x: 5,
      y: 5,
      textAlign: "start",
      dy: 15,
      fontSize: 10,
      fill: "#fff"
    }
  ]
});
chart.render();
