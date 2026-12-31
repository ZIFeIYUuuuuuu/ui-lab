import * as React from "react";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { CalendarRegular } from "@fluentui/react-icons/svg/calendar";
import { Calendar } from "@fluentui/react-calendar-preview";
const useStyles = makeStyles({
  root: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: tokens.spacingVerticalM },
  appointment: { color: tokens.colorBrandForeground1, fontWeight: tokens.fontWeightSemibold }
});
export const CalendarCustomCells = () => {
  const styles = useStyles();
  const appointmentRef = React.useRef(null);
  return <div className={styles.root}>
      <Calendar
    dayPicker={{
      getDayCellProps: (date) => date.getDate() === 15 ? { ref: appointmentRef, title: "Monthly appointment" } : {},
      renderDay: (day, defaultContent) => day.originalDate?.getDate() === 15 ? <span className={styles.appointment}>{defaultContent}</span> : defaultContent
    }}
    monthPicker={{
      yearPicker: {
        renderYear: (year) => <span aria-label={`Fiscal year ${year}`}>{year}</span>
      }
    }}
  />
      <Button icon={<CalendarRegular />} onClick={() => appointmentRef.current?.focus()}>
        Focus appointment
      </Button>
    </div>;
};

export default CalendarCustomCells;
