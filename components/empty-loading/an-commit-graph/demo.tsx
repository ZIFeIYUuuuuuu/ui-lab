import CommitGraph from "./commit-graph";

const meta = {
  title: "Graphs/Commit Graph",
  component: CommitGraph,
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
