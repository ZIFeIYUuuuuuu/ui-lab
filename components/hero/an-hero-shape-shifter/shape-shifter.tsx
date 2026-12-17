import Marquee from "./marquee";
import { cn } from "../../_shared/cn.js";

const images: { src: string; alt: string; className?: string }[] = [
  {
    src: "./assets/photo-1465804575741-338df8554e02.jpg",
    alt: "Image 1",
  },
  {
    src: "./assets/photo-1495985812444-236d6a87bdd9.jpg",
    alt: "Image 3",
  },
  {
    src: "./assets/photo-1451976426598-a7593bd6d0b2.jpg",
    alt: "Image 2",
  },
  {
    src: "./assets/photo-1479839672679-a46483c0e7c8.jpg",
    alt: "Image 4",
  },
  {
    src: "./assets/photo-1611816055460-618287c870bd.jpg",
    alt: "Image 5",
  },
];

const placeholderChildren = (
  /* Marquee is optional and can be replaced with a different component like video. */
  <Marquee className="absolute inset-0 [--gap:2px]" applyMask={false} pauseOnHover>
    {images.map((image, index) => (
      /* Use `next/image` and remove the line below. */
      /* eslint-disable-next-line @next/next/no-img-element */
      <img key={`image_${index}`} {...image} alt={image.alt ?? ""} />
    ))}
  </Marquee>
);

export default function ShapeShifter({
  prefix = "Shape",
  suffix = "Shifter",
  className,
  containerClassName,
  children,
}: {
  className?: string;
  containerClassName?: string;
  children?: React.ReactNode;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "group/shifter flex min-h-96 w-full min-w-fit flex-col items-center justify-center gap-3 text-[22px] font-semibold tracking-tight text-foreground transition-all sm:flex-row",
        containerClassName,
      )}
    >
      <div>{prefix}</div>
      <div
        className={cn(
          "relative animate-[shape-shift] overflow-hidden bg-foreground p-0 transition-all ease-in-out direction-alternate repeat-infinite group-hover/shifter:[animation-play-state:paused]",
          className,
        )}
        // Magic number based on length of images.
        style={{ animationDuration: "8s" }}
      >
        {children ?? placeholderChildren}
      </div>
      <div>{suffix}</div>
    </div>
  );
}
