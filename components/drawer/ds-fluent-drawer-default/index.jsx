import * as React from "react";
import { DrawerBody, DrawerHeader, DrawerHeaderTitle, Drawer } from "@fluentui/react-drawer";
import { Button, ToggleButton } from "@fluentui/react-button";
import { Label } from "@fluentui/react-label";
import { Radio, RadioGroup } from "@fluentui/react-radio";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { useId } from "@fluentui/react-utilities";
import { useRestoreFocusSource, useRestoreFocusTarget } from "@fluentui/react-tabster";
import { Dismiss24Regular } from "@fluentui/react-icons/svg/dismiss";
const useStyles = makeStyles({
  root: {
    border: "2px solid #ccc",
    overflow: "hidden",
    display: "flex",
    height: "480px",
    backgroundColor: "#fff"
  },
  content: {
    flex: "1",
    padding: "16px",
    display: "grid",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    gridRowGap: tokens.spacingVerticalXXL,
    gridAutoRows: "max-content"
  },
  field: {
    display: "grid",
    gridRowGap: tokens.spacingVerticalS
  }
});
export const Default = () => {
  const styles = useStyles();
  const labelId = useId("type-label");
  const [isOpen, setIsOpen] = React.useState(false);
  const [type, setType] = React.useState("overlay");
  const restoreFocusTargetAttributes = useRestoreFocusTarget();
  const restoreFocusSourceAttributes = useRestoreFocusSource();
  return <div className={styles.root}>
      <Drawer
    {...restoreFocusSourceAttributes}
    type={type}
    separator
    open={isOpen}
    onOpenChange={(_, { open }) => setIsOpen(open)}
  >
        <DrawerHeader>
          <DrawerHeaderTitle
    action={<Button
      appearance="subtle"
      aria-label="Close"
      icon={<Dismiss24Regular />}
      onClick={() => setIsOpen(false)}
    />}
  >
            Default Drawer
          </DrawerHeaderTitle>
        </DrawerHeader>

        <DrawerBody>
          <p>Drawer content</p>
        </DrawerBody>
      </Drawer>

      <div className={styles.content}>
        {type === "inline" ? <ToggleButton
    {...restoreFocusTargetAttributes}
    appearance="primary"
    onClick={() => setIsOpen(!isOpen)}
    checked={isOpen}
  >
            Toggle
          </ToggleButton> : <Button {...restoreFocusTargetAttributes} appearance="primary" onClick={() => setIsOpen(!isOpen)}>
            Open
          </Button>}

        <div className={styles.field}>
          <Label id={labelId}>Type</Label>
          <RadioGroup value={type} onChange={(_, data) => setType(data.value)} aria-labelledby={labelId}>
            <Radio value="overlay" label="Overlay (Default)" />
            <Radio value="inline" label="Inline" />
          </RadioGroup>
        </div>
      </div>
    </div>;
};

export default Default;
