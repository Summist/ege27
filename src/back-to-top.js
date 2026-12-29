/** A single scroll shortcut for document pages and the desktop task paper. */
export function scrollTopTarget(main, doc) {
  const page = doc.scrollingElement;
  const paper = main.querySelector(".work-paper__body");
  if (paper && paper.scrollTop > 0 && paper.scrollHeight > paper.clientHeight) return paper;
  return page;
}

export function bindBackToTop(main, doc = document) {
  const view = doc.defaultView;
  const button = doc.getElementById("back-to-top");
  if (!button) return;
  const threshold = 360;
  let frame = 0;
  function refresh() {
    frame = 0;
    const target = scrollTopTarget(main, doc);
    const blocked = doc.body.classList.contains("mobile-drawer-open") || !!doc.querySelector("dialog[open]");
    const visible = !blocked && (target?.scrollTop || 0) > threshold;
    button.classList.toggle("is-visible", visible);
    button.setAttribute("aria-hidden", String(!visible));
    button.tabIndex = visible ? 0 : -1;
  }
  function schedule() {
    if (!frame) frame = view.requestAnimationFrame(refresh);
  }
  view.addEventListener("scroll", schedule, { passive: true, capture: true });
  view.addEventListener("resize", schedule, { passive: true });
  view.addEventListener("hashchange", schedule);
  const observer = new MutationObserver(schedule);
  observer.observe(main, { childList: true });
  observer.observe(doc.body, { attributes: true, attributeFilter: ["class"] });
  for (const dialog of doc.querySelectorAll("dialog")) observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  button.addEventListener("click", () => {
    const target = scrollTopTarget(main, doc);
    const behavior = view.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    main.focus({ preventScroll: true });
    if (target === doc.scrollingElement) view.scrollTo({ top: 0, behavior });
    else target?.scrollTo({ top: 0, behavior });
    schedule();
  });
  schedule();
}
