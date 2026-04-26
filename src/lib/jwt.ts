import type { AuthState } from "@/lib/types";

function encodeBase64(value: string) {
  if (typeof window === "undefined") {
    return Buffer.from(value, "utf8").toString("base64url");
  }

  return window.btoa(unescape(encodeURIComponent(value))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64(value: string) {
  if (typeof window === "undefined") {
    return Buffer.from(value, "base64url").toString("utf8");
  }

  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return decodeURIComponent(escape(window.atob(base64)));
}

export function createMockJwt(payload: Record<string, unknown>) {
  const header = encodeBase64(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = encodeBase64(JSON.stringify(payload));
  const signature = encodeBase64("cozytalks-dev-signature");

  return `${header}.${body}.${signature}`;
}

export function decodeMockJwt(token: string) {
  const [, payload] = token.split(".");
  if (!payload) {
    return null;
  }

  try {
    return JSON.parse(decodeBase64(payload)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function bootstrapMockAuth(state: AuthState) {
  return createMockJwt({
    sub: state.user.id,
    name: state.user.name,
    email: state.user.email,
    avatarSeed: state.user.avatarSeed,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
  });
}
