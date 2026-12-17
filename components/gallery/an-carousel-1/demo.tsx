import Component from "./expandable";

const story = {
  args: {
    autoPlay: true,
    className: "w-full min-w-72",
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
