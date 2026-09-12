export type PortfolioDocumentMeta = {id:string;slug:string;title:string;summary:string;tags:string[];categoryId:string;path:string;aliases?:string[]};
export type PortfolioDocument = PortfolioDocumentMeta & {content:string};
export type FileTreeNode = {name:string;type:"folder"|"file";documentId?:string;href?:string;children?:FileTreeNode[]};
import { documents } from "./sample-content.ts";
export const documentDefinitions: PortfolioDocumentMeta[] = documents;
