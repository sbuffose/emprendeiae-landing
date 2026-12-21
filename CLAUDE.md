# CLAUDE.md — Landing de EmprendeIAE

Sitio institucional del Centro de Entrepreneurship del IAE. HTML, CSS y JS estáticos, sin framework, publicado en Vercel.
Quienes piden cambios suelen ser del equipo del IAE, no programadores: respondé en castellano, sin jerga, y explicá qué cambiaste en términos de lo que se ve en la página.

## Cómo se trabaja (obligatorio)

- **Nunca trabajes directo sobre `main`.** Creá una rama, hacé el cambio y abrí un Pull Request. Producción se actualiza sólo cuando el PR se aprueba y se mergea.
- Cada PR genera en Vercel una **vista previa** (link en el PR). En la descripción del PR indicá qué páginas revisar en esa vista previa.
- Un PR = un pedido. Cambios chicos y fáciles de revisar.
- No despliegues nada a mano (`vercel`, `vercel --prod`, etc.) ni toques la configuración del proyecto en Vercel.
- Si el pedido es ambiguo (qué texto exacto, qué foto, en qué sección), preguntá antes de cambiar.

## Estructura

- `index.html` — Home (estilos propios en su `<style>`).
- Una carpeta por página con su `index.html`: `naves/`, `wise/`, `postula/`, `mentores-y-jurados/`, `newsletter/`, `silvia-torres-carbonell/`, `fausto-garcia/`, `startups/` (oculta).
- `assets/` — CSS y JS compartidos (`site.css`, `theme.css`, `institucional.css`, …) e imágenes (`people/` fotos de mentores, `logos/` logos de empresas, `founders/`, `silvia/`, etc.).
- `og/` — imágenes para compartir en redes (1200×630).
- `seo.json` — título, descripción e imagen para compartir de cada página, y el contenido de `llms.txt`. Los títulos/descripciones se cambian acá, no en el `<head>` del HTML.
- `emails/bienvenida.html` y `api/_lib/welcome*.js` — mail de bienvenida al newsletter.
- `api/newsletter.js` — alta al newsletter (función de Vercel).

## Qué NO tocar sin que lo pida explícitamente Sebastián

- `vercel.json` (redirecciones; hay un cambio de dominio planificado), `site.config.json`, `scripts/site-env.mjs`, `package.json`.
- `api/` (salvo textos del mail de bienvenida), variables de entorno, claves.
- No borres páginas: para ocultarlas se usan redirecciones (ver cómo se ocultó `/startups`).

## Gotchas

- **Los archivos siempre llevan las URLs de demo** (`https://landing.emprendeiae.com`, `https://www.emprendeiae.com` para la app). El build de Vercel (`scripts/site-env.mjs`) las reemplaza por las de producción. No escribas URLs de producción a mano y **no corras `npm run build` y commitees el resultado**: reescribe todos los archivos.
- `sitemap.xml`, `robots.txt`, `llms.txt` y `site.webmanifest` los regenera el build: no los edites a mano.
- Para ver el sitio localmente basta un servidor estático (`npx serve .`); `cleanUrls` hace que `/naves` sirva `naves/index.html`.
- Imágenes: optimizalas antes de subir (fotos de personas ~400px de ancho, JPG/WebP); no subas originales de varios MB.
- Mantener el tono y la identidad: tipografía Montserrat, colores de `assets/theme.css`. Textos en castellano rioplatense, con tildes.
- Todo cambio tiene que verse bien en celular.

