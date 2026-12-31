import * as React from "react";
import { makeStyles } from "@griffel/react";
import { Button } from "@fluentui/react-button";
import { Popover, PopoverSurface, PopoverTrigger } from "@fluentui/react-popover";
import { Checkbox } from "@fluentui/react-checkbox";
const useStyles = makeStyles({
  contentHeader: {
    marginTop: "0"
  },
  container: {
    display: "flex",
    flexDirection: "column"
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
export const ControllingOpenAndClose = () => {
  const styles = useStyles();
  const [open, setOpen] = React.useState(false);
  const handleOpenChange = (e, data) => setOpen(data.open || false);
  const onChange = (e, { checked }) => {
    setOpen(checked);
  };
  return <div className={styles.container}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger disableButtonEnhancement>
          <Button>Controlled trigger</Button>
        </PopoverTrigger>
        <PopoverSurface>
          <ExampleContent />
        </PopoverSurface>
      </Popover>
      <Checkbox value="open" name="state" label="open" checked={open} onChange={onChange} />
    </div>;
};

export default ControllingOpenAndClose;
