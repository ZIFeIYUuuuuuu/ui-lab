import React from "react";
import { makeStyles } from "@griffel/react";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverTrigger, PopoverSurface } from "@fluentui/react-popover";
const useStyles = makeStyles({
  contentHeader: {
    marginTop: "0"
  }
});
const ExampleContent = () => {
  const styles = useStyles();
  return <div>
      <h3 className={styles.contentHeader}>Popover content</h3>

      <div>This popover has an arrow pointing to its target</div>
      <Button>Action</Button>
    </div>;
};
export const WithArrow = () => <Popover withArrow>
    <PopoverTrigger disableButtonEnhancement>
      <Button>Popover trigger</Button>
    </PopoverTrigger>

    <PopoverSurface>
      <ExampleContent />
    </PopoverSurface>
  </Popover>;

export default WithArrow;
