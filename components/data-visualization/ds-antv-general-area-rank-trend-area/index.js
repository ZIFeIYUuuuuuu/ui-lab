import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const chart = new Chart({
  container: "container",
  autoFit: true
});
const encode = { x: (d) => d.month, y: (d) => 200 - d.rank, shape: "smooth" };
chart.options({
  type: "view",
  autoFit: true,
  paddingRight: 10,
  data: [
    { month: "\u4E00\u6708", rank: 200 },
    { month: "\u4E8C\u6708", rank: 160 },
    { month: "\u4E09\u6708", rank: 100 },
    { month: "\u56DB\u6708", rank: 80 },
    { month: "\u4E94\u6708", rank: 99 },
    { month: "\u516D\u6708", rank: 36 },
    { month: "\u4E03\u6708", rank: 40 },
    { month: "\u516B\u6708", rank: 20 },
    { month: "\u4E5D\u6708", rank: 12 },
    { month: "\u5341\u6708", rank: 15 },
    { month: "\u5341\u4E00\u6708", rank: 6 },
    { month: "\u5341\u4E8C\u6708", rank: 1 }
  ],
  scale: {
    y: {
      nice: true,
      tickMethod: () => [0, 50, 100, 170, 199]
    }
  },
  axis: {
    y: {
      labelFormatter: (d) => `\u7B2C${200 - d}\u540D`
    }
  },
  children: [
    {
      type: "area",
      encode,
      style: { opacity: 0.2 },
      axis: { y: { labelFormatter: "~s", title: false } },
      style: {
        fill: "l(270) 0:#ffffff 0.9:#7ec2f3 1:#1890ff",
        fillOpacity: 0.2
      },
      tooltip: false
    },
    {
      type: "line",
      encode,
      interaction: {
        tooltip: {
          render: (event, { title, items }) => `
<div style="display: flex; align-items: center;">
  <span>${title}\uFF1A\u7B2C</span>
  <h2
    style="
        margin-left: 8px;
        margin-right: 8px;
        margin-top:4px;
        font-size: 18px;
        line-height: 36px;
        font-weight: 500px"
  >
    ${200 - items[0].value}
  </h2>
  <span>\u540D</span>
</div>
          `
        }
      },
      style: {
        lineWidth: 2
      }
    }
  ]
});
chart.render();
