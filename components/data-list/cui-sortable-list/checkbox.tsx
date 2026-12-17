import * as C from "@radix-ui/react-checkbox";
export const Checkbox = (props) => (
  <C.Root
    {...props}
    className={
      "size-5 rounded border data-[state=checked]:bg-black data-[state=checked]:text-white " +
      props.className
    }
  >
    <C.Indicator>✓</C.Indicator>
  </C.Root>
);
