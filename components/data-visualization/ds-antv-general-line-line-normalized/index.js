import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  insetRight: 10,
  autoFit: true
});
chart.options({
  type: "line",
  data: {
    type: "fetch",
    value: new URL("./assets/53232148beb935448e5048.json", import.meta.url).href
  },
  transform: [{ type: "normalizeY", basis: "first", groupBy: "color" }],
  encode: { x: (d) => new Date(d.Date), y: "Close", color: "Symbol" },
  scale: { y: { type: "log" } },
  axis: { y: { title: "\u2191 Change in price (%)" } },
  labels: [
    {
      text: "Symbol",
      selector: "last",
      fontSize: 10
    }
  ],
  tooltip: { items: [{ channel: "y", valueFormatter: ".1f" }] }
});
chart.render();
