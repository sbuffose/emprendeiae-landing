/* ===== Contactanos · WhatsApp =====
   WA_NUMBER: número oficial de EmprendeIAE en formato internacional sin + ni espacios (ej. 54911XXXXXXXX).
   Número confirmado por Sebastián (2026-11-01). */
const WA_NUMBER = '12038429788'; // +1 (203) 842-9788
(() => {
const WHO = ['Emprendedor/a', 'Empresa o partner', 'Mentor/a o inversor/a', 'Prensa', 'Otro'];
const WHY = ['Postular un proyecto', 'Ser mentor/a o jurado', 'Alianza o sponsoreo', 'Prensa', 'Otra consulta'];
const chips = (name, arr) => arr.map(v => `<label><input type="radio" name="${name}" value="${v}"><span>${v}</span></label>`).join('');
const dots = [[78,8,46,'--verde'],[88,40,22,'--sol'],[66,26,14,'--rosa'],[90,70,30,'--coral']].map(([l,t,w,c],i)=>`<span style="left:${l}%;top:${t}%;width:${w}px;height:${w}px;background:var(${c});animation-delay:-${i*1.4}s"></span>`).join('');
const el = document.createElement('div');
el.className = 'cm'; el.id = 'contacto'; el.setAttribute('aria-hidden', 'true');
el.innerHTML = `<div class="cm-bg" data-close></div>
<div class="cm-card" role="dialog" aria-modal="true" aria-labelledby="cm-t">
  <button class="cm-x" type="button" aria-label="Cerrar" data-close>×</button>
  <div class="cm-side"><div class="cm-dots" aria-hidden="true">${dots}</div>
    <div class="eyebrow">Contactanos</div>
    <h2 id="cm-t">Hablemos<b>.</b></h2>
    <p>Tres preguntas y te armamos el mensaje para WhatsApp.</p>
    <ol class="cm-steps" aria-hidden="true"><li data-s="who"><span>1</span>Quién sos</li><li data-s="why"><span>2</span>Por qué nos escribís</li><li data-s="msg"><span>3</span>Tu proyecto en una línea</li></ol>
    <div class="cm-bubble" aria-live="polite"></div>
  </div>
  <form class="cm-main" novalidate>
    <div class="cm-q"><fieldset><legend><span>1</span>¿Quién sos?</legend>
      <div class="cm-chips">${chips('who', WHO)}</div></fieldset>
      <div class="cm-row"><input class="cm-full" type="text" name="name" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="name" maxlength="60"></div></div>
    <div class="cm-q"><fieldset><legend><span>2</span>¿Por qué nos escribís?</legend>
      <div class="cm-chips">${chips('why', WHY)}</div></fieldset></div>
    <div class="cm-q"><label class="ql" for="cm-msg"><span>3</span>Contanos en una línea</label>
      <textarea id="cm-msg" name="msg" rows="2" maxlength="280" placeholder="Tu proyecto o consulta, en una línea"></textarea>
      <div class="cm-row"><input type="text" name="org" placeholder="Empresa (opcional)" aria-label="Empresa o proyecto (opcional)" maxlength="60"><input type="text" name="prov" placeholder="Provincia (opcional)" aria-label="Provincia (opcional)" maxlength="40"></div></div>
    <div class="cm-foot"><small>Se abre WhatsApp con el mensaje listo.</small>
      <button class="pill verde cm-send" type="submit" aria-disabled="true"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>Enviar por WhatsApp <span>→</span></button></div>
  </form>
</div>`;
document.body.appendChild(el);
const card = el.querySelector('.cm-card'), form = el.querySelector('form'), bubble = el.querySelector('.cm-bubble'), send = el.querySelector('.cm-send');
const val = n => (form.elements[n].value || '').trim();
const build = () => {
  const who = val('who'), why = val('why'), name = val('name'), msg = val('msg'), org = val('org'), prov = val('prov');
  let s = 'Hola EmprendeIAE 👋\n';
  s += `Soy ${name || '[tu nombre]'}${who ? ', ' + who.toLowerCase() : ''}${org ? ' de ' + org : ''}${prov ? ' (' + prov + ')' : ''}.\n`;
  s += `Les escribo para: ${why ? why.toLowerCase() : '[motivo]'}.`;
  if (msg) s += '\n' + msg;
  return { s, ok: !!(who && why && name) };
};
const steps = el.querySelectorAll('.cm-steps li');
const upd = () => { const { s, ok } = build(); bubble.textContent = s; send.setAttribute('aria-disabled', !ok);
  steps.forEach(li => li.classList.toggle('ok', li.dataset.s === 'who' ? !!(val('who') && val('name')) : !!val(li.dataset.s))); };
form.addEventListener('input', upd); form.addEventListener('change', upd); upd();
form.addEventListener('submit', e => {
  e.preventDefault();
  const { s, ok } = build();
  if (!ok) { const f = !val('who') ? form.querySelector('[name=who]') : !val('name') ? form.elements.name : form.querySelector('[name=why]'); f.focus(); return; }
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(s)}`, '_blank', 'noopener');
});
let last = null;
const focusables = () => [...card.querySelectorAll('button,input,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent !== null && !(x.type === 'radio' && !x.checked && form.querySelector(`[name=${x.name}]:checked`)));
const open = e => {
  if (e) e.preventDefault();
  last = document.activeElement;
  const nav = document.getElementById('nav'); if (nav) { nav.classList.remove('open'); nav.querySelector('.menu-btn')?.setAttribute('aria-expanded', false); }
  el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
  document.documentElement.style.overflow = 'hidden';
  setTimeout(() => form.querySelector('input').focus({ preventScroll: true }), 60);
};
const close = () => {
  el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
  document.documentElement.style.overflow = '';
  if (last) last.focus({ preventScroll: true });
};
el.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
document.addEventListener('click', e => { const t = e.target.closest('[data-contact]'); if (t) open(e); });
document.addEventListener('keydown', e => {
  if (!el.classList.contains('open')) return;
  if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (e.key === 'Tab') {
    const f = focusables(); if (!f.length) return;
    const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
});
if (location.hash === '#contacto') open();
window.openContact = open;
})();
