import { Stack, IconButton, Button } from "@primer/react";
import { InboxIcon, GearIcon, KebabHorizontalIcon } from "@primer/octicons-react";
import React from "react";

const Example = () => <Stack gap="spacious">
    <Stack gap="condensed">
      <div>
        <strong>Indicator on button boundary</strong>
        <div>Use when the notification applies to the whole control.</div>
      </div>
      <Stack direction="horizontal" gap="normal">
        <IconButton icon={InboxIcon} aria-label="Inbox (new activity)" notificationIndicator="button" />
      </Stack>
    </Stack>
    <Stack gap="condensed">
      <div>
        <strong>Indicator on icon or leading visual</strong>
        <div>Use the leading visual for Button and the icon for IconButton.</div>
      </div>
      <Stack direction="horizontal" gap="normal">
        <Button
  leadingVisual={GearIcon}
  aria-label="Saved view menu (update available)"
  notificationIndicator="leadingVisual"
>
          View
        </Button>
        <IconButton icon={KebabHorizontalIcon} aria-label="More options (new activity)" notificationIndicator="icon" />
      </Stack>
    </Stack>
  </Stack>;
export default Example;
