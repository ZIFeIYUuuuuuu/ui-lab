import React from "react";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { Popover, PopoverSurface, PopoverTrigger } from "@fluentui/react-popover";
import { useId } from "@fluentui/react-utilities";
const useStyles = makeStyles({
  contentHeader: {
    marginTop: "0"
  }
});
export const NonInteractiveContent = () => {
  const styles = useStyles();
  const headingId = useId("popover-heading");
  return <Popover>
      <PopoverTrigger disableButtonEnhancement>
        <Button>Popover trigger</Button>
      </PopoverTrigger>

      <PopoverSurface tabIndex={-1} aria-labelledby={headingId}>
        <h3 id={headingId} className={styles.contentHeader}>
          Popover content
        </h3>
        <p>This is some non-interactive popover content.</p>
      </PopoverSurface>
    </Popover>;
};

export default NonInteractiveContent;
