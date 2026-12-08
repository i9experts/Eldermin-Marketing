#!/usr/bin/env node
// Eldermin social campaign builder.
//
//   node campaigns/social/scripts/build.mjs            validate, export CSVs + preview, render images
//   node campaigns/social/scripts/build.mjs --check    validate only (CI)
//   node campaigns/social/scripts/build.mjs --no-images
//   node campaigns/social/scripts/build.mjs --only w1-launch,w2-leaders
//   node campaigns/social/scripts/build.mjs --public   also copy images to public/social/ (served at <siteUrl>/social/)
//
// Inputs:  campaigns/social/config.json, campaigns/social/content/posts.json, public/ (screenshots, photos)
// Outputs: campaigns/social/dist/ (git-ignored)

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { initPosters, preloadIcons, posterHtml, checkPoster, W as PW, H as PH } from './posters.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const campaignDir = path.resolve(here, '..')
const repoRoot = path.resolve(campaignDir, '..', '..')
const publicDir = path.join(repoRoot, 'public')

const args = process.argv.slice(2)
const flag = name => args.includes(`--${name}`)
const opt = name => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}

const config = JSON.parse(fs.readFileSync(path.join(campaignDir, 'config.json'), 'utf8'))
const posts = JSON.parse(fs.readFileSync(path.join(campaignDir, 'content', 'posts.json'), 'utf8'))
const outDir = path.resolve(opt('out') || path.join(campaignDir, 'dist'))
const only = opt('only') ? new Set(opt('only').split(',')) : null
await initPosters({ repoRoot })

// ---------------------------------------------------------------- validation

const errors = []
const warnings = []
const ids = new Set()

for (const p of posts) {
  const where = `post ${p.id || '(no id)'}`
  if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) errors.push(`${where}: id must be lowercase letters, digits and dashes`)
  if (ids.has(p.id)) errors.push(`${where}: duplicate id`)
  ids.add(p.id)
  if (!Number.isInteger(p.week) || p.week < 1) errors.push(`${where}: week must be a positive integer`)
  if (!(p.day in config.days)) errors.push(`${where}: unknown day "${p.day}"`)
  if (!Array.isArray(p.platforms) || p.platforms.length === 0) errors.push(`${where}: no platforms`)
  for (const pl of p.platforms || []) if (!config.platforms[pl]) errors.push(`${where}: unknown platform "${pl}"`)
  if (!p.copy || !p.copy.includes('{link}')) errors.push(`${where}: copy must contain {link}`)
  if (!p.link || !p.link.startsWith('/')) errors.push(`${where}: link must be a site path starting with /`)
  for (const h of p.hashtags || []) if (!/^#[A-Za-z0-9_]+$/.test(h)) errors.push(`${where}: bad hashtag "${h}"`)
  for (const e of checkPoster(p)) errors.push(`${where}: poster: ${e}`)
}

// ------------------------------------------------------------ scheduling

const pad = n => String(n).padStart(2, '0')
function postDate(p) {
  const [y, m, d] = config.startDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  dt.setUTCDate(dt.getUTCDate() + (p.week - 1) * 7 + config.days[p.day])
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
}
const weekday = date => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' })

function trackedUrl(p, platform) {
  const u = new URL(p.link, config.siteUrl)
  u.searchParams.set('utm_source', platform)
  u.searchParams.set('utm_medium', config.utm.medium)
  u.searchParams.set('utm_campaign', config.campaign)
  u.searchParams.set('utm_content', p.id)
  return u.toString()
}

function hashtagsFor(p, platform) {
  const max = config.platforms[platform].maxHashtags
  if (!max) return []
  const tags = [...new Set([...(config.alwaysHashtags || []), ...(p.hashtags || [])])]
  return tags.slice(0, max)
}

function composeText(p, platform) {
  const pc = config.platforms[platform]
  const url = trackedUrl(p, platform)
  let body
  if (pc.linkMode === 'bio') {
    // Instagram captions can't hold clickable links: point to the bio and drop a lone "{link}" line.
    body = p.copy.replace(/:\s*\{link\}/, ': link in bio.').replace(/\n*\{link\}\s*$/, '\n\nLink in bio.').replace('{link}', 'link in bio')
  } else {
    body = p.copy.replace('{link}', url)
  }
  const tags = hashtagsFor(p, platform)
  return tags.length ? `${body}\n\n${tags.join(' ')}` : body
}

