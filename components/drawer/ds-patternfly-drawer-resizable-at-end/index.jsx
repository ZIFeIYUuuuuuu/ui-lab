import React from "react";
import { Fragment, useRef, useState } from "react";
import { Drawer } from "@patternfly/react-core/dist/esm/components/Drawer/Drawer.js";
import { DrawerPanelContent } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerPanelContent.js";
import { DrawerContent } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerContent.js";
import { DrawerContentBody } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerContentBody.js";
import { DrawerHead } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerHead.js";
import { DrawerActions } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerActions.js";
import { DrawerCloseButton } from "@patternfly/react-core/dist/esm/components/Drawer/DrawerCloseButton.js";
import { Button } from "@patternfly/react-core/dist/esm/components/Button/Button.js";
export const DrawerResizableAtEnd = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const drawerRef = useRef(null);
  const onExpand = () => {
    drawerRef.current && drawerRef.current.focus();
  };
  const onClick = () => {
    setIsExpanded(!isExpanded);
  };
  const onCloseClick = () => {
    setIsExpanded(false);
  };
  const onResize = (_event, newWidth, id) => {
    console.log(`${id} has new width of: ${newWidth}`);
  };
  const panelContent = <DrawerPanelContent isResizable onResize={onResize} id="end-resize-panel" defaultSize={"500px"} minSize={"150px"}>
      <DrawerHead>
        <span tabIndex={isExpanded ? 0 : -1} ref={drawerRef}>
          Drawer panel header
        </span>
        <DrawerActions>
          <DrawerCloseButton onClick={onCloseClick} />
        </DrawerActions>
      </DrawerHead>
    </DrawerPanelContent>;
  const drawerContent = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus pretium est a porttitor vehicula. Quisque vel commodo urna. Morbi mattis rutrum ante, id vehicula ex accumsan ut. Morbi viverra, eros vel porttitor facilisis, eros purus aliquet erat,nec lobortis felis elit pulvinar sem. Vivamus vulputate, risus eget commodo eleifend, eros nibh porta quam, vitae lacinia leo libero at magna. Maecenas aliquam sagittis orci, et posuere nisi ultrices sit amet. Aliquam ex odio, malesuada sed posuere quis, pellentesque at mauris. Phasellus venenatis massa ex, eget pulvinar libero auctor pretium. Aliquam erat volutpat. Duis euismod justo in quam ullamcorper, in commodo massa vulputate.";
  return <Fragment>
      <Button aria-expanded={isExpanded} onClick={onClick}>
        Toggle drawer
      </Button>
      <Drawer isExpanded={isExpanded} onExpand={onExpand} position="end">
        <DrawerContent panelContent={panelContent}>
          <DrawerContentBody>{drawerContent}</DrawerContentBody>
        </DrawerContent>
      </Drawer>
    </Fragment>;
};

export default DrawerResizableAtEnd;
