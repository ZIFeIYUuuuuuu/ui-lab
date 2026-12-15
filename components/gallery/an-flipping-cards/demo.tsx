import { PlusCircle } from "lucide-react";
import FlippingCards, { getFlippingCardsAccent } from "./flipping-cards";
import Marquee from "./marquee";

const demoItems = [
  {
    font: "Antonov AN-255",
    title: "Aa",
    image:
      "./assets/photo-1718889874468-3a56b84bb2e7.jpg",
  },
  {
    font: "Boeing 747",
    title: "Bb",
    image:
      "./assets/premium_photo-1717916843908-7bbee16bad20.jpg",
  },
  {
    font: "Cessna 172",
    title: "Cc",
    image:
      "./assets/photo-1718743256288-e77382a88aaf.jpg",
  },
  {
    font: "Dassault Falcon 7X",
    title: "Dd",
    image:
      "./assets/photo-1718889874468-3a56b84bb2e7.jpg",
  },
  {
    font: "Embraer EMB 120 ",
    title: "Ee",
    image:
      "./assets/photo-1718792679559-5cfd607bb564.jpg",
  },
  {
    font: "Fokker F100",
    title: "Ff",
    image:
      "./assets/photo-1718397172443-48185c6bb4e1.jpg",
  },
];

const meta = {
  title: "List/Flipping Cards",
  component: FlippingCards,
};




const Primary = {
  render: () => (
    <FlippingCards>
      {demoItems.map((item, index) => (
        <FlippingCards.Item key={item.title}>
          <FlippingCards.Item.Front className="flex bg-background">
            <div className="flex w-full flex-col border border-border px-3 py-4 text-foreground">
              <span className="border-t-2 border-foreground pt-1 text-[13px] font-medium">
                {item.font}
              </span>
              <span className="mt-4 border-b-2 border-foreground px-1 pb-2 text-6xl font-semibold tracking-tight">
                {item.title}
              </span>
              <div className="mt-auto flex items-center justify-between text-[13px] text-muted-foreground">
                <span className="tabular-nums">{index + 1}</span>
                <PlusCircle className="size-4" />
              </div>
            </div>
          </FlippingCards.Item.Front>
          <FlippingCards.Item.Back
            className="flex flex-col justify-between overflow-hidden py-4 text-accent-foreground"
            style={{ backgroundColor: getFlippingCardsAccent(index) }}
          >
            <img alt="" src={item.image} className="size-32 px-2" />
            <Marquee className="text-4xl font-semibold tracking-tight" applyMask={false}>
              {item.font.split(" ")[0]}
            </Marquee>
            <div className="flex items-center justify-between px-3 text-[13px] font-medium">
              <span>See more</span>
              <PlusCircle className="size-4" />
            </div>
          </FlippingCards.Item.Back>
        </FlippingCards.Item>
      ))}
    </FlippingCards>
  ),
};

const args = { ...meta.args, ...Primary.args };
const Component = meta.component;
export default function Demo() {
  return Primary.render ? Primary.render(args) : <Component {...args} />;
}
