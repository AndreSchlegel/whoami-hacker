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

/**
 * Holt eine Rückmeldung in den sichtbaren Bereich (Spieletest F3): scrollt nur, wenn `el` nicht ganz zu sehen ist, und
 * nur so weit wie nötig. Ist `el` höher als der Container, steht sein Anfang oben. Ohne Animation, damit die Antwort
 * sofort da ist.
 */
export function revealWithin(el: HTMLElement): void {
  for (let box = el.parentElement; box; box = box.parentElement) {
    const oy = getComputedStyle(box).overflowY;
    if ((oy !== 'auto' && oy !== 'scroll') || box.scrollHeight <= box.clientHeight) continue;
    const view = box.getBoundingClientRect().top + box.clientTop;
    const r = el.getBoundingClientRect();
    // Ein klebendes Banner am oberen Rand meldet seine Höhe als `scroll-padding-top` (Übungsraum).
    const top = r.top - view - Math.max(REVEAL_GAP, parseFloat(getComputedStyle(box).scrollPaddingTop) || 0);
    const bottom = r.bottom - view - box.clientHeight + REVEAL_GAP;
    if (top < 0 || bottom > 0) box.scrollTop += top < 0 ? top : Math.min(top, bottom);
    return;
  }
}
const REVEAL_GAP = 8;
