import OrbitingItems, { testOrbitingItems } from "./orbiting-items";

const meta = {
  title: "List/Orbiting Items",
  component: OrbitingItems,
  argTypes: {},
};




const Primary = {
  args: {
    items: testOrbitingItems,
    radius: 50,
    pauseOnHover: false,
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
