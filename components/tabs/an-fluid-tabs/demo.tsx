import { Inbox, Landmark, PieChart, Wallet } from "lucide-react";
import FluidTabs from "./fluid-tabs";

const meta = {
  title: "Navigation/Fluid Tabs",
  component: FluidTabs,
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
    <FluidTabs defaultActiveIndex={2}>
      <FluidTabs.List aria-label="Fluid tabs">
        <FluidTabs.Tab>
          <FluidTabs.Icon>
            <Wallet aria-hidden />
          </FluidTabs.Icon>
          <FluidTabs.Label>Accounts</FluidTabs.Label>
        </FluidTabs.Tab>
        <FluidTabs.Tab>
          <FluidTabs.Icon>
            <Inbox aria-hidden />
          </FluidTabs.Icon>
          <FluidTabs.Label>Deposits</FluidTabs.Label>
        </FluidTabs.Tab>
        <FluidTabs.Tab>
          <FluidTabs.Icon>
            <PieChart aria-hidden />
          </FluidTabs.Icon>
          <FluidTabs.Label>Funds</FluidTabs.Label>
        </FluidTabs.Tab>
      </FluidTabs.List>
    </FluidTabs>
  ),
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
