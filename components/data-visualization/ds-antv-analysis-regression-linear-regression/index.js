import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
import { regressionLinear } from "d3-regression";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: {
    type: "fetch",
    value: new URL("./assets/cec1d97e4eb3b698704575.json", import.meta.url).href
  },
  children: [
    {
      type: "point",
      encode: { x: (d) => d[0], y: (d) => d[1], shape: "point" },
      scale: { x: { domain: [0, 1] }, y: { domain: [0, 5] } },
      style: { fillOpacity: 0.75 }
    },
    {
      type: "line",
      data: {
        transform: [
          {
            type: "custom",
            callback: regressionLinear()
          }
        ]
      },
      encode: { x: (d) => d[0], y: (d) => d[1] },
      style: { stroke: "#30BF78", lineWidth: 2 },
      labels: [
        {
          text: "y = 1.7x+3.01",
          selector: "last",
          position: "right",
          textAlign: "end",
          dy: -8
        }
      ],
      tooltip: false
    }
  ]
});
chart.render();
