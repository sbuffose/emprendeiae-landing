/* Newsletter modal: opens from any link to /newsletter. /newsletter stays as no-JS fallback. */
(() => {
  if (!document.querySelector('link[href="/assets/newsletter.css"]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/newsletter.css'; document.head.appendChild(l);
  }
  const SIGNUP = 'https://www.emprendeiae.com/users/sign_up';
  const dots = [[70,0,40,'--verde'],[30,30,22,'--sol'],[78,62,26,'--coral'],[4,4,14,'--rosa']].map(([l,t,w,c],i)=>`<span style="left:${l}%;top:${t}%;width:${w}px;height:${w}px;background:var(${c});animation-delay:-${i*1.3}s"></span>`).join('');
  const el = document.createElement('div');
  el.className = 'nlm'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="nlm-bg" data-close></div>
<div class="nlm-card" role="dialog" aria-modal="true" aria-labelledby="nlm-t" aria-describedby="nlm-d">
  <button class="nlm-x" type="button" aria-label="Cerrar" data-close>×</button>
  <div class="nlm-dots" aria-hidden="true">${dots}</div>
  <div class="eyebrow">Club EmprendeIAE</div>
  <h2 id="nlm-t">Sumate al <b>club</b>.</h2>
  <p class="nlm-p" id="nlm-d">Dejá tu email. Para entrar, completá tu perfil y validá email y WhatsApp.</p>
  <form class="nl-form" novalidate>
    <label class="nl-lbl" for="nlm-email">Tu email</label>
    <div class="nl-row">
      <input id="nlm-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="tu@email.com" required maxlength="254" aria-describedby="nlm-msg">
      <button class="pill verde" type="submit">Sumarme <span>→</span></button>
    </div>
    <div class="nl-hp" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <p class="nl-msg" id="nlm-msg" role="status" aria-live="polite"></p>
  </form>
  <div class="nl-done" hidden tabindex="-1">
    <div class="nl-ok"><span class="nl-tick" aria-hidden="true">✓</span><b class="nl-t">Ya estás en la lista.</b></div>
    <p class="nl-sub">Para entrar al club, 3 pasos:</p>
    <ol class="nl-steps">
      <li style="--d:var(--verde)"><b>Completá tu perfil</b></li>
      <li style="--d:var(--sol)"><b>Validá tu email</b></li>
      <li style="--d:var(--coral)"><b>Validá tu WhatsApp</b></li>
    </ol>
    <div class="ctas"><a class="pill verde nl-go" href="https://www.emprendeiae.com/users/sign_up" target="_blank" rel="noopener">Crear mi cuenta <span>→</span></a></div>
    <p class="nl-note">¿Ya tenés cuenta? <a href="https://www.emprendeiae.com/users/sign_in" target="_blank" rel="noopener">Ingresá</a> y completá lo que falte.</p>
  </div>
</div>`;
  document.body.appendChild(el);
  const card = el.querySelector('.nlm-card'), f = el.querySelector('form'), inp = f.querySelector('input[name=email]'),
        btn = f.querySelector('button'), msg = f.querySelector('.nl-msg'), done = el.querySelector('.nl-done');
  const RE = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
  const norm = s => s.trim().toLowerCase(), ok = e => e.length <= 254 && RE.test(e);
  const say = (m, bad) => { msg.textContent = m; f.classList.toggle('bad', !!bad); inp.setAttribute('aria-invalid', bad ? 'true' : 'false'); };
  let last = null, t0 = 0, tried = false;
  const reset = () => { f.hidden = false; done.hidden = true; f.reset(); say(''); tried = false; btn.disabled = false; };
  const open = (trigger) => {
    last = trigger || document.activeElement; if (done.hidden === false) reset();
    document.getElementById('nav')?.classList.remove('open');
    el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); document.documentElement.classList.add('nlm-lock');
    t0 = Date.now(); setTimeout(() => inp.focus({ preventScroll: true }), 60);
  };
  const close = () => {
    el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); document.documentElement.classList.remove('nlm-lock');
    if (last && last.focus) last.focus({ preventScroll: true });
  };
  window.EIAENewsletter = { open, close };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="/newsletter"], [data-newsletter]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); open(a); }
  });
  el.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', e => {
    if (!el.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      const fs = [...card.querySelectorAll('a[href],button:not([disabled]),input:not([tabindex="-1"]),[tabindex="0"]')].filter(x => x.offsetParent !== null);
      if (!fs.length) return;
      const a = fs[0], z = fs[fs.length - 1];
      if (e.shiftKey && (document.activeElement === a || !card.contains(document.activeElement))) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && (document.activeElement === z || !card.contains(document.activeElement))) { e.preventDefault(); a.focus(); }
    }
  });
  inp.addEventListener('input', () => { if (tried) { const v = ok(norm(inp.value)); btn.disabled = !v; say(v ? '' : 'Revisá el email.', !v); } });
  const show = (t, email) => { done.querySelector('.nl-go').href = SIGNUP + '?user%5Bemail%5D=' + encodeURIComponent(email); say(''); f.hidden = true; done.hidden = false; done.querySelector('.nl-t').textContent = t; done.querySelector('.pill').focus({ preventScroll: true }); };
  f.addEventListener('submit', async e => {
    e.preventDefault(); tried = true;
    const email = norm(inp.value);
    if (!ok(email)) { btn.disabled = true; say('Revisá el email.', true); inp.focus(); return; }
    btn.disabled = true; say('Enviando…');
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, page: location.pathname, ref: 'modal', website: f.website.value, t: Date.now() - t0 }) });
      const j = await r.json().catch(() => ({}));
      if (j.status === 'created') return show('¡Listo! Ya estás en la lista.', email);
      if (j.status === 'exists') return show('Ya estabas en la lista.', email);
      if (j.status === 'invalid') { say('Revisá el email.', true); return; }
      btn.disabled = false;
      say(j.status === 'rate' ? 'Demasiados intentos. Probá en unos minutos.' : 'No pudimos registrarte. Probá de nuevo.', true);
    } catch { btn.disabled = false; say('No pudimos registrarte. Probá de nuevo.', true); }
  });
})();
