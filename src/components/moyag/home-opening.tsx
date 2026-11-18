import { HomeOpeningMotion } from "./home-opening-motion";
import styles from "./home-opening.module.css";

// This runs while the HTML is parsed, before the client shell can paint.
const startOpening = `
(() => {
  if (location.pathname !== "/" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  root.setAttribute("data-home-opening-active", "");
  function stop() {
    root.removeAttribute("data-home-opening-active");
    removeEventListener("moyag-opening-finished", stop);
    removeEventListener("keydown", onKey);
    removeEventListener("focusin", stop);
    removeEventListener("pointerdown", stop);
    clearTimeout(timer);
    dispatchEvent(new Event("moyag-opening-ended"));
  }
  function onKey(event) { if (event.key === "Escape") stop(); }
  const timer = setTimeout(stop, 8000);
  addEventListener("moyag-opening-finished", stop);
  addEventListener("keydown", onKey);
  addEventListener("focusin", stop);
  addEventListener("pointerdown", stop);
})();
`;

export function HomeOpening() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: startOpening }} />
      <div aria-hidden="true" className={styles.opening} data-home-opening>
        <div className={styles.backdrop} data-opening-backdrop />
        <div className={styles.lockup} data-opening-lockup>
          <div className={styles.reveal} data-opening-reveal>
            <div className={styles.ink} data-opening-ink />
          </div>
          <div className={styles.dot} data-opening-dot />
        </div>
      </div>
      <HomeOpeningMotion />
    </>
  );
}
