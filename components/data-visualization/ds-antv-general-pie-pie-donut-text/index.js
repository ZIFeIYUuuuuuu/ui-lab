import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  padding: 0,
  inset: 50,
  autoFit: true
});
chart.options({
  type: "view",
  coordinate: { type: "theta", innerRadius: 0.6 },
  children: [
    {
      type: "interval",
      data: {
        type: "fetch",
        value: new URL("./assets/5aeeb34ae0fb8bfe81291f.csv", import.meta.url).href
      },
      transform: [{ type: "stackY" }],
      encode: { y: "value", color: "name" },
      scale: {
        color: {
          palette: "spectral",
          offset: (t) => t * 0.8 + 0.1
        }
      },
      legend: false
    },
    {
      type: "text",
      style: {
        text: "Donut",
        // Relative position
        x: "50%",
        y: "50%",
        fontSize: 40,
        fontWeight: "bold",
        textAlign: "center"
      }
    },
    {
      type: "text",
      style: {
        text: "chart",
        // Absolute position
        x: 640 / 2 - 16,
        y: 360,
        fontSize: 20,
        fontWeight: "bold",
        textAlign: "center"
      }
    }
  ]
});
chart.render();
