/** Хеш-маршруты сайта. Работают из любого подкаталога статического сервера. */

export function parseRoute(hash) {
  const raw = String(hash ?? "").replace(/^#/, "") || "/";
  const path = raw.split("?")[0];
  if (path === "/" || path === "" || path === "/guide" || path === "/guide/") return { name: "guide", number: 0, method: 1 };
  if (path === "/route" || path === "/route/") return { name: "builder" };
  if (path === "/route/run" || path === "/route/run/") return { name: "run" };
  if (path === "/report" || path === "/report/") return { name: "report" };
  const guide = path.match(/^\/guide\/(\d{1,2})(?:\/([123]))?\/?$/);
  if (guide && Number(guide[1]) >= 1 && Number(guide[1]) <= 27 && (Number(guide[2]) !== 3 || Number(guide[1]) === 1)) {
    return { name: "guide", number: Number(guide[1]), method: Number(guide[2] || 1) };
  }
  const match = path.match(/^\/task\/(\d{1,2})\/([0-9a-f-]{36})\/?$/i);
  if (match) return { name: "task", number: Number(match[1]), taskId: match[2] };
  return { name: "not-found", raw };
}

export function routeHash() {
  return "#/route";
}

export function taskHash(number, taskId) {
  return `#/task/${number}/${taskId}`;
}

export function guideHash(number = 1, method = 1) {
  return '#/guide/' + number + '/' + method;
}