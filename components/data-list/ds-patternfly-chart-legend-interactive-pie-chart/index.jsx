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
export const ChartLegendInteractivePieChart = () => {
  const [hiddenSeries, setHiddenSeries] = useState(/* @__PURE__ */ new Set());
  const series = [
    {
      datapoints: { x: "Cats", y: 35 },
      legendItem: { name: "Cats: 35" }
    },
    {
      datapoints: { x: "Dogs", y: 55 },
      legendItem: { name: "Dogs: 55" }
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
  const getLegendData = () => series.map((s, index) => ({
    ...s.legendItem,
    // name property
    ...getInteractiveLegendItemStyles(hiddenSeries.has(index))
    // hidden styles
  }));
  const handleLegendClick = (props) => {
    const newHiddenSeries = new Set(hiddenSeries);
    if (newHiddenSeries.delete(props.index)) {
      newHiddenSeries.add(props.index);
    }
    setHiddenSeries(newHiddenSeries);
  };
  const isHidden = (index) => hiddenSeries.has(index);
  const getEvents = () => getInteractiveLegendEvents({
    chartNames: getChartNames(),
    isHidden,
    legendName: "chart6-ChartLegend",
    onLegendClick: handleLegendClick
  });
  const data = [];
  series.map((s, index) => {
    data.push(!hiddenSeries.has(index) ? s.datapoints : { y: null });
  });
  return <div style={{ height: "275px", width: "300px" }}>
      <Chart
    ariaDesc="Average number of pets"
    ariaTitle="Pie chart example"
    events={getEvents()}
    height={275}
    legendComponent={<ChartLegend name={"chart6-ChartLegend"} data={getLegendData()} />}
    legendPosition="bottom"
    name="chart6"
    padding={{
      bottom: 65,
      left: 20,
      right: 20,
      top: 20
    }}
    showAxis={false}
    themeColor={ChartThemeColor.multiUnordered}
    width={300}
  >
        <ChartPie constrainToVisibleArea data={data} labels={({ datum }) => `${datum.x}: ${datum.y}`} name="pie" />
      </Chart>
    </div>;
};

export default ChartLegendInteractivePieChart;
