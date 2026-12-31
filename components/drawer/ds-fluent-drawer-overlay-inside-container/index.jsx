import * as React from "react";
import { DrawerBody, DrawerHeader, DrawerHeaderTitle, OverlayDrawer } from "@fluentui/react-drawer";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { useRestoreFocusSource, useRestoreFocusTarget } from "@fluentui/react-tabster";
import { Dismiss24Regular } from "@fluentui/react-icons/svg/dismiss";
const useStyles = makeStyles({
  root: {
    display: "flex",
    alignItems: "flex-start",
    gap: tokens.spacingHorizontalL
  },
  container: {
    width: "500px",
    height: "300px",
    padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalL}`,
    position: "relative",
    overflow: "hidden",
    border: `${tokens.strokeWidthThicker} solid ${tokens.colorNeutralStroke1}`,
    backgroundColor: tokens.colorBrandBackground2
  }
});
export const OverlayInsideContainer = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const ref = React.useRef(null);
  const styles = useStyles();
  const restoreFocusTargetAttributes = useRestoreFocusTarget();
  const restoreFocusSourceAttributes = useRestoreFocusSource();
  return <div className={styles.root}>
      <div className={styles.container} ref={ref}>
        <OverlayDrawer
    as="aside"
    {...restoreFocusSourceAttributes}
    mountNode={ref.current}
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
              Overlay Drawer
            </DrawerHeaderTitle>
          </DrawerHeader>

          <DrawerBody>
            <p>Drawer content</p>
          </DrawerBody>
        </OverlayDrawer>

        <p>Drawer will be rendered within this container</p>
      </div>

      <Button {...restoreFocusTargetAttributes} appearance="primary" onClick={() => setIsOpen(true)}>
        Open Drawer
      </Button>
    </div>;
};

export default OverlayInsideContainer;
