import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { AgentIdentity, AgentPairingResponse } from "@ui-lab/contracts";

const pairingTtl = 120_000;
const sessionIdleTtl = 30 * 60_000;
const codePattern = /^[A-Za-z0-9_-]{32}$/;
const tokenPattern = /^Bearer ([A-Za-z0-9_-]{43})$/;

function hash(value: string) {
  return createHash("sha256").update(value).digest();
}

export interface ActiveSession {
  identity: AgentIdentity;
  signal: AbortSignal;
}

export function createSessions(now: () => number) {
  let pairing: { digest: Buffer; expiresAt: number; remaining: number } | undefined;
  let active: {
    digest: Buffer;
    identity: AgentIdentity;
    abort: AbortController;
    expiresAt: number;
  } | undefined;
  let revoked: Buffer | undefined;

  function clear(reason: "revoked" | "disconnected") {
    pairing = undefined;
    if (reason === "revoked" && active) revoked = active.digest;
    const previous = active;
    active = undefined;
    previous?.abort.abort();
  }

  function expire() {
    if (pairing && now() >= pairing.expiresAt) pairing = undefined;
    if (active && now() >= active.expiresAt) clear("disconnected");
  }

  return {
    clear,
    issueCode() {
      expire();
      if (active) return undefined;
      const code = randomBytes(24).toString("base64url");
      const expiresAt = now() + pairingTtl;
      pairing = { digest: hash(code), expiresAt, remaining: 8 };
      return { code, expiresAt: new Date(expiresAt).toISOString() };
    },
    pairingAvailable() {
      expire();
      return pairing !== undefined;
    },
    pair(code: string): AgentPairingResponse | "already-paired" | "invalid-code" {
      expire();
      if (active) return "already-paired";
      if (!pairing) return "invalid-code";
      if (!codePattern.test(code) || !timingSafeEqual(hash(code), pairing.digest)) {
        if (--pairing.remaining === 0) pairing = undefined;
        return "invalid-code";
      }
      pairing = undefined;
      const token = randomBytes(32).toString("base64url");
      const session = { id: randomUUID(), connectedAt: new Date(now()).toISOString() };
      active = { digest: hash(token), identity: session, abort: new AbortController(), expiresAt: now() + sessionIdleTtl };
      return { token, session };
    },
    authenticate(header: string | undefined): ActiveSession | "revoked" | "unauthorized" {
      expire();
      const token = header?.match(tokenPattern)?.[1];
      if (!token) return "unauthorized";
      const digest = hash(token);
      if (active && timingSafeEqual(digest, active.digest)) {
        active.expiresAt = now() + sessionIdleTtl;
        return { identity: active.identity, signal: active.abort.signal };
      }
      return revoked && timingSafeEqual(digest, revoked) ? "revoked" : "unauthorized";
    },
  };
}
