import NavTabs from "./nav-tabs";

const meta = {
  title: "Navigation/Nav Tabs",
  component: NavTabs,
  argTypes: {},
};




const Primary = {
  args: {
    tabs: ["Profile", "Search", "About Us", "Contact Us", "Settings"],
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
