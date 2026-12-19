// Single source of truth for the in-app deep-link format. The `doc` query
// parameter selects the open document (read back in src/main.tsx).
export function documentHref(slug: string) {
  return `/?doc=${encodeURIComponent(slug)}`;
}

// decodeURIComponent throws on malformed escapes such as "100%" or "%E0%A4%A".
// URL hashes and document links come from outside (typed URLs, shared links,
// document text), so decode them with this instead: a malformed value is kept
// as-is rather than crashing the render.
export function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
