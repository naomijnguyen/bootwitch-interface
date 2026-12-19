import { documentDefinitions } from "../data/project-manifest";
import media from "../data/project-media.json";
import { documentHref, safeDecode } from "./document-routing";

const assets: Record<string, string> = media.assets;

export function resolveDocumentLink(href: string, documentPath: string) {
  if (/^(https?:|mailto:)/i.test(href)) return { href };
  if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return {};
  const url = new URL(href, `https://portfolio.invalid/${documentPath}`);
  const resolvedPath = safeDecode(url.pathname.slice(1));
  const document = documentDefinitions.find(item => item.path === resolvedPath);
  if (document) return { href: `${documentHref(document.slug)}${url.hash}`, documentId: document.id, hash: url.hash };
  const asset = assets[resolvedPath];
  if (asset) return { href: asset + url.hash };
  if (href.startsWith("/project-assets/") && Object.values(assets).includes(url.pathname)) return { href: url.pathname + url.hash };
  return {};
}
