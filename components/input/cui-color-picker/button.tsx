export function Button({ variant, size, className, ...props }) {
  return (
    <button
      className={
        "inline-flex items-center rounded-lg border bg-white px-3 py-2 text-sm shadow-sm hover:bg-zinc-50 " +
        className
      }
      {...props}
    />
  );
}
