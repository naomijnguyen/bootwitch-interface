/**
 * Turns links written inside Markdown documents into safe in-app targets.
 *
 * Documents are authored as if they were files in a repo (e.g. `ARCHITECTURE.md`,
 * `example-flow.svg`). This maps those relative paths to the app's own URLs:
 * other documents become `/?doc=<slug>` routes and media files become their
 * published `/project-assets/...` paths.
 */
import { documentDefinitions } from "../data/project-manifest";
import media from "../data/project-media.json";
import { documentHref, safeDecode } from "./document-routing";

// Source path in the document tree -> public asset URL.
const assets: Record<string, string> = media.assets;

/**
 * @param href         The raw link/image target from the Markdown.
 * @param documentPath Path of the document containing the link, used as the base for relative links.
 * @returns `{}` when the link should be dropped (rendered as plain text);
 *          `{href}` for an external link or asset;
 *          `{href, documentId, hash}` for a link to another document, so the
 *          reader can switch documents in-app instead of reloading the page.
 */
export function resolveDocumentLink(href: string, documentPath: string) {
  // External web and email links pass through unchanged.
  if (/^(https?:|mailto:)/i.test(href)) return { href };
  // Any other URL scheme (javascript:, data:, file:, ...) or protocol-relative
  // `//host` link is dropped. This is the XSS guard for document links.
  if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return {};
  // Use the URL parser to resolve `../`, `./` and `#hash` relative to the current
  // document. The `.invalid` host (reserved, never resolvable) is just a
  // placeholder base and never leaves this function.
  const url = new URL(href, `https://portfolio.invalid/${documentPath}`);
  const resolvedPath = safeDecode(url.pathname.slice(1));
  const document = documentDefinitions.find(item => item.path === resolvedPath);
  if (document) return { href: `${documentHref(document.slug)}${url.hash}`, documentId: document.id, hash: url.hash };
  const asset = assets[resolvedPath];
  if (asset) return { href: asset + url.hash };
  // Links already written as published asset paths are allowed, but only if they
  // name a known asset. Arbitrary same-site paths are not.
  if (href.startsWith("/project-assets/") && Object.values(assets).includes(url.pathname)) return { href: url.pathname + url.hash };
  // Unknown relative paths resolve to nothing rather than a broken link.
  return {};
}
