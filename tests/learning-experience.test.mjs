import test from "node:test";
import assert from "node:assert/strict";
import {normalizeLearning, emptyLearning, completedCount, chapterStatus} from "../src/learning.js";
import {EDGES,edgeWeight,pathWeight,graphLabHtml,traceLabHtml} from "../src/graph-lab.js";
import {loadingHtml} from "../src/skeleton.js";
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
test("скелетоны главной и пилотной главы соответствуют макету и не интерактивны",()=>{
 assert.match(loadingHtml("guide-index"),/study-hero/);
 assert.match(loadingHtml("guide-pilot"),/study-reader__layout/);
 assert.doesNotMatch(loadingHtml("guide-pilot"),/<(button|input|a)\b|tabindex=/);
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

import {mascotHtml,bitMarkHtml} from "../src/mascot.js";
import {readFileSync} from "node:fs";
test("Бит использует общую геометрию в уникальных позах и не добавляет внешних ресурсов",()=>{
 const poses=["idle","guide","search","report","lost","repair","happy","think","route"];
 const views=poses.map(p=>mascotHtml(p));
 assert.equal(new Set(views).size,poses.length);
 for(const [i,svg] of views.entries()){assert.ok(svg.includes(`data-bit-pose="${poses[i]}"`));assert.match(svg,/aria-hidden="true"/);assert.match(svg,/bit-head/);assert.doesNotMatch(svg,/<image|<script|href=/);}
 assert.equal(mascotHtml("<script>"),mascotHtml("idle"));
 assert.notEqual(bitMarkHtml("happy"),bitMarkHtml("focus"));
 assert.match(readFileSync(new URL("../src/404.html",import.meta.url),"utf8"),/data-bit-pose="lost"/);
});

test("дизайн-токены дают читаемый основной текст и акцент в обеих темах",()=>{
 const css=readFileSync(new URL("../src/design-tokens.css",import.meta.url),"utf8");
 const colors=Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m=>[m[1],m[2]]));
 const L=hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 for(const [a,b] of [["signal","signal-ink"],["signal-text-light","neutral-25"],["neutral-950","neutral-25"],["neutral-600","neutral-50"],["neutral-400","neutral-850"],["neutral-300","neutral-900"]]){const x=L(colors[a]),y=L(colors[b]);assert.ok((Math.max(x,y)+.05)/(Math.min(x,y)+.05)>=4.5,`${a} / ${b}`);}
});

import {routePosition,routeSignalHtml} from "../src/route-signal.js";
import {definitionHtml} from "../src/theory.js";
test("Мотив маршрута отражает реальный прогресс и не выходит за пределы",()=>{
 assert.deepEqual(routePosition(0,9),{ratio:0,x:8,y:34});
 assert.deepEqual(routePosition(9,9),{ratio:1,x:140,y:12});
 assert.deepEqual(routePosition(12,9),routePosition(9,9));
 assert.deepEqual(routePosition(1,0),routePosition(0,9));
 assert.ok(routePosition(1,9).x>8);
 assert.match(routeSignalHtml(3,6),/stroke-dasharray="50.00 100"/);
 assert.doesNotMatch(routeSignalHtml(NaN,0),/NaN|Infinity/);
});
test("Термины выделяются только в проверенных определениях, а текст безопасно экранируется",()=>{
 assert.match(definitionHtml("Граф — схема. Путь — цепочка.",1),/<strong class="theory-definition">Граф<\/strong>/);
 assert.match(definitionHtml("Граф — схема.",2),/^Граф — схема\.$/);
 assert.doesNotMatch(definitionHtml("Граф <script> — схема.",1),/<script>/);
 for(const c of ["01","02-05","06-10","11-15","16-20","21-24","25-27"]){const chapters=JSON.parse(readFileSync(new URL("../src/data/theory/"+c+".json",import.meta.url),"utf8"));for(const chapter of chapters)assert.ok(chapter.sections.some(section=>section.paragraphs.some(p=>definitionHtml(p,chapter.number).includes('theory-definition'))),"Номер "+chapter.number);}
});

