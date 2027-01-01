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
    value: new URL("./assets/affd3692ae0277f29c4248.json", import.meta.url).href
  },
  axis: {
    y: { labelAutoRotate: false },
    x: {
      tickFilter: (d) => d % 10 === 0,
      position: "top"
    }
  },
  scale: {
    color: {
      palette: "puRd",
      relations: [
        [(d) => d === null, "#eee"],
        [0, "#fff"]
      ]
    }
  },
  children: [
    {
      type: "cell",
      encode: { x: "year", y: "name", color: "value" },
      style: { inset: 0.5 },
      tooltip: { title: { channel: "color", valueFormatter: ".2f" } }
    },
    {
      type: "lineX",
      data: [1963],
      style: { stroke: "black" },
      labels: [
        {
          text: "1963",
          position: "bottom",
          textBaseline: "top",
          fontSize: 10
        },
        {
          text: "Measles vaccine introduced",
          position: "bottom",
          textBaseline: "top",
          fontSize: 10,
          fontWeight: "bold",
          dy: 10
        }
      ],
      tooltip: false
    }
  ]
});
chart.render();
