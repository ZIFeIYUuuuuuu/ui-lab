import * as React from "react";
import { makeStyles } from "@griffel/react";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverSurface, PopoverTrigger } from "@fluentui/react-popover";
const useStyles = makeStyles({
  container: {
    display: "flex",
    gap: "10px"
  },
  contentHeader: {
    marginTop: "0"
  }
});
const ExampleContent = () => {
  const styles = useStyles();
  return <div>
      <h3 className={styles.contentHeader}>Popover content</h3>

      <div>This is some popover content</div>
      <Button>Action</Button>
    </div>;
};
export const AnchorToCustomTarget = () => {
  const positioningRef = React.useRef(null);
  const buttonRef = React.useCallback(
    (el) => {
      positioningRef.current?.setTarget(el);
    },
    [positioningRef]
  );
  const styles = useStyles();
  return <div className={styles.container}>
      <Popover positioning={{ positioningRef }}>
        <PopoverTrigger disableButtonEnhancement>
          <Button>Popover trigger</Button>
        </PopoverTrigger>

        <PopoverSurface>
          <ExampleContent />
        </PopoverSurface>
      </Popover>

      <Button ref={buttonRef}>Custom target</Button>
    </div>;
};

export default AnchorToCustomTarget;
