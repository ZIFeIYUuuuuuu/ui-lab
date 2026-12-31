import * as React from "react";
import { MenuList, MenuItemCheckbox } from "@fluentui/react-menu";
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
export const ControlledCheckboxItems = () => {
  const styles = useMenuListContainerStyles();
  const [checkedValues, setCheckedValues] = React.useState({ edit: ["cut", "paste"] });
  const onChange = (e, { name, checkedItems }) => {
    setCheckedValues((s) => {
      return s ? { ...s, [name]: checkedItems } : { [name]: checkedItems };
    });
  };
  return <div className={styles.container}>
      <MenuList checkedValues={checkedValues} onCheckedValueChange={onChange}>
        <MenuItemCheckbox icon={<CutIcon />} name="edit" value="cut">
          Cut
        </MenuItemCheckbox>
        <MenuItemCheckbox icon={<PasteIcon />} name="edit" value="paste">
          Paste
        </MenuItemCheckbox>
        <MenuItemCheckbox icon={<EditIcon />} name="edit" value="edit">
          Edit
        </MenuItemCheckbox>
      </MenuList>
    </div>;
};

export default ControlledCheckboxItems;
