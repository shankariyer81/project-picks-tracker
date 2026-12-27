const BASE = "http://internal.invalid";

/**
 * Where to go after signing in. The value comes from the address bar, so only
 * paths on this site are allowed. Anything else goes to the homepage.
 */
export function safeNext(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  let url: URL;
  try {
    url = new URL(value, BASE);
  } catch {
    return "/";
  }
  const path = url.pathname + url.search + url.hash;
  // "/.//evil.com" stays on this site when parsed once, but not twice.
  if (url.origin !== BASE || path.startsWith("//")) return "/";
  return path;
}

/** Adds ?next= to a path, unless it would only point at the homepage. */
export function withNext(path: string, next: string): string {
  return next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`;
}
