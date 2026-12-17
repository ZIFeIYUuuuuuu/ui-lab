export const InputGroup = (props) => (
  <div
    {...props}
    className={
      "flex items-center gap-3 rounded-lg border px-3 py-2 " + props.className
    }
  />
);
export const InputGroupInput = (props) => (
  <input {...props} className={"min-w-0 flex-1 " + props.className} />
);
export const InputGroupAddon = ({ align, ...props }) => <span {...props} />;
export const InputGroupText = "span";
export const InputGroupButton = ({ size, variant, ...props }) => (
  <button {...props} />
);
