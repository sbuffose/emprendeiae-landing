(() => {
const $ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$('.rv').forEach(el => reduce ? el.classList.add('in') : io.observe(el));
/* counters */
const fmt = n => n.toLocaleString('es-AR');
const run = el => {
  const to = +el.dataset.count, pre = el.dataset.pre || '', plain = 'plain' in el.dataset, from = plain ? to - 25 : 0, t0 = performance.now(), d = 1400;
  const step = t => { const p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3), v = Math.round(from + (to - from) * e);
    el.textContent = pre + (plain ? v : fmt(v)); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } }), { threshold: .5 });
if (!reduce) $('[data-count]').forEach(el => co.observe(el));
/* people filter */
const pf = $('.pc-filter button'), pcs = $('.pc');
pf.forEach(b => b.onclick = () => { pf.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  pcs.forEach(c => { c.hidden = b.dataset.g !== 'all' && c.dataset.g !== b.dataset.g; if (!c.hidden) c.classList.add('in'); }); });
/* pinned horizontal history */
const sec = document.querySelector('.ix-hist'), track = document.querySelector('.ix-track'), stage = document.querySelector('.ix-hist-stage');
const cnt = document.querySelector('.ix-hist-count'), cards = $('.hx');
if (sec && track && !reduce) {
  let dist = 0;
  const measure = () => { dist = Math.max(0, track.scrollWidth - innerWidth); sec.style.setProperty('--hx', dist + 'px'); update(); };
  const update = () => {
    const r = sec.getBoundingClientRect(), total = sec.offsetHeight - stage.offsetHeight;
    const p = Math.min(1, Math.max(0, -r.top / (total || 1)));
    track.style.transform = `translate3d(${-dist * p}px,0,0)`;
    stage.style.setProperty('--hp', p.toFixed(3));
    const mid = innerWidth * .42; let cur = cards[0];
    cards.forEach(c => { const b = c.getBoundingClientRect(); if (b.left < mid) cur = c; });
    cards.forEach(c => c.classList.toggle('hx-on', c === cur));
    cnt.textContent = cur.querySelector('.y').textContent;
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure); measure();
}
})();
