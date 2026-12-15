"use client";

import { motion } from "motion/react";

const cards = [
  {
    src: new URL("./assets/0.jpg", import.meta.url).href,
    angle: "8deg",
  },
  {
    src: new URL("./assets/1.jpg", import.meta.url).href,
    angle: "-15deg",
  },
  {
    src: new URL("./assets/2.jpg", import.meta.url).href,
    angle: "-5deg",
  },
  {
    src: new URL("./assets/3.jpg", import.meta.url).href,
    angle: "10deg",
  },
  {
    src: new URL("./assets/4.jpg", import.meta.url).href,
    angle: "-5deg",
  },
];

interface CustomProps {
  index: number;
  angle: string;
}

const cardVariants = {
  hidden: { opacity: 0, scale: 0.2 },
  visible: (custom: CustomProps) => ({
    opacity: 1,
    scale: 1,
    rotate: custom.angle,
    transition: {
      delay: custom.index * 0.1,
      duration: 0.3,
      type: "spring" as const,
      stiffness: 150,
      damping: 20,
      mass: 0.5,
    },
  }),
};

export default function ImagesReveal() {
  return (
    <div>
      <h1 className="text-center text-lg font-semibold leading-tight text-foreground">
        Image Reveal
      </h1>
      <div className="relative my-10 ml-10 flex flex-row justify-center md:ml-20">
        {cards.map((card, i) => (
          <motion.img
            key={i}
            className="relative -ml-10 size-24 rounded-xl border-[6px] border-white object-cover shadow-lg md:-ml-20 md:size-36"
            src={card.src}
            custom={{ index: i, angle: card.angle }}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            whileHover={{
              scale: 1,
              rotate: "0deg",
              zIndex: 10,
              transition: { duration: 0.3, type: "spring", stiffness: 150, damping: 20 },
            }}
          />
        ))}
      </div>
    </div>
  );
}
