import React from "react";
import { DrawerBody, DrawerHeader, DrawerHeaderTitle, InlineDrawer } from "@fluentui/react-drawer";
import { makeStyles } from "@griffel/react";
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
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start"
  }
});
export const AlwaysOpen = () => {
  const styles = useStyles();
  return <div className={styles.root}>
      <InlineDrawer separator open>
        <DrawerHeader>
          <DrawerHeaderTitle>Always open</DrawerHeaderTitle>
        </DrawerHeader>

        <DrawerBody>
          <p>Drawer content</p>
        </DrawerBody>
      </InlineDrawer>

      <div className={styles.content}>
        <p>This is the page content</p>
      </div>
    </div>;
};

export default AlwaysOpen;
