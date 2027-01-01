export function compatibility(id, initial) {
  let code = initial;
  const notes = [];
  if (id === "slider/ds-ariaapg-slider-multithumb") {
    code = code.replace(
      "this.rangeNode.setAttribute('width', width);",
      "this.rangeNode.setAttribute('width', Math.max(0, width));",
    );
    notes.push("两端滑块在初始化时依次定位。第二端就绪前将临时的 SVG 选区宽度限制在非负范围。");
  }
  if (id === "card/ds-patternfly-patterns-interactive-area-chart") {
    code = code.replace(
      "cloneElement(cursorVoronoiContainer",
      "React.cloneElement(cursorVoronoiContainer",
    );
    notes.push("补齐 React.cloneElement 的模块引用。");
  }
  if (id.startsWith("data-list/ds-patternfly-sparkline-")) {
    code = code.replace("<ChartContainer title=", "<ChartContainer width={400} height={30} title=");
    notes.push("为独立图题提供与上方图形一致的容器宽度。");
  }
  if (id.startsWith("select/ds-fluent-") && code.includes("AlphaSlider")) {
    notes.push("透明度滑杆使用 Fluent 原版的本地棋盘格纹理。");
  }
  if (["navigation/ds-patternfly-nav-drilldown", "button/ds-patternfly-button-circle"].includes(id)) {
    code = code.replace(/(?<!\.)\buseState\(/g, "React.useState(");
    notes.push("补齐原文档环境隐式提供的 React.useState。");
  }
  if (id === "data-list/ds-patternfly-table-nested-headers") {
    code = code.replace("</Td>\\\n", "</Td>\n");
    notes.push("移除单元格后多余的反斜线文本节点。");
  }
  if (id === "select/ds-fluent-swatch-picker-popup") {
    code = code.replace(
      'value: "blue-purple",\n    "aria-label": "gradient pink-purple"',
      'value: "pink-purple",\n    "aria-label": "gradient pink-purple"',
    );
    notes.push("给粉紫色渐变使用独立的选择值，避免与蓝紫色渐变重名。");
  }
  if (id === "tabs/ds-fluent-tabs-tab-list-with-panels") {
    code = code.replace(/<thead>(\s*<th>[\s\S]*?<\/th>\s*)<\/thead>/g, "<thead><tr>$1</tr></thead>");
    notes.push("为表头单元格补上表格行。");
  }
  if (["input/ds-fluent-calendar-month-only", "input/ds-fluent-calendar-multi-day-view"].includes(id)) {
    code = code
      .replace(
        "const [selectedDate, setSelectedDate] = React.useState();",
        "const [selectedDate, setSelectedDate] = React.useState(() => new Date());",
      )
      .replace('height: "360px"', 'minHeight: "360px"');
    notes.push("以当前日期初始化受控日历，避免首次选择时切换状态模式。");
  }
  return { code, notes };
}
