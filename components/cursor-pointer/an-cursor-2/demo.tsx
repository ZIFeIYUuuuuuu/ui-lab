import Component from "./trailing-image";

const story = {
  args: {
    className: "h-96 w-full full-content",
    children: (
      <div className="h-full w-full flex items-center justify-center">
        <span className="text-[15px] text-muted-foreground">
          Move your mouse to see the trailing effect
        </span>
      </div>
    ),
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
