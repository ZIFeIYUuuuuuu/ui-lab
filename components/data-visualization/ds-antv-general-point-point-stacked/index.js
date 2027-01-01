import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  children: [
    {
      type: "point",
      data: {
        type: "fetch",
        value: new URL("./assets/a95d28558c20ae011a9523.json", import.meta.url).href
      },
      transform: [{ type: "stackY", y1: "y" }],
      encode: {
        x: (d) => 2021 - d.birth,
        y: (d) => d.gender === "M" ? 1 : -1,
        color: "gender",
        shape: "point"
      },
      scale: { x: { nice: true } },
      axis: {
        y: {
          title: "\u2190 Women \xB7 Men \u2192",
          labelFormatter: (d) => `${Math.abs(+d)}`
        },
        x: { title: "Age \u2192" }
      },
      legend: { color: { title: "Gender" } },
      tooltip: { items: [{ channel: "x", name: "age" }] }
    },
    { type: "lineY", data: [0], style: { stroke: "black" } }
  ]
});
chart.render();
