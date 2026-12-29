import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {THEORY_FILES,theoryFile,theoryIndexHtml,theorySectionsHtml,theoryTocHtml,theoryVariantsHtml,theorySummaryHtml} from "../src/theory.js";
import {GUIDE_FILES,lessonHtml} from "../src/guide.js";
import {guideHash,parseRoute} from "../src/router.js";
const read=async p=>JSON.parse((await readFile(new URL(p,import.meta.url),"utf8")).replace(/^\uFEFF/,""));
const catalog=await read("../src/data/catalog.json");
const chapters=(await Promise.all(THEORY_FILES.map(f=>read("../src/data/theory/"+f+".json")))).flat();
const lessons=(await Promise.all(GUIDE_FILES.map(f=>read("../src/data/guide/"+f+".json")))).flat();
const nonempty=v=>typeof v==="string"&&v.trim().length>0;
test("27 конспектов, разделы с пояснениями, 3 уровня сложности и памятка",()=>{
  assert.deepEqual(chapters.map(c=>c.number),Array.from({length:27},(_,i)=>i+1));
  assert.deepEqual(chapters.map(c=>c.title),catalog.numbers.map(n=>n.title));
  for(const c of chapters) {
    assert.ok(c.sections.length>=4,"разделы "+c.number);
    assert.equal(new Set(c.sections.map(s=>s.id)).size,c.sections.length);
    for(const s of c.sections){
      assert.ok(nonempty(s.id)&&nonempty(s.title)&&s.paragraphs.length>=2&&s.paragraphs.every(nonempty),c.number+":"+s.id);
      if(s.table) {
        assert.ok(s.table.headers.length>=2&&s.table.headers.every(nonempty));
        assert.ok(s.table.rows.length&&s.table.rows.every(r=>r.length===s.table.headers.length&&r.every(nonempty)));
      }
      if(s.code)assert.ok(nonempty(s.code));
      if(s.takeaway)assert.ok(nonempty(s.takeaway));
    }
    assert.deepEqual(c.variants.map(v=>v.level),["basic","medium","advanced"]);
    for(const v of c.variants) assert.ok(nonempty(v.title)&&nonempty(v.prompt)&&nonempty(v.answer)&&v.explanation.length>=2&&v.explanation.every(nonempty));
    assert.ok(c.summary.length>=4&&c.summary.every(nonempty));
    assert.ok(THEORY_FILES.some(f=>theoryFile(c.number).endsWith(f+".json")));
  }
});
test("главная — оглавление с 27 ссылками, поиск, переход к практике",()=>{
  assert.equal(parseRoute("").number,0);
  const html=theoryIndexHtml(catalog.numbers);
  for(const n of catalog.numbers) assert.ok(html.includes('href="'+guideHash(n.number)+'"'));
  assert.ok(html.includes('id="theory-search"')&&html.includes('href="#/route"'));
});
test("каждый конспект рендерится вместе с оглавлением, методами и разбором",()=>{
  chapters.forEach((c,i)=>{
    const html=lessonHtml(lessons[i],1,c.title,c);
    for(const [idx,s] of c.sections.entries()) {
      assert.ok(html.includes('id="theory-'+idx+'"'));
      assert.ok(html.includes('data-guide-section="theory-'+idx+'"'));
    }
    for(const section of ["theory-methods","theory-variants","theory-summary"]){
      assert.ok(html.includes('id="'+section+'"')&&html.includes('data-guide-section="'+section+'"'));
    }
    assert.ok(html.includes("guide-figure")&&html.includes("data-guide-practice"));
  });
});
test("конспект безопасно экранирует весь текст, таблицы и код",()=>{
  const c=structuredClone(chapters[0]);
  c.sections[0].title="<script>alert(1)</script>";
  c.sections[0].paragraphs=["<img onerror=alert(1)>"];
  c.sections[0].code="<script>alert(2)</script>";
  c.sections[0].table={headers:["<script>","x"],rows:[["<img>","<img>"]]};
  c.variants[0].prompt="<img>";
  c.summary[0]="<script>";
  const html=theorySectionsHtml(c)+theoryTocHtml(c)+theoryVariantsHtml(c)+theorySummaryHtml(c);
  assert.ok(html.includes("&lt;script&gt;")&&html.includes("&lt;img"));
  assert.ok(!/<script>|<img\b/i.test(html));
});
