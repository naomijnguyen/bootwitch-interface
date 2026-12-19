import { useEffect, useRef } from "react";
import { Play, ChevronRight } from "lucide-react";
import type { PortfolioPage } from "@/services/documents";
import type { TerminalOutput } from "./types";

// Presentational terminal: renders the output log and quick-command buttons.
// Command parsing and state live in the parent (src/main.tsx `run`).
type TerminalPanelProps = {
  outputs: TerminalOutput[];
  pages: PortfolioPage[];
  busy: boolean;
  runCommand: (command: string) => void;
  openPage: (slugOrIndex: string) => void;
};

export function TerminalPanel({
  outputs,
  pages,
  busy,
  runCommand,
  openPage,
}: TerminalPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  // Auto-scroll only while the user is at (or near) the bottom, so reading older output isn't interrupted.
  const followOutput = useRef(true);
  // Changes the demo button label to "Replay demo" after the first run.
  const hasDemo = outputs.some((entry) => entry.type === "bootwitch" && entry.command === "demo");
  useEffect(() => {
    const element = scrollRef.current;
    if (element && followOutput.current) element.scrollTop = element.scrollHeight;
  }, [outputs]);

  return (
    <div className="bootwitch-terminal">
      <div className="bootwitch-panel-heading">
        <span className="flex items-center gap-2"><ChevronRight className="text-orange-400" size={22} aria-hidden="true" />Terminal</span>
        <button
          type="button"
          className="bootwitch-run"
          onClick={() => { followOutput.current = true; runCommand("demo"); }} disabled={busy}
        >
          <Play size={14} fill="currentColor" aria-hidden="true" /> {hasDemo ? "Replay demo" : "Run demo"}
        </button>
      </div>
      <div ref={scrollRef} role="log" aria-label="Terminal output" aria-live="polite" aria-relevant="additions" className="bootwitch-terminal-output" onScroll={() => {
        const element = scrollRef.current;
        // Within 48px of the bottom counts as "following".
        if (element) followOutput.current = element.scrollHeight - element.scrollTop - element.clientHeight < 48;
      }}>
        {outputs.map((entry, index) => renderOutput(entry, index))}
      </div>
      <div className="bootwitch-command-hints" aria-label="Example commands">
        {[
          ["about", "about"],
          ["projects", "projects"],
          ["help", "help"],
        ].map(([command, label]) => <button key={command} type="button" disabled={busy} onClick={() => { followOutput.current = true; runCommand(command); }}>{label}</button>)}
      </div>
    </div>
  );

  // One renderer per TerminalOutput variant (see ./types.ts). The final return handles "list";
  // its [n] numbers are each document's 1-based position in the full list, not in the results.
  function renderOutput(entry: TerminalOutput, index: number) {
    if (entry.type === "command") {
      return (
        <div key={index} className="text-emerald-300">
          $ {entry.text}
        </div>
      );
    }
    if (entry.type === "line") {
      return (
        <pre key={index} className="mb-3 whitespace-pre-wrap text-zinc-300">
          {renderTerminalText(entry.text)}
        </pre>
      );
    }
    if (entry.type === "bootwitch") {
      return (
        <div
          key={index}
          className="mb-4 rounded-sm border border-[color:var(--bootwitch-green-dim)] bg-[color:var(--bootwitch-surface)] p-3 text-zinc-200"
        >
          <div className="mb-3 text-zinc-100">$ {entry.command === "demo" ? "bootwitch init demo-lab --template shell" : entry.command}</div>
          {entry.lines.map((line) => (
            <div key={line} className={line.startsWith("✓") ? "text-[color:var(--bootwitch-green)]" : "whitespace-pre-wrap text-zinc-300"}>
              {line}
            </div>
          ))}
        </div>
      );
    }
    return (
      <div key={index} className="mb-4 rounded-sm border border-[color:var(--bootwitch-green-dim)] bg-[color:var(--bootwitch-surface)] p-3">
        <div className="mb-2 text-orange-300">{entry.title}</div>
        {entry.items.length === 0 ? (
          <div className="text-zinc-500">No matching pages.</div>
        ) : (
          entry.items.map((page) => (
            <button
              key={page.id}
              type="button"
              className="block w-full rounded-sm py-1 text-left text-orange-200 hover:text-orange-100 focus:outline-none focus:ring-1 focus:ring-orange-300"
              onClick={() => openPage(page.slug)}
            >
              [{pages.findIndex((candidate) => candidate.id === page.id) + 1}] {page.slug} - {page.title}
            </button>
          ))
        )}
      </div>
    );
  }
}

// Render multi-line text, highlighting prompts (">") and error-looking lines.
// The chmod typos ("chmdo"/"chomd") are matched on purpose so a mistyped
// command and its "command not found" reply stand out.
function renderTerminalText(text: string) {
  return text.split("\n").map((line, index) => {
    const isAccentLine =
      line.startsWith(">") ||
      line.includes("chmdo") ||
      line.includes("chomd") ||
      line.includes("command not found");

    return (
      <span
        key={`${line}-${index}`}
        className={isAccentLine ? "block text-orange-300" : "block text-zinc-300"}
      >
        {line || " "}
      </span>
    );
  });
}
