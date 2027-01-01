import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const sex = [
  { city: "A", sex: "\u7537", value: 52 },
  { city: "A", sex: "\u5973", value: 48 },
  { city: "B", sex: "\u7537", value: 130 },
  { city: "B", sex: "\u5973", value: 70 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "timingKeyframe",
  children: [
    {
      type: "interval",
      data: sex,
      transform: [{ type: "groupX", y: "sum" }],
      encode: { x: "city", y: "value", key: "city" }
    },
    {
      type: "interval",
      data: sex,
      transform: [{ type: "dodgeX" }],
      encode: { x: "city", y: "value", color: "sex", groupKey: "city" }
    }
  ]
});
chart.render();
