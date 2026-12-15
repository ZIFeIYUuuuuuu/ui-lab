import { CardComment } from "./card-comment.tsx";


const primary = {
  args: {
    commenter: "Anna ",
    replier: "Sumana",
  },
};

export default function Demo() {
  return <CardComment {...primary.args} />;
}
