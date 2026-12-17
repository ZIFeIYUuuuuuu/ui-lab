export const Input = (props) => (
  <input
    {...props}
    className={"w-full rounded-md border p-2 " + props.className}
  />
);
