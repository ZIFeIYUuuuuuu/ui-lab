import * as React from "react";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { ArrowLeftRegular } from "@fluentui/react-icons/svg/arrow-left";
import { ArrowRightRegular } from "@fluentui/react-icons/svg/arrow-right";
import { DismissRegular } from "@fluentui/react-icons/svg/dismiss";
import { addMonths, Calendar } from "@fluentui/react-calendar-preview";
const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  actions: { display: "flex", flexWrap: "wrap", gap: tokens.spacingHorizontalS }
});
export const CalendarControlledSelection = () => {
  const styles = useStyles();
  const [value, setValue] = React.useState(null);
  return <div className={styles.root}>
      <div>Selected date: {value?.toDateString() ?? "Not set"}</div>
      <Calendar value={value} onSelectDate={(_event, data) => setValue(data.date)} />
      <div className={styles.actions}>
        <Button icon={<ArrowLeftRegular />} onClick={() => setValue(addMonths(value ?? /* @__PURE__ */ new Date(), -1))}>
          Previous
        </Button>
        <Button icon={<ArrowRightRegular />} onClick={() => setValue(addMonths(value ?? /* @__PURE__ */ new Date(), 1))}>
          Next
        </Button>
        <Button icon={<DismissRegular />} onClick={() => setValue(null)}>
          Clear selection
        </Button>
      </div>
    </div>;
};

export default CalendarControlledSelection;
