import AvatarList from "./avatar-list";

const meta = {
  title: "List/Avatar List",
  component: AvatarList,
  argTypes: {
    size: {
      control: { type: "select" },
      options: ["sm", "md", "lg"],
    },
  },
};




const Primary = {
  args: {
    size: "md",
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
