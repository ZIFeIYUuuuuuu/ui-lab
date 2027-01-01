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
    value: new URL("./assets/d18ac99c2e977d6139dcdc.json", import.meta.url).href
  },
  encode: {
    x: "GDP",
    y: "LifeExpectancy",
    size: "Population",
    color: "continent",
    shape: "point"
  },
  scale: { size: { type: "log", range: [4, 20] } },
  style: { fillOpacity: 0.3, lineWidth: 1 },
  legend: { size: false }
});
chart.render();
