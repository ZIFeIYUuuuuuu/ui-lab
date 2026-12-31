import React from "react";
import { MenuList, MenuItemRadio } from "@fluentui/react-menu";
import { makeStyles } from "@griffel/react";
import { tokens } from "@fluentui/react-theme";
import { bundleIcon } from "@fluentui/react-icons/utils";
import { CutRegular, CutFilled } from "@fluentui/react-icons/svg/cut";
import { ClipboardPasteRegular, ClipboardPasteFilled } from "@fluentui/react-icons/svg/clipboard-paste";
import { EditRegular, EditFilled } from "@fluentui/react-icons/svg/edit";
const CutIcon = bundleIcon(CutFilled, CutRegular);
const PasteIcon = bundleIcon(ClipboardPasteFilled, ClipboardPasteRegular);
const EditIcon = bundleIcon(EditFilled, EditRegular);
const useMenuListContainerStyles = makeStyles({
  container: {
    backgroundColor: tokens.colorNeutralBackground1,
    minWidth: "128px",
    minHeight: "48px",
    maxWidth: "300px",
    width: "max-content",
    boxShadow: `${tokens.shadow16}`,
    paddingTop: "4px",
    paddingBottom: "4px"
  }
});
export const RadioItems = () => {
  const styles = useMenuListContainerStyles();
  return <div className={styles.container}>
      <MenuList>
        <MenuItemRadio icon={<CutIcon />} name="font" value="segoe">
          Segoe
        </MenuItemRadio>
        <MenuItemRadio icon={<PasteIcon />} name="font" value="calibri">
          Calibri
        </MenuItemRadio>
        <MenuItemRadio icon={<EditIcon />} name="font" value="arial">
          Arial
        </MenuItemRadio>
      </MenuList>
    </div>;
};

export default RadioItems;
