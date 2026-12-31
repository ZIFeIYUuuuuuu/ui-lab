import * as React from "react";
import { makeStyles, mergeClasses } from "@griffel/react";
import { Button, MenuButton } from "@fluentui/react-button";
import { Menu, MenuTrigger, MenuPopover, MenuList, MenuItem } from "@fluentui/react-menu";
import { tokens } from "@fluentui/react-theme";
import { Overflow, OverflowItem, useIsOverflowItemVisible, useOverflowMenu } from "@fluentui/react-overflow";
import { useIsomorphicLayoutEffect } from "@fluentui/react-utilities";
import { Checkbox } from "@fluentui/react-checkbox";
const useStyles = makeStyles({
  container: {
    display: "flex",
    flexWrap: "nowrap",
    minWidth: 0,
    overflow: "hidden"
  },
  gap: {
    gap: `${tokens.spacingVerticalMNudge} ${tokens.spacingHorizontalMNudge}`
  },
  resizableArea: {
    minWidth: "200px",
    maxWidth: "1000px",
    border: `${tokens.strokeWidthThick} solid ${tokens.colorBrandBackground}`,
    padding: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalMNudge} ${tokens.spacingVerticalMNudge}`,
    position: "relative",
    resize: "horizontal",
    "::after": {
      content: `'Resizable Area'`,
      position: "absolute",
      padding: `${tokens.spacingVerticalXXS} ${tokens.spacingHorizontalXS}`,
      top: `calc(-1 * ${tokens.strokeWidthThick})`,
      left: `calc(-1 * ${tokens.strokeWidthThick})`,
      fontFamily: tokens.fontFamilyMonospace,
      fontSize: tokens.fontSizeBase300,
      fontWeight: tokens.fontWeightBold,
      lineHeight: tokens.lineHeightBase300,
      color: tokens.colorNeutralForegroundOnBrand,
      backgroundColor: tokens.colorBrandBackground
    }
  }
});
const itemIds = Array.from({ length: 8 }, (_, i) => i.toString());
export const MarginAndGapSupport = () => {
  const styles = useStyles();
  const [useGap, setUseGap] = React.useState(true);
  const [useMargin, setUseMargin] = React.useState(false);
  const imperativeRef = React.useRef(null);
  useIsomorphicLayoutEffect(() => {
    imperativeRef.current?.updateOverflow();
  }, [useGap, useMargin]);
  const onChange = (setter) => (_e, data) => {
    setter(data.checked === true);
  };
  return <>
      <div>
        <Checkbox onChange={onChange(setUseGap)} checked={useGap} label="Use column gap" />
        <Checkbox onChange={onChange(setUseMargin)} checked={useMargin} label="Use margins" />
      </div>
      <Overflow imperativeRef={imperativeRef} measureGap>
        <div className={mergeClasses(styles.container, styles.resizableArea, useGap && styles.gap)}>
          {itemIds.map((i, index) => <OverflowItem key={i} id={i}>
              <Button
    style={{
      marginLeft: useMargin && index > 0 ? tokens.spacingHorizontalXL : tokens.spacingHorizontalNone
    }}
  >
                Item {i}
              </Button>
            </OverflowItem>)}
          <OverflowMenu useMargin={useMargin} />
        </div>
      </Overflow>
    </>;
};
const OverflowMenuItem = ({ id }) => {
  const isVisible = useIsOverflowItemVisible(id);
  if (isVisible) {
    return null;
  }
  return <MenuItem>Item {id}</MenuItem>;
};
const OverflowMenu = ({ useMargin }) => {
  const { ref, overflowCount, isOverflowing } = useOverflowMenu();
  if (!isOverflowing) {
    return null;
  }
  return <Menu>
      <MenuTrigger disableButtonEnhancement>
        <MenuButton
    style={{ marginLeft: useMargin ? tokens.spacingHorizontalXL : tokens.spacingHorizontalNone }}
    ref={ref}
  >
          +{overflowCount} items
        </MenuButton>
      </MenuTrigger>

      <MenuPopover>
        <MenuList>
          {itemIds.map((id) => <OverflowMenuItem key={id} id={id} />)}
        </MenuList>
      </MenuPopover>
    </Menu>;
};

export default MarginAndGapSupport;
