import Component from "./swipe-button";

const story = {
  args: {
    className: "",
    secondText: "Get access",
    firstText: "Get access",
    firstClass: "bg-orange-500 text-white",
    secondClass: "bg-red-500 text-white",
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
