import SwapTextCard from "./swap-text-card.tsx";


const primary = {
  args: {
    initialText: "Hand-crafted ✍️ interaction animation on internet",
    finalText:
      "Animata is developed by a passionate team of developers who love animations. We study the best interactions from top websites and bring them to you, saving you hours of development time.",
  },
};

export default function Demo() {
  return <SwapTextCard {...primary.args} />;
}
