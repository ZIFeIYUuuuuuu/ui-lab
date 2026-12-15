import RevealImageList from "./reveal-image";

const meta = {
  title: "List/Reveal image",
  component: RevealImageList,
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
