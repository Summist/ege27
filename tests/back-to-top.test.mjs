import test from "node:test";
import assert from "node:assert/strict";
import {scrollTopTarget} from "../src/back-to-top.js";

test("Кнопка наверх учитывает вложенную прокрутку задания и страницу", ()=>{
  const page={scrollTop:500};
  const paper={scrollTop:400,scrollHeight:1200,clientHeight:600};
  const doc={scrollingElement:page};
  const main={querySelector:()=>paper};
  assert.equal(scrollTopTarget(main,doc),paper);
  paper.scrollTop=0;
  assert.equal(scrollTopTarget(main,doc),page);
  assert.equal(scrollTopTarget({querySelector:()=>null},doc),page);
});
