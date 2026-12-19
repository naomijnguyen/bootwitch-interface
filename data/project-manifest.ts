// Shared types for the document set.
//
// PortfolioDocumentMeta: everything except the body.
//   id   stable internal key (file tree, state)
//   slug URL-safe name used in `/?doc=<slug>` and terminal `open <slug>`
//   path notional repo path, the base for resolving relative links
export type PortfolioDocumentMeta = {id:string;slug:string;title:string;summary:string;tags:string[];categoryId:string;path:string;aliases?:string[]};
export type PortfolioDocument = PortfolioDocumentMeta & {content:string};
// A node in the sidebar tree: folders have `children`, files either open an
// in-app document (`documentId`) or an external link (`href`).
export type FileTreeNode = {name:string;type:"folder"|"file";documentId?:string;href?:string;children?:FileTreeNode[]};
import { documents } from "./sample-content.ts";
// Metadata view over the sample documents, used for link resolution.
export const documentDefinitions: PortfolioDocumentMeta[] = documents;
