/** Local learning bookmarks and explicitly marked theory sections.
 * Practice storage has its own existing key and is left untouched. */
const KEY = "ege27:v2:learning";
export const emptyLearning = () => ({chapters:{}, last:null});
export function normalizeLearning(value) {
  const clean = emptyLearning();
  if (!value || typeof value !== "object") return clean;
  for (let n=1;n<=27;n++) {
    const item=value.chapters?.[n];
    if (!item || !Number.isInteger(item.total) || item.total<1 || item.total>40) continue;
    const done = [...new Set((Array.isArray(item.done)?item.done:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<item.total))];
    const current = Number.isInteger(item.current)&&item.current>=0&&item.current<item.total ? item.current : 0;
    clean.chapters[n]={total:item.total,done,current};
  }
  if (Number.isInteger(value.last)&&clean.chapters[value.last]) clean.last=value.last;
  return clean;
}
export function readLearning() {
  try {return normalizeLearning(JSON.parse(localStorage.getItem(KEY)));} catch {return emptyLearning();}
}
function save(value) {try {localStorage.setItem(KEY,JSON.stringify(value));}catch {} return value;}
export function visitChapter(number,total) {
  const state=readLearning(), old=state.chapters[number];
  state.chapters[number]={total,done:(old?.done||[]).filter(i=>i<total),current:Math.min(old?.current||0,total-1)};
  state.last=number;
  return save(state);
}
export function rememberSection(number,index) {
  const state=readLearning(), chapter=state.chapters[number];
  if(chapter && index>=0 && index<chapter.total) {chapter.current=index; state.last=number; save(state);}
}
export function toggleSection(number,index) {
  const state=readLearning(), chapter=state.chapters[number];
  if(!chapter || index<0 || index>=chapter.total) return state;
  chapter.done=chapter.done.includes(index)?chapter.done.filter(x=>x!==index):[...chapter.done,index];
  chapter.current=index;
  return save(state);
}
export function chapterStatus(chapter) {
  if(!chapter) return "new";
  return chapter.done.length===chapter.total?"complete":"started";
}
export function completedCount(state) {return Object.values(state.chapters).filter(c=>chapterStatus(c)==="complete").length;}
