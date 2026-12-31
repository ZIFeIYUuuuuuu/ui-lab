import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { action: "\u8BBF\u95EE", visitor: 500, site: "\u7AD9\u70B91" },
  { action: "\u6D4F\u89C8", visitor: 400, site: "\u7AD9\u70B91" },
  { action: "\u4EA4\u4E92", visitor: 300, site: "\u7AD9\u70B91" },
  { action: "\u4E0B\u5355", visitor: 200, site: "\u7AD9\u70B91" },
  { action: "\u5B8C\u6210", visitor: 100, site: "\u7AD9\u70B91" },
  { action: "\u8BBF\u95EE", visitor: 550, site: "\u7AD9\u70B92" },
  { action: "\u6D4F\u89C8", visitor: 420, site: "\u7AD9\u70B92" },
  { action: "\u4EA4\u4E92", visitor: 280, site: "\u7AD9\u70B92" },
  { action: "\u4E0B\u5355", visitor: 150, site: "\u7AD9\u70B92" },
  { action: "\u5B8C\u6210", visitor: 80, site: "\u7AD9\u70B92" }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
const label = {
  text: "visitor",
  position: "inside",
  transform: [{ type: "contrastReverse" }]
};
chart.options({
  type: "view",
  data,
  scale: {
    x: { padding: 0 },
    color: {
      range: ["#0050B3", "#1890FF", "#40A9FF", "#69C0FF", "#BAE7FF"]
    }
  },
  axis: false,
  coordinate: {
    transform: [{ type: "transpose" }]
  },
  children: [
    {
      type: "interval",
      data: {
        transform: [
          {
            type: "filter",
            callback: (d) => d.site === "\u7AD9\u70B91"
          }
        ]
      },
      encode: { x: "action", y: "visitor", color: "action", shape: "funnel" },
      labels: [
        label,
        {
          text: "action",
          position: "right",
          dx: (d) => {
            return d.action === "\u5B8C\u6210" ? 48 : 16;
          }
        }
      ],
      style: { stroke: "#FFF" },
      animate: { enter: { type: "fadeIn" } }
    },
    {
      type: "interval",
      data: {
        transform: [
          {
            type: "filter",
            callback: (d) => d.site === "\u7AD9\u70B92"
          }
        ]
      },
      encode: {
        x: "action",
        y: (d) => -d.visitor,
        color: "action",
        shape: "funnel"
      },
      labels: [label],
      style: { stroke: "#FFF" },
      animate: { enter: { type: "fadeIn" } }
    }
  ]
});
chart.render();
