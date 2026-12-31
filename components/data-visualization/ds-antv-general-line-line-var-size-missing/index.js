import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "line",
  data: {
    type: "fetch",
    value: new URL("./assets/e1cf726053f3a165cf8e6a.csv", import.meta.url).href,
    transform: [
      { type: "slice", end: 100 },
      {
        type: "map",
        callback: (d) => ({
          ...d,
          close1: d.date.getDate() <= 5 ? NaN : d.close
        })
      }
    ]
  },
  encode: { x: (d) => new Date(d.date), y: "close1", size: "close" },
  style: { shape: "trail" }
});
chart.render();
