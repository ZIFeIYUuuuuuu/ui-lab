import FlipCard from "./flip-card.tsx";


const primary = {
  args: {
    rotate: "y",
  },
  render: ({ rotate }) => (
    <FlipCard rotate={rotate}>
      <FlipCard.Front className="overflow-hidden rounded-4xl [corner-shape:squircle] shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.08),0_16px_32px_-12px_rgb(0_0_0/0.6)]">
        <img
          src={new URL("./assets/0.jpg", import.meta.url).href}
          alt="A laptop with code on screen"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute inset-x-6 bottom-6 flex flex-col gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
            Topic
          </span>
          <span className="text-2xl font-semibold leading-tight tracking-tight text-white">
            Programming
          </span>
        </div>
      </FlipCard.Front>
      <FlipCard.Back className="flex flex-col rounded-4xl [corner-shape:squircle] bg-card p-6 text-card-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.04),0_1px_1px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.05),0_16px_32px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),inset_0_1px_0_rgb(255_255_255/0.08),0_16px_32px_-12px_rgb(0_0_0/0.6)] dark:bg-zinc-900">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Topic
        </span>
        <h3 className="mt-1.5 text-2xl font-semibold leading-tight tracking-tight">
          What is programming?
        </h3>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
          Writing step-by-step instructions, called programs, that a computer follows to perform a
          task.
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-[13px] font-medium">
          <span className="text-muted-foreground">3 min read</span>
          <span aria-hidden>&rarr;</span>
        </div>
      </FlipCard.Back>
    </FlipCard>
  ),
};

export default function Demo() {
  return primary.render(primary.args);
}
