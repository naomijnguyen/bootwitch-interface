import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
test("source edition excludes private material and model-call code",()=>{
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(["node_modules","dist",".git"].includes(e.name))continue;const p=path.join(dir,e.name);if(e.isDirectory()){assert.ok(!["private-assets","interview-prep","assistant-notes",".openai"].includes(e.name));walk(p);}else{assert.ok(!/\.(pdf|docx|base64|pem)$/.test(e.name),p);if(/\.(tsx?|json|html|css)$/.test(e.name)&&e.name!=="package-lock.json"){const s=fs.readFileSync(p,"utf8");assert.ok(!/api\.openai\.com|OPENAI_API_KEY|DEMO_SESSION_SECRET|naomijnguyen@gmail|\/Users\//.test(s),p);assert.ok(!/\bfetch\s*\(/.test(s),p);}}}}
 walk(root);
});
test("sample navigation targets exist",async()=>{
 const {documents}=await import("../data/sample-content.ts");
 assert.equal(new Set(documents.map(d=>d.id)).size,documents.length);
 assert.ok(documents.every(d=>d.content&&d.path&&d.slug));
});
