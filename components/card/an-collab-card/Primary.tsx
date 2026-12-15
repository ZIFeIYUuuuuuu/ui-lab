import CollabCard from "./collab-card.tsx";


const primary = {
  args: {
    greeting: "hello!",
    eyebrow: "Now in multiplayer",
    intro: "editing",
    conjunction: "&",
    trailing: "",
    liveLabel: "Live · 4 editing",
  },
  render: (args) => (
    <div className="w-full full-content">
      <CollabCard {...args} className="rounded-xl" />
    </div>
  ),
};

export default function Demo() {
  return primary.render(primary.args);
}
