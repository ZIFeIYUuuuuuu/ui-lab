import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { name: "London", \u6708\u4EFD: "Jan.", \u6708\u5747\u964D\u96E8\u91CF: 18.9 },
  { name: "London", \u6708\u4EFD: "Feb.", \u6708\u5747\u964D\u96E8\u91CF: 28.8 },
  { name: "London", \u6708\u4EFD: "Mar.", \u6708\u5747\u964D\u96E8\u91CF: 39.3 },
  { name: "London", \u6708\u4EFD: "Apr.", \u6708\u5747\u964D\u96E8\u91CF: 81.4 },
  { name: "London", \u6708\u4EFD: "May", \u6708\u5747\u964D\u96E8\u91CF: 47 },
  { name: "London", \u6708\u4EFD: "Jun.", \u6708\u5747\u964D\u96E8\u91CF: 20.3 },
  { name: "London", \u6708\u4EFD: "Jul.", \u6708\u5747\u964D\u96E8\u91CF: 24 },
  { name: "London", \u6708\u4EFD: "Aug.", \u6708\u5747\u964D\u96E8\u91CF: 35.6 },
  { name: "Berlin", \u6708\u4EFD: "Jan.", \u6708\u5747\u964D\u96E8\u91CF: 12.4 },
  { name: "Berlin", \u6708\u4EFD: "Feb.", \u6708\u5747\u964D\u96E8\u91CF: 23.2 },
  { name: "Berlin", \u6708\u4EFD: "Mar.", \u6708\u5747\u964D\u96E8\u91CF: 34.5 },
  { name: "Berlin", \u6708\u4EFD: "Apr.", \u6708\u5747\u964D\u96E8\u91CF: 99.7 },
  { name: "Berlin", \u6708\u4EFD: "May", \u6708\u5747\u964D\u96E8\u91CF: 52.6 },
  { name: "Berlin", \u6708\u4EFD: "Jun.", \u6708\u5747\u964D\u96E8\u91CF: 35.5 },
  { name: "Berlin", \u6708\u4EFD: "Jul.", \u6708\u5747\u964D\u96E8\u91CF: 37.4 },
  { name: "Berlin", \u6708\u4EFD: "Aug.", \u6708\u5747\u964D\u96E8\u91CF: 42.4 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "interval",
  data,
  transform: [
    { type: "stackY" },
    { type: "normalizeY" },
    { type: "sortX", by: "y", reverse: true }
  ],
  encode: {
    x: "\u6708\u4EFD",
    y: "\u6708\u5747\u964D\u96E8\u91CF",
    color: "name",
    key: (d) => d["name"] + d["\u6708\u4EFD"]
  },
  interaction: {
    legendFilter: false,
    elementPointMove: {
      precision: 3
    }
  },
  coordinate: { transform: [{ type: "transpose" }] }
});
chart.render();
