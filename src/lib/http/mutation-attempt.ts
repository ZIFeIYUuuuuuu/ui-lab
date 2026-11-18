export type MutationAttempt = Readonly<{ signature: string; key: string }>;

/**
 * Keep the idempotency key for an identical mutation until the server has
 * returned a known response. A changed request must never inherit the old key.
 */
export function reuseMutationAttempt(
  current: MutationAttempt | null,
  signature: string,
  createKey: () => string,
): MutationAttempt {
  return current?.signature === signature ? current : { signature, key: createKey() };
}
