import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  inset: 10,
  autoFit: true
});
chart.options({
  type: "point",
  viewStyle: { mainStroke: "black" },
  data: {
    type: "fetch",
    value: new URL("./assets/46f5143ad03b8debe8cc5f.json", import.meta.url).href
  },
  transform: [{ type: "group", size: "sum" }, { type: "sortY" }],
  axis: {
    x: { title: "time (hours)", tickCount: 24 },
    y: { title: "time (day)", grid: true }
  },
  scale: { y: { type: "point" } },
  encode: {
    x: (d) => new Date(d.time).getUTCHours(),
    y: (d) => new Date(d.time).getUTCDay(),
    size: "count",
    color: "count",
    shape: "point"
  }
});
chart.render();
