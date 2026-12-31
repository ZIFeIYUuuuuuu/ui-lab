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
    value: new URL("./assets/53232148beb935448e5048.json", import.meta.url).href
  },
  transform: [{ type: "normalizeY", basis: "first", groupBy: "color" }],
  encode: { x: (d) => new Date(d.Date), y: "Close", color: "Symbol" },
  axis: { y: { title: "\u2191 Change in price (%)" } },
  interaction: {
    tooltip: {
      crosshairs: true,
      crosshairsXStroke: "red",
      crosshairsYStroke: "blue"
    }
  },
  tooltip: {
    title: (d) => new Date(d.Date).toUTCString(),
    items: [
      (d, i, data, column) => ({
        name: "Close",
        value: column.y.value[i].toFixed(1)
      })
    ]
  },
  labels: [
    {
      text: "Symbol",
      selector: "last",
      fontSize: 10
    }
  ]
});
chart.render();
