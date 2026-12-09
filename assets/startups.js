(() => {
const $ = (s, r = document) => [...r.querySelectorAll(s)];
/* mobile segmented: Historias / Startup School */
const segs = $('.sx-seg button'), sides = $('.sx-side');
const setSide = k => { segs.forEach(b => { const on = b.dataset.side === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); sides.forEach(s => s.classList.toggle('on', s.dataset.side === k)); };
segs.forEach(b => b.onclick = () => setSide(b.dataset.side)); setSide('hist');
/* year filter */
const yb = $('.sx-filter button'), cards = $('.sx-cards .story');
yb.forEach(b => b.onclick = () => { yb.forEach(x => x.classList.toggle('on', x === b)); cards.forEach(c => c.hidden = b.dataset.y !== 'all' && c.dataset.year !== b.dataset.y); });
/* school modules */
const tabs = $('.ss-tab'), panels = $('.ss-panel');
const setM = i => { tabs.forEach((t,j) => { t.classList.toggle('on', j === i); t.setAttribute('aria-selected', j === i); });
  panels.forEach((p,j) => { p.hidden = j !== i; p.classList.toggle('on', j === i); }); };
tabs.forEach((t,i) => { t.onclick = () => setM(i); t.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; setM(n); tabs[n].focus(); } }; });
/* co-founder filters (example profiles only) */
const chips = $('.cf-chip'), cf = $('.cf-card'), empty = document.querySelector('.cf-empty');
const sel = { rol: null, ind: null, prov: null };
chips.forEach(c => c.onclick = () => {
  const g = c.dataset.g, v = c.dataset.v;
  sel[g] = (sel[g] === v || v === 'Todas') ? null : v;
  chips.filter(x => x.dataset.g === g).forEach(x => { const on = sel[g] ? x.dataset.v === sel[g] : x.dataset.v === 'Todas'; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  let n = 0; cf.forEach(k => { const ok = (!sel.rol || k.dataset.rol === sel.rol) && (!sel.ind || k.dataset.ind === sel.ind) && (!sel.prov || k.dataset.prov === sel.prov); k.hidden = !ok; n += ok; });
  empty.hidden = n > 0;
});
})();
