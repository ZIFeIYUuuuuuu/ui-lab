// Adapted from Vercel AI Elements. Copyright 2023 Vercel, Inc. Apache-2.0.
import React from "react";
import { cn } from "../../_shared/cn.js";
const Badge = ({ variant, className, ...props }) => <span className={cn("inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium", className)} {...props} />;
import { Root as HoverCard, Trigger as HoverCardTrigger, Content } from "@radix-ui/react-hover-card";
import { Portal } from "@radix-ui/react-hover-card";
import useEmblaCarousel from "embla-carousel-react";
const HoverCardContent = ({ className, ...props }) => <Portal><Content className={cn("z-10 rounded-md border bg-white shadow-md", className)} {...props} /></Portal>;
const Viewport = React.createContext(null);
function Carousel({ setApi, children, ...props }) {
  const [ref, api] = useEmblaCarousel({ loop: true });
  React.useEffect(() => {
    setApi(api);
  }, [api, setApi]);
  return <Viewport.Provider value={ref}><div {...props}>{children}</div></Viewport.Provider>;
}
const CarouselContent = ({ children }) => <div ref={React.useContext(Viewport)} className="overflow-hidden"><div className="flex -ml-4">{children}</div></div>;
const CarouselItem = ({ className, ...props }) => <div className={cn("min-w-0 shrink-0 basis-full", className)} {...props} />;
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
const InlineCitation = ({
  className,
  ...props
}) => <span
  className={cn("group inline items-center gap-1", className)}
  {...props}
/>;
const InlineCitationText = ({
  className,
  ...props
}) => <span
  className={cn("transition-colors group-hover:bg-accent", className)}
  {...props}
/>;
const InlineCitationCard = (props) => <HoverCard closeDelay={0} openDelay={0} {...props} />;
const InlineCitationCardTrigger = ({
  sources,
  className,
  ...props
}) => <HoverCardTrigger asChild>
    <Badge
  className={cn("ml-1 rounded-full", className)}
  variant="secondary"
  {...props}
>
      {sources[0] ? <>
          {new URL(sources[0]).hostname}{" "}
          {sources.length > 1 && `+${sources.length - 1}`}
        </> : "unknown"}
    </Badge>
  </HoverCardTrigger>;
const InlineCitationCardBody = ({
  className,
  ...props
}) => <HoverCardContent className={cn("relative w-80 p-0", className)} {...props} />;
const CarouselApiContext = createContext(void 0);
const useCarouselApi = () => {
  const context = useContext(CarouselApiContext);
  return context;
};
const InlineCitationCarousel = ({
  className,
  children,
  ...props
}) => {
  const [api, setApi] = useState();
  return <CarouselApiContext.Provider value={api}>
      <Carousel className={cn("w-full", className)} setApi={setApi} {...props}>
        {children}
      </Carousel>
    </CarouselApiContext.Provider>;
};
const InlineCitationCarouselContent = (props) => <CarouselContent {...props} />;
const InlineCitationCarouselItem = ({
  className,
  ...props
}) => <CarouselItem
  className={cn("w-full space-y-2 p-4 pl-8", className)}
  {...props}
/>;
const InlineCitationCarouselHeader = ({
  className,
  ...props
}) => <div
  className={cn(
    "flex items-center justify-between gap-2 rounded-t-md bg-secondary p-2",
    className
  )}
  {...props}
