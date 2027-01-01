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

const Story = (args) => {
    const { ...rest } = args;
    return <RelativeTimeStoryComponent noTitle={true} {...rest} />;
  };
export default function Example(){return <Story {...{
    date: /* @__PURE__ */ new Date("2038-01-19T03:14:08Z"),
    format: "elapsed",
    day: "",
    month: ""
  }}/>;}
