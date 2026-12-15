import { Code, List, SquaresFour } from "./story-icons.js";
import GooeyTabs from "./gooey-tabs";

const meta = {
  title: "Navigation/Gooey Tabs",
  component: GooeyTabs,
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
    <GooeyTabs defaultActiveIndex={2}>
      <GooeyTabs.List>
        <GooeyTabs.Tab color="bg-zinc-600 hover:bg-zinc-700 active:bg-zinc-900" label="API">
          <GooeyTabs.Icon>
            <Code weight="duotone" aria-hidden />
          </GooeyTabs.Icon>
          <GooeyTabs.Label>API</GooeyTabs.Label>
        </GooeyTabs.Tab>
        <GooeyTabs.Tab color="bg-zinc-600 hover:bg-zinc-700 active:bg-zinc-900" label="Docs">
          <GooeyTabs.Icon>
            <List weight="duotone" aria-hidden />
          </GooeyTabs.Icon>
          <GooeyTabs.Label>Docs</GooeyTabs.Label>
        </GooeyTabs.Tab>
        <GooeyTabs.Tab
          color="bg-violet-600 hover:bg-violet-700 active:bg-violet-900"
          label="Components"
        >
          <GooeyTabs.Icon>
            <SquaresFour weight="duotone" aria-hidden />
          </GooeyTabs.Icon>
          <GooeyTabs.Label>Components</GooeyTabs.Label>
        </GooeyTabs.Tab>
      </GooeyTabs.List>
    </GooeyTabs>
  ),
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
