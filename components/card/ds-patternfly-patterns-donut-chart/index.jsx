import React from "react";
import { ChartDonut, ChartThemeColor } from "@patternfly/react-charts/victory";
export const PatternsDonutChart = () => {
  const legendData = [{ name: "Cats: 35" }, { name: "Dogs: 55" }, { name: "Birds: 10" }];
  const data = [
    { x: "Cats", y: 35 },
    { x: "Dogs", y: 55 },
    { x: "Birds", y: 10 }
  ];
  return <div style={{ height: "230px", width: "350px" }}>
      <ChartDonut
    ariaDesc="Average number of pets"
    ariaTitle="Donut chart example"
    constrainToVisibleArea
    data={data}
    hasPatterns
    labels={({ datum }) => `${datum.x}: ${datum.y}%`}
    legendData={legendData}
    legendOrientation="vertical"
    legendPosition="right"
    name="chart4"
    padding={{
      bottom: 20,
      left: 20,
      right: 140,
      // Adjusted to accommodate legend
      top: 20
    }}
    subTitle="Pets"
    title="100"
    themeColor={ChartThemeColor.yellow}
    width={350}
  />
    </div>;
};

export default PatternsDonutChart;
