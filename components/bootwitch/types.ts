import type { PortfolioPage } from "@/services/documents";

export type TerminalOutput =
  | { type: "line"; text: string }
  | { type: "command"; text: string }
  | { type: "list"; title: string; items: PortfolioPage[] }
  | { type: "bootwitch"; command: string; lines: string[] };

export type ExplorerPane = "files" | "terminal" | "spellbook";
