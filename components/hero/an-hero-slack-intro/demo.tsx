import Component from "./slack-intro";

const story = {
  args: {
    animateOut: false,
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
