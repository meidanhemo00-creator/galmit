/* No lone word on the last line: join the last two words with a no-break space. */
(() => {
  const SEL = 'h1,h2,h3,h4,p,li,figcaption,summary,dd,dt,td,th,label,legend,.hint,.note,.help,.card span,.card b,.btn';
  const fix = (root) => root.querySelectorAll(SEL).forEach((el) => {
    if (el.dataset.ts) return;
    el.dataset.ts = '1';
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
    let last = null; while (w.nextNode()) last = w.currentNode;
    if (!last || last.parentElement.closest('script,style,bdi[dir="ltr"],input,textarea,select,option')) return;
    const t = last.nodeValue, m = t.match(/^([\s\S]*\S)\s+(\S{1,14}\s*)$/);
    if (m && el.textContent.trim().split(/\s+/).length > 3) last.nodeValue = m[1] + ' ' + m[2];
  });
  const run = () => fix(document);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
