import OrbitingItems3D, { LucideIcons } from "./orbiting-items-3-d";

const meta = {
  title: "List/Orbiting Items 3 D",
  component: OrbitingItems3D,
  argTypes: {},
};




const Primary = {
  args: {
    radiusX: 120,
    radiusY: 30,
    items: LucideIcons,
    duration: 25,
    tiltAngle: 360 - 30,
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
