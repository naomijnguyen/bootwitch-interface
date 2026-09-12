import {documents} from "../data/sample-content";
import {scoreSearchDocument,tokenizeSearchQuery} from "../lib/portfolio-search";
export {documents};
export type {FileTreeNode,PortfolioDocument as PortfolioPage} from "../data/project-manifest";
export const getCategoryName=(id:string)=>id==="about"?"About":"Projects";
export const getCategorySlug=(id:string)=>id;
export function searchPages(query:string){if(!tokenizeSearchQuery(query).length)return [];return documents.map(page=>({page,score:scoreSearchDocument(page,query,{getCategoryName,getCategorySlug})})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.page);}
