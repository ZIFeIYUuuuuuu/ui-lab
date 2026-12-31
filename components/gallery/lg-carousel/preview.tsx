import {
  GlassCarousel,
  GlassCarouselControls,
  GlassCarouselIndicators,
  GlassCarouselItem,
  GlassCarouselPlay,
  GlassCarouselSlides,
} from "./glass-carousel";

const scenes = ["Ridge at sunrise", "Layers of mist", "Morning light", "Valley trail", "Breaking waves"];

export default function Preview() {
  return (
    <div className="w-full max-w-4xl">
      <GlassCarousel
        aria-label="Landscapes"
        interval={3700}
        defaultPage={2}
        slideSize="min(63cqw, 360px, 66dvh)"
      >
        <GlassCarouselSlides bend>
          {scenes.map((label, index) => (
            <GlassCarouselItem key={label}>
              <figure className="relative aspect-[5/4] overflow-hidden rounded-[18px]">
                <img
                  src={"./assets/" + index + ".jpg"}
                  alt={label}
                  draggable={false}
                  className="size-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/55 to-transparent px-4 pt-8 pb-3 text-sm font-medium text-white">
                  {label}
                </figcaption>
              </figure>
            </GlassCarouselItem>
          ))}
        </GlassCarouselSlides>
        <GlassCarouselControls className="justify-center">
          <GlassCarouselPlay />
          <GlassCarouselIndicators />
        </GlassCarouselControls>
      </GlassCarousel>
    </div>
  );
}
