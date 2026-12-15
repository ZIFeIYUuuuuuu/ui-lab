import GlowingCard from "./glowing-card.tsx";


const primary = {
  args: {
    fromColor: "#4158D0",
    viaColor: "#C850C0",
    toColor: "#FFCC70",
  },
};

export default function Demo() {
  return <GlowingCard {...primary.args} />;
}
