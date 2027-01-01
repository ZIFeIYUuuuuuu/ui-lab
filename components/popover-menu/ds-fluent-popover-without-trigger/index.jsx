import * as React from "react";
import { makeStyles } from "@griffel/react";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverSurface } from "@fluentui/react-popover";
import { useId } from "@fluentui/react-utilities";
import { useRestoreFocusTarget } from "@fluentui/react-tabster";
const useStyles = makeStyles({
  container: {
    display: "flex",
    gap: "10px"
  },
  contentHeader: {
    marginTop: "0"
  }
});
export const WithoutTrigger = () => {
  const [open, setOpen] = React.useState(false);
  const headerId = useId();
  const buttonRef = React.useRef(null);
  const positioningRef = React.useRef(null);
  const styles = useStyles();
  const restoreFocusTargetAttribute = useRestoreFocusTarget();
  React.useEffect(() => {
    if (buttonRef.current) {
      positioningRef.current?.setTarget(buttonRef.current);
    }
  }, [buttonRef, positioningRef]);
  return <div className={styles.container}>
      <Button {...restoreFocusTargetAttribute} ref={buttonRef} onClick={() => setOpen((s) => !s)}>
        Toggle popover
      </Button>
      <Popover
    onOpenChange={(e, data) => {
      if (e.target === buttonRef.current) {
        return;
      }
      setOpen(data.open);
    }}
    trapFocus
    open={open}
    positioning={{ positioningRef }}
  >
        <PopoverSurface aria-labelledby={headerId}>
          <div>
            <h3 id={headerId} className={styles.contentHeader}>
              Popover content
            </h3>

            <div>This is some popover content</div>
          </div>

          <div>
            <Button>Action</Button>
            <Button>Action</Button>
          </div>
        </PopoverSurface>
      </Popover>
    </div>;
};

export default WithoutTrigger;
