import * as React from "react";
import { DrawerBody, DrawerHeader, DrawerHeaderTitle, InlineDrawer } from "@fluentui/react-drawer";
import { Button } from "@fluentui/react-button";
import { makeStyles, mergeClasses } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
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
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    columnGap: tokens.spacingHorizontalXS
  },
  flexColumn: {
    flexDirection: "column"
  }
});
const DrawerSeparatorExample = ({ open, setOpen, position }) => {
  return <InlineDrawer separator position={position} open={open}>
      <DrawerHeader>
        <DrawerHeaderTitle
    action={<Button appearance="subtle" aria-label="Close" icon={<Dismiss24Regular />} onClick={() => setOpen(false)} />}
  >
          Drawer with separator
        </DrawerHeaderTitle>
      </DrawerHeader>

      <DrawerBody>
        <p>Drawer content</p>
      </DrawerBody>
    </InlineDrawer>;
};
export const Separator = () => {
  const styles = useStyles();
  const [startOpen, setStartOpen] = React.useState(true);
  const [endOpen, setEndOpen] = React.useState(true);
  const [bottomOpen, setBottomOpen] = React.useState(true);
  return <div className={mergeClasses(styles.root, styles.flexColumn)}>
      <div className={styles.root} style={{ borderBottomWidth: 0 }}>
        <DrawerSeparatorExample open={startOpen} setOpen={setStartOpen} position="start" />

        <div className={styles.content}>
          <Button appearance="primary" onClick={() => setStartOpen(!startOpen)}>
            Toggle start
          </Button>

          <Button appearance="primary" onClick={() => setEndOpen(!endOpen)}>
            Toggle end
          </Button>

          <Button appearance="primary" onClick={() => setBottomOpen(!bottomOpen)}>
            Toggle bottom
          </Button>
        </div>
        <DrawerSeparatorExample open={endOpen} setOpen={setEndOpen} position="end" />
      </div>
      <DrawerSeparatorExample open={bottomOpen} setOpen={setBottomOpen} position="bottom" />
    </div>;
};

export default Separator;
