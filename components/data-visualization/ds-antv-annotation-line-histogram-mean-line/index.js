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
    value: new URL("./assets/d2d4c5fdd08acc5acbf731.json", import.meta.url).href,
    transform: [
      {
        type: "filter",
        callback: (d) => d["IMDB Rating"] > 0
      }
    ]
  },
  children: [
    {
      type: "rect",
      transform: [{ type: "binX", y: "count", thresholds: 9 }],
      encode: { x: "IMDB Rating" },
      scale: { y: { domainMax: 1e3 } },
      style: { inset: 1 }
    },
    {
      type: "lineX",
      transform: [
        // groupColor 为分组并对指定的通道进行聚合，可以理解为把数据通过 x 通道的数据 取平均值(mean) 变更为一条数据。
        { type: "groupColor", x: "mean" }
      ],
      encode: { x: "IMDB Rating" },
      style: {
        stroke: "#F4664A",
        strokeOpacity: 1,
        lineWidth: 2,
        lineDash: [4, 4]
      }
    }
  ]
});
chart.render();
