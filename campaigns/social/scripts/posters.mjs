// Eldermin poster engine: bright 1080x1350 (4:5) feed posts, the approved mockup style.
// Each post in content/posts.json carries a `poster` spec; posterHtml() turns it into a page that build.mjs screenshots.
// No people in the artwork (except the founder post's own portrait): devices, real product screens, role icons, cards.

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const W = 1080
export const H = 1350
// Text-only visuals may grow to fill the space; device mockups only shrink (screenshots would blur).
const GROW = { checklist: 1.3, tiles: 1.35, pricing: 1.25 }
export const LAYOUTS = ['hero', 'laptop', 'phone', 'notifications', 'checklist', 'tiles', 'founder', 'pricing']

const C = { navy: '#0b2038', navy2: '#122e4e', blue: '#154E86', gold: '#efa728', goldD: '#b4771e', green: '#277864', coral: '#e5533d', ink: '#33475e', mute: '#6b7b8f' }
export const TONES = {
  green: { fg: '#277864', bg: '#e7f4ec' },
  gold: { fg: '#b4771e', bg: '#fff4df' },
  blue: { fg: '#154E86', bg: '#e7eef6' },
  purple: { fg: '#7a4fc9', bg: '#efe8fb' },
  coral: { fg: '#e5533d', bg: '#fde8e3' },
  navy: { fg: '#122e4e', bg: '#e7eef6' },
}
export const THEMES = {
  warm: { base: '#fffaf1', blobs: ['#ffe3ad', '#d9e9f8', '#d7efe2'] },
  mint: { base: '#f2faf5', blobs: ['#cfeedd', '#ffe3ad', '#cfeedd'] },
  sky: { base: '#f5f9fe', blobs: ['#d6e6f7', '#ffe3ad', '#d6e6f7'] },
  coral: { base: '#fffaf1', blobs: ['#fde1da', '#ffe8bf', '#fde1da'] },
  lilac: { base: '#faf8fe', blobs: ['#e6dcf8', '#ffe3ad', '#d9e9f8'] },
}
const tone = t => TONES[t] || TONES.navy

// ------------------------------------------------------------------ assets
let iconDir, publicDir
const iconCache = {}
export async function initPosters({ repoRoot }) {
  iconDir = path.join(repoRoot, 'node_modules', 'lucide-react', 'dist', 'esm', 'icons')
  publicDir = path.join(repoRoot, 'public')
  if (!fs.existsSync(iconDir)) throw new Error('lucide-react is not installed: run npm ci first')
}
export const iconExists = name => typeof name === 'string' && /^[a-z0-9-]+$/.test(name) && fs.existsSync(path.join(iconDir, `${name}.mjs`))
const BUILTIN_ICONS = ['globe', 'calendar-check', 'arrow-right', 'check', 'circle-alert', 'sparkles', 'user-round-plus', 'wallet', 'graduation-cap', 'moon-star', 'message-circle', 'users', 'school', 'quote']

