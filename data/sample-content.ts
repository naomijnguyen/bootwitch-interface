// The complete, neutral sample corpus: the only content the app shows.
// tests/source-boundary.test.mjs checks that nothing private sits alongside it.
// `path` is the document's notional location in a repo: lib/document-links.ts
// resolves relative Markdown links against it. Ids must be unique (tested).
import type {PortfolioDocument} from "./project-manifest";
export const documents:PortfolioDocument[]=[
{id:"readme",slug:"readme",title:"Example Project",summary:"A small document workspace.",tags:["example"],categoryId:"projects",path:"content/README.md",content:"# Example Project\n\nThis sample follows a set of notes from a project idea to an implementation decision.\n\n## Project notes\n\nKeep related decisions together so they are easy to revisit.\n\n[Architecture](ARCHITECTURE.md) | [Technical details](TECHNICAL.md)\n\n![Documents feed local search and the reader.](example-flow.svg)"},
{id:"architecture",slug:"architecture",title:"Architecture",summary:"Documents, search, and reading.",tags:["architecture"],categoryId:"projects",path:"content/ARCHITECTURE.md",content:"# Architecture\n\nThe browser imports a fixed set of sample documents. Search scores those documents locally; selecting a result opens the same reader as the file tree.\n\n![Documents feed local search and the reader.](example-flow.svg)\n\n[Project overview](README.md)"},
{id:"technical",slug:"technical",title:"Technical Notes",summary:"Small decisions in the local workflow.",tags:["search","terminal"],categoryId:"projects",path:"content/TECHNICAL.md",content:"# Technical Notes\n\nSearch uses token matching and weighted fields. It is keyword retrieval, not semantic search or generated text.\n\nThe terminal dispatches a fixed set of commands. It never evaluates shell input.\n\n[Project overview](README.md)"},
{id:"about",slug:"about",title:"About This Sample",summary:"A neutral example workspace.",tags:["about"],categoryId:"about",path:"content/about.md",content:"# About This Sample\n\nThis is sample content for the shareable source edition, not a copy of the deployed portfolio."}
];
