import {motionPreset} from "./motion-tokens.js";
import { bitMarkHtml } from "./mascot.js";
// Authored finite interactive models. No eval, external dependencies or user code execution.
const esc = value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tones=new Set(["active","good","bad","muted"]);
const tone=value=>tones.has(value)?' tone-'+value:"";
const arrow='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const groups=[{from:2,to:7,load:()=>import("./labs-02-07.js").then(m=>m.LABS_02_07)},{from:8,to:13,load:()=>import("./labs-08-13.js").then(m=>m.LABS_08_13)},{from:14,to:19,load:()=>import("./labs-14-19.js").then(m=>m.LABS_14_19)},{from:20,to:27,load:()=>import("./labs-20-27.js").then(m=>m.LABS_20_27)}];
export async function loadConceptLab(number) {
  const group=groups.find(g=>number>=g.from&&number<=g.to);
  if(!group)return null;
  try {const data=await group.load();return data[number]||null;}
  catch(error){console.warn("Интерактивная лаборатория недоступна",number,error);return null;}
}
function cellHtml(value){
 const object=value!==null&&typeof value==="object";
 return '<td class="concept-cell'+(object?tone(value.tone):"")+'">'+esc(object?value.value:value)+'</td>';
}
function tableHtml(panel){
 return '<div class="concept-table-scroll" tabindex="0" role="region" aria-label="'+esc(panel.title)+'"><table class="concept-table"><thead><tr>'+panel.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join("")+'</tr></thead><tbody>'+panel.rows.map(row=>'<tr>'+row.map(cellHtml).join("")+'</tr>').join("")+'</tbody></table></div>';
}
function tokensHtml(panel){
 return '<dl class="concept-tokens">'+panel.items.map(item=>'<div class="concept-token'+tone(item.tone)+'"><dt>'+esc(item.label)+'</dt><dd>'+esc(item.value)+'</dd></div>').join("")+'</dl>';
}
function codeHtml(panel){
 return '<pre class="concept-code"><code>'+panel.lines.map((line,i)=>'<span class="'+(i+1===panel.active?"is-current":"")+'"><i aria-hidden="true">'+(i+1)+'</i>'+esc(line)+'</span>').join("\n")+'</code></pre>'+(panel.output!==undefined?'<p class="concept-output"><strong>Вывод:</strong> '+esc(panel.output)+'</p>':"");
}
function plotHtml(panel){
 const {xMin,xMax,yMin,yMax}=panel;
 if(![xMin,xMax,yMin,yMax].every(Number.isFinite)||xMax<=xMin||yMax<=yMin)return "";
 const left=34,right=346,top=16,bottom=188;
 const factor=Math.min((right-left)/(xMax-xMin),(bottom-top)/(yMax-yMin));
 const width=(xMax-xMin)*factor,height=(yMax-yMin)*factor;
 const ox=(left+right-width)/2,oy=(top+bottom-height)/2;
 const x=v=>Math.round((ox+(v-xMin)*factor)*10)/10;
 const y=v=>Math.round((oy+(yMax-v)*factor)*10)/10;
 const grid=[];
 const tickStep=(hi,lo)=>Math.max(1,Math.ceil((hi-lo)/10));
 for(let v=Math.ceil(xMin);v<=xMax;v+=tickStep(xMax,xMin)){
  grid.push('<line x1="'+x(v)+'" x2="'+x(v)+'" y1="'+y(yMin)+'" y2="'+y(yMax)+'"/>');
  if(v!==0)grid.push('<text x="'+x(v)+'" y="'+(y(yMin)+14)+'" class="plot-tick">'+v+'</text>');
 }
 for(let v=Math.ceil(yMin);v<=yMax;v+=tickStep(yMax,yMin)){
  grid.push('<line y1="'+y(v)+'" y2="'+y(v)+'" x1="'+x(xMin)+'" x2="'+x(xMax)+'"/>');
  if(v!==0)grid.push('<text class="plot-y-tick" x="'+(x(xMin)-5)+'" y="'+(y(v)+4)+'">'+v+'</text>');
 }
 const axes=(xMin<=0&&xMax>=0?'<line x1="'+x(0)+'" x2="'+x(0)+'" y1="'+y(yMin)+'" y2="'+y(yMax)+'"/>':"")+
 (yMin<=0&&yMax>=0?'<line x1="'+x(xMin)+'" x2="'+x(xMax)+'" y1="'+y(0)+'" y2="'+y(0)+'"/>':"");
 const segments=(panel.segments||[]).filter(s=>[s.x1,s.x2,s.y1,s.y2].every(Number.isFinite)).map(s=>'<line class="plot-segment'+tone(s.tone)+'" x1="'+x(s.x1)+'" y1="'+y(s.y1)+'" x2="'+x(s.x2)+'" y2="'+y(s.y2)+'"/>').join("");
 const points=(panel.points||[]).filter(p=>[p.x,p.y].every(Number.isFinite)).map(p=>'<g class="plot-point'+tone(p.tone)+'"><circle cx="'+x(p.x)+'" cy="'+y(p.y)+'" r="4.8"/>'+(p.label?'<text x="'+(x(p.x)+6)+'" y="'+(y(p.y)-7)+'">'+esc(p.label)+'</text>':"")+'</g>').join("");
 const description=(panel.points||[]).map(p=>esc(p.label||"")+" ("+esc(p.x)+", "+esc(p.y)+")").join("; ");
 return '<svg class="concept-plot" viewBox="0 0 380 216" role="img" aria-label="'+esc(panel.title)+': '+description+'">'+(panel.axes===false?'':'<g class="plot-grid">'+grid.join("")+'</g><g class="plot-axes">'+axes+'</g>')+segments+points+'</svg>';
}
export function conceptSceneHtml(scene) {
 return '<div class="concept-panels">'+scene.panels.map(p=>'<div class="concept-panel" data-panel-kind="'+esc(p.kind)+'"><h5>'+esc(p.title)+'</h5>'+({table:tableHtml,tokens:tokensHtml,code:codeHtml,plot:plotHtml}[p.kind]?.(p)||"")+'</div>').join("")+'</div>';
}
export function conceptLabHtml(lab) {
 const choices=lab.mode==="choose"?'<div class="concept-choices" role="group" aria-label="Измени параметры">'+lab.scenes.map((s,i)=>'<button type="button" data-concept-scene="'+i+'" aria-pressed="'+(i===0)+'">'+esc(s.label)+'</button>').join("")+'</div>':'';
 const step=lab.mode==="step"?'<div class="concept-steps"><button type="button" data-concept-prev disabled>← Назад</button><span data-concept-count>1 / '+lab.scenes.length+'</span><button type="button" data-concept-next>Следующий шаг '+arrow+'</button><button type="button" data-concept-reset>Сначала</button></div>':'';
 return '<div class="concept-lab" id="theory-lab" tabindex="-1" data-concept-lab><header class="concept-head"><div class="concept-lab__symbol" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.9 18a2 2 0 0 0 1.8 3h10.6a2 2 0 0 0 1.8-3L14 9V3M7 15h10"/><path d="M10 18h.01M14 17h.01"/></svg></div><div><h4>'+esc(lab.title)+'</h4><p>'+esc(lab.intro)+'</p></div></header>'+choices+'<div class="concept-scene-label" data-concept-label>'+esc(lab.scenes[0].label)+'</div><div data-concept-view>'+conceptSceneHtml(lab.scenes[0])+'</div><p class="concept-explanation" data-concept-explanation role="status" aria-live="polite">'+esc(lab.scenes[0].explanation)+'</p>'+step+
 '<section class="concept-check" aria-label="Проверка понимания"><h4>Попробуй сам</h4><p>'+esc(lab.quiz.prompt)+'</p><div class="concept-answers" role="group" aria-label="Варианты ответа">'+lab.quiz.options.map((o,i)=>'<button type="button" data-concept-answer="'+i+'" aria-pressed="false">'+esc(o.label)+'</button>').join("")+'</div><div class="bit-feedback"><span data-bit-reaction hidden></span><p class="concept-feedback" role="status" data-concept-feedback>Выбери ответ.</p></div></section></div>';
}
export function bindConceptLab(root,lab){
 const node=root.querySelector("[data-concept-lab]");if(!lab||!node)return;
 let index=0;
 const view=node.querySelector("[data-concept-view]");
 function paint(animate=true) {
  const scene=lab.scenes[index];
  view.innerHTML=conceptSceneHtml(scene);
  node.querySelector("[data-concept-label]").textContent=scene.label;
  node.querySelector("[data-concept-explanation]").textContent=scene.explanation;
  for(const b of node.querySelectorAll("[data-concept-scene]"))b.setAttribute("aria-pressed",String(Number(b.dataset.conceptScene)===index));
  const count=node.querySelector("[data-concept-count]");if(count)count.textContent=(index+1)+" / "+lab.scenes.length;
  const prev=node.querySelector("[data-concept-prev]");if(prev)prev.disabled=index===0;
  const next=node.querySelector("[data-concept-next]");if(next)next.disabled=index===lab.scenes.length-1;
  if(animate&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)view.animate?.([{opacity:.55,transform:"translateY(3px)"},{opacity:1,transform:"none"}],motionPreset("ui",view.ownerDocument));
 }
 node.addEventListener("click",event=>{
  const selected=event.target.closest("[data-concept-scene],[data-concept-prev],[data-concept-next],[data-concept-reset],[data-concept-answer]");
  if(!selected)return;
  if(selected.hasAttribute("data-concept-answer")){
   const chosen=lab.quiz.options[Number(selected.dataset.conceptAnswer)];
   if(!chosen)return;
   for(const b of node.querySelectorAll("[data-concept-answer]")){
    b.setAttribute("aria-pressed",String(b===selected));b.classList.toggle("is-good",b===selected&&chosen.correct);b.classList.toggle("is-bad",b===selected&&!chosen.correct);
   }
   const feedback=node.querySelector("[data-concept-feedback]");const reaction=node.querySelector("[data-bit-reaction]");reaction.innerHTML=bitMarkHtml(chosen.correct?"happy":"focus");reaction.hidden=false;feedback.textContent=chosen.feedback;feedback.classList.toggle("is-good",chosen.correct);feedback.classList.toggle("is-bad",!chosen.correct);
   return;
  }
  if(selected.hasAttribute("data-concept-scene"))index=Number(selected.dataset.conceptScene);
  else if(selected.hasAttribute("data-concept-prev"))index=Math.max(0,index-1);
  else if(selected.hasAttribute("data-concept-next"))index=Math.min(lab.scenes.length-1,index+1);
  else index=0;
  paint();
 });
}