// Loads every lucide icon a spec names (any string that is an icon file name).
export async function preloadIcons(specs) {
  const names = new Set(BUILTIN_ICONS)
  const walk = v => {
    if (typeof v === 'string') { if (iconExists(v)) names.add(v) } else if (Array.isArray(v)) v.forEach(walk)
    else if (v && typeof v === 'object') Object.values(v).forEach(walk)
  }
  walk(specs)
  await Promise.all([...names].filter(n => !iconCache[n]).map(async n => {
    // Some icon files are aliases ("export { default } from './other.mjs'"): follow them to the real definition.
    let file = path.join(iconDir, `${n}.mjs`)
    for (let hops = 0; hops < 3; hops++) {
      const alias = fs.readFileSync(file, 'utf8').match(/export \{ default \} from '\.\/([a-z0-9-]+\.mjs)'/)
      if (!alias) break
      file = path.join(iconDir, alias[1])
    }
    const { __iconNode } = await import(pathToFileURL(file).href)
    iconCache[n] = __iconNode.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')
  }))
}
const ic = (name, size = 32, color = 'currentColor', sw = 2.2) => {
  if (!iconCache[name]) throw new Error(`icon not loaded: ${name}`)
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${iconCache[name]}</svg>`
}
const img = rel => `data:${/\.jpe?g$/i.test(rel) ? 'image/jpeg' : 'image/png'};base64,${fs.readFileSync(path.join(publicDir, rel)).toString('base64')}`
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const ib = (name, t, box = 72, size = 36, r = 20) => `<div class="ib" style="width:${box}px;height:${box}px;border-radius:${r}px;background:${tone(t).bg}">${ic(name, size, tone(t).fg)}</div>`

// "*text*" marks the highlighted phrase; "\n" breaks lines.
const swoosh = c => `<svg class="sw" viewBox="0 0 300 18" preserveAspectRatio="none"><path d="M4 13 C 70 4, 160 3, 296 9" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`
function headline(text, accentTone, underline) {
  return text.split('\n').map(line => `<span class="ln">${esc(line).replace(/\*([^*]+)\*/g, (_, m) =>
    `<span class="hl" style="color:${tone(accentTone).fg}">${m}${swoosh(underline)}</span>`)}</span>`).join('')
}
const accentText = (text, color) => esc(text).replace(/\*([^*]+)\*/g, (_, m) => `<span style="color:${color}">${m}</span>`)

const MARK = `<svg viewBox="0 0 44 44" fill="none"><line x1="10" y1="8" x2="34" y2="8" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="8" x2="10" y2="36" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="36" x2="34" y2="36" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="22" x2="25" y2="22" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="27" y1="17" x2="34" y2="9" stroke="#174b80" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3.2"/><line x1="27" y1="27" x2="34" y2="35" stroke="#174b80" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3.2"/><circle cx="10" cy="8" r="5.5" fill="#122e4e"/><circle cx="34" cy="8" r="4.5" fill="#174b80"/><circle cx="10" cy="22" r="4.5" fill="#174b80"/><circle cx="10" cy="36" r="5.5" fill="#122e4e"/><circle cx="34" cy="36" r="4.5" fill="#174b80"/><circle cx="26" cy="22" r="6.5" fill="#efa728"/></svg>`
const LOGO = `<div class="logo">${MARK}<span><b>elder</b><i>&middot;</i><em>min</em></span></div>`
const SOCIAL = `<div class="follow"><span>Follow us</span>
  <i class="fb"><svg viewBox="0 0 24 24"><path fill="#fff" d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.9c0-.6.3-.9 1-.9z"/></svg></i>
  <i class="ig"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="#fff" stroke="none"/></svg></i>
  <i class="li"><svg viewBox="0 0 24 24"><path fill="#fff" d="M5 9h3.2v10H5zM6.6 4a1.9 1.9 0 110 3.8 1.9 1.9 0 010-3.8zM10.2 9h3.1v1.4c.5-.8 1.6-1.7 3.3-1.7 3.4 0 4 2.2 4 5.1V19h-3.2v-4.6c0-1.1 0-2.5-1.6-2.5s-1.8 1.2-1.8 2.4V19h-3.2z"/></svg></i></div>`

// ------------------------------------------------------------------ devices
const laptop = (src, w) => `<div class="laptop" style="width:${w}px"><div class="lid"><div class="cam"></div><img src="${src}"></div><div class="base"><div class="notch"></div></div></div>`
const phoneFrame = (inner, w, h) => `<div class="phone" style="width:${w}px;height:${h}px"><div class="screen">${inner}</div><div class="island"></div></div>`

function phoneScreen(ph) {
  if (ph.img) return `<img src="${img(ph.img)}">`
  if (ph.lock) return `<div class="lock"><div class="badge">${esc(ph.lock.badge)}</div><div class="clk">${esc(ph.lock.time)}</div><div class="dt">${esc(ph.lock.date)}</div></div>`
  const l = ph.list
  return `<div class="plist"><div class="lh">${esc(l.title)}<span>${esc(l.sub || '')}</span></div>
    ${l.items.map(it => `<div class="lr">${ib(it.icon, it.tone, 50, 26, 14)}<div><b>${esc(it.title)}</b><span>${esc(it.sub || '')}</span></div>${it.right ? `<em style="color:${tone(it.tone).fg}">${esc(it.right)}</em>` : ''}</div>`).join('')}
    ${l.more ? `<div class="more" style="color:${tone(l.moreTone || 'coral').fg}">${esc(l.more)}</div>` : ''}</div>`
}

function float(f) {
  const t = tone(f.tone)
  const head = `<div class="fh">${ic(f.icon, 28, t.fg)}<b>${esc(f.title || f.label)}</b></div>`
  switch (f.kind) {
    case 'stat': return `<div class="card st">${ib(f.icon, f.tone, 64, 32, 18)}<div><div class="sl">${esc(f.label)}</div><div class="sv" style="color:${t.fg}">${esc(f.value)}</div></div></div>`
    case 'toast': return `<div class="card toast"><div class="ib" style="width:58px;height:58px;border-radius:50%;background:${t.fg}">${ic(f.icon, 32, '#fff', 2.8)}</div><div><b>${esc(f.title)}</b><span>${esc(f.sub)}</span></div></div>`
    case 'progress': return `<div class="card fl">${head}<div class="bar" style="background:${t.bg}"><i style="width:${f.pct}%;background:${t.fg}"></i></div><span>${esc(f.sub)}</span></div>`
    case 'dots': return `<div class="card fl">${head}<div class="dots">${f.labels.map((l, i) => `<div><i style="${i < f.on ? `background:${C.gold};border-color:${C.gold}` : ''}"></i><span>${esc(l)}</span></div>`).join('')}</div></div>`
    default: return `<div class="card fl">${head}<span>${esc(f.sub)}</span></div>`
  }
}
const SLOTS = { tl: 'left:0;top:40px', tr: 'right:0;top:10px', bl: 'left:0;bottom:30px', br: 'right:0;bottom:50px', ml: 'left:0;top:200px', mr: 'right:0;top:190px' }
const ROT = { tl: -2, tr: 2.5, bl: 1.5, br: -2, ml: -1.5, mr: 2 }

// ------------------------------------------------------------------ layouts (each returns the stage's natural-size visual)
const V = {
  laptop: p => `<div class="vis" style="width:952px;height:${p.floats?.length ? 530 : 480}px">
      <div style="position:absolute;left:96px;top:${p.floats?.length ? 26 : 0}px">${laptop(img(p.screen), 760)}</div>
      ${(p.floats || []).map(f => `<div class="flt" style="${SLOTS[f.at]};transform:rotate(${ROT[f.at]}deg)">${float(f)}</div>`).join('')}</div>`,

  hero: p => {
    const orbit = p.orbit
    const pts = orbit.map((_, i) => { const t = i / (orbit.length - 1); return [100 + t * 752, 120 - Math.sin(Math.PI * t) * 70] })
    return `<div class="vis" style="width:952px;height:640px">
      <svg style="position:absolute;inset:0" width="952" height="640"><path d="M ${pts.map(q => q.join(' ')).join(' L ')}" fill="none" stroke="#c3cfdc" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"/>
      ${pts.map(([x, y]) => `<line x1="${x}" y1="${y}" x2="476" y2="260" stroke="#dbe3ec" stroke-width="2" stroke-dasharray="3 9"/>`).join('')}</svg>
      ${pts.map(([x, y], i) => `<div class="orb" style="left:${x - 46}px;top:${y - 46}px;background:${tone(orbit[i][1]).fg}">${ic(orbit[i][0], 40, '#fff')}</div>`).join('')}
      <div style="position:absolute;left:46px;top:200px">${laptop(img(p.screen), 660)}</div>
      <div style="position:absolute;right:34px;top:170px;transform:rotate(4deg)">${phoneFrame(`<img src="${img(p.phoneImg)}">`, 210, 440)}</div></div>`
  },

  phone: p => {
    const n = p.rows.length, fs = n > 4 ? 27 : 31, box = n > 4 ? 70 : 84
    return `<div class="vis row2" style="width:952px">
      <div style="flex:none;transform:rotate(${p.rotate ?? -4}deg);margin:10px 0 0 14px">${phoneFrame(phoneScreen(p.phone), 380, 660)}</div>
      <div class="rows">${p.rows.map(([i, t]) => `<div class="card row"><div class="dot" style="background:${tone(p.rowTone).fg};box-shadow:0 0 0 6px ${tone(p.rowTone).bg}"></div>${ib(i, p.rowTone, box, box / 2, 22)}<span style="font-size:${fs}px">${esc(t)}</span></div>`).join('')}</div></div>`
  },

  notifications: p => {
    const offs = [-80, 70, -50, 80, -40]
    const rots = [-2, 1.5, -1.5, 2, -1]
    return `<div class="vis" style="width:952px;height:${Math.max(690, 240 + p.notes.length * 126)}px">
      <div style="position:absolute;left:266px;top:0">${phoneFrame(phoneScreen({ lock: p.lock }), 420, 680)}</div>
      <div style="position:absolute;left:0;right:0;top:240px">${p.notes.map((n, i) => `
        <div class="card nt" style="transform:translateX(${offs[i]}px) rotate(${rots[i]}deg)">${ib(n.icon, n.tone, 72, 36)}
        <div style="flex:1"><div class="nh"><b>${esc(n.who)}</b><span>${esc(n.time)}</span></div><p>${esc(n.msg)}</p></div></div>`).join('')}</div></div>`
  },

  checklist: p => {
    const cols = p.cols || 1, t = tone(p.tone || 'navy')
    return `<div class="vis grid" style="width:740px;grid-template-columns:repeat(${cols},1fr)">${p.items.map((it, i) => {
      const [title, sub] = Array.isArray(it) ? it : [it]
      return `<div class="card ck"><div class="num" style="background:${i % 2 ? t.fg : C.green}">${String(i + 1).padStart(2, '0')}</div><div><b style="font-size:${cols > 1 ? 28 : 32}px">${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div></div>`
    }).join('')}</div>`
  },

  tiles: p => `<div class="vis grid" style="width:740px;grid-template-columns:repeat(${p.cols || 2},1fr)">${p.tiles.map(t =>
    `<div class="card tile">${ib(t.icon, t.tone, 84, 42, 24)}<b>${esc(t.title)}</b>${t.text ? `<span>${esc(t.text)}</span>` : ''}</div>`).join('')}</div>`,

  founder: p => `<div class="vis" style="width:952px;height:620px">
      <div class="portrait"><div class="ring"></div><img src="${img(p.photo)}"></div>
      <div class="card quote"><div class="qm">${ic('quote', 54, C.gold, 2)}</div><p>${esc(p.quote)}</p><b>${esc(p.name)}</b><span>${esc(p.role)}</span></div>
      <div class="creds">${p.creds.map(([i, t, tn]) => `<div class="card cred">${ib(i, tn, 52, 28, 14)}<span>${esc(t)}</span></div>`).join('')}</div></div>`,

  pricing: p => `<div class="vis plans" style="width:780px">${p.plans.map(pl => `<div class="card plan ${pl.featured ? 'feat' : ''}">
      ${pl.featured ? '<div class="pop">Most popular</div>' : ''}<b class="pn">${esc(pl.name)}</b><span class="pt">${esc(pl.tagline)}</span>
      <div class="pp"><small>${esc(pl.currency || '')}</small>${esc(pl.price)}<em>${esc(pl.unit || '')}</em></div><span class="pnote">${esc(pl.note || '')}</span>
      <ul>${pl.features.map(f => `<li>${ic('check', 22, pl.featured ? C.gold : C.green, 3)}<span>${esc(f)}</span></li>`).join('')}</ul></div>`).join('')}</div>`,
}

// ------------------------------------------------------------------ below + footer
function below(b) {
  if (!b) return ''
  if (b.type === 'strip') {
    const t = b.tone === 'coral' ? C.coral : b.tone === 'green' ? C.green : C.navy
    return `<div class="strip" style="background:${t}">${b.icon ? ic(b.icon, 40, C.gold, 2.4) : ''}<span>${accentText(b.text, C.gold)}</span></div>`
  }
  const t = tone(b.tone || 'blue')
  if (b.type === 'chips') return `<div class="chips" style="grid-template-columns:repeat(${b.items.length},1fr)">${b.items.map(([i, s]) => `<div class="chip">${ic(i, 30, t.fg)}<span>${esc(s)}</span></div>`).join('')}</div>`
  if (b.type === 'grid') return `<div class="gridb">${b.items.map(([i, s]) => `<div class="gi">${ib(i, b.tone || 'green', 46, 26, 14)}<span>${esc(s)}</span></div>`).join('')}</div>`
  if (b.type === 'strip6') return `<div class="card strip6">${b.items.map(([i, s, tn]) => `<div>${ic(i, 32, tone(tn).fg)}<span>${esc(s)}</span></div>`).join('')}</div>`
  return ''
}

function foot(p) {
  const site = `<div class="site">${ic('globe', 26, C.navy2)}<b>eldermin.com</b></div>`
  if (!p.cta) return p.siteOnly ? `<div class="foot" style="justify-content:center">${site}</div>` : ''
  const cta = `<div class="cta"><span class="cal">${ic('calendar-check', 40, C.navy, 2.2)}</span><span>${esc(p.cta)}</span><span class="arrow">${ic('arrow-right', 34, C.gold, 3)}</span></div>`
  const right = p.follow ? `<div class="fr">${site}${SOCIAL}</div>` : `<div class="fr">${site}${p.sample ? '<div class="note">Illustrative sample data</div>' : ''}</div>`
  return `<div class="foot">${cta}${right}</div>`
}

// ------------------------------------------------------------------ page
export function posterHtml(post) {
  const p = post.poster
  const th = THEMES[p.theme] || THEMES.warm
  const tg = p.tag ? tone(p.tag.tone) : null
  const tagHtml = p.tag ? `<div class="tag" style="background:${p.tag.tone === 'navy' ? C.navy : p.tag.tone === 'white' ? '#fff' : tg.bg};color:${p.tag.tone === 'navy' ? '#fff' : tg.fg}">${ic(p.tag.icon, 26, p.tag.tone === 'navy' ? C.gold : tg.fg, 2.4)}${esc(p.tag.text)}</div>` : ''
  const align = p.align || 'center'
  const underline = p.underline === 'navy' ? C.navy : C.gold
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet">
<style>${CSS}</style></head><body><div class="post" style="background:${th.base}">
  <div class="blob" style="width:620px;height:620px;right:-220px;top:-240px;background:${th.blobs[0]}"></div>
  <div class="blob" style="width:520px;height:520px;left:-260px;top:520px;background:${th.blobs[1]}"></div>
  <div class="blob" style="width:460px;height:460px;right:-200px;bottom:-200px;background:${th.blobs[2]}"></div>
  <div class="col">
    <div class="top">${LOGO}${tagHtml}</div>
    <div class="head" style="text-align:${align}"><h1 data-max="${p.hsize || 100}">${headline(p.headline, p.accentTone || 'green', underline)}</h1>
      ${p.lead ? `<p class="lead" style="${align === 'center' ? 'margin-left:auto;margin-right:auto' : ''}">${esc(p.lead)}</p>` : ''}</div>
    <div class="stage"><div class="fit" data-grow="${GROW[p.layout] || 1}">${V[p.layout](p)}</div></div>
    ${below(p.below)}
    ${foot(p)}
  </div></div>
<script>${FIT}</script></body></html>`
}

// Shrinks the headline to one line per line, scales the visual into the space left, and reports layout problems.
const FIT = `
window.__layout = (async () => {
  await document.fonts.ready
  const h1 = document.querySelector('h1'), problems = []
  let size = +h1.dataset.max
  const lines = [...h1.querySelectorAll('.ln')]
  const widest = () => Math.max(...lines.map(l => l.scrollWidth))
  h1.style.fontSize = size + 'px'
  while (size > 48 && widest() > h1.clientWidth) { size -= 2; h1.style.fontSize = size + 'px' }
  if (widest() > h1.clientWidth) problems.push('headline too long')
  const stage = document.querySelector('.stage'), fit = stage.firstElementChild, vis = fit.firstElementChild
  const sw = stage.clientWidth, sh = stage.clientHeight, vw = vis.offsetWidth, vh = vis.offsetHeight
  const scale = Math.min(+fit.dataset.grow, sw / vw, sh / vh)
  fit.style.transform = 'translate(-50%,-50%) scale(' + scale + ')'
  if (scale < 0.62) problems.push('visual squeezed to ' + Math.round(scale * 100) + '%')
  const col = document.querySelector('.col')
  if (col.scrollHeight > col.clientHeight + 1) problems.push('content taller than the post by ' + (col.scrollHeight - col.clientHeight) + 'px')
  const ft = document.querySelector('.foot')
  if (ft && ft.scrollWidth > ft.clientWidth + 1) problems.push('footer wider than the post')
  if (size < 60) problems.push('headline shrunk to ' + size + 'px: shorten it')
  for (const el of document.querySelectorAll('.chip span,.gi span,.row span,.ck b,.tile b,.nt p,.strip span,.cred span')) {
    if (el.scrollWidth > el.clientWidth + 1) problems.push('text overflows: ' + el.textContent.slice(0, 40))
  }
  return { headline: size, scale: Math.round(scale * 100), problems }
})()`

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{font-family:'DM Sans',system-ui,sans-serif;color:${C.navy};-webkit-font-smoothing:antialiased}
.post{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.blob{position:absolute;border-radius:50%}
.col{position:absolute;inset:54px 64px 44px;display:flex;flex-direction:column;gap:26px;z-index:2}
.top{display:flex;align-items:center;justify-content:space-between;flex:none}
.logo{display:flex;align-items:center;gap:12px;font-family:Manrope,sans-serif;font-size:40px;letter-spacing:-.02em}
.logo svg{width:52px;height:52px}.logo b{color:${C.navy2};font-weight:800}.logo i{color:${C.gold};font-style:normal;font-weight:800}.logo em{color:${C.blue};font-style:normal;font-weight:800}
.tag{font-weight:700;font-size:22px;padding:12px 22px;border-radius:99px;display:flex;align-items:center;gap:10px;white-space:nowrap}
.head{flex:none;margin-top:6px}
h1{font-family:Manrope,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1.05;color:${C.navy}}
h1 .ln{display:block;white-space:nowrap;width:max-content;max-width:none}
.head[style*="center"] h1 .ln{margin:0 auto}
.hl{position:relative;display:inline-block;white-space:nowrap}
.hl .sw{position:absolute;left:-2%;bottom:-.14em;width:104%;height:.28em}
.lead{font-size:29px;line-height:1.38;color:${C.ink};font-weight:500;margin-top:22px;max-width:900px}
.stage{flex:1 1 auto;position:relative;min-height:0}
.fit{position:absolute;left:50%;top:50%;transform-origin:center}
.vis{position:relative}
.card{background:#fff;border-radius:26px;box-shadow:0 18px 44px rgba(11,32,56,.12),0 2px 6px rgba(11,32,56,.06);border:1px solid #eef1f5}
.ib{flex:none;display:grid;place-items:center}
.laptop .lid{position:relative;background:#16202d;border-radius:22px 22px 6px 6px;padding:16px 16px 18px;box-shadow:0 30px 60px rgba(11,32,56,.25)}
.laptop .lid img{display:block;width:100%;border-radius:6px}
.laptop .cam{position:absolute;top:6px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#3a4656}
.laptop .base{position:relative;height:22px;margin:0 -7%;background:linear-gradient(#e9edf2,#b9c2cd);border-radius:0 0 26px 26px;box-shadow:0 18px 30px rgba(11,32,56,.18)}
.laptop .notch{position:absolute;left:50%;top:0;width:16%;margin-left:-8%;height:9px;background:#aab4bf;border-radius:0 0 10px 10px}
.phone{position:relative;background:#101820;border-radius:58px;padding:14px;box-shadow:0 34px 70px rgba(11,32,56,.3),inset 0 0 0 3px #2b3644}
.phone .screen{width:100%;height:100%;border-radius:46px;overflow:hidden;background:#fff;position:relative}
.phone .screen>img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.phone .island{position:absolute;top:28px;left:50%;width:110px;height:30px;margin-left:-55px;border-radius:20px;background:#101820}
.lock{height:100%;background:linear-gradient(160deg,#1d3a5f,#0b2038 60%);color:#fff;text-align:center;padding-top:76px}
.lock .badge{display:inline-block;background:${C.coral};font-weight:700;font-size:20px;padding:8px 18px;border-radius:99px;margin-bottom:6px}
.clk{font-family:Manrope;font-weight:700;font-size:92px;letter-spacing:-.03em}.dt{font-size:22px;opacity:.75}
.plist{padding:76px 22px 0;height:100%;background:#f7f9fc}.lh{font-family:Manrope;font-weight:800;font-size:30px;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px}.lh span{font-size:18px;color:#8291a3}
.lr{display:flex;gap:14px;align-items:center;background:#fff;border-radius:18px;padding:12px;margin-bottom:10px}.lr>div:nth-child(2){flex:1}
.lr b{display:block;font-size:20px}.lr span{font-size:17px;color:${C.mute}}.lr em{font-style:normal;font-weight:800;font-size:18px}.more{text-align:center;font-weight:700;font-size:18px;margin-top:6px}
.flt{position:absolute;z-index:3}
.st{display:flex;align-items:center;gap:18px;padding:18px 26px 18px 18px}
.sl{font-size:20px;color:${C.mute};font-weight:600;white-space:nowrap}.sv{font-family:Manrope;font-weight:800;font-size:44px;letter-spacing:-.02em;line-height:1.05;white-space:nowrap}
.toast{display:flex;align-items:center;gap:16px;padding:16px 26px 16px 16px}.toast b{display:block;font-family:Manrope;font-size:26px;white-space:nowrap}.toast span{font-size:20px;color:${C.mute};font-weight:600;white-space:nowrap}
.fl{padding:18px 22px;min-width:260px}.fh{display:flex;align-items:center;gap:10px;margin-bottom:12px}.fh b{font-family:Manrope;font-size:24px;white-space:nowrap}
.fl>span{font-size:20px;color:${C.mute};font-weight:600;white-space:nowrap}
.bar{height:14px;border-radius:99px;overflow:hidden;margin-bottom:8px}.bar i{display:block;height:100%;border-radius:99px}
.dots{display:flex;gap:12px}.dots div{text-align:center}.dots i{display:block;width:34px;height:34px;margin:0 auto 6px;border-radius:50%;border:3px solid #e3d3ad}.dots span{font-size:14px;color:${C.mute};font-weight:600}
.orb{position:absolute;z-index:2;width:92px;height:92px;border-radius:50%;display:grid;place-items:center;border:6px solid #fff;box-shadow:0 12px 26px rgba(11,32,56,.18)}
.row2{display:flex;align-items:center;gap:46px}
.rows{flex:1;display:flex;flex-direction:column;gap:20px}
.row{display:flex;align-items:center;gap:22px;padding:16px 24px 16px 16px;position:relative}
.row span{font-family:Manrope;font-weight:800;line-height:1.18;letter-spacing:-.015em}
.row .dot{position:absolute;left:-30px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%}
.nt{width:640px;margin:0 auto 14px;display:flex;align-items:center;gap:22px;padding:16px 24px}
.nh{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.nh b{font-size:26px;font-family:Manrope}.nh span{font-size:19px;color:#8291a3;font-weight:600;white-space:nowrap}
.nt p{font-size:23px;color:${C.ink};margin-top:4px;line-height:1.3}
.grid{display:grid;gap:18px}
.ck{display:flex;align-items:center;gap:24px;padding:22px 26px}
.ck b{display:block;font-family:Manrope;font-weight:800;line-height:1.2;letter-spacing:-.015em}.ck span{display:block;font-size:22px;color:${C.mute};margin-top:4px;line-height:1.35}
.num{flex:none;width:64px;height:64px;border-radius:16px;display:grid;place-items:center;color:#fff;font-family:Manrope;font-weight:800;font-size:26px}
.tile{padding:30px 28px;display:flex;flex-direction:column;gap:14px}
.tile b{font-family:Manrope;font-weight:800;font-size:34px;letter-spacing:-.02em;line-height:1.15}.tile span{font-size:23px;color:${C.mute};line-height:1.4}
.portrait{position:absolute;left:0;top:20px;width:420px;height:560px}
.portrait .ring{position:absolute;inset:40px -20px -10px 30px;border-radius:220px 220px 36px 36px;background:linear-gradient(160deg,${C.gold},#ffcc76)}
.portrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;border-radius:210px 210px 32px 32px;box-shadow:0 30px 60px rgba(11,32,56,.25)}
.quote{position:absolute;right:0;top:60px;width:560px;padding:34px 36px}
.quote p{font-family:Manrope;font-weight:800;font-size:40px;line-height:1.18;letter-spacing:-.02em;margin:10px 0 22px}
.quote b{display:block;font-size:26px;font-family:Manrope}.quote span{font-size:21px;color:${C.mute};font-weight:600}
.creds{position:absolute;right:0;top:420px;width:560px;display:flex;flex-direction:column;gap:12px}
.cred{display:flex;align-items:center;gap:16px;padding:12px 20px 12px 12px}.cred span{font-weight:700;font-size:23px;color:${C.navy2}}
.plans{display:grid;grid-template-columns:1fr 1.08fr 1fr;gap:16px;align-items:center}
.plan{padding:30px 24px;position:relative}.plan.feat{background:${C.navy};color:#fff;border:0;padding:44px 26px;box-shadow:0 30px 60px rgba(11,32,56,.3)}
.pop{position:absolute;top:-18px;left:50%;transform:translateX(-50%);background:${C.gold};color:${C.navy};font-weight:800;font-size:18px;padding:8px 16px;border-radius:99px;white-space:nowrap}
.pn{display:block;font-family:Manrope;font-weight:800;font-size:34px}.pt{display:block;font-size:18px;color:${C.mute};margin-top:2px}.feat .pt,.feat .pnote{color:#aacde8}
.pp{font-family:Manrope;font-weight:800;font-size:46px;letter-spacing:-.03em;margin-top:18px;white-space:nowrap}.pp small{font-size:20px;margin-right:6px}.pp em{font-style:normal;font-size:18px;font-weight:600;color:${C.mute};margin-left:6px}.feat .pp{color:${C.gold}}.feat .pp em{color:#aacde8}
.pnote{display:block;font-size:16px;color:${C.mute};min-height:22px}
.plan ul{list-style:none;margin-top:20px;display:grid;gap:10px}.plan li{display:flex;gap:10px;align-items:flex-start;font-size:20px;font-weight:600;line-height:1.3}.plan li svg{flex:none;margin-top:2px}
.strip{flex:none;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:18px;font-family:Manrope;font-weight:800;font-size:34px;letter-spacing:-.02em;color:#fff;padding:26px 34px;white-space:nowrap}
.chips{flex:none;display:grid;gap:12px}
.chip{background:#fff;border:1px solid #e3e9f1;border-radius:18px;padding:12px;display:flex;align-items:center;gap:10px;font-weight:700;font-size:19px;line-height:1.2;color:${C.navy2};min-height:76px}
.gridb{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.gi{background:#fff;border:1px solid #e3e9f1;border-radius:18px;padding:10px 14px;display:flex;align-items:center;gap:12px;font-weight:700;font-size:19px;line-height:1.2;color:${C.navy2};min-height:74px}
.strip6{flex:none;display:grid;grid-template-columns:repeat(6,1fr);padding:16px 6px}
.strip6 div{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font-weight:700;font-size:18px;line-height:1.2;color:${C.navy2};border-right:1px solid #e3e9f1;padding:0 6px}.strip6 div:last-child{border:0}
.foot{flex:none;display:flex;align-items:center;justify-content:space-between}
.fr{display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.cta{display:inline-flex;align-items:center;gap:20px;background:${C.gold};color:${C.navy};font-family:Manrope;font-weight:800;font-size:40px;letter-spacing:-.02em;padding:20px 24px 20px 22px;border-radius:999px;box-shadow:0 14px 30px rgba(239,167,40,.45);white-space:nowrap}
.cta .cal{width:66px;height:66px;border-radius:50%;background:#fff;display:grid;place-items:center}
.cta .arrow{width:62px;height:62px;border-radius:50%;background:${C.navy};display:grid;place-items:center}
.site{display:flex;align-items:center;gap:10px;font-size:28px;color:${C.navy2}}
.note{font-size:17px;color:#8291a3;font-weight:500}
.follow{display:flex;align-items:center;gap:12px;font-size:22px;font-weight:600;color:${C.ink}}
.follow i{width:44px;height:44px;border-radius:12px;display:grid;place-items:center}.follow i svg{width:26px;height:26px}
.follow .fb{background:#1877f2;border-radius:50%}.follow .ig{background:linear-gradient(45deg,#f9a825,#e1306c 50%,#833ab4)}.follow .li{background:#0a66c2;border-radius:9px}
`

// Validates a poster spec; returns a list of problems.
export function checkPoster(post) {
  const p = post.poster, errs = []
  if (!p) return ['missing poster']
  if (!LAYOUTS.includes(p.layout)) errs.push(`unknown layout "${p.layout}"`)
  if (!p.headline) errs.push('missing headline')
  if (p.theme && !THEMES[p.theme]) errs.push(`unknown theme "${p.theme}"`)
  const imgs = [p.screen, p.phoneImg, p.photo, p.phone?.img].filter(Boolean)
  for (const i of imgs) if (!fs.existsSync(path.join(publicDir, i))) errs.push(`image not found: public/${i}`)
  const walk = (v, k) => {
    if (k === 'icon' && !iconExists(v)) errs.push(`unknown icon "${v}"`)
    if (Array.isArray(v)) v.forEach(x => walk(x)); else if (v && typeof v === 'object') Object.entries(v).forEach(([kk, vv]) => walk(vv, kk))
  }
  walk(p)
  const need = { laptop: ['screen'], hero: ['screen', 'phoneImg', 'orbit'], phone: ['phone', 'rows'], notifications: ['lock', 'notes'], checklist: ['items'], tiles: ['tiles'], founder: ['photo', 'quote'], pricing: ['plans'] }[p.layout] || []
  for (const k of need) if (!p[k]) errs.push(`${p.layout} needs "${k}"`)
  return errs
}
