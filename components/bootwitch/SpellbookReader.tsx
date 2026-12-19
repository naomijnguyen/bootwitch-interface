import { BookOpen, ExternalLink } from "lucide-react";
import { useEffect, useRef } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import GithubSlugger from "github-slugger";
import { visit } from "unist-util-visit";
import type { Root } from "mdast";
import { getCategoryName, type PortfolioPage } from "@/services/documents";
import { resolveDocumentLink } from "@/lib/document-links";
import { safeDecode } from "@/lib/document-routing";
import media from "@/data/project-media.json";

type Diagram = { src: string; source: string; alt: string };
const diagramMap: Record<string, Diagram[]> = media.diagrams;

function remarkDocument({ page }: { page: PortfolioPage }) {
  return (tree: Root) => {
    const slugger = new GithubSlugger();
    let diagramIndex = 0;
    visit(tree, "heading", node => {
      const text = node.children.map(child => "value" in child ? child.value : "").join("");
      node.data = { ...node.data, hProperties: { id: slugger.slug(text) } };
    });
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "mermaid" || index === undefined || !parent) return;
      const diagram = diagramMap[page.id]?.[diagramIndex++];
      if (!diagram) return;
      parent.children.splice(index, 1,
        { type: "paragraph", children: [{ type: "image", url: diagram.src, alt: diagram.alt }] },
        { type: "paragraph", children: [{ type: "link", url: diagram.source, children: [{ type: "text", value: "Diagram source (.mmd)" }] }] },
      );
      return index + 2;
    });
    if (tree.children[0]?.type === "heading" && tree.children[0].depth === 1) tree.children.shift();
  };
}

export function SpellbookReader({ page, onSelectDocument }: {
  page: PortfolioPage;
  onSelectDocument: (documentId: string, hash?: string) => void;
}) {
  const articleRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    article.scrollTop = 0;
    const id = safeDecode(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target && article.contains(target)) article.scrollTop = target.offsetTop - article.offsetTop;
  }, [page.id]);

  const content = page.content
    .replace(/^# @bootwitch:component\r?\n([\s\S]*?)^# @bootwitch:end\s*$/gm, (_, body: string) => `\n\`\`\`bootwitch-annotation\n${body.trim()}\n\`\`\`\n`)
    .replace(/^> bootwitch note:.*$/gm, "");
  return (
    <article ref={articleRef} className="bootwitch-reader" aria-label="Reader (Spellbook) panel">
      <div className="mb-4 flex items-start gap-3 border-b border-[color:var(--bootwitch-divider)] pb-4">
        <BookOpen className="mt-1 size-7 shrink-0 text-zinc-200" aria-hidden="true" />
        <div className="min-w-0">
          <div className="font-mono text-xs uppercase text-orange-300">{getCategoryName(page.categoryId)} / {page.slug}</div>
          <h2 className="mt-2 font-mono text-2xl font-semibold text-zinc-50">{page.title}</h2>
          {page.summary ? <p className="mt-2 max-w-2xl leading-6 text-zinc-400">{page.summary}</p> : null}
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {page.tags.map(tag => <span key={tag} className="rounded-sm border border-orange-400/25 px-2 py-1 font-mono text-xs text-orange-200">{tag}</span>)}
      </div>
      <div className="bootwitch-document">
        <Markdown skipHtml remarkPlugins={[remarkGfm, [remarkDocument, { page }]]} components={{
          a({ href = "", children, node }) {
            const link = resolveDocumentLink(href, page.path);
            if (!link.href) return <span>{children}</span>;
            const hasPoster = node?.children.some(child => child.type === "element" && child.tagName === "img");
            if (hasPoster && link.href.endsWith(".mp4") && link.href.startsWith("/project-assets/")) {
              const directory = link.href.slice(0, link.href.lastIndexOf("/"));
              const transcript = resolveDocumentLink("assets/demo/TRANSCRIPT.md", "content/projects/devtools-and-workflows/bootwitch/README.md");
              return <span className="bootwitch-video">
                <video controls playsInline preload="metadata" poster={`${directory}/poster.png`} aria-label="Bootwitch CLI demonstration" src={link.href}>
                  <track default kind="captions" srcLang="en" label="English captions" src={`${directory}/captions.vtt`} />
                </video>
                {transcript.documentId ? <a href={transcript.href} onClick={event => { event.preventDefault(); onSelectDocument(transcript.documentId!); }}>Read the demo transcript</a> : null}
              </span>;
            }
            return <a href={link.href} target={link.documentId || href.startsWith("#") ? undefined : "_blank"} rel="noopener noreferrer" onClick={event => {
              if (link.documentId && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                onSelectDocument(link.documentId, link.hash);
              }
            }}>{children}</a>;
          },
          img({ src, alt = "" }) {
            const link = typeof src === "string" ? resolveDocumentLink(src, page.path) : {};
            if (!link.href || !link.href.startsWith("/project-assets/")) return <span>{alt}</span>;
            return <a className="bootwitch-figure" href={link.href} target="_blank" rel="noopener noreferrer" title="Open full-size image">
              {/* eslint-disable-next-line next/no-img-element -- Project packet assets are static Worker files, not Next image-loader assets. */}
              <img src={link.href} alt={alt} loading="lazy" decoding="async" />
              <span className="bootwitch-figure-caption">{alt}<ExternalLink size={14} aria-hidden="true" /></span>
            </a>;
          },
          table({ children }) { return <section className="bootwitch-table-scroll" aria-label="Scrollable table"><table>{children}</table></section>; },
          pre({ children, node }) {
            const code = node?.children.find(child => child.type === "element" && child.tagName === "code");
            if (code?.type === "element" && String(code.properties.className).includes("language-bootwitch-annotation")) {
              return <details className="bootwitch-annotations"><summary>Technical notes</summary><pre>{children}</pre></details>;
            }
            return <pre>{children}</pre>;
          },
        }}>{content}</Markdown>
      </div>
    </article>
  );
}
