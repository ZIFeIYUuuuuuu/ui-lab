import MenuAnimation from "./menu-animation";

const meta = {
  title: "List/Menu Animation",
  component: MenuAnimation,
  argTypes: {},
};




const Primary = {
  args: {
    menuItems: ["Home", "Features", "Company", "FAQs", "Terms of Use", "Get In Touch"],
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
