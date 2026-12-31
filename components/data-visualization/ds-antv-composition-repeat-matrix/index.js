import "../../_shared/system-stage.js";
import { Chart } from "@antv/g2";
const toNaN = (d) => d === "NaN" ? NaN : d;
const chart = new Chart({
  container: "container",
  paddingLeft: 70,
  paddingBottom: 70,
  autoFit: true
});
chart.options({
  type: "repeatMatrix",
  data: {
    type: "fetch",
    value: new URL("./assets/b1c8773e7cc65c347f1b50.json", import.meta.url).href,
    transform: [
      {
        type: "map",
        callback: ({
          culmen_depth_mm: cdepth,
          culmen_length_mm: clength,
          flipper_length_mm: flength,
          body_mass_g: bmass,
          ...d
        }) => ({
          ...d,
          culmen_depth_mm: toNaN(cdepth),
          culmen_length_mm: toNaN(clength),
          flipper_length_mm: toNaN(flength),
          body_mass_g: toNaN(bmass)
        })
      }
    ]
  },
  encode: {
    position: [
      "culmen_length_mm",
      "culmen_depth_mm",
      "flipper_length_mm",
      "body_mass_g"
    ]
  },
  children: [{ type: "point", encode: { color: "species" } }]
});
chart.render();
