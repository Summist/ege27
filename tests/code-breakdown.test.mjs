import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { THEORY_FILES, theorySectionsHtml } from "../src/theory.js";
import { GUIDE_FILES, lessonHtml } from "../src/guide.js";
import { codeBreakdownHtml } from "../src/code-breakdown.js";

const read=async p=>JSON.parse((await readFile(new URL(p,import.meta.url),"utf8")).replace(/^\uFEFF/,""));
const theories=(await Promise.all(THEORY_FILES.map(f=>read("../src/data/theory/"+f+".json")))).flat();
const guides=(await Promise.all(GUIDE_FILES.map(f=>read("../src/data/guide/"+f+".json")))).flat();
const codeBlocks = [
  ...theories.flatMap(t=>t.sections.map(s=>({number:t.number,source:"theory",block:s}))),
  ...guides.flatMap(g=>g.methods.flatMap(m=>m.steps.map(s=>({number:g.number,source:m.title,block:s}))))
].filter(x=>x.block.code?.trim());

test("пояснения охватывают все непустые строки каждого фрагмента кода",()=>{
  assert.equal(codeBlocks.length,107);
  for(const {number,source,block} of codeBlocks) {
    const label=number+" / "+source+" / "+block.title;
    const lines=block.code.replace(/\r\n?/g,"\n").split("\n");
    const coverage=Array(lines.length).fill(0);
    assert.ok(Array.isArray(block.codeExplanation)&&block.codeExplanation.length,label);
    let last=0;
    for(const entry of block.codeExplanation) {
      assert.ok(Number.isInteger(entry.from)&&Number.isInteger(entry.to)&&entry.from>last&&entry.to>=entry.from&&entry.to<=lines.length,label);
      assert.ok(typeof entry.text==="string"&&entry.text.trim().length>20,label);
      for(let i=entry.from-1;i<entry.to;i++) coverage[i]++;
      last=entry.to;
    }
    for(const [i,line] of lines.entries()) {
      if(line.trim()) assert.equal(coverage[i],1,label+" — строка "+(i+1));
      else assert.ok(coverage[i]<=1,label+" — пустая строка "+(i+1));
    }
  }
});
test("разбор экранирует код и пояснение, оставляет нумерацию вне копируемого листинга",()=>{
  const html=codeBreakdownHtml({code:"x = 1\n\n<script>bad()</script>",codeExplanation:[{from:1,to:1,text:"<img onerror=alert(1)>"},{from:3,to:3,text:"опасный пример"}]});
  assert.ok(html.includes('class="code-gutter" aria-hidden="true">1\n2\n3'));
  assert.ok(html.includes("Строка 3")&&html.includes("&lt;script&gt;")&&html.includes("&lt;img"));
  assert.ok(!/<script>|<img\b/i.test(html));
  assert.ok(html.includes('<details class="code-breakdown" open>'));
});
test("код и его разбор присутствуют в теории и во всех способах",()=>{
  for(const t of theories) {
    const html=theorySectionsHtml(t);
    const count=t.sections.filter(s=>s.code).length;
    assert.equal((html.match(/class="code-breakdown" open/g)||[]).length,count,"конспект "+t.number);
  }
  for(const g of guides) for(const [i,m] of g.methods.entries()) {
    const html=lessonHtml(g,i+1);
    const count=m.steps.filter(s=>s.code).length;
    assert.equal((html.match(/class="code-breakdown" open/g)||[]).length,count,"метод "+g.number+"/"+(i+1));
  }
});
