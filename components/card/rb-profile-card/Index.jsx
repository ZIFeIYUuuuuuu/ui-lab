import React from "react";
import ProfileCard from "./ProfileCard.jsx";
import image0 from "./assets/0.jpg";
const photos = [image0];
export default function Index() {
  const [active, setActive] = React.useState(false);
  return (
    <div style={{ zoom: Math.min(0.92, window.innerHeight / 565) }}>
      <ProfileCard
        avatarUrl={photos[0]}
        name="Alex Reed"
        handle="alexreed"
        title="Photographer"
        onContactClick={() => setActive(!active)}
        contactText={active ? "@alexreed" : "Contact"}
      />
    </div>
  );
}