const entries = []
for (const p of posts) {
  if (only && !only.has(p.id)) continue
  const date = postDate(p)
  for (const platform of p.platforms) {
    const pc = config.platforms[platform]
    const text = composeText(p, platform)
    if (text.length > pc.maxChars) errors.push(`post ${p.id}: ${platform} text is ${text.length} chars (limit ${pc.maxChars})`)
    entries.push({
      id: p.id, week: p.week, theme: p.theme, pillar: p.pillar, platform, platformLabel: pc.label,
      date, time: pc.time, datetime: `${date}T${pc.time}:00${config.utcOffset}`,
      text, url: trackedUrl(p, platform), image: `${p.id}-${pc.image}.jpg`,
      imageUrl: `${config.imageBaseUrl.replace(/\/$/, '')}/${p.id}-${pc.image}.jpg`,
    })
  }
}
entries.sort((a, b) => a.datetime.localeCompare(b.datetime) || a.platform.localeCompare(b.platform))

for (const w of warnings) console.warn(`warning: ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`)
  console.error(`\n${errors.length} error(s). Nothing written.`)
  process.exit(1)
}
console.log(`OK: ${posts.length} posts, ${entries.length} scheduled platform posts, ${entries[0]?.date} → ${entries.at(-1)?.date}`)
if (flag('check')) process.exit(0)

// ----------------------------------------------------------------- exports

fs.mkdirSync(outDir, { recursive: true })
const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`
const writeCsv = (file, header, rows) =>
  fs.writeFileSync(path.join(outDir, file), [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n')

writeCsv('schedule.csv',
  ['Post ID', 'Week', 'Theme', 'Pillar', 'Platform', 'Date', 'Time (PKT)', 'Text', 'Tracked link', 'Image file', 'Image URL', 'Status'],
  entries.map(e => [e.id, e.week, e.theme, e.pillar, e.platformLabel, e.date, e.time, e.text, e.url, `images/${e.image}`, e.imageUrl, 'Draft']))

// Buffer bulk-upload layout (one file per channel). Check the column names against Buffer's current template before importing.
for (const platform of Object.keys(config.platforms)) {
  if (platform === 'whatsapp') continue
  const rows = entries.filter(e => e.platform === platform)
  writeCsv(`buffer-${platform}.csv`, ['Text', 'Image URL', 'Tags', 'Posting Time'],
    rows.map(e => [e.text, e.imageUrl, `${config.campaign},${e.pillar}`, `${e.date} ${e.time}`]))
}

// WhatsApp Channels have no scheduling API: a copy-paste run sheet for whoever posts.
const wa = entries.filter(e => e.platform === 'whatsapp')
fs.writeFileSync(path.join(outDir, 'whatsapp-runsheet.md'),
  `# WhatsApp Channel run sheet: ${config.name}\n\nPost at ${config.platforms.whatsapp.time} PKT. Attach the image, paste the text, send.\n\n` +
  wa.map(e => `## ${weekday(e.date)} ${e.date} · ${e.id}\n\nImage: \`images/${e.image}\`\n\n\`\`\`\n${e.text}\n\`\`\`\n`).join('\n'))

fs.writeFileSync(path.join(outDir, 'schedule.json'), JSON.stringify({ campaign: config.campaign, name: config.name, timezone: config.timezone, entries }, null, 2))
fs.writeFileSync(path.join(outDir, 'preview.html'), previewHtml())
console.log(`Wrote schedule.csv, buffer-*.csv, whatsapp-runsheet.md, schedule.json, preview.html → ${path.relative(process.cwd(), outDir) || '.'}`)

// =================================================================== helpers

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
}

async function renderImages() {
  let chromium
  try {
    ;({ chromium } = createRequire(import.meta.url)('playwright'))
  } catch {
    try { ({ chromium } = await import('playwright')) } catch {
      console.warn('Playwright is not installed: skipping images (npm i --no-save playwright, then npx playwright install chromium).')
      return
    }
  }
  const imgDir = path.join(outDir, 'images')
  fs.mkdirSync(imgDir, { recursive: true })
  const todo = posts.filter(p => !only || only.has(p.id))
  await preloadIcons(todo.map(p => p.poster))
  const browser = await chromium.launch()
  const layoutIssues = []
  // One render per image size a platform uses (config.imageSizes): the layout is always 1080 wide, and `output` sets the
  // exported pixel size (e.g. Facebook's 2048x2560) by rendering at a higher device scale, not by resampling.
  const kinds = [...new Set(posts.flatMap(p => p.platforms.map(pl => config.platforms[pl].image)))]
  for (const p of todo) {
    const used = new Set(p.platforms.map(pl => config.platforms[pl].image))
    let checked = false
    for (const kind of kinds.filter(k => used.has(k))) {
      const size = config.imageSizes[kind]
      const scale = size.output ? size.output[0] / PW : 1
      const page = await browser.newPage({ viewport: { width: PW, height: PH }, deviceScaleFactor: scale })
      await page.setContent(posterHtml(p), { waitUntil: 'networkidle' }).catch(() => {})
      const report = await page.evaluate(() => window.__layout)
      if (!checked) for (const pr of report.problems) layoutIssues.push(`${p.id}: ${pr}`)
      checked = true
      await page.screenshot({ path: path.join(imgDir, `${p.id}-${kind}.jpg`), type: 'jpeg', quality: 92 })
      await page.close()
    }
  }
  await browser.close()
  console.log(`Rendered ${todo.length} posters (${kinds.map(k => (config.imageSizes[k].output || [PW, PH]).join('x') + ' ' + k).join(', ')}) → ${path.relative(process.cwd(), imgDir)}`)
  if (layoutIssues.length) {
    for (const i of layoutIssues) console.error(`layout: ${i}`)
    console.error(`${layoutIssues.length} layout problem(s): fix the poster specs above.`)
    process.exitCode = 1
  }
  if (flag('public')) {
    const pub = path.join(publicDir, 'social')
    fs.rmSync(pub, { recursive: true, force: true })
    fs.mkdirSync(pub, { recursive: true })
    for (const f of fs.readdirSync(imgDir)) if (f.endsWith('.jpg')) fs.copyFileSync(path.join(imgDir, f), path.join(pub, f))
    console.log(`Copied posters to public/social/ (served at ${config.imageBaseUrl}/ after deploy)`)
  }
}

