# Bootwitch Interface

[![CI](https://github.com/naomijnguyen/bootwitch-interface/actions/workflows/ci.yml/badge.svg)](https://github.com/naomijnguyen/bootwitch-interface/actions/workflows/ci.yml)

A file explorer, a terminal-style command surface, and a Markdown reader in one workspace.

![The workspace: file tree, terminal after running the demo and a search, and the reader showing the sample README](docs/images/workspace.png)

This is a staged, neutral example derived from Jennifer Naomi Nguyen's Bootwitch portfolio. It starts with the browser-only experience: navigation, keyword search, document links, and a scripted demo. It is not a reconstruction of the original commit history.

## Run locally

Requires Node.js 22.13 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No account, API key, passphrase, Worker, or model service is needed. The terminal interprets a small allowlist of commands; it does not run shell commands.

## What to inspect

- `components/bootwitch/FileTree.tsx`: folder navigation and active-document ancestry.
- `components/bootwitch/TerminalPanel.tsx`: output display and scroll-follow behavior.
- `components/bootwitch/SpellbookReader.tsx`: Markdown headings, internal links, and media handling.
- `lib/portfolio-search.ts`: local keyword scoring.
- `lib/document-links.ts` and `lib/document-routing.ts`: link sanitization, deep links, and safe URL decoding.
- `src/main.tsx`: the deliberately small browser-only integration.

The selected components retain some media hooks from the full portfolio; the sample exercises document links and SVG images. No private portfolio content or branded artwork is included.

## Tech stack

The app uses a small React stack. `npm ci` installs the versions recorded in `package-lock.json`; no global CLI installation is needed.

| Dependency | What it does here |
|---|---|
| React and React DOM | Components, state, and browser rendering |
| TypeScript | Type-checking the components and document data |
| Vite and its React plugin | Local development server and production build |
| Tailwind CSS and its PostCSS plugin | Utility styles alongside the workspace CSS |
| Lucide React | File, folder, book, and terminal icons |
| React Markdown and remark-gfm | Markdown rendering, including tables and task lists |
| github-slugger and unist-util-visit | Heading anchors and Markdown tree processing |

Tests use Node's built-in test runner. Search uses the project's own keyword-scoring function, not a model or an external search service. See [package.json](package.json) for direct dependencies and [package-lock.json](package-lock.json) for the complete resolved dependency tree.

## Checks

```sh
npm test
npm run build
```

## Backend

This repo is the frontend. The backend lives in [Cloudflare Worker Assistant](https://github.com/naomijnguyen/cloudflare-worker-assistant): a Cloudflare Worker API with passphrase sessions, rate limits, keyword retrieval over the same sample documents, and optional model answers.

The two are not wired together yet. This interface still runs entirely in the browser, and its terminal does not call the assistant API. Connecting them is the next stage; see [the progression plan](docs/PROGRESSION.md).

## Credits

Since 2025, I’ve been making software in active collaboration with AI coding systems across providers, and I want to do more of it. I built the original Bootwitch portfolio with Claude and Claude Code from Anthropic and Codex from OpenAI; Codex also collaborated with me on this public interface edition.

The deployed portfolio is at [naomijnguyen.com](https://www.naomijnguyen.com/). Its content, assistant configuration, personal artwork, and private documents are maintained separately.

## Reuse

No open-source license has been selected yet. This repository is available for source inspection; a general reuse license has not been granted. The original portrait, wordmark, frames, and wand are not included.
