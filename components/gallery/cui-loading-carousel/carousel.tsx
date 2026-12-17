import React from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
export type CarouselApi = ReturnType<typeof useEmblaCarousel>[1];
const Context = React.createContext(null);
export function Carousel({ opts, plugins, setApi, ...props }) {
  const [ref, api] = useEmblaCarousel(opts, plugins);
  React.useEffect(() => {
    if (api) setApi(api);
  }, [api, setApi]);
  return (
    <Context.Provider value={{ ref, api }}>
      <div {...props} />
    </Context.Provider>
  );
}
export const CarouselContent = (props) => (
  <div ref={React.useContext(Context).ref} className="overflow-hidden">
    <div className="flex" {...props} />
  </div>
);
export const CarouselItem = (props) => (
  <div {...props} className={"shrink-0 basis-full " + props.className} />
);
function arrow(next) {
  return function Arrow({ className }) {
    const { api } = React.useContext(Context);
    return (
      <button
        aria-label={next ? "Next" : "Previous"}
        className={"grid place-items-center rounded-full bg-white " + className}
        onClick={() => (next ? api.scrollNext() : api.scrollPrev())}
      >
        {next ? <ChevronRight /> : <ChevronLeft />}
      </button>
    );
  };
}
export const CarouselNext = arrow(true),
  CarouselPrevious = arrow(false);
