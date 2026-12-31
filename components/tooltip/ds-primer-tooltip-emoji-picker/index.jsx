import { Tooltip, Button } from "@primer/react";
import React from "react";

const Example = () => {
  const emojis = [
    { emoji: "\u{1F600}", name: "Grinning Face" },
    { emoji: "\u{1F60D}", name: "Heart Eyes" },
    { emoji: "\u{1F389}", name: "Party Popper" },
    { emoji: "\u{1F44D}", name: "Thumbs Up" },
    { emoji: "\u2764\uFE0F", name: "Red Heart" },
    { emoji: "\u{1F525}", name: "Fire" },
    { emoji: "\u{1F4AF}", name: "Hundred Points" },
    { emoji: "\u{1F680}", name: "Rocket" },
    { emoji: "\u2B50", name: "Star" },
    { emoji: "\u{1F3AF}", name: "Direct Hit" },
    { emoji: "\u{1F4A1}", name: "Light Bulb" },
    { emoji: "\u{1F31F}", name: "Glowing Star" },
    { emoji: "\u{1F38A}", name: "Confetti Ball" },
    { emoji: "\u2728", name: "Sparkles" },
    { emoji: "\u{1F308}", name: "Rainbow" }
  ];
  return <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(5, 1fr)",
      gap: "4px",
      maxWidth: "200px",
      padding: "16px"
    }}
  >
      {emojis.map((emojiItem, index) => <Tooltip key={index} text={emojiItem.name} direction="n" delay="long">
          <Button
    aria-label={emojiItem.name}
    variant="invisible"
    size="small"
    style={{
      fontSize: "18px",
      padding: "8px",
      minWidth: "32px",
      minHeight: "32px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}
  >
            {emojiItem.emoji}
          </Button>
        </Tooltip>)}
    </div>;
};
export default Example;
