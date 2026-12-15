import Rings from "./ring-chart";

const meta = {
  title: "Graphs/Ring Chart",
  component: Rings,
  argTypes: {},
};




const Primary = {
  args: {
    size: 96,
    gap: 4,
    width: 20,
    rings: [
      {
        progress: 10,
        trackClassName: "text-rose-600/10",
        progressClassName: "text-rose-600",
      },
      {
        progress: 60,
        trackClassName: "text-lime-500/20",
        progressClassName: "text-lime-500",
      },
      {
        progress: 40,
        trackClassName: "text-teal-400/30",
        progressClassName: "text-teal-400",
      },
    ],
  },
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
