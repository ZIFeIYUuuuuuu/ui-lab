import * as React from "react";
import { makeStyles } from "@griffel/react";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverSurface, PopoverTrigger } from "@fluentui/react-popover";
const useStyles = makeStyles({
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
const CustomPopoverTrigger = React.forwardRef((props, ref) => {
  return <Button {...props} ref={ref}>
      Custom Trigger
    </Button>;
});
export const CustomTrigger = () => {
  return <Popover>
      <PopoverTrigger>
        <CustomPopoverTrigger />
      </PopoverTrigger>
      <PopoverSurface>
        <ExampleContent />
      </PopoverSurface>
    </Popover>;
};

export default CustomTrigger;
