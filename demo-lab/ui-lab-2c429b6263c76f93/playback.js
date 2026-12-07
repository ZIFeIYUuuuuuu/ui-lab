// The host's animation loop can subscribe to uistudio:playback to preserve
// its own timeline. Browser-managed animations and playing media are automatic.
export function playbackController() {
  let paused = false,
    observer;
  const animations = new Set(),
    media = new Set();
  function hold() {
    for (const animation of document.getAnimations()) {
      if (animation.playState === "running") {
        animations.add(animation);
        animation.pause();
      }
    }
    for (const element of document.querySelectorAll("video,audio")) {
      if (!element.paused && !element.ended) {
        media.add(element);
        element.pause();
      }
    }
  }
  function set(value) {
    if (paused === value) return;
    paused = value;
    if (paused) {
      hold();
      observer = new MutationObserver(hold);
      observer.observe(document.body, { subtree: true, childList: true });
      document.addEventListener("play", hold, true);
      document.addEventListener("animationstart", hold, true);
    } else {
      observer?.disconnect();
      document.removeEventListener("play", hold, true);
      document.removeEventListener("animationstart", hold, true);
      for (const animation of animations)
        if (animation.playState === "paused") animation.play();
      for (const element of media)
        if (element.isConnected) element.play().catch(() => {});
      animations.clear();
      media.clear();
    }
    document.dispatchEvent(
      new CustomEvent("uistudio:playback", { detail: { paused } }),
    );
  }
  return set;
}
