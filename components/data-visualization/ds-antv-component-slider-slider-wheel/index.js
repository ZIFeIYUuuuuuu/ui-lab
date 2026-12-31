import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "line",
  autoFit: true,
  data: {
    type: "fetch",
    value: new URL("./assets/e1cf726053f3a165cf8e6a.csv", import.meta.url).href
  },
  encode: { x: "date", y: "close" },
  slider: {
    x: {
      labelFormatter: (d) => {
        return new Date(d).toLocaleDateString();
      }
    }
  },
  interaction: {
    sliderWheel: {
      wheelSensitivity: 0.08,
      minRange: 0.02
    }
  }
});
chart.render();
