import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { city: "\u5317\u4EAC", \u804C\u4E1A: "\u6559\u5E08", \u5E73\u5747\u5E74\u6536\u5165: 12 },
  { city: "\u5317\u4EAC", \u804C\u4E1A: "\u533B\u751F", \u5E73\u5747\u5E74\u6536\u5165: 30 },
  { city: "\u5317\u4EAC", \u804C\u4E1A: "\u9500\u552E", \u5E73\u5747\u5E74\u6536\u5165: 18 },
  { city: "\u5317\u4EAC", \u804C\u4E1A: "\u516C\u52A1\u5458", \u5E73\u5747\u5E74\u6536\u5165: 15 },
  { city: "\u5317\u4EAC", \u804C\u4E1A: "\u5F8B\u5E08", \u5E73\u5747\u5E74\u6536\u5165: 40 },
  { city: "\u5317\u4EAC", \u804C\u4E1A: "\u7A0B\u5E8F\u5458", \u5E73\u5747\u5E74\u6536\u5165: 35 },
  { city: "\u4E0A\u6D77", \u804C\u4E1A: "\u6559\u5E08", \u5E73\u5747\u5E74\u6536\u5165: 13 },
  { city: "\u4E0A\u6D77", \u804C\u4E1A: "\u533B\u751F", \u5E73\u5747\u5E74\u6536\u5165: 29 },
  { city: "\u4E0A\u6D77", \u804C\u4E1A: "\u9500\u552E", \u5E73\u5747\u5E74\u6536\u5165: 19 },
  { city: "\u4E0A\u6D77", \u804C\u4E1A: "\u516C\u52A1\u5458", \u5E73\u5747\u5E74\u6536\u5165: 16 },
  { city: "\u4E0A\u6D77", \u804C\u4E1A: "\u5F8B\u5E08", \u5E73\u5747\u5E74\u6536\u5165: 42 },
  { city: "\u4E0A\u6D77", \u804C\u4E1A: "\u7A0B\u5E8F\u5458", \u5E73\u5747\u5E74\u6536\u5165: 36 },
  { city: "\u676D\u5DDE", \u804C\u4E1A: "\u6559\u5E08", \u5E73\u5747\u5E74\u6536\u5165: 11 },
  { city: "\u676D\u5DDE", \u804C\u4E1A: "\u533B\u751F", \u5E73\u5747\u5E74\u6536\u5165: 25 },
  { city: "\u676D\u5DDE", \u804C\u4E1A: "\u9500\u552E", \u5E73\u5747\u5E74\u6536\u5165: 16 },
  { city: "\u676D\u5DDE", \u804C\u4E1A: "\u516C\u52A1\u5458", \u5E73\u5747\u5E74\u6536\u5165: 14 },
  { city: "\u676D\u5DDE", \u804C\u4E1A: "\u5F8B\u5E08", \u5E73\u5747\u5E74\u6536\u5165: 35 },
  { city: "\u676D\u5DDE", \u804C\u4E1A: "\u7A0B\u5E8F\u5458", \u5E73\u5747\u5E74\u6536\u5165: 28 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: [
    { y: [0, 25], region: "1" },
    { y: [25, 50], region: "2" }
  ],
  children: [
    {
      type: "rangeY",
      encode: { y: "y" },
      style: {
        fill: (d) => d.region === "1" ? "#d8d0c0" : "#a3dda1",
        fillOpacity: 0.4
      },
      animate: { enter: { type: "fadeIn" } }
    },
    {
      type: "interval",
      data,
      encode: { x: "\u804C\u4E1A", y: "\u5E73\u5747\u5E74\u6536\u5165", color: "city" },
      transform: [{ type: "dodgeX" }],
      axis: { y: { title: "\u5E73\u5747\u5E74\u6536\u5165", labelFormatter: (d) => d + "\u4E07" } },
      tooltip: {
        items: [
          (d) => ({
            name: "\u5E73\u5747\u5E74\u6536\u5165",
            value: d.\u5E73\u5747\u5E74\u6536\u5165 + "\u4E07",
            channel: "y"
          })
        ]
      }
    }
  ]
});
chart.render();
