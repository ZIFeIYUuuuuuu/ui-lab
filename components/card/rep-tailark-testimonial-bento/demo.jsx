import React from "react";
const photo0 = new URL("./assets/0.jpg", import.meta.url).href;
const photo1 = new URL("./assets/1.jpg", import.meta.url).href;
const photo2 = new URL("./assets/2.jpg", import.meta.url).href;
const photo3 = new URL("./assets/3.jpg", import.meta.url).href;
const people = ["Olivia Rhye", "Jackson Cole", "Mia Chen", "Noah Lane"],
  photos = [photo0, photo1, photo2, photo3];
export default function Demo() {
  return (
    <main className="tailark-testimonial-bento">
      {people.map((name, i) => (
        <article key={name} tabIndex={0}>
          <div className="row">
            <img className="avatar" src={photos[i]} alt="" />
            <div>
              <b>{name}</b>
              <small>
                {
                  [
                    "Founder, Layers",
                    "Design, Orbit",
                    "Product, Capsule",
                    "Director, North",
                  ][i]
                }
              </small>
            </div>
          </div>
          <div>
            “
            {
              [
                "Our first prototype was live before the end of the workshop. That changed the conversation.",
                "Every review starts with something we can touch.",
                "We shipped in days.",
                "The little details stayed intact from our first sketch to launch.",
              ][i]
            }
            ”
          </div>
        </article>
      ))}
    </main>
  );
}
