import MaskText from "./mask-text";

export default function Demo() {
  return <MaskText originalText="Daylight" revealText="Midnight" className="h-full w-full [&>.absolute]:text-white" />;
}
