import {motionPreset,settleThemeTransition} from "./motion-tokens.js";
import {captureInteractions,refreshInteractions} from "./interaction-motion.js";

/** Never hold a ready response just to show a loading animation. */
export function showSkeleton(host,html) {
  settleThemeTransition(host.ownerDocument);
  captureInteractions(host);
  host.innerHTML=html;
  const skeleton=host.querySelector(":scope > [data-skeleton]");
  if(!skeleton)return;
  skeleton.dataset.skeletonPainted="false";
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(skeleton.isConnected)skeleton.dataset.skeletonPainted="true";
  }));
}
/** Replace a painted skeleton in one frame. Animate only the live, interactive content. */
export function paintContent(host, html) {
  settleThemeTransition(host.ownerDocument);
  captureInteractions(host);
  const skeleton=host.querySelector(":scope > [data-skeleton]");
  const reduce=host.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveal=!reduce&&skeleton&&skeleton.dataset.skeletonPainted!=="false"&&skeleton.getBoundingClientRect().width>0;
  host.innerHTML=html;
  refreshInteractions(host);
  if(!reveal)return;
  // The actual nodes remain immediately usable; no captured image, opaque scrim or second skeleton.
  for(const node of host.children){if(typeof node.animate==="function")node.animate([{opacity:.85},{opacity:1}],motionPreset("ui",host.ownerDocument));}
}
