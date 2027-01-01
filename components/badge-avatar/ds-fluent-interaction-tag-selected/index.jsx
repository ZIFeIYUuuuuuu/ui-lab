import React from "react";
import { InteractionTag, InteractionTagPrimary, InteractionTagSecondary } from "@fluentui/react-tags";
import { makeResetStyles } from "@griffel/react";
import { CalendarMonthRegular, CalendarMonthFilled } from "@fluentui/react-icons/svg/calendar-month";
import { bundleIcon } from "@fluentui/react-icons/utils";
const CalendarMonth = bundleIcon(CalendarMonthFilled, CalendarMonthRegular);
const useContainerStyles = makeResetStyles({
  columnGap: "10px",
  display: "flex"
});
export const Selected = () => {
  const containerStyles = useContainerStyles();
  return <div className={containerStyles}>
      <InteractionTag selected>
        <InteractionTagPrimary secondaryText="appearance=filled" icon={<CalendarMonth />} hasSecondaryAction>
          Selected
        </InteractionTagPrimary>
        <InteractionTagSecondary aria-label="remove" />
      </InteractionTag>
      <InteractionTag selected appearance="outline">
        <InteractionTagPrimary secondaryText="appearance=outline" icon={<CalendarMonth />} hasSecondaryAction>
          Selected
        </InteractionTagPrimary>
        <InteractionTagSecondary aria-label="remove" />
      </InteractionTag>
      <InteractionTag selected appearance="brand">
        <InteractionTagPrimary secondaryText="appearance=brand" icon={<CalendarMonth />} hasSecondaryAction>
          Selected
        </InteractionTagPrimary>
        <InteractionTagSecondary aria-label="remove" />
      </InteractionTag>
    </div>;
};

export default Selected;
