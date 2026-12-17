export const Badge = ({ variant, ...props }) => (
  <span
    {...props}
    className={"rounded-full bg-zinc-100 px-2 text-xs " + props.className}
  />
);
