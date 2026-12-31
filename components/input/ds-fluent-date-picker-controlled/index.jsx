import * as React from "react";
import { addDays } from "@fluentui/react-calendar-compat";
import { DatePicker } from "@fluentui/react-datepicker-compat";
import { AriaLiveAnnouncer } from "@fluentui/react-aria";
import { Button } from "@fluentui/react-button";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
import { useAnnounce } from "@fluentui/react-shared-contexts";
const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    rowGap: "15px"
  },
  control: {
    maxWidth: "300px"
  },
  button: {
    marginRight: "10px"
  }
});
export const Controlled = () => {
  const styles = useStyles();
  const { announce } = useAnnounce();
  const [selectedDate, setSelectedDate] = React.useState(null);
  const goPrevious = React.useCallback(() => {
    setSelectedDate((prevSelectedDate) => {
      const newDate = prevSelectedDate ? addDays(prevSelectedDate, -1) : /* @__PURE__ */ new Date();
      announce(newDate.toDateString());
      return newDate;
    });
  }, [announce]);
  const goNext = React.useCallback(() => {
    setSelectedDate((prevSelectedDate) => {
      const newDate = prevSelectedDate ? addDays(prevSelectedDate, 1) : /* @__PURE__ */ new Date();
      announce(newDate.toDateString());
      return newDate;
    });
  }, [announce]);
  return <AriaLiveAnnouncer>
      <div className={styles.root}>
        <Field label="Select a date">
          <DatePicker
    value={selectedDate}
    onSelectDate={setSelectedDate}
    placeholder="Select a date..."
    className={styles.control}
  />
        </Field>
        <div>
          <Button className={styles.button} onClick={goPrevious}>
            Previous
          </Button>
          <Button className={styles.button} onClick={goNext}>
            Next
          </Button>
        </div>
      </div>
    </AriaLiveAnnouncer>;
};

export default Controlled;
