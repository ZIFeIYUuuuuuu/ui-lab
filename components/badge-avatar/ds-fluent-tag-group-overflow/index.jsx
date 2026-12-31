import React from "react";
import { TagGroup, Tag, tagClassNames, InteractionTag, InteractionTagPrimary } from "@fluentui/react-tags";
import { makeStyles, shorthands } from "@griffel/react";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "@fluentui/react-menu";
import { useIsOverflowItemVisible, useOverflowMenu, Overflow, OverflowItem } from "@fluentui/react-overflow";
import { Avatar } from "@fluentui/react-avatar";
import { tokens } from "@fluentui/react-theme";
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
const defaultItems = names.map((name) => ({
  value: name.replace(" ", "_"),
  children: name,
  media: <Avatar
    aria-hidden="true"
    name={name}
    badge={{
      status: "available"
    }}
  />,
  secondaryText: "Available"
}));
const useMenuItemStyles = makeStyles({
  menuItem: {
    padding: `${tokens.spacingVerticalSNudge} ${tokens.spacingHorizontalXS}`,
    ":hover": {
      [`& .${tagClassNames.root}`]: {
        color: tokens.colorNeutralForeground2Hover
      }
    }
  },
  tag: {
    backgroundColor: "transparent",
    ...shorthands.borderColor("transparent")
  }
});
const OverflowMenuItem = (props) => {
  const { tag } = props;
  const isVisible = useIsOverflowItemVisible(tag.value);
  const styles = useMenuItemStyles();
  if (isVisible) {
    return null;
  }
  return <MenuItem key={tag.value} className={styles.menuItem}>
      <Tag {...tag} as="span" className={styles.tag} />
    </MenuItem>;
};
const OverflowMenu = () => {
  const { ref, isOverflowing, overflowCount } = useOverflowMenu();
  if (!isOverflowing) {
    return null;
  }
  return <InteractionTag>
      <Menu>
        <MenuTrigger disableButtonEnhancement>
          <InteractionTagPrimary ref={ref} aria-label={`${overflowCount} more tags`}>
            {`+${overflowCount}`}
          </InteractionTagPrimary>
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            {defaultItems.map((item) => <OverflowMenuItem key={item.value} tag={item} />)}
          </MenuList>
        </MenuPopover>
      </Menu>
    </InteractionTag>;
};
const useStyles = makeStyles({
  container: {
    overflow: "hidden",
    padding: "5px",
    zIndex: 0,
    // stop the browser resize handle from piercing the overflow menu
    height: "fit-content",
    minWidth: "150px",
    resize: "horizontal",
    width: "100%",
    boxSizing: "border-box"
  },
  tagGroup: {
    display: "flex"
    // TagGroup is inline-flex by default, but we want it to be same width as the container
  }
});
export const WithOverflow = () => {
  const styles = useStyles();
  return <div className={styles.container}>
      <Overflow minimumVisible={2} padding={60}>
        <TagGroup className={styles.tagGroup} aria-label="Overflow example">
          {defaultItems.map(({ value, ...rest }) => <OverflowItem key={value} id={value}>
              <InteractionTag key={value}>
                <InteractionTagPrimary {...rest} />
              </InteractionTag>
            </OverflowItem>)}
          <OverflowMenu />
        </TagGroup>
      </Overflow>
    </div>;
};

export default WithOverflow;
