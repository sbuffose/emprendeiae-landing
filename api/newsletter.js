import { put, head, list, get, BlobNotFoundError } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { SUBJECT, welcomeText, welcomeHtml } from './_lib/welcome.js';

const PREFIX = 'newsletter/subs/';
const RE = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
export const normalize = (s) => String(s || '').trim().toLowerCase();
export const isValid = (e) => e.length <= 254 && e.split('@')[0].length <= 64 && RE.test(e);

// Simple per-instance rate limit: 5 attempts / 10 min per IP.
const hits = new Map();
function limited(ip) {
  const now = Date.now(), w = 10 * 60e3, arr = (hits.get(ip) || []).filter(t => now - t < w);
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 5;
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const keyFor = (email) => PREFIX + createHash('sha256').update(email).digest('hex').slice(0, 40) + '.json';

async function exists(pathname) {
  try { await head(pathname); return true; } catch (e) { if (e instanceof BlobNotFoundError || /does not exist|not found/i.test(e?.message || '')) return false; throw e; }
}
async function sendWelcome(to) {
  const key = process.env.RESEND_API_KEY, from = process.env.NEWSLETTER_FROM;
  if (!key || !from) return 'disabled';
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject: SUBJECT, text: welcomeText(to), html: welcomeHtml(to), ...(process.env.NEWSLETTER_REPLY_TO ? { reply_to: process.env.NEWSLETTER_REPLY_TO } : {}) }),
    });
    return r.ok ? 'sent' : 'error_' + r.status;
  } catch { return 'error'; }
}

export async function POST(request) {
  let body = {};
  try { body = await request.json(); } catch { return json({ status: 'invalid' }, 400); }
  // Honeypot: bots fill the hidden field or submit instantly. Pretend success, store nothing.
  const tooFast = Number(body.t) > 0 && Number(body.t) < 900;
  if (body.website || tooFast) return json({ status: 'created', welcome: false });
  const ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return json({ status: 'rate' }, 429);
  const email = normalize(body.email);
  if (!isValid(email)) return json({ status: 'invalid' }, 400);
  const page = String(body.page || '').slice(0, 200).replace(/[^\w\-./#?=&%]/g, '') || '/';
  const ref = String(body.ref || '').slice(0, 200).replace(/[^\w\-./#?=&%]/g, '');
  const pathname = keyFor(email);
  try {
    if (await exists(pathname)) return json({ status: 'exists' });
    const rec = { email, createdAt: new Date().toISOString(), page, ref, ua: (request.headers.get('user-agent') || '').slice(0, 160) };
    try {
      await put(pathname, JSON.stringify(rec), { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' });
    } catch (e) {
      if (/already exists/i.test(e?.message || '')) return json({ status: 'exists' });
      throw e;
    }
    const welcome = await sendWelcome(email);
    if (welcome !== 'disabled') {
      await put(pathname, JSON.stringify({ ...rec, welcome, welcomeAt: new Date().toISOString() }), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' }).catch(() => {});
    }
    return json({ status: 'created', welcome: welcome === 'sent' });
  } catch (e) {
    console.error('newsletter error', e?.name, e?.message);
    return json({ status: 'error' }, 500);
  }
}

// Export (CSV or JSON) — only with Authorization: Bearer $NEWSLETTER_EXPORT_TOKEN
export async function GET(request) {
  const tok = process.env.NEWSLETTER_EXPORT_TOKEN;
  const auth = request.headers.get('authorization') || '';
  if (!tok || auth !== `Bearer ${tok}`) return new Response('Not found', { status: 404 });
  const rows = [];
  let cursor;
  do {
    const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
    for (const b of r.blobs) {
      const f = await get(b.pathname, { access: 'private', useCache: false });
      if (f?.statusCode === 200) rows.push(JSON.parse(await new Response(f.stream).text()));
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (new URL(request.url).searchParams.get('format') === 'json') return json(rows);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = ['email,fecha,pagina,origen,bienvenida', ...rows.map(r => [r.email, r.createdAt, r.page, r.ref || '', r.welcome || ''].map(esc).join(','))].join('\n');
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="newsletter.csv"', 'cache-control': 'no-store' } });
}
