import Component from "./hero-section";

const story = {
  args: {
    className: "h-[800px]",
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
