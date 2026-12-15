import TransitionList from "./transition-list";

const meta = {
  title: "List/Transition List",
  component: TransitionList,
  argTypes: {},
};




const Primary = {
  args: {},
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
