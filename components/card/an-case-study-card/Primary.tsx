import CaseStudyCard from "./case-study-card.tsx";


const primary = {
  args: {
    title: "How a small studio doubled its bookings with one weekly report",
    category: "Case study",
    link: "#case-study",
    type: "content",
    image:
      new URL("./assets/0.jpg", import.meta.url).href,
  },
};

export default function Demo() {
  return <CaseStudyCard {...primary.args} />;
}
