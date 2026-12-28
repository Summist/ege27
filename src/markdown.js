import { marked } from "./vendor/marked/marked.esm.js";
import { markLoadingImage } from "./skeleton.js";

/**
 * Локальный рендер условий и подсказок: Markdown + HTML-таблицы + TeX.
 * Никакие данные отсюда не уходят в сеть: marked и KaTeX лежат в src/vendor.
 */

const MATH_PREFIX = "EGE27MATHPLACEHOLDER";
const MATH_SUFFIX = "ENDMATHPLACEHOLDER";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function renderTex(tex, displayMode) {
  const engine = globalThis.katex;
  if (!engine) return `<code class="math-fallback">${escapeHtml(tex)}</code>`;
  try {
    return engine.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
      output: "htmlAndMathml"
    });
  } catch (error) {
    return `<code class="math-fallback">${escapeHtml(tex)}</code>`;
  }
}

export function renderMarkdown(source) {
  const math = [];
  const stash = (tex, displayMode) => {
    const index = math.length;
    math.push({ tex: tex.trim(), displayMode });
    return `${MATH_PREFIX}${index}${MATH_SUFFIX}`;
  };
  let text = String(source ?? "").replace(/\r\n?/g, "\n");
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => stash(tex, true));
  text = text.replace(/(?<!\\)\$(?!\$)([^$\n]+?)(?<!\\)\$/g, (_, tex) => stash(tex, false));
  let html = marked.parse(text, { gfm: true, breaks: false, pedantic: false });
  html = html.replace(new RegExp(`${MATH_PREFIX}(\\d+)${MATH_SUFFIX}`, "g"), (_, index) => {
    const item = math[Number(index)];
    return item ? renderTex(item.tex, item.displayMode) : "";
  });
  return html;
}

function sanitize(host) {
  host.querySelectorAll("script,style,iframe,object,embed,link,meta,form,base").forEach((node) => node.remove());
  host.querySelectorAll("*").forEach((node) => {
    for (const attr of [...node.attributes]) {
      if (/^on/i.test(attr.name)) node.removeAttribute(attr.name);
      if ((attr.name === "href" || attr.name === "src" || attr.name === "xlink:href") && /^\s*(javascript|data):/i.test(attr.value)) {
        node.removeAttribute(attr.name);
      }
    }
  });
}

/** Подключает рендер к DOM-контейнеру и приводит таблицы/ссылки к безопасному виду. */
export function mountMarkdown(container, source) {
  if (!container) return container;
  container.innerHTML = renderMarkdown(source);
  sanitize(container);
  for (const table of [...container.querySelectorAll("table")]) {
    if (table.closest(".table-scroll")) continue;
    const scroller = document.createElement("div");
    scroller.className = "table-scroll";
    table.parentNode.insertBefore(scroller, table);
    scroller.append(table);
  }
  for (const img of container.querySelectorAll("img")) {
    img.loading = "lazy";
    img.decoding = "async";
    markLoadingImage(img);
  }
  for (const link of container.querySelectorAll("a")) {
    const href = link.getAttribute("href");
    if (href && !href.startsWith("#")) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }
  return container;
}
