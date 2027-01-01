import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const data = [
  { time: 12464064e5, temperature: [14.3, 27.7] },
  { time: 12464928e5, temperature: [14.5, 27.8] },
  { time: 12465792e5, temperature: [15.5, 29.6] },
  { time: 12466656e5, temperature: [16.7, 30.7] },
  { time: 1246752e6, temperature: [16.5, 25] },
  { time: 12468384e5, temperature: [17.8, 25.7] },
  { time: 12469248e5, temperature: [13.5, 24.8] },
  { time: 12470112e5, temperature: [10.5, 21.4] },
  { time: 12470976e5, temperature: [9.2, 23.8] },
  { time: 1247184e6, temperature: [11.6, 21.8] },
  { time: 12472704e5, temperature: [10.7, 23.7] },
  { time: 12473568e5, temperature: [11, 23.3] },
  { time: 12474432e5, temperature: [11.6, 23.7] },
  { time: 12475296e5, temperature: [11.8, 20.7] },
  { time: 1247616e6, temperature: [12.6, 22.4] },
  { time: 12477024e5, temperature: [13.6, 19.6] },
  { time: 12477888e5, temperature: [11.4, 22.6] },
  { time: 12478752e5, temperature: [13.2, 25] },
  { time: 12479616e5, temperature: [14.2, 21.6] },
  { time: 1248048e6, temperature: [13.1, 17.1] },
  { time: 12481344e5, temperature: [12.2, 15.5] },
  { time: 12482208e5, temperature: [12, 20.8] },
  { time: 12483072e5, temperature: [12, 17.1] },
  { time: 12483936e5, temperature: [12.7, 18.3] },
  { time: 124848e7, temperature: [12.4, 19.4] },
  { time: 12485664e5, temperature: [12.6, 19.9] },
  { time: 12486528e5, temperature: [11.9, 20.2] },
  { time: 12487392e5, temperature: [11, 19.3] },
  { time: 12488256e5, temperature: [10.8, 17.8] },
  { time: 1248912e6, temperature: [11.8, 18.5] },
  { time: 12489984e5, temperature: [10.8, 16.1] }
];
const averages = [
  { time: 12464064e5, temperature: 21.5 },
  { time: 12464928e5, temperature: 22.1 },
  { time: 12465792e5, temperature: 23 },
  { time: 12466656e5, temperature: 23.8 },
  { time: 1246752e6, temperature: 21.4 },
  { time: 12468384e5, temperature: 21.3 },
  { time: 12469248e5, temperature: 18.3 },
  { time: 12470112e5, temperature: 15.4 },
  { time: 12470976e5, temperature: 16.4 },
  { time: 1247184e6, temperature: 17.7 },
  { time: 12472704e5, temperature: 17.5 },
  { time: 12473568e5, temperature: 17.6 },
  { time: 12474432e5, temperature: 17.7 },
  { time: 12475296e5, temperature: 16.8 },
  { time: 1247616e6, temperature: 17.7 },
  { time: 12477024e5, temperature: 16.3 },
  { time: 12477888e5, temperature: 17.8 },
  { time: 12478752e5, temperature: 18.1 },
  { time: 12479616e5, temperature: 17.2 },
  { time: 1248048e6, temperature: 14.4 },
  { time: 12481344e5, temperature: 13.7 },
  { time: 12482208e5, temperature: 15.7 },
  { time: 12483072e5, temperature: 14.6 },
  { time: 12483936e5, temperature: 15.3 },
  { time: 124848e7, temperature: 15.3 },
  { time: 12485664e5, temperature: 15.8 },
  { time: 12486528e5, temperature: 15.2 },
  { time: 12487392e5, temperature: 14.8 },
  { time: 12488256e5, temperature: 14.4 },
  { time: 1248912e6, temperature: 15 },
  { time: 12489984e5, temperature: 13.6 }
];
const chart = new Chart({
  container: "container",
  autoFit: true
});
chart.options({
  type: "view",
  data: {
    value: data,
    transform: [
      {
        type: "map",
        callback: (d) => ({
          time: d.time,
          low: d.temperature[0],
          high: d.temperature[1]
        })
      }
    ]
  },
  axis: { y: { title: false } },
  children: [
    {
      type: "area",
      encode: {
        x: (d) => new Date(d.time).toLocaleDateString(),
        y: ["low", "high"],
        shape: "area"
      },
      style: { fillOpacity: 0.3, fill: "#64b5f6" },
      tooltip: {
        items: [(d) => ({ name: "\u6E29\u5EA6\u533A\u95F4", value: `${d.low}-${d.high}` })]
      }
    },
    {
      type: "line",
      data: averages,
      encode: {
        x: (d) => new Date(d.time).toLocaleDateString(),
        y: "temperature",
        shape: "line"
      },
      style: { lineWidth: 2 },
      tooltip: {
        title: false,
        items: [
          (d) => ({
            name: "\u5E73\u5747\u6E29\u5EA6",
            value: d.temperature
          })
        ]
      }
    },
    {
      type: "point",
      data: averages,
      encode: {
        x: (d) => new Date(d.time).toLocaleDateString(),
        y: "temperature",
        shape: "point",
        size: 4
      },
      tooltip: false
    }
  ]
});
chart.render();
