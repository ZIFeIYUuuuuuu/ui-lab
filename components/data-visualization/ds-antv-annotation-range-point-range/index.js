import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: {
    type: "fetch",
    value: new URL("./assets/4c7b2aabe582033ce726d1.json", import.meta.url).href
  },
  axis: { x: false, y: false },
  style: { mainStroke: "#5B8FF9", mainLineWidth: 2 },
  children: [
    {
      type: "range",
      data: [
        { x: [0, 0.5], y: [0, 0.5] },
        { x: [0.5, 1], y: [0.5, 1] }
      ],
      encode: { x: "x", y: "y" },
      scale: {
        x: { independent: true, domain: [0, 1] },
        y: { independent: true, domain: [0, 1] }
      },
      style: { stroke: "#5B8FF9", lineWidth: 1, fillOpacity: 0.15 },
      animate: false,
      tooltip: false
    },
    {
      type: "point",
      encode: { x: "x", y: "y", shape: "point" },
      scale: { x: { domain: [137.5, 212] }, y: { domain: [0, 80] } },
      labels: [{ text: "name", fontSize: 10, dy: 6 }]
    }
  ]
});
chart.render();
