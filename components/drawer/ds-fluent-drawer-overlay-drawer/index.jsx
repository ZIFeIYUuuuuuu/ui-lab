import * as React from "react";
import { DrawerBody, DrawerHeader, DrawerHeaderTitle, OverlayDrawer } from "@fluentui/react-drawer";
import { Button } from "@fluentui/react-button";
import { useRestoreFocusSource, useRestoreFocusTarget } from "@fluentui/react-tabster";
import { Dismiss24Regular } from "@fluentui/react-icons/svg/dismiss";
export const Overlay = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const restoreFocusTargetAttributes = useRestoreFocusTarget();
  const restoreFocusSourceAttributes = useRestoreFocusSource();
  return <div>
      <OverlayDrawer
    as="aside"
    {...restoreFocusSourceAttributes}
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

      <Button {...restoreFocusTargetAttributes} appearance="primary" onClick={() => setIsOpen(true)}>
        Open Drawer
      </Button>
    </div>;
};

export default Overlay;
