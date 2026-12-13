// Runs after `vite build` and `vite build --ssr`. Turns the single-page app into real HTML per page:
//   dist/<page>.html          every indexable page, rendered, with its own <head> (served via cleanUrls)
//   dist/404.html             the Not Found page, noindex (Vercel serves it for unknown URLs, with a 404 status)
//   dist/spa.html             the empty app shell, for client-only pages (/wizard, /thank-you)
//   dist/sitemap.xml, dist/robots.txt
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')
const { render, pageMeta, indexablePaths, NOT_FOUND_META, SITE_URL, OG_IMAGE } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
)

const template = await readFile(join(dist, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// JSON-LD sits inside <script>: escape "<" so no string in it can close the tag.
const ld = (o) => JSON.stringify(o).replace(/</g, '\\u003c')

function head(meta) {
  const url = meta.path ? `${SITE_URL}${meta.path}` : null
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? `<meta name="robots" content="noindex, follow" />` : '',
    url ? `<link rel="canonical" href="${esc(url)}" />` : '',
    `<meta property="og:site_name" content="Eldermin" />`,
    `<meta property="og:type" content="${meta.path?.startsWith('/resources/') ? 'article' : 'website'}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    url ? `<meta property="og:url" content="${esc(url)}" />` : '',
    `<meta property="og:image" content="${esc(OG_IMAGE)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    ...(meta.jsonLd || []).map((o) => `<script type="application/ld+json" data-seo="jsonld">${ld(o)}</script>`),
  ].filter(Boolean).join('\n    ')
}

// index.html's own title/description/og tags are the fallback for the dev server; each page replaces them.
const stripped = template
  .replace(/\s*<title>[\s\S]*?<\/title>/, '')
  .replace(/\s*<meta\s+name="description"[^>]*>/, '')
  .replace(/\s*<meta\s+property="og:[^"]+"[^>]*>/g, '')
if (!stripped.includes('<div id="root"></div>')) throw new Error('index.html: <div id="root"></div> not found')

const page = (meta, body) =>
  stripped.replace('</head>', `    ${head(meta)}\n  </head>`).replace('<div id="root"></div>', `<div id="root">${body}</div>`)

const fileFor = (path) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)
async function write(rel, html) {
  await mkdir(dirname(join(dist, rel)), { recursive: true })
  await writeFile(join(dist, rel), html)
}

const paths = indexablePaths()
for (const path of paths) {
  const meta = pageMeta(path)
  if (meta.noindex || meta.path !== path) throw new Error(`${path}: expected an indexable page`)
  await write(fileFor(path), page(meta, render(path)))
}
await write('404.html', page(NOT_FOUND_META, render('/__not-found__')))
await write('spa.html', stripped.replace('</head>', `    ${head({ title: 'Eldermin', description: NOT_FOUND_META.description, noindex: true })}\n  </head>`))

const today = new Date().toISOString().slice(0, 10)
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`)
    .join('\n')}\n</urlset>\n`,
)
await write(
  'robots.txt',
  `User-agent: *\nAllow: /\nDisallow: /wizard\nDisallow: /thank-you\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
)

await rm(ssrDir, { recursive: true, force: true })
console.log(`prerendered ${paths.length} pages + 404, sitemap.xml, robots.txt`)
