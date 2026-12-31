import React from "react";
import {
  Chart,
  ChartLegend,
  ChartThemeColor,
  ChartPie,
  getInteractiveLegendEvents,
  getInteractiveLegendItemStyles
} from "@patternfly/react-charts/victory";
import { useState } from "react";
export const PatternsInteractivePieChart = () => {
  const [hiddenSeries, setHiddenSeries] = useState(/* @__PURE__ */ new Set());
  const series = [
    {
      datapoints: { x: "Cats", y: 25 },
      legendItem: { name: "Cats: 35" }
    },
    {
      datapoints: { x: "Dogs", y: 25 },
      legendItem: { name: "Dogs: 25" }
    },
    {
      datapoints: { x: "Birds", y: 10 },
      legendItem: { name: "Birds: 10" }
    }
  ];
  const getChartNames = () => {
    const result = [];
    series.map((_, _index) => {
      result.push(["pie"]);
    });
    return result;
  };
  const getEvents = () => getInteractiveLegendEvents({
    chartNames: getChartNames(),
    isHidden,
    legendName: "chart7-ChartLegend",
    onLegendClick: handleLegendClick
  });
  const getLegendData = () => series.map((s, index) => ({
    ...s.legendItem,
    // name property
    ...getInteractiveLegendItemStyles(hiddenSeries.has(index))
    // hidden styles
  }));
  const handleLegendClick = (props) => {
    if (!hiddenSeries.delete(props.index)) {
      hiddenSeries.add(props.index);
    }
    setHiddenSeries(new Set(hiddenSeries));
  };
  const isHidden = (index) => hiddenSeries.has(index);
  const data = [];
  series.map((s, index) => {
    data.push(!hiddenSeries.has(index) ? s.datapoints : { y: null });
  });
  return <div style={{ height: "275px", width: "500px" }}>
      <Chart
    ariaDesc="Average number of pets"
    ariaTitle="Pie chart example"
    events={getEvents()}
    hasPatterns
    height={275}
    legendComponent={<ChartLegend name={"chart7-ChartLegend"} data={getLegendData()} />}
    legendPosition="bottom"
    name="chart7"
    padding={{
      bottom: 65,
      left: 20,
      right: 20,
      top: 20
    }}
    showAxis={false}
    themeColor={ChartThemeColor.multiUnordered}
    width={500}
  >
        <ChartPie constrainToVisibleArea data={data} labels={({ datum }) => `${datum.x}: ${datum.y}`} name="pie" />
      </Chart>
    </div>;
};

export default PatternsInteractivePieChart;
