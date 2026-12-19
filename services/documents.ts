// Facade between UI components and the document data/search helpers. Components
// import from here (via the `@/services/documents` alias) rather than reaching
// into data/ or lib/ directly, so the data source can change in one place.
// The aliased export (PortfolioDocument as PortfolioPage) is the UI-facing name.
// getCategoryName/getCategorySlug supply the display names the scorer weights;
// searchPages returns [] for queries with no meaningful tokens, otherwise every
// matching document sorted by descending score.
import {documents} from "../data/sample-content";
import {scoreSearchDocument,tokenizeSearchQuery} from "../lib/portfolio-search";
export {documents};
export type {FileTreeNode,PortfolioDocument as PortfolioPage} from "../data/project-manifest";
export const getCategoryName=(id:string)=>id==="about"?"About":"Projects";
export const getCategorySlug=(id:string)=>id;
export function searchPages(query:string){if(!tokenizeSearchQuery(query).length)return [];return documents.map(page=>({page,score:scoreSearchDocument(page,query,{getCategoryName,getCategorySlug})})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.page);}
