import ShiftTabs from "./shift-tabs";

const meta = {
  title: "Navigation/Shift Tabs",
  component: ShiftTabs,
  args: {
    children: null,
  },
  argTypes: {
    children: { control: false },
  },
};




const Primary = {
  args: { children: null },
  render: () => (
    <ShiftTabs defaultActiveIndex={0}>
      <ShiftTabs.List aria-label="Shift tabs">
        <ShiftTabs.Tab label="Issues">
          <ShiftTabs.Label>Issues</ShiftTabs.Label>
        </ShiftTabs.Tab>
        <ShiftTabs.Tab label="Pull Requests">
          <ShiftTabs.Label>Pull Requests</ShiftTabs.Label>
        </ShiftTabs.Tab>
        <ShiftTabs.Tab label="Actions">
          <ShiftTabs.Label>Actions</ShiftTabs.Label>
        </ShiftTabs.Tab>
        <ShiftTabs.Tab label="Projects">
          <ShiftTabs.Label>Projects</ShiftTabs.Label>
        </ShiftTabs.Tab>
      </ShiftTabs.List>
    </ShiftTabs>
  ),
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
