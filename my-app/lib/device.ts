import "server-only";

import { cookies } from "next/headers";

/**
 * Anonymous per-device identity (there are no accounts).
 *
 * Each browser gets a random id in an httpOnly cookie. Documents and chat
 * sessions are saved with `user_id = <device id>`, and every API route only
 * returns rows for the caller's device, so chats are visible only on the
 * device that created them. Clearing cookies starts a fresh, empty history.
 */
const COOKIE_NAME = "formly_device";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** The caller's device id, or null if this browser has none yet. */
export async function readDeviceId(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  return value && UUID_RE.test(value) ? value : null;
}

/**
 * The caller's device id, creating one (and setting the cookie) if needed.
 * Must be called before a response starts streaming.
 */
export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await readDeviceId();
  if (existing) return existing;

  const id = crypto.randomUUID();
  (await cookies()).set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
  });
  return id;
}
