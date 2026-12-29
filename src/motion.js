/** Never hold a ready response just to show a loading animation. */
export function showSkeleton(host,html) {
  host.innerHTML=html;
  const skeleton=host.querySelector(":scope > [data-skeleton]");
  if(!skeleton)return;
  skeleton.dataset.skeletonPainted="false";
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(skeleton.isConnected)skeleton.dataset.skeletonPainted="true";
  }));
}
/** Immediate render, with an inert visual snapshot fading over the new content. */
export function paintContent(host, html) {
  const skeleton = host.querySelector(":scope > [data-skeleton]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const snapshot = !reduce && skeleton && skeleton.dataset.skeletonPainted!=="false" && skeleton.getBoundingClientRect().width
    ? skeleton.cloneNode(true) : null;
  if(snapshot) {
    const sample=skeleton.querySelector(".sk-block");
    if(sample) snapshot.style.setProperty("--pulse-frozen",getComputedStyle(sample).opacity);
  }
  host.innerHTML = html;
  if (!snapshot) return;
  snapshot.removeAttribute("data-skeleton");
  snapshot.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
  snapshot.inert = true;
  snapshot.setAttribute("aria-hidden", "true");
  const layer = document.createElement("div");
  layer.className = "skeleton-crossfade";
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  layer.append(snapshot);
  host.classList.add("crossfade-host");
  host.append(layer);
  // WAAPI starts at the current paint without blocking content, focus or taps.
  if(typeof layer.animate!=="function"){layer.remove();return;}
  const animation = layer.animate([{opacity:1},{opacity:0}], {
    duration:240, easing:"cubic-bezier(.22,1,.36,1)", fill:"forwards"
  });
  const clean = () => layer.remove();
  animation.onfinish = clean;
  animation.oncancel = clean;
}
