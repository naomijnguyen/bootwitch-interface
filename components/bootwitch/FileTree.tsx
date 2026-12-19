import { ChevronDown, ChevronRight, FileText, Folder } from "lucide-react";
import { useMemo, useState } from "react";
import type { FileTreeNode } from "@/services/documents";

// Collapsible sidebar tree of documents. Folders are identified by their
// slash-joined path (e.g. "example-project/docs"), which doubles as the React key.
type FileTreeProps = {
  nodes: FileTreeNode[];
  activeDocumentId: string;
  onSelectDocument: (documentId: string) => void;
};

export function FileTree({ nodes, activeDocumentId, onSelectDocument }: FileTreeProps) {
  // Initially expand folders up to three levels deep.
  const defaultOpen = useMemo(() => collectFolderPaths(nodes), [nodes]);
  const [openFolders, setOpenFolders] = useState(() => new Set(defaultOpen.filter(path => path.split("/").length <= 3)));
  // Always show the ancestors of the open document, even if the user collapsed
  // them, so the current selection is never hidden. This is merged at render time
  // and not written into `openFolders`, so the user's own toggles are preserved.
  const activeParents = useMemo(() => findParentFolderPaths(nodes, activeDocumentId), [activeDocumentId, nodes]);
  const visibleOpenFolders = useMemo(() => new Set([...openFolders, ...activeParents]), [activeParents, openFolders]);

  function toggle(path: string) {
    setOpenFolders((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  return (
    <div className="bootwitch-files">
      <div className="bootwitch-panel-heading"><Folder size={20} aria-hidden="true" /> Files</div>
      <div className="space-y-1">{renderNodes(nodes, "", 0)}</div>
    </div>
  );

  // Recursive renderer. Indentation grows with `depth`.
  function renderNodes(treeNodes: FileTreeNode[], parentPath: string, depth: number) {
    return treeNodes.map((node) => {
      const path = parentPath ? `${parentPath}/${node.name}` : node.name;
      const isFolder = node.type === "folder";
      const isOpen = visibleOpenFolders.has(path);
      const isSelected = node.documentId === activeDocumentId;

      // External-link leaf: opens in a new tab and has no selection state.
      // (Below: a file with neither a document nor an href is shown but disabled.)
      if (node.href) return <a key={path} href={node.href} target="_blank" rel="noopener noreferrer" title={path}
        className="flex min-h-9 w-full items-center gap-2 rounded-sm px-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50"
        style={{ paddingLeft: `${0.25 + depth * 0.65}rem` }}>
        <span className="w-4 shrink-0" /><FileText className="size-4 shrink-0" aria-hidden="true" /><span className="min-w-0 truncate">{node.name}</span>
      </a>;

      return (
        <div key={path}>
          <button
            type="button"
            aria-expanded={isFolder ? isOpen : undefined}
            aria-current={isSelected ? "page" : undefined}
            title={path}
            disabled={!isFolder && !node.documentId}
            className={[
              "flex min-h-9 w-full items-center gap-2 rounded-sm px-2 text-left transition",
              isSelected
                ? "border border-[color:var(--bootwitch-green)] bg-lime-950/35 text-lime-200 shadow-[inset_0_0_18px_rgba(36,247,106,0.08)]"
                : "text-zinc-300 hover:bg-zinc-900 hover:text-zinc-50 focus:outline-none focus:ring-1 focus:ring-[color:var(--bootwitch-orange)]",
              !node.documentId && !isFolder ? "cursor-default opacity-55" : "",
            ].join(" ")}
            style={{ paddingLeft: `${0.25 + depth * 0.65}rem` }}
            onClick={() => {
              if (isFolder) toggle(path);
              else if (node.documentId) onSelectDocument(node.documentId);
            }}
          >
            {isFolder ? (
              isOpen ? (
              <ChevronDown className="size-4 text-zinc-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-4 text-zinc-500" aria-hidden="true" />
            )
          ) : (
            <span className="w-4" aria-hidden="true" />
          )}
          {isFolder ? (
              <Folder className="size-4 text-orange-300" aria-hidden="true" />
            ) : (
              <FileText
                className={isSelected ? "size-4 text-lime-300" : "size-4 text-zinc-500"}
                aria-hidden="true"
              />
            )}
            <span className="min-w-0 truncate">{node.name}</span>
          </button>
          {isFolder && isOpen && node.children ? renderNodes(node.children, path, depth + 1) : null}
        </div>
      );
    });
  }
}

// Every folder path in the tree, depth-first.
function collectFolderPaths(nodes: FileTreeNode[], parentPath = ""): string[] {
  return nodes.flatMap((node) => {
    const path = parentPath ? `${parentPath}/${node.name}` : node.name;
    if (node.type !== "folder") return [];
    return [path, ...collectFolderPaths(node.children || [], path)];
  });
}

// Folder paths from the root down to the node holding `activeDocumentId`, or [] if absent.
function findParentFolderPaths(nodes: FileTreeNode[], activeDocumentId: string, parents: string[] = [], prefix = ""): string[] {
  for (const item of nodes) {
    const path = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.documentId === activeDocumentId) return parents;
    const found = item.children ? findParentFolderPaths(item.children, activeDocumentId, [...parents, path], path) : [];
    if (found.length > 0) return found;
  }
  return [];
}
