import React from "react";
import { Button } from "@fluentui/react-button";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { Tooltip } from "@fluentui/react-tooltip";
const useStyles = makeStyles({
  root: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    alignItems: "flex-start"
  },
  description: {
    margin: 0,
    fontSize: tokens.fontSizeBase300
  },
  scrollContainer: {
    height: "120px",
    width: "240px",
    overflow: "hidden scroll",
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    position: "relative"
  },
  content: {
    height: "300px",
    paddingTop: tokens.spacingVerticalS,
    paddingLeft: tokens.spacingHorizontalS
  }
});
export const OverflowHidden = () => {
  const styles = useStyles();
  return <div className={styles.root}>
      <p className={styles.description}>
        Scroll the box below. The tooltip should disappear when the button scrolls out of view, not follow it outside
        the container boundary.
      </p>
      <div className={styles.scrollContainer}>
        <div className={styles.content}>
          <Tooltip content="I should hide when scrolled out of view" relationship="label">
            <Button>Hover me, then scroll</Button>
          </Tooltip>
        </div>
      </div>
    </div>;
};

export default OverflowHidden;
