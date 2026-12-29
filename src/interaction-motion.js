import {motionPreset} from "./motion-tokens.js";
import {bitMarkHtml,reactBit} from "./mascot.js";

// A single indicator per mutually exclusive choice group. No duplicated labels or event handlers.
export const MOTION_GROUPS = Object.freeze([
  ".study-filters", ".lab-segment", ".theme-options", ".level-tabs", ".report-views", ".guide-methods", ".number-rail", ".filter-chips", ".side-nav"
]);
const SELECTED = ':scope > :is(button,a)[aria-pressed="true"], :scope > :is(button,a)[aria-selected="true"], :scope > :is(button,a)[aria-current="page"], :scope > :is(button,a)[aria-current="true"], :scope > :is(button,a).is-active, :scope > :is(button,a).is-current';
const controllers = new WeakMap();

export function indicatorRect(group, item) {
  const a=group.getBoundingClientRect(),b=item.getBoundingClientRect();
  return {x:b.left-a.left+group.scrollLeft-group.clientLeft,y:b.top-a.top+group.scrollTop-group.clientTop,w:b.width,h:b.height};
}
export function motionScope(hash) {
  const route=String(hash||"#/guide").split("?")[0];
  return route.replace(/^(#\/guide\/\d+)\/\d+\/?$/,"$1");
}
export function indicatorFrames(from,to) {
  const frame=r=>({transform:`translate(${r.x}px, ${r.y}px)`,width:`${r.w}px`,height:`${r.h}px`});
  return [frame(from),frame(to)];
}
const changed=(a,b)=>a&&b&&["x","y","w","h"].some(k=>Math.abs(a[k]-b[k])>.6);
const selectionId=el=>el.id||el.getAttribute("href")||el.dataset.level||el.dataset.number||el.dataset.studyFilter||el.dataset.themeChoice||el.textContent.trim();
function decorateHelp(doc){
  for(const button of doc.querySelectorAll("[data-bit-help]")){
    const icon=button.querySelector(":scope > svg");if(!icon||button.querySelector(".motion-help-icon"))continue;
    const wrap=doc.createElement("span");wrap.className="motion-help-icon";wrap.setAttribute("aria-hidden","true");
    const peek=doc.createElement("span");peek.className="motion-help-bit";peek.innerHTML=bitMarkHtml("happy");
    icon.before(wrap);wrap.append(icon,peek);
  }
}
export function initInteractions(doc=document) {
  if(controllers.has(doc))return controllers.get(doc);
  const view=doc.defaultView;
  const reduced=view.matchMedia("(prefers-reduced-motion: reduce)");
  const records=new Map(),observed=new Set(),loops=new Set();
  const loopObserver=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle("is-loop-visible",entry.isIntersecting);},{threshold:.1}):null;
  let frame=0;
  function capture(host){
    for(const r of records.values()){
      if(r.group.isConnected&&host.contains(r.group)&&r.thumb.isConnected&&r.thumb.offsetWidth){r.visual=indicatorRect(r.group,r.thumb);r.capturedAt=Date.now();}
    }
  }
  function schedule(){if(!frame)frame=view.requestAnimationFrame(refresh);}
  const resize=typeof ResizeObserver==="function"?new ResizeObserver(schedule):null;
  function refresh(){
    frame=0;const now=Date.now(),scope=motionScope(view.location.hash),live=new Set();
    for(const loop of doc.querySelectorAll(".learning-loop")){if(!loops.has(loop)){loops.add(loop);if(loopObserver)loopObserver.observe(loop);else loop.classList.add("is-loop-visible");}}
    for(const loop of loops){if(!loop.isConnected){loopObserver?.unobserve(loop);loops.delete(loop);}}
    for(const selector of MOTION_GROUPS){
      const groups=[...doc.querySelectorAll(selector)].filter(g=>!g.closest('[aria-hidden="true"],[inert]'));
      groups.forEach((g,i)=>{
        if(!g.isConnected)return;
        const key=(selector===".side-nav"||selector===".theme-options"?"global":scope)+"|"+selector+"|"+i;
        const active=g.querySelector(SELECTED);const old=records.get(key);
        if(!observed.has(g)){observed.add(g);resize?.observe(g);}
        if(!active||!g.offsetWidth||!active.offsetWidth){if(old?.group===g){old.thumb.hidden=true;g.removeAttribute("data-motion-ready");}return;}
        const id=selectionId(active);const next=indicatorRect(g,active);const same=old?.group===g&&old.thumb.isConnected;let thumb=same?old.thumb:doc.createElement("span");
        let from=same&&!old.thumb.hidden?indicatorRect(g,thumb):old?.visual&&now-old.capturedAt<1300?old.visual:old?.rect;
        const selectedChanged=!!old&&old.id!==id;
        const sameGeometry=old&&old.viewportWidth===view.innerWidth&&Math.abs(old.groupWidth-g.clientWidth)<2;
        if(!same){g.querySelector(":scope > .motion-thumb")?.remove();thumb.className="motion-thumb";thumb.setAttribute("aria-hidden","true");thumb.setAttribute("role","presentation");g.prepend(thumb);}
        thumb.hidden=false;g.dataset.motionReady="true";thumb.style.borderRadius=view.getComputedStyle(active).borderRadius;
        const target=indicatorFrames(next,next)[0];
        if(!same||changed(old.rect,next)||selectedChanged||old.thumb.hidden){
          for(const a of thumb.getAnimations?.()||[])a.cancel();
          Object.assign(thumb.style,target);
          if(selectedChanged&&sameGeometry&&!reduced.matches&&old&&(same||now-(old.capturedAt||old.seen)<1500)&&changed(from,next)&&typeof thumb.animate==="function"){
            thumb.animate(indicatorFrames(from,next),motionPreset("travel",doc));
          }
        }
        records.set(key,{group:g,thumb,rect:next,id,seen:now,viewportWidth:view.innerWidth,groupWidth:g.clientWidth});live.add(g);
      });
    }
    for(const g of observed){if(!g.isConnected){resize?.unobserve(g);observed.delete(g);}}
    for(const [key,r] of records){if(!live.has(r.group)&&now-r.seen>1500){r.thumb.remove();if(!r.group.querySelector(":scope > .motion-thumb"))r.group.removeAttribute("data-motion-ready");records.delete(key);}}
  }
  const observer=new MutationObserver(schedule);
  observer.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:["aria-pressed","aria-selected","aria-current","hidden","open"]});
  view.addEventListener("resize",schedule);view.addEventListener("hashchange",schedule);reduced.addEventListener?.("change",()=>{if(reduced.matches)for(const r of records.values())for(const a of r.thumb.getAnimations?.()||[])a.cancel();schedule();});
  decorateHelp(doc);
  doc.addEventListener("pointerover",event=>{const hero=event.target.closest?.(".bit-hero");if(hero&&!(event.relatedTarget instanceof Node&&hero.contains(event.relatedTarget)))reactBit(hero.querySelector(".bit-mascot"),"wink");});
  doc.addEventListener("pointerout",event=>{const hero=event.target.closest?.(".bit-hero");if(hero&&!(event.relatedTarget instanceof Node&&hero.contains(event.relatedTarget)))reactBit(hero.querySelector(".bit-mascot"),"happy");});
  schedule();
  const controller={capture,schedule,refreshNow(){if(frame)view.cancelAnimationFrame(frame);refresh();}};controllers.set(doc,controller);return controller;
}
export function captureInteractions(host){controllers.get(host.ownerDocument)?.capture(host);}

export function refreshInteractions(host){controllers.get(host.ownerDocument)?.refreshNow();}
