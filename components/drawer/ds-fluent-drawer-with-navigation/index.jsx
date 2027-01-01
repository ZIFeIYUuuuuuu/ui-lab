import * as React from "react";
import { OverlayDrawer, DrawerBody, DrawerHeader, DrawerHeaderNavigation, DrawerHeaderTitle } from "@fluentui/react-drawer";
import { Button } from "@fluentui/react-button";
import { Toolbar, ToolbarGroup, ToolbarButton } from "@fluentui/react-toolbar";
import { makeStyles } from "@griffel/react";
import { useRestoreFocusSource, useRestoreFocusTarget } from "@fluentui/react-tabster";
import { Dismiss24Regular } from "@fluentui/react-icons/svg/dismiss";
import { ArrowClockwise24Regular } from "@fluentui/react-icons/svg/arrow-clockwise";
import { Settings24Regular } from "@fluentui/react-icons/svg/settings";
import { ArrowLeft24Regular } from "@fluentui/react-icons/svg/arrow-left";
const useStyles = makeStyles({
  header: {
    display: "flex",
    justifyContent: "space-between"
  }
});
export const WithNavigation = () => {
  const styles = useStyles();
  const [isOpen, setIsOpen] = React.useState(false);
  const restoreFocusTargetAttributes = useRestoreFocusTarget();
  const restoreFocusSourceAttributes = useRestoreFocusSource();
  return <div>
      <OverlayDrawer
    position="start"
    {...restoreFocusSourceAttributes}
    open={isOpen}
    onOpenChange={(_, { open }) => setIsOpen(open)}
  >
        <DrawerHeader>
          <DrawerHeaderNavigation className={styles.header}>
            <Button aria-label="Back" appearance="subtle" icon={<ArrowLeft24Regular />} />
            <Toolbar>
              <ToolbarGroup>
                <ToolbarButton aria-label="Reload content" appearance="subtle" icon={<ArrowClockwise24Regular />} />
                <ToolbarButton aria-label="Settings" appearance="subtle" icon={<Settings24Regular />} />
                <ToolbarButton
    aria-label="Close panel"
    appearance="subtle"
    icon={<Dismiss24Regular />}
    onClick={() => setIsOpen(false)}
  />
              </ToolbarGroup>
            </Toolbar>
          </DrawerHeaderNavigation>

          <DrawerHeaderTitle>Title goes here</DrawerHeaderTitle>
        </DrawerHeader>

        <DrawerBody>
          <p>Drawer content</p>
        </DrawerBody>
      </OverlayDrawer>

      <Button {...restoreFocusTargetAttributes} appearance="primary" onClick={() => setIsOpen(true)}>
        Open Drawer
      </Button>
    </div>;
};

export default WithNavigation;
