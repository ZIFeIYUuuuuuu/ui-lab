import React from "react";
import { Tag } from "@fluentui/react-tags";
import { makeResetStyles } from "@griffel/react";
import { CalendarMonthRegular } from "@fluentui/react-icons/svg/calendar-month";
const useContainerStyles = makeResetStyles({
  columnGap: "10px",
  display: "flex"
});
export const Selected = () => {
  const containerStyles = useContainerStyles();
  return <div className={containerStyles}>
      <Tag
    selected
    secondaryText="appearance=filled"
    icon={<CalendarMonthRegular />}
    dismissible
    dismissIcon={{ "aria-label": "remove" }}
  >
        Selected
      </Tag>
      <Tag
    selected
    secondaryText="appearance=outline"
    appearance="outline"
    icon={<CalendarMonthRegular />}
    dismissible
    dismissIcon={{ "aria-label": "remove" }}
  >
        Selected
      </Tag>
      <Tag
    selected
    secondaryText="appearance=brand"
    appearance="brand"
    icon={<CalendarMonthRegular />}
    dismissible
    dismissIcon={{ "aria-label": "remove" }}
  >
        Selected
      </Tag>
    </div>;
};

export default Selected;
