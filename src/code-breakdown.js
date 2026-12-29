/** Нумерация строк и пояснения к учебным примерам. Никакой код не исполняется. */
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export function codeBreakdownHtml(block) {
  if (typeof block?.code !== "string" || !block.code.trim()) return "";
  const lines = block.code.replace(/\r\n?/g,"\n").split("\n");
  const entries = Array.isArray(block.codeExplanation) ? block.codeExplanation : [];
  const gutter = lines.map((_,i)=>i+1).join("\n");
  const frame = '<div class="code-frame"><pre class="code-gutter" aria-hidden="true">'+gutter+'</pre>'+
    '<pre class="guide-code" tabindex="0" aria-label="Листинг кода"><code>'+esc(lines.join("\n"))+'</code></pre></div>';
  if (!entries.length) return frame;
  return '<div class="code-lesson">'+frame+'<details class="code-breakdown" open><summary>Разбор по строкам</summary>'+
    '<p class="code-breakdown__intro">Номера слева от кода помогают найти строку, о которой идёт речь.</p>'+
    '<ol class="code-breakdown__list">'+entries.map(e=>'<li><span class="code-breakdown__range">'+
      (e.from===e.to?'Строка '+esc(e.from):'Строки '+esc(e.from)+'–'+esc(e.to))+
      '</span><p>'+esc(e.text)+'</p></li>').join("")+'</ol></details></div>';
}
