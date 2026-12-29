import test from "node:test";
import assert from "node:assert/strict";
import { parseRoute, routeHash, taskHash } from "../src/router.js";

const ID = "a679736e-0112-4e42-8ff1-59a7c47ca583";

test("Главная — содержание теории, маршрут остаётся отдельной страницей", () => {
  assert.equal(routeHash(), "#/route");
  for (const hash of ["", "#", "#/", "#/guide", "#/guide/"]) {
    assert.deepEqual(parseRoute(hash), {name:"guide",number:0,method:1}, hash);
  }
  for (const hash of ["#/route", "#/route/", "#/route?x=1"]) {
    assert.equal(parseRoute(hash).name, "builder", hash);
  }
});

test("taskHash и parseRoute: глубокая ссылка на вариант", () => {
  assert.equal(taskHash(1, ID), `#/task/1/${ID}`);
  assert.deepEqual(parseRoute(taskHash(1, ID)), { name: "task", number: 1, taskId: ID });
});

test("parseRoute: служебный запуск и неизвестный адрес", () => {
  assert.equal(parseRoute("#/route/run").name, "run");
  assert.equal(parseRoute("#/report").name, "report");
  assert.equal(parseRoute("#/report/").name, "report");
  assert.equal(parseRoute("#/report?from=finish").name, "report");
  assert.equal(parseRoute("#/task/1/not-a-uuid").name, "not-found");
  assert.equal(parseRoute("#/unknown").name, "not-found");
});
