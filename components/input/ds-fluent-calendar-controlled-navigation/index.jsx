import * as React from "react";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { Radio, RadioGroup } from "@fluentui/react-radio";
import { tokens } from "@fluentui/react-theme";
import { ArrowLeftRegular } from "@fluentui/react-icons/svg/arrow-left";
import { ArrowRightRegular } from "@fluentui/react-icons/svg/arrow-right";
import { addMonths, Calendar } from "@fluentui/react-calendar-preview";
const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", gap: tokens.spacingVerticalM },
  actions: { display: "flex", flexWrap: "wrap", gap: tokens.spacingHorizontalS }
});
export const CalendarControlledNavigation = () => {
  const styles = useStyles();
  const [value, setValue] = React.useState(null);
  const [displayedDate, setDisplayedDate] = React.useState(() => /* @__PURE__ */ new Date());
  const [view, setView] = React.useState("day");
  return <div className={styles.root}>
      <div>Selected date: {value?.toDateString() ?? "Not set"}</div>
      <RadioGroup
    aria-label="Calendar view"
    layout="horizontal"
    value={view}
    onChange={(_event, data) => setView(data.value)}
  >
        <Radio value="day" label="Day" />
        <Radio value="month" label="Month" />
      </RadioGroup>
      <Calendar
    value={value}
    onSelectDate={(_event, data) => setValue(data.date)}
    displayedDate={displayedDate}
    onDisplayedDateChange={(_event, data) => setDisplayedDate(data.displayedDate)}
    view={view}
    onViewChange={(_event, data) => setView(data.view)}
    layout="overlay"
  />
      <div className={styles.actions}>
        <Button icon={<ArrowLeftRegular />} onClick={() => setDisplayedDate(addMonths(displayedDate, -1))}>
          Previous month
        </Button>
        <Button icon={<ArrowRightRegular />} onClick={() => setDisplayedDate(addMonths(displayedDate, 1))}>
          Next month
        </Button>
      </div>
    </div>;
};

export default CalendarControlledNavigation;
