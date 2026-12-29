/** Motion tokens are shared with CSS; WAAPI reads their computed values. */
export const MOTION_PRESETS=Object.freeze({
 ui:{duration:220,easing:"cubic-bezier(.30,.08,.24,1)"},
 travel:{duration:420,easing:"cubic-bezier(.42,0,.20,1)"},
 enter:{duration:320,easing:"cubic-bezier(.32,.08,.18,1)"},
 theme:{duration:440,easing:"cubic-bezier(.42,0,.24,1)"},
 pulse:{duration:1600,easing:"cubic-bezier(.42,0,.58,1)"}
});
export function motionPreset(name="ui",doc=globalThis.document){
  const fallback=MOTION_PRESETS[name]||MOTION_PRESETS.ui;
  const css=doc?.defaultView?.getComputedStyle(doc.documentElement);
  const curve=css?.getPropertyValue(`--ease-${name}`).trim();
  const raw=css?.getPropertyValue(`--motion-${name}`).trim();
  const n=raw?parseFloat(raw)*(raw.endsWith("ms")?1:1000):fallback.duration;
  return {duration:Number.isFinite(n)&&n>=0?n:fallback.duration,easing:curve?.startsWith("cubic-bezier(")?curve:fallback.easing};
}
let activeTheme=null;
function commitThemeOnce(record){if(!record.applied){record.applied=true;record.apply();}}
function clearTheme(record){if(activeTheme===record){activeTheme=null;record.root.classList.remove("theme-reveal");}}
export function settleThemeTransition(doc){
  const r=activeTheme;if(!r||r.root.ownerDocument!==doc)return;
  commitThemeOnce(r);r.transition?.skipTransition();clearTheme(r);
}
export function animateTheme(root,trigger,apply){
  const doc=root.ownerDocument,view=doc.defaultView;
  settleThemeTransition(doc);
  if(view.matchMedia("(prefers-reduced-motion: reduce)").matches||typeof doc.startViewTransition!=="function"){apply();return;}
  root.classList.add("theme-reveal");
  const r={root,apply,applied:false,transition:null};activeTheme=r;
  try{r.transition=doc.startViewTransition(()=>commitThemeOnce(r));r.transition.finished.then(()=>clearTheme(r),()=>clearTheme(r));r.transition.ready.catch(()=>{});}
  catch{commitThemeOnce(r);clearTheme(r);}
}
