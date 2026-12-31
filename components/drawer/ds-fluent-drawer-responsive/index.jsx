import * as React from "react";
import { DrawerBody, DrawerHeader, DrawerHeaderTitle, Drawer } from "@fluentui/react-drawer";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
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
    margin: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalXL}`,
    flex: "1",
    gridRowGap: tokens.spacingVerticalXXL
  }
});
export const Responsive = () => {
  const styles = useStyles();
  const [isOpen, setIsOpen] = React.useState(true);
  const [type, setType] = React.useState("inline");
  const onMediaQueryChange = React.useCallback(
    ({ matches }) => setType(matches ? "overlay" : "inline"),
    [setType]
  );
  React.useEffect(() => {
    const match = window.matchMedia("(max-width: 720px)");
    if (match.matches) {
      setType("overlay");
    }
    match.addEventListener("change", onMediaQueryChange);
    return () => match.removeEventListener("change", onMediaQueryChange);
  }, [onMediaQueryChange]);
  const restoreFocusTargetAttributes = useRestoreFocusTarget();
  const restoreFocusSourceAttributes = useRestoreFocusSource();
  return <div className={styles.root}>
      <Drawer
    type={type}
    {...restoreFocusSourceAttributes}
    separator
    position="start"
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
            Responsive Drawer
          </DrawerHeaderTitle>
        </DrawerHeader>

        <DrawerBody>
          <p>Drawer content</p>
        </DrawerBody>
      </Drawer>

      <div className={styles.content}>
        <Button {...restoreFocusTargetAttributes} appearance="primary" onClick={() => setIsOpen(!isOpen)}>
          Toggle
        </Button>

        <p>Resize the window to see the change</p>
      </div>
    </div>;
};

export default Responsive;
