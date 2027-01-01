import * as React from "react";
import { Toolbar, ToolbarButton, ToolbarDivider } from "@fluentui/react-toolbar";
import { Popover, PopoverSurface, PopoverTrigger } from "@fluentui/react-popover";
import { Button } from "@fluentui/react-button";
import { MathFormatLinear24Regular } from "@fluentui/react-icons/svg/math-format-linear";
import { Image24Regular } from "@fluentui/react-icons/svg/image";
import { Table24Filled } from "@fluentui/react-icons/svg/table";
export const WithPopover = (props) => {
  const [open, setOpen] = React.useState();
  return <Toolbar aria-label="with Popover" {...props} size="small">
      <Popover
    withArrow
    trapFocus
    open={open === "first"}
    onOpenChange={(_, data) => setOpen(data.open ? "first" : void 0)}
  >
        <PopoverTrigger disableButtonEnhancement>
          <ToolbarButton aria-label="Insert image" icon={<Image24Regular />} />
        </PopoverTrigger>
        <PopoverSurface>
          <div>
            <h3>Insert Image</h3>
            <Button onClick={() => setOpen(void 0)}>Close</Button>
          </div>
        </PopoverSurface>
      </Popover>
      <Popover
    withArrow
    trapFocus
    open={open === "second"}
    onOpenChange={(_, data) => setOpen(data.open ? "second" : void 0)}
  >
        <PopoverTrigger disableButtonEnhancement>
          <ToolbarButton appearance="primary" icon={<Table24Filled />} aria-label="Insert Table" />
        </PopoverTrigger>
        <PopoverSurface>
          <div>
            <h3>Insert Table</h3>
            <Button onClick={() => setOpen(void 0)}>Close</Button>
          </div>
        </PopoverSurface>
      </Popover>
      <Popover
    withArrow
    trapFocus
    open={open === "third"}
    onOpenChange={(_, data) => setOpen(data.open ? "third" : void 0)}
  >
        <PopoverTrigger disableButtonEnhancement>
          <ToolbarButton aria-label="Insert Formula" icon={<MathFormatLinear24Regular />} />
        </PopoverTrigger>
        <PopoverSurface>
          <div>
            <h3>Insert Formula</h3>
            <Button onClick={() => setOpen(void 0)}>Close</Button>
          </div>
        </PopoverSurface>
      </Popover>
      <ToolbarDivider />
      <Popover
    withArrow
    trapFocus
    open={open === "fourth"}
    onOpenChange={(_, data) => setOpen(data.open ? "fourth" : void 0)}
  >
        <PopoverTrigger disableButtonEnhancement>
          <ToolbarButton>Quick Actions</ToolbarButton>
        </PopoverTrigger>
        <PopoverSurface>
          <div>
            <h3>Quick Actions</h3>
            <Button onClick={() => setOpen(void 0)}>Close</Button>
          </div>
        </PopoverSurface>
      </Popover>
    </Toolbar>;
};

export default WithPopover;
