import Component from "./spinner";

const story = {
  args: {
    className: "bg-linear-to-bl from-foreground to-accent",
    outerSize: "h-8 w-8",
    childSize: "h-6 w-6",
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
