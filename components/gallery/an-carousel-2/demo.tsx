import Component from "./image-carousel";

const story = {
  args: {
    items: [
      {
        id: 1,
        title: "Item 1",
        image:
          "./assets/1497366216548-37526070297c.jpg",
      },
      {
        id: 2,
        title: "Item 2",
        image:
          "./assets/1500530855697-b586d89ba3ee.jpg",
      },
      {
        id: 3,
        title: "Item 3",
        image:
          "./assets/1501785888041-af3ef285b470.jpg",
      },
      {
        id: 4,
        title: "Item 4",
        image:
          "./assets/1511818966892-d7d671e672a2.jpg",
      },
      {
        id: 5,
        title: "Item 4",
        image:
          "./assets/1600607687920-4e2a09cf159d.jpg",
      },
    ],
  },
};

export default function Demo() {
  return <Component {...story.args} />;
}
