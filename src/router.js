/** Хеш-маршруты сайта. Работают из любого подкаталога статического сервера. */

export function parseRoute(hash) {
  const raw = String(hash ?? "").replace(/^#/, "") || "/";
  const path = raw.split("?")[0];
  if (path === "/" || path === "" || path === "/route" || path === "/route/") return { name: "builder" };
  if (path === "/route/run" || path === "/route/run/") return { name: "run" };
  if (path === "/report" || path === "/report/") return { name: "report" };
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
