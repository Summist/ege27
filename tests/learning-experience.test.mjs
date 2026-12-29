import test from "node:test";
import assert from "node:assert/strict";
import {normalizeLearning, emptyLearning, completedCount, chapterStatus} from "../src/learning.js";
import {EDGES,edgeWeight,pathWeight,graphLabHtml,traceLabHtml} from "../src/graph-lab.js";
test("прогресс очищает ошибочные данные, не считает открытие главы изучением",()=>{
 const value=normalizeLearning({chapters:{1:{total:9,done:[0,0,8,9,-1,"1"],current:8},2:{total:2,done:[0,1],current:10},3:{total:0,done:[0]},28:{total:1,done:[0]}},last:1});
 assert.deepEqual(value.chapters[1],{total:9,done:[0,8],current:8});
 assert.deepEqual(value.chapters[2],{total:2,done:[0,1],current:0});
 assert.equal(chapterStatus(value.chapters[1]),"started");
 assert.equal(chapterStatus(value.chapters[2]),"complete");
 assert.equal(completedCount(value),1);
 assert.deepEqual(normalizeLearning(null),emptyLearning());
 assert.equal(normalizeLearning({last:28,chapters:{28:{total:1,done:[0]}}}).last,null);
});
test("матрица симметрична и пути используют те же веса",()=>{
 for(const [a,b,w] of EDGES){assert.equal(edgeWeight(a,b),w);assert.equal(edgeWeight(b,a),w);}
 for(const a of ["A","B","C","D"])assert.equal(edgeWeight(a,a),0);
 assert.equal(edgeWeight("A","D"),0);
 assert.equal(pathWeight("ACD"),11);assert.equal(pathWeight("ABCD"),9);assert.equal(pathWeight("AD"),null);
 assert.equal((graphLabHtml().match(/data-cell=/g)||[]).length,16);
 assert.equal((graphLabHtml().match(/data-edge=/g)||[]).length,4);
 assert.equal((traceLabHtml().match(/data-trace-line=/g)||[]).length,4);
});

import {loadConceptLab,conceptLabHtml,conceptSceneHtml} from "../src/concept-lab.js";
test("для каждого номера 2–27 есть уникальная мини-лаборатория, сцены и самопроверка", async ()=>{
 const validTones=new Set(["active","good","bad","muted"]);
 const labs=await Promise.all(Array.from({length:26},(_,i)=>loadConceptLab(i+2)));
 assert.equal(labs.length,26);
 assert.equal(new Set(labs.map(l=>l.title)).size,26);
 for(let i=0;i<labs.length;i++){
   const l=labs[i],n=i+2;
   assert.ok(l.title&&l.intro,n);
   assert.ok(["step","choose"].includes(l.mode),n);
   assert.ok(l.scenes.length>=3,n);
   assert.equal(new Set(l.scenes.map(s=>s.label)).size,l.scenes.length,n);
   assert.ok(l.quiz.prompt&&l.quiz.options.length>=2,n);
   assert.equal(l.quiz.options.filter(o=>o.correct===true).length,1,n);
   assert.ok(l.quiz.options.every(o=>o.label&&typeof o.correct==="boolean"&&o.feedback),n);
   for(const scene of l.scenes){
     assert.ok(scene.label&&scene.explanation&&scene.panels.length>0,n);
     for(const p of scene.panels){
       assert.ok(p.title,n);
       if(p.kind==="table"){
         assert.ok(p.headers.length&&p.rows.length,n);
         assert.ok(p.rows.every(r=>r.length===p.headers.length),n);
         for(const r of p.rows)for(const c of r)if(c&&typeof c==="object"){assert.ok(typeof c.value==="string"&&validTones.has(c.tone),n);}
       } else if(p.kind==="tokens"){
         assert.ok(p.items.length&&p.items.every(t=>t.label&&typeof t.value==="string"&&(!t.tone||validTones.has(t.tone))),n);
       } else if(p.kind==="code"){
         assert.ok(p.lines.length&&p.active>=1&&p.active<=p.lines.length,n);
       } else if(p.kind==="plot"){
         assert.ok(p.xMax>p.xMin&&p.yMax>p.yMin,n);
         assert.ok(p.points.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.x>=p.xMin&&v.x<=p.xMax&&v.y>=p.yMin&&v.y<=p.yMax),n);
       } else assert.fail("Неизвестный тип панели "+p.kind);
     }
     assert.ok(conceptSceneHtml(scene).includes("concept-panels"),n);
   }
   assert.match(conceptLabHtml(l),/data-concept-lab/);
 }
});
test("тексты лабораторий не превращаются в HTML или JS",()=>{
 const l={title:"<script>",intro:"<img>",mode:"choose",scenes:[{label:"<b>",explanation:"<img>",panels:[{kind:"tokens",title:"<i>",items:[{label:"<label>",value:"<script>"}]}]}],quiz:{prompt:"<img>",options:[{label:"<b>",correct:true,feedback:"ok"}]}};
 const html=conceptLabHtml(l);
 assert.doesNotMatch(html,/<script>|<img>/);
 assert.match(html,/&lt;script&gt;/);
});
