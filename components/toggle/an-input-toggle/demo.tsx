import Component from "./toggle-switch";

const story = {
  args: {
    defaultChecked: false,
    onChange: () => {},
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
