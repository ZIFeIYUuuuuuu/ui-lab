import React from "react";
import { InlineDrawer, DrawerHeader, DrawerHeaderTitle } from "@fluentui/react-drawer";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { Dismiss24Regular } from "@fluentui/react-icons/svg/dismiss";
const useStyles = makeStyles({
  drawer: {
    width: "400px",
    height: "600px"
  }
});
export const WithTitle = () => {
  return <InlineDrawer className={useStyles().drawer} open>
      <DrawerHeader>
        <DrawerHeaderTitle>Drawer with title</DrawerHeaderTitle>
        <DrawerHeaderTitle heading={{ as: "h1" }}>Drawer with custom tag</DrawerHeaderTitle>
        <DrawerHeaderTitle action={<Button appearance="subtle" aria-label="Close" icon={<Dismiss24Regular />} />}>
          Drawer with title and action
        </DrawerHeaderTitle>
      </DrawerHeader>
    </InlineDrawer>;
};

export default WithTitle;
