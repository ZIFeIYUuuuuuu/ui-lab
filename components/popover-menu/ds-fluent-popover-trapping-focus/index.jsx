import React from "react";
import { makeStyles } from "@griffel/react";
import { useId } from "@fluentui/react-utilities";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverTrigger, PopoverSurface } from "@fluentui/react-popover";
const useStyles = makeStyles({
  contentHeader: {
    marginTop: "0"
  }
});
export const TrappingFocus = () => {
  const styles = useStyles();
  const id = useId();
  return <Popover trapFocus>
      <PopoverTrigger disableButtonEnhancement>
        <Button>Popover trigger</Button>
      </PopoverTrigger>

      <PopoverSurface aria-labelledby={id}>
        <div>
          <h3 id={id} className={styles.contentHeader}>
            Popover content
          </h3>

          <div>This is some popover content</div>
        </div>

        <div>
          <Button>Action</Button>
          <Button>Action</Button>
        </div>
      </PopoverSurface>
    </Popover>;
};

export default TrappingFocus;