import {COACH_TOURS,normalizeCoachState,coachPlacement,coachKind} from "../src/coach.js";
test("Бит ведёт отдельные экскурсии по разделам и запоминает только известные экраны",()=>{
 assert.deepEqual(normalizeCoachState(null),{auto:true,seen:{}});
 assert.deepEqual(normalizeCoachState({auto:false,seen:{home:true,chapter:true,foo:true,task:1}}),{auto:false,seen:{home:true,chapter:true}});
 for(const name of ["home","chapter","builder","task","report","report-empty","numbers","not-found"])assert.ok(COACH_TOURS[name].length && COACH_TOURS[name].every(s=>s.title&&s.text&&s.targets.length));
 assert.equal(coachKind({name:"guide",number:1},{querySelector:s=>s===".study-reader"}),"chapter");
 assert.equal(coachKind({name:"guide",number:27},{querySelector:()=>null}),null);
});
test("Положение панели Бита не выходит за пределы экрана и не закрывает цель, когда есть место",()=>{
 const t={left:100,right:250,top:80,bottom:120};let p=coachPlacement(t,345,300,1200,800);assert.ok(p.left>=t.right);
 p=coachPlacement({left:20,right:300,top:80,bottom:125},296,275,320,800,65);assert.ok(p.left>=12&&p.left+296<=308&&p.top>=125);
 p=coachPlacement(null,296,275,320,800,65);assert.ok(p.left>=12&&p.top+275<=788);
});

import {indicatorRect,indicatorFrames,motionScope,MOTION_GROUPS} from "../src/interaction-motion.js";
test("Индикатор выбора учитывает прокрутку, границы группы и ширину разных кнопок",()=>{
 const group={getBoundingClientRect:()=>({left:10,top:20}),scrollLeft:18,scrollTop:0,clientLeft:1,clientTop:1};
 const item={getBoundingClientRect:()=>({left:40,top:25,width:110,height:48})};
 const rect=indicatorRect(group,item);assert.deepEqual(rect,{x:47,y:4,w:110,h:48});
 assert.deepEqual(indicatorFrames({x:4,y:4,w:48,h:48},rect),[{transform:"translate(4px, 4px)",width:"48px",height:"48px"},{transform:"translate(47px, 4px)",width:"110px",height:"48px"}]);
 assert.equal(motionScope("#/guide/8/2?section=theory-methods"),"#/guide/8");
 assert.equal(motionScope("#/route"),"#/route");assert.ok(MOTION_GROUPS.includes(".study-filters"));
});

import {MOTION_PRESETS,motionPreset} from "../src/motion-tokens.js";
import {learningLoopHtml} from "../src/mascot.js";
test("Кривые анимаций различаются по назначению, а SVG-петля написана локально",()=>{
 assert.equal(motionPreset("travel",null).duration,420);assert.equal(motionPreset("theme",null).duration,440);
 assert.ok(Object.values(MOTION_PRESETS).every(p=>p.easing.startsWith("cubic-bezier(")));
 assert.equal(new Set(Object.values(MOTION_PRESETS).map(p=>p.easing)).size,5);
 assert.match(learningLoopHtml(),/learning-loop__signal.*pathLength="100"/);
 assert.notEqual(bitMarkHtml("wink"),bitMarkHtml("curious"));
});
test("Банк заданий доступен внутри маршрута без дублирующей вкладки",()=>{
 const html=readFileSync(new URL("../src/index.html",import.meta.url),"utf8");const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 assert.doesNotMatch(html,/id="(?:mobile-numbers|open-numbers)"/);assert.match(app,/class="number-picker-link"/);assert.match(app,/class="task-files" id="task-files"/);
});

test("Бренд Жданов ЕГЭ и новый адрес не меняют ключи сохранённого прогресса",()=>{
 const html=readFileSync(new URL("../src/index.html",import.meta.url),"utf8");
 const app=readFileSync(new URL("../src/app.js",import.meta.url),"utf8");
 const missing=readFileSync(new URL("../src/404.html",import.meta.url),"utf8");
 assert.match(html,/<title>Жданов ЕГЭ/);
 assert.match(html,/class="brand__tag" aria-hidden="true">ЕГЭ<\/span>/);
 assert.doesNotMatch(html,/ZHDANOV27|brand__num/);
 assert.match(app,/ege27:v2:progress/);
 assert.match(app,/ege27:v2:route/);
 assert.match(missing,/https:\/\/summist\.github\.io\/zhdanov-ege\//);
});
