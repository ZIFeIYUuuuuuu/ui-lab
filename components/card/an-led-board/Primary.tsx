import LedBoard from "./led-board.tsx";


const primary = {
  args: {
    word: "copy",
  },
};

export default function Demo() {
  return <LedBoard {...primary.args} />;
}
