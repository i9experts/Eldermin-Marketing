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

// ---------------------------------------------------------------- validation

const errors = []
const warnings = []
const ids = new Set()
const TEMPLATES = ['statement', 'screenshot', 'checklist', 'photo', 'phone']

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
  const v = p.visual || {}
  if (!TEMPLATES.includes(v.template)) errors.push(`${where}: visual.template must be one of ${TEMPLATES.join(', ')}`)
  if (!v.headline) errors.push(`${where}: visual.headline missing`)
  if (['screenshot', 'photo', 'phone'].includes(v.template)) {
    if (!v.image) errors.push(`${where}: visual.image missing`)
    else if (!fs.existsSync(path.join(publicDir, v.image))) errors.push(`${where}: image not found: public/${v.image}`)
  }
  if (v.template === 'checklist' && !(v.items && v.items.length)) errors.push(`${where}: checklist needs visual.items`)
  if (v.template === 'checklist' && v.items && v.items.length > 6) warnings.push(`${where}: more than 6 checklist items may not fit`)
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

function dataUri(rel) {
  const file = path.join(publicDir, rel)
  const ext = path.extname(file).slice(1).toLowerCase()
  const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : ext === 'svg' ? 'image/svg+xml' : 'image/png'
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`
}

const LOGO_MARK = `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="10" y1="8" x2="34" y2="8" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="8" x2="10" y2="36" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="36" x2="34" y2="36" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="22" x2="25" y2="22" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="27" y1="17" x2="34" y2="9" stroke="#174b80" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3.2"/><line x1="27" y1="27" x2="34" y2="35" stroke="#174b80" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3.2"/><circle cx="10" cy="8" r="5.5" fill="#122e4e"/><circle cx="34" cy="8" r="4.5" fill="#174b80"/><circle cx="10" cy="22" r="4.5" fill="#174b80"/><circle cx="10" cy="36" r="5.5" fill="#122e4e"/><circle cx="34" cy="36" r="4.5" fill="#174b80"/><circle cx="26" cy="22" r="6.5" fill="#efa728"/></svg>`

function logo(dark) {
  return `<div class="logo">${LOGO_MARK}<span><b style="color:${dark ? '#fff' : '#122e4e'}">elder</b><b style="color:#efa728">&middot;</b><b style="color:${dark ? '#aacde8' : '#174b80'}">min</b></span></div>`
}

function cardHtml(p, size) {
  const { width: W, height: H } = config.imageSizes[size]
  const v = p.visual
  const wide = size === 'landscape'
  const s = wide ? 0.62 : 1 // type scale relative to the 1080 square
  const head = `${esc(v.headline)}${v.accent ? `<br><em>${esc(v.accent)}</em>` : ''}`
  const footer = `<div class="foot">${logo(v.template !== 'checklist')}<span class="url">eldermin.com</span></div>`
  let body
  switch (v.template) {
    case 'statement':
      body = `<div class="card dark statement"><div class="glow g1"></div><div class="glow g2"></div><div class="dots"></div>
        <div class="inner"><div class="eyebrow">${esc(v.eyebrow)}</div><h1>${head}</h1>${v.sub ? `<p class="sub">${esc(v.sub)}</p>` : ''}</div>${footer}</div>`
      break
    case 'screenshot':
      body = `<div class="card dark shot ${wide ? 'wide' : ''}"><div class="glow g1"></div><div class="dots"></div>
        <div class="inner"><div class="eyebrow">${esc(v.eyebrow)}</div><h1>${head}</h1></div>
        <div class="frame"><div class="bar"><i></i><i></i><i></i><span>app.eldermin.com</span></div><img src="${dataUri(v.image)}"></div>${footer}</div>`
      break
    case 'checklist':
      body = `<div class="card light checklist ${wide ? 'wide' : ''}"><div class="inner"><div class="eyebrow">${esc(v.eyebrow)}</div><h1>${head}</h1>
        <ol>${v.items.map((it, i) => `<li><span class="n">${pad(i + 1)}</span><span>${esc(it)}</span></li>`).join('')}</ol></div>${footer}</div>`
      break
    case 'phone':
      body = `<div class="card dark phone ${wide ? 'wide' : ''}"><div class="glow g1"></div><div class="glow g2"></div><div class="dots"></div>
        <div class="inner"><div class="eyebrow">${esc(v.eyebrow)}</div><h1>${head}</h1>${v.sub ? `<p class="sub">${esc(v.sub)}</p>` : ''}</div>
        <div class="device"><img src="${dataUri(v.image)}"></div>${footer}</div>`
      break
    case 'photo':
      body = `<div class="card dark photo ${wide ? 'wide' : ''}"><div class="pic"><img src="${dataUri(v.image)}"></div><div class="glow g1"></div>
        <div class="inner"><div class="eyebrow">${esc(v.eyebrow)}</div><h1>${head}</h1>${v.sub ? `<p class="sub">${esc(v.sub)}</p>` : ''}</div>${footer}</div>`
      break
  }
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{font-family:'DM Sans',system-ui,sans-serif}
.card{position:relative;width:${W}px;height:${H}px;overflow:hidden;padding:${80 * s}px ${84 * s}px}
.dark{background:#0b2038;color:#fff}
.light{background:#f7f9fc;color:#0b2038}
.light::before{content:"";position:absolute;left:0;top:0;bottom:0;width:${16 * s}px;background:#efa728}
.glow{position:absolute;border-radius:50%;filter:blur(${90 * s}px)}
.g1{width:${620 * s}px;height:${620 * s}px;right:-${200 * s}px;top:-${220 * s}px;background:rgba(239,167,40,.18)}
.g2{width:${520 * s}px;height:${520 * s}px;left:-${180 * s}px;bottom:-${200 * s}px;background:rgba(39,120,100,.22)}
.dots{position:absolute;inset:0;opacity:.05;background-image:radial-gradient(circle,#fff 1.5px,transparent 1.5px);background-size:${34 * s}px ${34 * s}px}
.inner{position:relative;z-index:2}
.eyebrow{display:inline-block;font-family:ui-monospace,Menlo,monospace;font-size:${24 * s}px;letter-spacing:.12em;text-transform:uppercase;color:#efa728;margin-bottom:${30 * s}px}
.light .eyebrow{color:#b4771e}
h1{font-family:'Manrope',sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.1;font-size:${78 * s}px}
h1 em{font-style:normal;color:#efa728}
.light h1 em{color:#b4771e}
.sub{margin-top:${34 * s}px;font-size:${30 * s}px;line-height:1.45;color:rgba(255,255,255,.72);max-width:${820 * s}px}
.statement .inner{position:absolute;left:${84 * s}px;right:${84 * s}px;top:50%;transform:translateY(-58%)}
.statement h1{font-size:${96 * s}px}
.foot{position:absolute;z-index:3;left:${84 * s}px;right:${84 * s}px;bottom:${60 * s}px;display:flex;align-items:center;justify-content:space-between}
.logo{display:flex;align-items:center;gap:${14 * s}px;font-family:'Manrope',sans-serif;font-size:${38 * s}px;letter-spacing:-.02em}
.logo svg{width:${54 * s}px;height:${54 * s}px}
.url{font-size:${24 * s}px;color:rgba(255,255,255,.55);font-weight:500}
.light .url{color:#5b6b7f}
.shot h1{font-size:${68 * s}px}
.frame{position:absolute;z-index:2;left:${84 * s}px;right:-${120 * s}px;top:${400 * s}px;border-radius:${18 * s}px;overflow:hidden;background:#fff;box-shadow:0 ${30 * s}px ${80 * s}px rgba(0,0,0,.45);border:${2 * s}px solid rgba(255,255,255,.15)}
.frame .bar{height:${44 * s}px;background:#e7eef6;display:flex;align-items:center;gap:${10 * s}px;padding:0 ${18 * s}px}
.frame .bar i{width:${14 * s}px;height:${14 * s}px;border-radius:50%;background:#c3cfdc}
.frame .bar span{margin-left:${16 * s}px;font-size:${18 * s}px;color:#5b6b7f;font-family:ui-monospace,monospace}
.frame img{display:block;width:100%}
.shot .foot{background:linear-gradient(transparent,#0b2038 45%);left:0;right:0;bottom:0;padding:${70 * s}px ${84 * s}px ${56 * s}px}
.shot.wide .inner{width:42%}
.shot.wide h1{font-size:${78 * s}px}
.shot.wide .frame{left:47%;right:-${200 * s}px;top:${110 * s}px}
.shot.wide .foot{background:none;left:${84 * s}px;right:auto;padding:0;bottom:${60 * s}px}
.shot.wide .url{display:none}
.checklist h1{font-size:${64 * s}px;max-width:${880 * s}px}
.checklist ol{list-style:none;margin-top:${50 * s}px;display:grid;gap:${20 * s}px}
.checklist.wide ol{grid-template-columns:1fr 1fr;margin-top:${40 * s}px}
.checklist.wide h1{font-size:${76 * s}px;max-width:none}
.checklist.wide li{font-size:${36 * s}px}
.checklist li{display:flex;align-items:center;gap:${24 * s}px;background:#fff;border:${2 * s}px solid #e2e8f0;border-radius:${16 * s}px;padding:${22 * s}px ${28 * s}px;font-size:${32 * s}px;font-weight:500;line-height:1.3}
.checklist .n{flex:none;font-family:'Manrope',sans-serif;font-weight:800;color:#fff;background:#122e4e;border-radius:${12 * s}px;width:${58 * s}px;height:${58 * s}px;display:grid;place-items:center;font-size:${24 * s}px}
.checklist li:nth-child(odd) .n{background:#277864}
.phone .inner{position:absolute;left:${84 * s}px;width:44%;top:50%;transform:translateY(-58%)}
.phone h1{font-size:${68 * s}px}
.phone .device{position:absolute;z-index:2;right:${84 * s}px;top:${110 * s}px;width:${400 * s}px;height:${820 * s}px;border-radius:${54 * s}px;padding:${14 * s}px;background:#05111f;box-shadow:0 ${30 * s}px ${80 * s}px rgba(0,0,0,.5),0 0 0 ${3 * s}px rgba(255,255,255,.14)}
.phone .device img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:${42 * s}px;display:block}
.phone.wide .device{top:${50 * s}px;right:${120 * s}px;width:${330 * s}px;height:${680 * s}px}
.phone.wide .inner{width:55%}
.phone.wide .sub{font-size:${34 * s}px}
.photo .pic{position:absolute;inset:0;z-index:0}
.photo .pic img{position:absolute;right:0;top:0;height:100%;width:58%;object-fit:cover;object-position:center top}
.photo .pic::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0b2038 42%,rgba(11,32,56,.55) 62%,rgba(11,32,56,.1))}
.photo .inner{position:absolute;left:${84 * s}px;width:52%;top:50%;transform:translateY(-55%)}
.photo h1{font-size:${66 * s}px}
</style></head><body>${body}</body></html>`
}

async function renderImages() {
  let chromium
  try {
    ;({ chromium } = createRequire(import.meta.url)('playwright'))
  } catch {
    try { ({ chromium } = await import('playwright')) } catch {
      console.warn('Playwright is not installed: skipping images (npm i -D playwright, then npx playwright install chromium).')
      return
    }
  }
  const imgDir = path.join(outDir, 'images')
  fs.mkdirSync(imgDir, { recursive: true })
  const browser = await chromium.launch()
  const sizes = [...new Set(Object.values(config.platforms).map(pc => pc.image))]
  let count = 0
  for (const p of posts) {
    if (only && !only.has(p.id)) continue
    for (const size of sizes) {
      const { width, height } = config.imageSizes[size]
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
      await page.setContent(cardHtml(p, size), { waitUntil: 'networkidle' }).catch(() => {})
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: path.join(imgDir, `${p.id}-${size}.jpg`), type: 'jpeg', quality: 90 })
      await page.close()
      count++
    }
  }
  await browser.close()
  console.log(`Rendered ${count} images → ${path.relative(process.cwd(), imgDir)}`)
  if (flag('public')) {
    const pub = path.join(publicDir, 'social')
    fs.mkdirSync(pub, { recursive: true })
    for (const f of fs.readdirSync(imgDir)) fs.copyFileSync(path.join(imgDir, f), path.join(pub, f))
    console.log(`Copied images to public/social/ (served at ${config.imageBaseUrl}/ after deploy)`)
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
    return `<article><img src="images/${p.id}-square.jpg" alt="" loading="lazy">
      <div class="meta"><div class="top"><b>${esc(p.id)}</b><span>${weekday(es[0].date)} ${es[0].date}</span><span class="pill">${esc(p.pillar)}</span></div>
      ${es.map(e => `<details><summary>${esc(e.platformLabel)} · ${e.time} PKT</summary><pre>${esc(e.text)}</pre><button onclick="const b=this;navigator.clipboard.writeText(b.previousElementSibling.textContent).then(()=>{b.textContent='Copied'},()=>{b.textContent='Select the text to copy'})">Copy text</button></details>`).join('')}</div></article>`
  }).join('')}</section>`).join('')
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(config.name)} · social calendar</title><meta name="claude:search" content="An 8-week social media content calendar for a school management platform, grouped by week. Each post shows its branded square image, date and pillar, with the ready-to-post text and posting time for LinkedIn, Facebook, Instagram and WhatsApp, and a button to copy each text. A review and approval sheet for a social campaign."><style>
body{font-family:system-ui,sans-serif;margin:0;background:#f7f9fc;color:#0b2038}
header{background:#0b2038;color:#fff;padding:28px 32px}header h1{margin:0 0 6px;font-size:24px}header p{margin:0;color:#aacde8}
main{max-width:1100px;margin:0 auto;padding:16px 24px 60px}h2{margin:36px 0 14px;font-size:18px;color:#122e4e;border-bottom:3px solid #efa728;display:inline-block;padding-bottom:4px}
article{display:grid;grid-template-columns:220px 1fr;gap:20px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:14px}
article img{width:220px;height:220px;border-radius:8px;background:#e7eef6}
.top{display:flex;gap:12px;align-items:center;margin-bottom:8px;font-size:14px}.pill{background:#e7f4ec;color:#277864;border-radius:99px;padding:2px 10px;font-size:12px}
details{border-top:1px solid #eef2f6;padding:6px 0}summary{cursor:pointer;font-weight:600;font-size:14px}
pre{white-space:pre-wrap;font:14px/1.5 system-ui,sans-serif;background:#f7f9fc;padding:12px;border-radius:8px}
button{font:inherit;font-size:13px;border:1px solid #c3cfdc;background:#fff;border-radius:6px;padding:4px 10px;cursor:pointer}
@media(max-width:640px){article{grid-template-columns:1fr}article img{width:100%;height:auto}}
</style></head><body><header><h1>${esc(config.name)}</h1><p>${posts.length} posts · ${entries.length} platform posts · ${entries[0].date} to ${entries.at(-1).date} · times in PKT · campaign <code>${esc(config.campaign)}</code></p></header><main>${section}</main></body></html>`
}

// ------------------------------------------------------------------ images

if (!flag('no-images')) await renderImages()
