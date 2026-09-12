import test from "node:test";
import assert from "node:assert/strict";
import {tokenizeSearchQuery,scoreSearchDocument} from "../lib/portfolio-search.ts";
import {documents} from "../data/sample-content.ts";
const lookup={getCategoryName:id=>id,getCategorySlug:id=>id};
test("empty and punctuation-only searches do not match",()=>{
  assert.deepEqual(tokenizeSearchQuery("?!"),[]);
  assert.equal(scoreSearchDocument(documents[0],"?!",lookup),0);
});
test("architecture search ranks the architecture sample first",()=>{
  const ranked=documents.map(doc=>({doc,score:scoreSearchDocument(doc,"architecture",lookup)})).sort((a,b)=>b.score-a.score);
  assert.equal(ranked[0].doc.id,"architecture");
});
