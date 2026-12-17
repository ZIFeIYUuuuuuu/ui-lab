import React, { useState, useEffect } from "react";
import "./styles.css";
import * as Icon from "lucide-react";
import { motion, MotionConfig } from "motion/react";
export default function Demo() {
  const [t, set] = useState(0),
    [paused, pause] = useState(
      () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    );
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => set((n) => n + 1), 3000);
    return () => clearInterval(id);
  }, [paused]);
  const icons = [
      Icon.Users,
      Icon.CreditCard,
      Icon.Rocket,
      Icon.Star,
      Icon.Mail,
      Icon.Cloud,
    ],
    events = [
      "New member",
      "Payment received",
      "Deploy complete",
      "New review",
      "Message received",
      "Backup saved",
    ],
    details = [
      "Ada joined Studio",
      "Pro plan · $29",
      "Production · v3.4",
      "Five stars from Alex",
      "Design feedback",
      "Europe · 42 MB",
    ],
    colors = ["#b59aff", "#79ffc5", "#ff9977", "#ffdc72", "#8abadf", "#78f6ff"];
  return (
    <MotionConfig reducedMotion="user">
      <section className="rep-magicpro-live-feed">
        <header className="row">
          <Icon.Radio />
          Activity{" "}
          <button className="pill" onClick={() => pause(!paused)}>
            <i className="dot" />
            {paused ? "Resume" : "Live"}
          </button>
        </header>
        {Array.from({ length: 5 }, (_, j) => {
          const n = (t + 6 - j) % 6,
            Item = icons[n];
          return (
            <motion.article
              layout="position"
              className="panel row"
              key={t - j}
              initial={{ opacity: 0, y: -44, scale: 0.95 }}
              animate={{ opacity: 1 - j * 0.19, y: 0, scale: 1 - j * 0.025 }}
              transition={{ type: "spring", stiffness: 265, damping: 23 }}
            >
              <span style={{ color: colors[n] }}>
                <Item size={20} />
              </span>
              <div>
                {events[n]}
                <p>{details[n]}</p>
              </div>
              <small>{j ? j * 3 + "s" : "now"}</small>
            </motion.article>
          );
        })}
      </section>
    </MotionConfig>
  );
}
