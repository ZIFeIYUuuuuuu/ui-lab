import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "area",
  data: {
    type: "fetch",
    value: new URL("./assets/da3aa91df62865f63738b1.json", import.meta.url).href
  },
  transform: [{ type: "stackY" }, { type: "symmetryY" }],
  encode: {
    x: (d) => new Date(d.date),
    y: "unemployed",
    color: "industry"
  }
});
chart.render();
