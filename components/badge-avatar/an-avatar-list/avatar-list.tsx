import { cn } from "../../_shared/cn.js";

const data = [
  {
    name: "John Doe",
    position: "Software Engineer",
    image:
      "./assets/photo-1633332755192-727a05c4013d.jpg",
  },
  {
    name: "Jane Smith",
    position: "Product Manager",
    image:
      "./assets/photo-1582610285985-a42d9193f2fd.jpg",
  },
  {
    name: "David Johnson",
    position: "UX Designer",
    image:
      "./assets/photo-1530268729831-4b0b9e170218.jpg",
  },
  {
    name: "Emily Davis",
    position: "Frontend Developer",
    image:
      "./assets/photo-1438761681033-6461ffad8d80.jpg",
  },
  {
    name: "Michael Wilson",
    position: "Backend Developer",
    image:
      "./assets/photo-1564564321837-a57b7070ac4f.jpg",
  },
  {
    name: "Sarah Thompson",
    position: "Data Scientist",
    image:
      "./assets/photo-1573496799515-eebbb63814f2.jpg",
  },
];

interface AvatarData {
  name: string;
  position: string;
  image: string;
}

export default function AvatarList({
  size = "md",
  className,
  items,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  items?: AvatarData[];
}) {
  const avatars = items ?? data;
  const sizes: Record<"sm" | "md" | "lg", string> = {
    lg: "m-3 size-16",
    md: "m-2 size-12",
    sm: "m-1 size-8",
  };

  return (
    <div className={cn("flex py-12", className)}>
      {avatars.map((item, index) => (
        <div
          key={`${item.name}-${index}`}
          className={cn(
            "group/avatar relative z-0 flex scale-100 items-center transition-transform duration-200 ease-in-out hover:z-10 hover:scale-110",
            index > 0 && "-ml-3",
          )}
        >
          <div className="relative overflow-hidden rounded-full bg-card">
            <div className="bg-size pointer-events-none absolute h-full w-full animate-bg-position from-violet-500 from-30% via-cyan-400 via-50% to-pink-500 to-80% bg-[length:300%_auto] opacity-15 group-hover/avatar:bg-linear-to-r" />
            <div className="z-1 blur-lg" />
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              decoding="async"
              className={cn("rounded-full object-cover", sizes[size] ?? sizes.md)}
            />
          </div>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 translate-y-2 transform whitespace-nowrap rounded-lg bg-foreground px-3 py-2 text-background opacity-0 shadow-lg transition-all duration-300 ease-in-out group-hover/avatar:-translate-y-2 group-hover/avatar:opacity-100">
            <div className="text-[15px] font-medium leading-tight">{item.name}</div>
            <div className="text-[13px] leading-tight text-background/70">{item.position}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
