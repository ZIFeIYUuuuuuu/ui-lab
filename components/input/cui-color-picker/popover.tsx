import { Popover as P } from "radix-ui";
export const Popover = P.Root,
  PopoverTrigger = P.Trigger,
  PopoverContent = (props) => (
    <P.Portal>
      <P.Content
        collisionPadding={8}
        sideOffset={6}
        {...props}
        className={"rounded-xl border bg-white shadow-xl " + props.className}
      />
    </P.Portal>
  );
