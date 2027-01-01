import os from "node:os";
// Vite pre-bundling and three cold Chromium renderers can saturate a laptop.
// Only serialize the short initialization phase during memory/CPU pressure.
// Model requests, isolated directories and validation stay independent.
let prior: Promise<void> = Promise.resolve();
export async function warmPreview<T>(start: () => Promise<T>) {
  const pressure =
    os.loadavg()[0]! > os.availableParallelism() * 1.6 ||
    os.freemem() < 850 * 1024 * 1024;
  const previous = prior;
  const task = pressure ? previous.then(start) : start();
  prior = Promise.allSettled([previous, task]).then(() => {});
  return task;
}
