import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: {
    type: "fetch",
    value: new URL("./assets/0939a889acfd0121fec158.json", import.meta.url).href
  },
  children: [
    {
      type: "density",
      data: {
        transform: [
          {
            type: "kde",
            field: "y",
            groupBy: ["x", "species"]
          }
        ]
      },
      encode: {
        x: "x",
        y: "y",
        series: "species",
        color: "species",
        size: "size"
      },
      tooltip: false
    },
    {
      type: "boxplot",
      encode: {
        x: "x",
        y: "y",
        series: "species",
        color: "species",
        shape: "violin"
      },
      style: { opacity: 0.5, strokeOpacity: 0.5, point: false }
    }
  ]
});
chart.render();
