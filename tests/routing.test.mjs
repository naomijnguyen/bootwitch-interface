import test from "node:test";
import assert from "node:assert/strict";
import {safeDecode} from "../lib/document-routing.ts";
test("safeDecode decodes valid escapes and leaves malformed ones as-is",()=>{
  assert.equal(safeDecode("project%20notes"),"project notes");
  assert.equal(safeDecode("100%"),"100%");
  assert.equal(safeDecode("%E0%A4%A"),"%E0%A4%A");
});
