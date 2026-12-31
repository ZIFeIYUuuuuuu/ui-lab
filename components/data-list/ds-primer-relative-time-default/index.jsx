import { RelativeTime } from "@primer/react";
import React from "react";

function RelativeTimeStoryComponent({
  date,
  second,
  minute,
  hour,
  weekday,
  day,
  month,
  year,
  timeZoneName,
  ...props
}) {
  return <RelativeTime
    {...props}
    date={new Date(date ?? 0)}
    second={second === "" ? void 0 : second}
    minute={minute === "" ? void 0 : minute}
    hour={hour === "" ? void 0 : hour}
    weekday={weekday === "" ? void 0 : weekday}
    day={day === "" ? void 0 : day}
    month={month === "" ? void 0 : month}
    year={year === "" ? void 0 : year}
    timeZoneName={timeZoneName === "" ? void 0 : timeZoneName}
  />;
}

const Example = () => <RelativeTimeStoryComponent date={/* @__PURE__ */ new Date("2020-01-01T00:00:00Z")} noTitle={true} />;
export default Example;
