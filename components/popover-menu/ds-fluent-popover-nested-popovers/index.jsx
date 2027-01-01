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
const FirstNestedPopover = () => {
  const styles = useStyles();
  const id = useId();
  return <Popover trapFocus>
      <PopoverTrigger disableButtonEnhancement>
        <Button>First nested trigger</Button>
      </PopoverTrigger>

      <PopoverSurface aria-labelledby={id}>
        <div>
          <h3 id={id} className={styles.contentHeader}>
            Popover content
          </h3>

          <div>This is some popover content</div>
        </div>
        <Button>First nested button</Button>
        <SecondNestedPopover />
        <SecondNestedPopover />
      </PopoverSurface>
    </Popover>;
};
const SecondNestedPopover = () => {
  const styles = useStyles();
  const id = useId();
  return <Popover trapFocus>
      <PopoverTrigger disableButtonEnhancement>
        <Button>Second nested trigger</Button>
      </PopoverTrigger>

      <PopoverSurface aria-labelledby={id}>
        <div>
          <h3 id={id} className={styles.contentHeader}>
            Popover content
          </h3>

          <div>This is some popover content</div>
        </div>
        <Button>Second nested button</Button>
      </PopoverSurface>
    </Popover>;
};
export const NestedPopovers = () => {
  const styles = useStyles();
  const id = useId();
  return <Popover trapFocus>
      <PopoverTrigger disableButtonEnhancement>
        <Button>Root trigger</Button>
      </PopoverTrigger>

      <PopoverSurface>
        <div>
          <h3 id={id} className={styles.contentHeader}>
            Popover content
          </h3>

          <div>This is some popover content</div>
        </div>
        <Button>Root button</Button>
        <FirstNestedPopover />
      </PopoverSurface>
    </Popover>;
};

export default NestedPopovers;