/>;
const InlineCitationCarouselIndex = ({
  children,
  className,
  ...props
}) => {
  const api = useCarouselApi();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const syncState = useCallback(() => {
    if (!api) {
      return;
    }
    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);
  }, [api]);
  useEffect(() => {
    if (!api) {
      return;
    }
    syncState();
    api.on("select", syncState);
    return () => {
      api.off("select", syncState);
    };
  }, [api, syncState]);
  return <div
    className={cn(
      "flex flex-1 items-center justify-end px-3 py-1 text-muted-foreground text-xs",
      className
    )}
    {...props}
  >
      {children ?? `${current}/${count}`}
    </div>;
};
const InlineCitationCarouselPrev = ({
  className,
  ...props
}) => {
  const api = useCarouselApi();
  const handleClick = useCallback(() => {
    if (api) {
      api.scrollPrev();
    }
  }, [api]);
  return <button
    aria-label="Previous"
    className={cn("shrink-0", className)}
    onClick={handleClick}
    type="button"
    {...props}
  >
      <ArrowLeftIcon className="size-4 text-muted-foreground" />
    </button>;
};
const InlineCitationCarouselNext = ({
  className,
  ...props
}) => {
  const api = useCarouselApi();
  const handleClick = useCallback(() => {
    if (api) {
      api.scrollNext();
    }
  }, [api]);
  return <button
    aria-label="Next"
    className={cn("shrink-0", className)}
    onClick={handleClick}
    type="button"
    {...props}
  >
      <ArrowRightIcon className="size-4 text-muted-foreground" />
    </button>;
};
const InlineCitationSource = ({
  title,
  url,
  description,
  className,
  children,
  ...props
}) => <div className={cn("space-y-1", className)} {...props}>
    {title && <h4 className="truncate font-medium text-sm leading-tight">{title}</h4>}
    {url && <p className="truncate break-all text-muted-foreground text-xs">{url}</p>}
    {description && <p className="line-clamp-3 text-muted-foreground text-sm leading-relaxed">
        {description}
      </p>}
    {children}
  </div>;
const InlineCitationQuote = ({
  children,
  className,
  ...props
}) => <blockquote
  className={cn(
    "border-muted border-l-2 pl-3 text-muted-foreground text-sm italic",
    className
  )}
  {...props}
>
    {children}
  </blockquote>;
const citation = {
  sources: [
    {
      description: "A comprehensive study on the recent developments in natural language processing technologies and their applications.",
      title: "Advances in Natural Language Processing",
      url: "https://example.com/nlp-advances"
    },
    {
      description: "An overview of the most significant machine learning breakthroughs in the past year.",
      title: "Breakthroughs in Machine Learning",
      url: "https://mlnews.org/breakthroughs"
    },
    {
      description: "A report on how artificial intelligence is transforming healthcare and diagnostics.",
      title: "AI in Healthcare: Current Trends",
      url: "https://healthai.com/trends"
    },
    {
      description: "A discussion on the ethical considerations and challenges in the development of AI.",
      title: "Ethics of Artificial Intelligence",
      url: "https://aiethics.org/overview"
    },
    {
      description: "Insights into the technical challenges and solutions for scaling deep learning architectures.",
      title: "Scaling Deep Learning Models",
      url: "https://deeplearninghub.com/scaling-models"
    },
    {
      description: "A summary of the latest benchmarks and evaluation metrics for natural language understanding systems.",
      title: "Natural Language Understanding Benchmarks",
      url: "https://nlubenchmarks.com/latest"
    }
  ],
  text: "The technology continues to evolve rapidly, with new breakthroughs being announced regularly"
};
const Example = () => <p className="text-sm leading-relaxed">
    According to recent studies, artificial intelligence has shown remarkable
    progress in natural language processing.{" "}
    <InlineCitation>
      <InlineCitationText>{citation.text}</InlineCitationText>
      <InlineCitationCard>
        <InlineCitationCardTrigger
  sources={citation.sources.map((source) => source.url)}
/>
        <InlineCitationCardBody>
          <InlineCitationCarousel>
            <InlineCitationCarouselHeader>
              <InlineCitationCarouselPrev />
              <InlineCitationCarouselNext />
              <InlineCitationCarouselIndex />
            </InlineCitationCarouselHeader>
            <InlineCitationCarouselContent>
              {citation.sources.map((source) => <InlineCitationCarouselItem key={source.url}>
                  <InlineCitationSource
  description={source.description}
  title={source.title}
  url={source.url}
/>
                </InlineCitationCarouselItem>)}
            </InlineCitationCarouselContent>
          </InlineCitationCarousel>
        </InlineCitationCardBody>
      </InlineCitationCard>
    </InlineCitation>
    .
  </p>;
var stdin_default = Example;
export {
  InlineCitation,
  InlineCitationCard,
  InlineCitationCardBody,
  InlineCitationCardTrigger,
  InlineCitationCarousel,
  InlineCitationCarouselContent,
  InlineCitationCarouselHeader,
  InlineCitationCarouselIndex,
  InlineCitationCarouselItem,
  InlineCitationCarouselNext,
  InlineCitationCarouselPrev,
  InlineCitationQuote,
  InlineCitationSource,
  InlineCitationText,
  stdin_default as default
};
