/** Paste in the console: says which words are cut, run out of the page or sit on top of other words. Nothing said, nothing wrong. */
window.audit = (root = document.querySelector('dialog[open]') ?? document.body) => {
  const bad = [];
  const boxes = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) {
    const e = n.parentElement;
    if (!n.data.trim() || e.closest('script,style,noscript,[aria-hidden=true],.skip,.hint,.tip') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    for (const b of r.getClientRects()) {
      if (b.width < 2) continue;
      const say = `${n.data.trim().slice(0, 34)} <${e.className || e.tagName}>`;
      if (b.left < -1 || b.right > document.documentElement.clientWidth + 1) bad.push(`OUT ${say} ${Math.round(b.left)}..${Math.round(b.right)}`);
      for (let p = e; p && p !== root; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (!/hidden|clip/.test(s.overflowX + s.overflowY)) continue;
        const q = p.getBoundingClientRect();
        if (b.left < q.left - 1 || b.right > q.right + 1 || b.top < q.top - b.height * 0.2 || b.bottom > q.bottom + b.height * 0.2) bad.push(`CUT ${say} by <${p.className || p.tagName}>`);
        break;
      }
      const pin = e.closest('.bar,.toasts,.close') ? 'pin' : '';
      const pad = b.height * 0.22;
      boxes.push({ say, e, pin, l: b.left + 1, r: b.right - 1, t: b.top + pad, b: b.bottom - pad });
    }
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const [a, b] = [boxes[i], boxes[j]];
      if (a.pin === b.pin && a.e !== b.e && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b && !a.e.contains(b.e) && !b.e.contains(a.e)) bad.push(`OVER ${a.say} / ${b.say}`);
    }
  }
  return [...new Set(bad)].slice(0, 30);
};
