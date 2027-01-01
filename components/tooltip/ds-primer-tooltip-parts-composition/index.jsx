import React, { useState } from "react";
import classes from "./Tooltip.features.stories.module.css";
import { Tooltip, ActionMenu, Button, ActionList } from "@primer/react";
import { TriangleDownIcon } from "@primer/octicons-react";

function SaveDraftButton() {
  return <div>
      <Tooltip.Trigger render={<Button>Save draft</Button>} />
    </div>;
}

const Example = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className={classes.PaddedContainer}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Tooltip.Root>
          <SaveDraftButton />
          <Tooltip.Popup direction="s" keybindingHint="Mod+S">
            Save changes locally
          </Tooltip.Popup>
        </Tooltip.Root>

        <Tooltip.Root disabled={menuOpen}>
          <ActionMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <ActionMenu.Anchor>
              <Tooltip.Trigger render={<Button trailingAction={TriangleDownIcon}>More actions</Button>} />
            </ActionMenu.Anchor>
            <ActionMenu.Overlay>
              <ActionList>
                <ActionList.Item>Preview draft</ActionList.Item>
                <ActionList.Item>Duplicate draft</ActionList.Item>
                <ActionList.Item variant="danger">Discard draft</ActionList.Item>
              </ActionList>
            </ActionMenu.Overlay>
          </ActionMenu>
          <Tooltip.Popup direction="s">More draft actions</Tooltip.Popup>
        </Tooltip.Root>
      </div>
    </div>;
};
export default Example;
