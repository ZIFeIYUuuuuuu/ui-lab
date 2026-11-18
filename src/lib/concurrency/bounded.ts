export type BoundedTaskOutcome<T> = Readonly<{
  status: "fulfilled" | "rejected";
  startedAt: string;
  finishedAt: string;
  value?: T;
  reason?: unknown;
}>;

export async function runBoundedTasks<T, R>(
  items: readonly T[],
  maxConcurrency: number,
  task: (item: T, index: number) => Promise<R>,
  now: () => Date = () => new Date(),
): Promise<readonly BoundedTaskOutcome<R>[]> {
  assertPositiveConcurrency(maxConcurrency);
  const outcomes: BoundedTaskOutcome<R>[] = new Array(items.length);
  let nextIndex = 0;

  async function consume() {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      const startedAt = now().toISOString();
      try {
        const value = await task(items[index]!, index);
        outcomes[index] = { status: "fulfilled", startedAt, finishedAt: now().toISOString(), value };
      } catch (reason) {
        outcomes[index] = { status: "rejected", startedAt, finishedAt: now().toISOString(), reason };
      }
    }
  }

  const workerCount = Math.min(maxConcurrency, Math.max(items.length, 1));
  await Promise.allSettled(Array.from({ length: workerCount }, () => consume()));
  return outcomes;
}

export async function runFailFastTasks<T, R>(
  items: readonly T[],
  maxConcurrency: number,
  task: (item: T, index: number) => Promise<R>,
): Promise<readonly R[]> {
  assertPositiveConcurrency(maxConcurrency);
  const results: R[] = new Array(items.length);
  let nextIndex = 0;
  let failure: { reason: unknown } | undefined;

  async function consume() {
    while (!failure) {
      const index = nextIndex++;
      if (index >= items.length) return;
      try {
        results[index] = await task(items[index]!, index);
      } catch (reason) {
        failure = { reason };
      }
    }
  }

  const workerCount = Math.min(maxConcurrency, Math.max(items.length, 1));
  await Promise.all(Array.from({ length: workerCount }, () => consume()));
  if (failure) throw failure.reason;
  return results;
}

export function resolveConcurrency(
  env: Readonly<Record<string, string | undefined>>,
  name: string,
  fallback: number,
): number {
  const value = Number(env[name]);
  return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

export function assertPositiveConcurrency(value: number) {
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error("并发上限必须是正整数");
}
