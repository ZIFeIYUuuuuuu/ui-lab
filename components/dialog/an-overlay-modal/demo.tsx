import Component from "./modal";

const story = {
  args: {
    modalSize: "sm",
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