function previewHtml() {
  const byPost = new Map()
  for (const e of entries) {
    if (!byPost.has(e.id)) byPost.set(e.id, [])
    byPost.get(e.id).push(e)
  }
  const weeks = new Map()
  for (const p of posts) {
    if (!byPost.has(p.id)) continue
    if (!weeks.has(p.week)) weeks.set(p.week, [])
    weeks.get(p.week).push(p)
  }
  const section = [...weeks.entries()].map(([w, ps]) => `
  <section><h2>Week ${w} · ${esc(ps[0].theme)}</h2>${ps.map(p => {
    const es = byPost.get(p.id)
    return `<article><img src="images/${p.id}-portrait.jpg" alt="" loading="lazy">
      <div class="meta"><div class="top"><b>${esc(p.id)}</b><span>${weekday(es[0].date)} ${es[0].date}</span><span class="pill">${esc(p.pillar)}</span></div>
      ${es.map(e => `<details><summary>${esc(e.platformLabel)} · ${e.time} PKT</summary><pre>${esc(e.text)}</pre><button onclick="const b=this;navigator.clipboard.writeText(b.previousElementSibling.textContent).then(()=>{b.textContent='Copied'},()=>{b.textContent='Select the text to copy'})">Copy text</button></details>`).join('')}</div></article>`
  }).join('')}</section>`).join('')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(config.name)} · social calendar</title><meta name="claude:search" content="An 8-week social media content calendar for a school management platform, grouped by week. Each post shows its branded 4:5 poster, date and pillar, with the ready-to-post text and posting time for LinkedIn, Facebook, Instagram and WhatsApp, and a button to copy each text. A review and approval sheet for a social campaign."><style>
body{font-family:system-ui,sans-serif;margin:0;background:#f7f9fc;color:#0b2038}
header{background:#0b2038;color:#fff;padding:28px 32px}header h1{margin:0 0 6px;font-size:24px}header p{margin:0;color:#aacde8}
main{max-width:1100px;margin:0 auto;padding:16px 24px 60px}h2{margin:36px 0 14px;font-size:18px;color:#122e4e;border-bottom:3px solid #efa728;display:inline-block;padding-bottom:4px}
article{display:grid;grid-template-columns:220px 1fr;gap:20px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:14px}
article img{width:220px;height:275px;object-fit:cover;border-radius:8px;background:#e7eef6}
.top{display:flex;gap:12px;align-items:center;margin-bottom:8px;font-size:14px}.pill{background:#e7f4ec;color:#277864;border-radius:99px;padding:2px 10px;font-size:12px}
details{border-top:1px solid #eef2f6;padding:6px 0}summary{cursor:pointer;font-weight:600;font-size:14px}
pre{white-space:pre-wrap;font:14px/1.5 system-ui,sans-serif;background:#f7f9fc;padding:12px;border-radius:8px}
button{font:inherit;font-size:13px;border:1px solid #c3cfdc;background:#fff;border-radius:6px;padding:4px 10px;cursor:pointer}
@media(max-width:640px){article{grid-template-columns:1fr}article img{width:100%;height:auto}}
</style></head><body><header><h1>${esc(config.name)}</h1><p>${posts.length} posts · ${entries.length} platform posts · ${entries[0].date} to ${entries.at(-1).date} · times in PKT · campaign <code>${esc(config.campaign)}</code></p></header><main>${section}</main></body></html>`
}

// ------------------------------------------------------------------ images

if (!flag('no-images')) await renderImages()
