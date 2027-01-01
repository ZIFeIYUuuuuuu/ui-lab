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
    value: new URL("./assets/d2d4c5fdd08acc5acbf731.json", import.meta.url).href
  },
  children: [
    {
      type: "interval",
      transform: [{ type: "groupX", y: "sum" }],
      axis: {
        y: { labelFormatter: "~s" },
        x: { labelTransform: "rotate(90)" }
      },
      encode: {
        x: "Major Genre",
        y: "Worldwide Gross",
        series: () => "Worldwide Gross",
        color: () => "Worldwide Gross"
      },
      tooltip: { items: [{ channel: "y", valueFormatter: "~s" }] }
    },
    {
      type: "interval",
      transform: [{ type: "groupX", y: "sum" }],
      encode: {
        x: "Major Genre",
        y: "US Gross",
        color: () => "US Gross",
        series: () => "US Gross"
      },
      tooltip: { items: [{ channel: "y", valueFormatter: "~s" }] }
    }
  ]
});
chart.render();
