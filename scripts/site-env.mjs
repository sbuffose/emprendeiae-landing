#!/usr/bin/env node
// Applies the domain set for SITE_ENV (demo | prod) to every built file of this project.
// Sources always carry demo URLs; this script maps any known URL (demo or prod) to the target env,
// and (re)writes canonical, og:url, sitemap.xml and robots.txt. Idempotent; runs as `npm run build` on Vercel.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const cfg = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const ENV = (process.env.SITE_ENV || 'demo').toLowerCase();
const INDEX = ENV !== 'demo'; // demo nunca se indexa
if (!cfg.envs[ENV]) { console.error(`SITE_ENV inválido: ${ENV}`); process.exit(1); }
const T = { ...cfg.envs[ENV] };
for (const k of Object.keys(T)) if (process.env[`${k}_URL`]) T[k] = process.env[`${k}_URL`].replace(/\/$/, '');
const SELF = T[cfg.self];

// Every known origin of every env -> target origin for the same key. Longest first.
const pairs = [];
for (const [env, set] of Object.entries(cfg.envs)) for (const [k, url] of Object.entries(set)) pairs.push([url, T[k]]);
for (const [from, key] of Object.entries(cfg.aliases || {})) pairs.push([from, T[key]]);
pairs.sort((a, b) => b[0].length - a[0].length);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Not followed by a host char, so https://www.emprendeiae.com never matches inside https://www.emprendeiae.com.ar
const RX = new RegExp('(' + pairs.map(p => esc(p[0])).join('|') + ')(?![A-Za-z0-9.-])', 'g');
const MAP = new Map(pairs);
const mapUrls = s => s.replace(RX, m => MAP.get(m));

const SKIP = new Set(['node_modules', '.vercel', '.git', 'scripts', ...(cfg.skipDirs || [])]);
const EXT = /\.(html|js|mjs|css|xml|txt|json|webmanifest)$/;
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n), st = statSync(p);
    if (st.isDirectory()) { if (!SKIP.has(n) && !n.startsWith('.')) walk(p); }
    else if (EXT.test(n) && !['package.json', 'package-lock.json', 'site.config.json', 'vercel.json'].includes(n)) files.push(p);
  }
})(ROOT);

// SEO opcional: seo.json con metadata por página (title, description, og, JSON-LD) y llms.txt.
const SEO = existsSync(join(ROOT, 'seo.json')) ? JSON.parse(readFileSync(join(ROOT, 'seo.json'), 'utf8')) : null;
const attr = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const abs = u => (/^https?:/.test(u) ? u : SELF + (u.startsWith('/') ? u : '/' + u));
const sub = v => JSON.parse(JSON.stringify(v).replace(/\{(LANDING|APP|SCHOOL|MATCH)\}/g, (_, k) => T[k]));
function seoBlock(path, url, s) {
  const e = { ...(SEO.default || {}), ...((SEO.pages || {})[path] || {}) };
  const curT = (s.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
  const curD = (s.match(/<meta name="description" content="([^"]*)"/i) || [])[1];
  const title = e.title || curT, desc = e.description || curD, site = SEO.siteName;
  const img = abs(e.image), L = [];
  L.push(`<meta name="description" content="${attr(desc)}">`);
  if (!INDEX) L.push('<meta name="robots" content="noindex, nofollow">');
  L.push(`<link rel="alternate" hreflang="es-AR" href="${url}">`, `<link rel="alternate" hreflang="x-default" href="${url}">`);
  L.push(`<meta property="og:type" content="${e.type || 'website'}">`, `<meta property="og:site_name" content="${attr(site)}">`,
    `<meta property="og:locale" content="es_AR">`, `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${attr(e.ogTitle || title)}">`, `<meta property="og:description" content="${attr(desc)}">`,
    `<meta property="og:image" content="${img}">`, `<meta property="og:image:secure_url" content="${img}">`, `<meta property="og:image:type" content="image/png">`, `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${attr(e.imageAlt || e.ogTitle || title)}">`,
    `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${attr(e.ogTitle || title)}">`,
    `<meta name="twitter:description" content="${attr(desc)}">`, `<meta name="twitter:image" content="${img}">`);
  for (const i of SEO.icons || []) L.push(i);
  const graph = [...(path === '/' || e.siteGraph ? sub(SEO.graph || []) : sub((SEO.graph || []).filter(g => g['@type'] !== 'WebSite')))];
  const crumbs = [{ name: SEO.siteName, item: SELF + '/' }, ...(e.crumbs || []).map(c => ({ name: c[0], item: abs(c[1]) }))];
  if (crumbs.length > 1) graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })) });
  graph.push({ '@type': e.pageType || 'WebPage', '@id': url + '#webpage', url, name: title, description: desc, inLanguage: 'es-AR',
    isPartOf: { '@id': T[SEO.siteKey || cfg.self] + '/#website' }, primaryImageOfPage: img, ...(e.about ? { about: sub(e.about) } : {}) });
  if (e.person) graph.push(sub(e.person));
  L.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`);
  return { title, html: `<!--seo-->\n${L.join('\n')}\n<!--/seo-->` };
}

const pages = [];
let changed = 0;
for (const f of files) {
  const rel = relative(ROOT, f).split(sep).join('/');
  let s = readFileSync(f, 'utf8'); const o = s;
  s = mapUrls(s);
  if (rel.endsWith('.html') && !(cfg.noIndex || []).some(x => rel.startsWith(x))) {
    const path = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? '/' + rel.slice(0, -11) : null;
    if (path && /<head[\s>]/i.test(s)) {
      const url = SELF + (path === '/' ? '/' : path);
      pages.push(url);
      s = s.replace(/\s*<link rel="canonical"[^>]*>/g, '').replace(/\s*<meta property="og:url"[^>]*>/g, '');
      if (SEO) {
        s = s.replace(/\s*<!--seo-->[\s\S]*?<!--\/seo-->/g, '')
          .replace(/\s*<meta (?:name|property)="(?:description|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/g, '')
          .replace(/\s*<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>/g, '').replace(/\s*<link rel="alternate" hreflang[^>]*>/g, '');
        const b = seoBlock(path, url, s);
        s = s.replace(/<title>[\s\S]*?<\/title>/i, `<title>${b.title}</title>`);
        s = s.replace(/<\/title>/i, `</title>\n<link rel="canonical" href="${url}">\n${b.html}`);
      } else s = s.replace(/<\/title>/i, `</title>\n<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">`);
    }
  }
  if (s !== o) { writeFileSync(f, s); changed++; }
}
pages.sort();
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(ROOT, 'robots.txt'), INDEX
  ? `User-agent: *\nAllow: /\n${(cfg.robotsDisallow || []).map(p => `Disallow: ${p}\n`).join('')}\nSitemap: ${SELF}/sitemap.xml\n`
  : `# Demo: no indexar. Los bots de vista previa (redes/chat) pueden leer las tarjetas; igual hay noindex.\n${['Twitterbot', 'facebookexternalhit', 'LinkedInBot', 'Slackbot', 'WhatsApp', 'TelegramBot', 'Discordbot'].map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nUser-agent: *\nDisallow: /\n`);
if (SEO && SEO.llms) writeFileSync(join(ROOT, 'llms.txt'), sub(SEO.llms).join('\n') + '\n');
if (SEO && SEO.manifest) writeFileSync(join(ROOT, 'site.webmanifest'), JSON.stringify(sub(SEO.manifest), null, 2) + '\n');
console.log(`site-env: ${ENV} · ${cfg.self}=${SELF} · ${changed} archivos actualizados · ${pages.length} páginas en sitemap`);
