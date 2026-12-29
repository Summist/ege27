import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

import {createRandomRoute,availableRouteTasks,routeOptions,ROUTE_NUMBERS,ROUTE_LEVELS} from "../src/random-route.js";
test("Случайный маршрут: полный вариант из банка, ограничения и сортировка",()=>{
 const c=JSON.parse(readFileSync(new URL("../src/data/catalog.json",import.meta.url),"utf8"));const tasks=c.numbers.flatMap(n=>n.tasks.map(t=>({...t,number:n.number,level:Number(t.d)<=2?"easy":Number(t.d)===3?"medium":"hard"})));
 const full=createRandomRoute(tasks,{count:27,mode:"replace"},{},()=>.48);assert.equal(full.ok,true);assert.equal(full.ids.length,27);const lookup=new Map(tasks.map(t=>[t.id,t]));assert.deepEqual(full.ids.map(id=>lookup.get(id).number),ROUTE_NUMBERS);assert.equal(new Set(full.ids).size,27);
 const only=createRandomRoute(tasks,{count:3,numbers:[1,2,3],levels:["easy"],unique:true,mode:"replace"},{},()=>.8);assert.ok(only.ok);assert.ok(only.ids.every(id=>lookup.get(id).level==="easy"&&[1,2,3].includes(lookup.get(id).number)));
 assert.deepEqual(createRandomRoute(tasks,{count:4,numbers:[1,2,3]},{}).ids,[]);
});
test("Добавление не дублирует выбранные номера, замена не меняет текущий список до применения",()=>{
 const tasks=[{id:"a",number:1,level:"easy"},{id:"b",number:1,level:"hard"},{id:"c",number:2,level:"easy"},{id:"d",number:3,level:"medium"}];const route=["a"],progress={c:{status:"correct"}};
 assert.equal(availableRouteTasks(tasks,{count:2,unique:true,mode:"append"},{route,progress}).capacity,2);
 const append=createRandomRoute(tasks,{count:2,mode:"append"},{route,progress},()=>0);assert.deepEqual(append.ids,["c","d"]);assert.deepEqual(route,["a"]);
 const notSolved=createRandomRoute(tasks,{count:2,unique:false,mode:"append",unsolved:true},{route,progress},()=>0);assert.deepEqual(notSolved.ids,["b","d"]);
 assert.equal(createRandomRoute(tasks,{count:4,unique:true,mode:"replace"},{route,progress}).ok,false);
 assert.deepEqual(createRandomRoute(tasks,{count:4,unique:false,mode:"replace"},{route,progress},()=>0).ids,["b","a","c","d"]);assert.deepEqual(route,["a"]);
 assert.equal(routeOptions({count:-1}).count,0);assert.deepEqual(routeOptions({numbers:[1,1,99],levels:["bad"]}).numbers,[1]);assert.equal(ROUTE_LEVELS.length,3);
});
