/**
 * Scrollt nur den nächsten scrollbaren Vorfahren so, dass `el` oben sichtbar ist.
 * Anders als `scrollIntoView` bleiben Desktop und Notebook-Rahmen unberührt (Befund Selbsttest:
 * Begriff-Sprung aus dem Chat schob den ganzen Desktop nach oben).
 */
export function scrollWithin(el: HTMLElement, smooth: boolean): void {
  let box = el.parentElement;
  while (box) {
    const oy = getComputedStyle(box).overflowY;
    // Wie scrollIntoView: nur ein Container, der wirklich überläuft, sonst weiter nach außen suchen.
    if ((oy === 'auto' || oy === 'scroll') && box.scrollHeight > box.clientHeight) break;
    box = box.parentElement;
  }
  if (!box) return;
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop + box.scrollTop - margin;
  if (typeof box.scrollTo === 'function') box.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  else box.scrollTop = top;
}
