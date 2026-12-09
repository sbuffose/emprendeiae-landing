(() => {
  const f = document.querySelector('.nl-form'); if (!f) return;
  const inp = f.querySelector('input[name=email]'), btn = f.querySelector('button'), msg = f.querySelector('.nl-msg');
  const done = document.querySelector('.nl-done'), t0 = Date.now();
  const RE = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
  const norm = s => s.trim().toLowerCase();
  const ok = e => e.length <= 254 && RE.test(e);
  const say = (m, bad) => { msg.textContent = m; f.classList.toggle('bad', !!bad); inp.setAttribute('aria-invalid', bad ? 'true' : 'false'); };
  let tried = false;
  inp.addEventListener('input', () => { if (tried) { const v = ok(norm(inp.value)); btn.disabled = !v; say(v ? '' : 'Revisá el email.', !v); } });
  const show = (title, email) => { const g = done.querySelector('.nl-go'); g.href = g.href.split('?')[0] + '?user%5Bemail%5D=' + encodeURIComponent(email); say(''); f.hidden = true; done.hidden = false; done.querySelector('.nl-t').textContent = title; done.focus({preventScroll:true}); };
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); tried = true;
    const email = norm(inp.value);
    if (!ok(email)) { btn.disabled = true; say('Revisá el email.', true); inp.focus(); return; }
    btn.disabled = true; say('Enviando…');
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, page: location.pathname, ref: (() => { try { const u = new URL(document.referrer); return u.origin === location.origin ? u.pathname : ''; } catch { return ''; } })(), website: f.website.value, t: Date.now() - t0 }) });
      const j = await r.json().catch(() => ({}));
      if (j.status === 'created') return show('¡Listo! Ya estás en la lista.', email);
      if (j.status === 'exists') return show('Ya estabas en la lista.', email);
      if (j.status === 'invalid') { say('Revisá el email.', true); return; }
      if (j.status === 'rate') { say('Demasiados intentos. Probá en unos minutos.', true); btn.disabled = false; return; }
      say('No pudimos registrarte. Probá de nuevo.', true); btn.disabled = false;
    } catch { say('No pudimos registrarte. Probá de nuevo.', true); btn.disabled = false; }
  });
})();
