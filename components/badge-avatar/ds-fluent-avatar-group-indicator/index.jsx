import React from "react";
import { AvatarGroup, AvatarGroupItem, AvatarGroupPopover, partitionAvatarGroupItems } from "@fluentui/react-avatar";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  root: {
    display: "grid",
    flexDirection: "column",
    rowGap: "10px"
  }
});
const names = [
  "Johnie McConnell",
  "Allan Munger",
  "Erik Nason",
  "Kristin Patterson",
  "Daisy Phillips",
  "Carole Poland",
  "Carlos Slattery",
  "Robert Tolbert",
  "Kevin Sturgis",
  "Charlotte Waltson",
  "Elliot Woodward"
];
export const Indicator = () => {
  const styles = useStyles();
  const { inlineItems, overflowItems } = partitionAvatarGroupItems({ items: names });
  return <div className={styles.root}>
      <AvatarGroup>
        {inlineItems.map((name) => <AvatarGroupItem name={name} key={name} />)}
        {overflowItems && <AvatarGroupPopover indicator="count">
            {overflowItems.map((name) => <AvatarGroupItem name={name} key={name} />)}
          </AvatarGroupPopover>}
      </AvatarGroup>
      <AvatarGroup>
        {inlineItems.map((name) => <AvatarGroupItem name={name} key={name} />)}
        {overflowItems && <AvatarGroupPopover indicator="icon">
            {overflowItems.map((name) => <AvatarGroupItem name={name} key={name} />)}
          </AvatarGroupPopover>}
      </AvatarGroup>
    </div>;
};

export default Indicator;
