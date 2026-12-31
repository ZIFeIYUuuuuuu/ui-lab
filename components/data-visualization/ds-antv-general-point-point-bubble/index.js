import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "point",
  data: {
    type: "fetch",
    value: new URL("./assets/1ddc43922264dc2608f6af.csv", import.meta.url).href,
    transform: [
      {
        type: "filter",
        callback: (d) => d.Entity !== "All natural disasters"
      }
    ]
  },
  encode: {
    x: "Year",
    y: "Entity",
    size: "Deaths",
    color: "Entity",
    shape: "point"
  },
  scale: { size: { rangeMax: 35 } },
  legend: false,
  style: {
    stroke: "black",
    strokeOpacity: 0.1,
    opacity: 0.8,
    lineWidth: 1
  }
});
chart.render();
