import { ArrowRight } from "lucide-react";
import CardStack, { useCardStack } from "./card-stack.tsx";
import {
  CARD_STACK_MASK_IDS,
  CardStackProfileCard,
  type CardStackProfileItem,
  CardStackProfileLiveRegion,
  CardStackProfileMasks,
} from "./card-stack-profile.tsx";


const demoCards: CardStackProfileItem[] = [
  {
    id: "hari",
    image:
      new URL("./assets/0.png", import.meta.url).href,
    title: "Hari Lamichhane",
    tagline: "Software Engineer",
    counts: { like: 142, comment: 23 },
    maskId: CARD_STACK_MASK_IDS[0],
  },
  {
    id: "sudha",
    image:
      new URL("./assets/1.png", import.meta.url).href,
    title: "Sudha Shrestha",
    tagline: "ML Engineer",
    counts: { like: 98, comment: 17 },
    maskId: CARD_STACK_MASK_IDS[1],
  },
  {
    id: "sofia",
    image:
      new URL("./assets/2.png", import.meta.url).href,
    title: "Sofia",
    tagline: "Software Engineer",
    counts: { like: 176, comment: 41 },
    maskId: CARD_STACK_MASK_IDS[2],
  },
  {
    id: "someone",
    image:
      new URL("./assets/3.png", import.meta.url).href,
    title: "Someone",
    tagline: "Doctor",
    counts: { like: 64, comment: 12 },
    maskId: CARD_STACK_MASK_IDS[3],
  },
  {
    id: "ammy",
    image:
      new URL("./assets/4.png", import.meta.url).href,
    title: "Ammy",
    tagline: "Pilot",
    counts: { like: 211, comment: 33 },
    maskId: CARD_STACK_MASK_IDS[0],
  },
  {
    id: "bhagwati",
    image:
      new URL("./assets/5.png", import.meta.url).href,
    title: "Bhagwati",
    tagline: "Pharmacist",
    counts: { like: 87, comment: 9 },
    maskId: CARD_STACK_MASK_IDS[1],
  },
];

function StoryLiveRegion() {
  const { activeItem } = useCardStack<CardStackProfileItem>();
  return <CardStackProfileLiveRegion item={activeItem} />;
}

const primary = {
  args: {
    items: demoCards,
    depth: 3,
    children: null,
  },
  render: ({ items, depth }) => (
    <div className="full-content w-full">
      <CardStack items={items} depth={depth}>
        <section
          aria-label="Interactive card stack"
          className="relative mx-auto w-full max-w-sm overflow-hidden"
        >
          <CardStackProfileMasks />

          <div className="relative flex flex-col px-6 pb-12 pt-16">
            <StoryLiveRegion />

            <CardStack.Viewport className="h-96">
              <CardStack.List>
                {(item: CardStackProfileItem, index, layer) => (
                  <CardStackProfileCard
                    key={item.id}
                    item={item}
                    index={index}
                    layer={layer}
                    footerTrailing={
                      index === 0 ? (
                        <CardStack.Trigger aria-label="Show next card" className="ml-auto">
                          <ArrowRight
                            aria-hidden
                            className="size-5 shrink-0 text-muted-foreground"
                          />
                        </CardStack.Trigger>
                      ) : (
                        <ArrowRight
                          aria-hidden
                          className="ml-auto size-5 shrink-0 text-muted-foreground"
                        />
                      )
                    }
                  />
                )}
              </CardStack.List>
            </CardStack.Viewport>
          </div>
        </section>
      </CardStack>
    </div>
  ),
};

export default function Demo() {
  return primary.render(primary.args);
}
