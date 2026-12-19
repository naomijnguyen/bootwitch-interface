import type { PortfolioPage } from "@/services/documents";

// One entry in the terminal log. `type` is the discriminant TerminalPanel switches on:
//   line      plain text output
//   command   the echoed command the user ran
//   list      a titled list of documents (projects / search results), clickable
//   bootwitch simulated CLI session output (the `demo` command)
export type TerminalOutput =
  | { type: "line"; text: string }
  | { type: "command"; text: string }
  | { type: "list"; title: string; items: PortfolioPage[] }
  | { type: "bootwitch"; command: string; lines: string[] };

// The workspace pane names.
export type ExplorerPane = "files" | "terminal" | "spellbook";
