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
    value: new URL("./assets/b2610a9f5304a6435428f6.json", import.meta.url).href
  },
  transform: [{ type: "group", color: "max" }],
  encode: {
    x: (d) => new Date(d.date).getUTCDate(),
    y: (d) => new Date(d.date).getUTCMonth(),
    color: "temp_max"
  },
  style: { inset: 0.5 },
  scale: { color: { palette: "rainbow" } },
  legend: {
    color: {
      position: "bottom",
      ribbonType: "size",
      indicator: true,
      title: false,
      tick: false,
      layout: {
        justifyContent: "center"
      }
    }
  }
});
chart.render();
