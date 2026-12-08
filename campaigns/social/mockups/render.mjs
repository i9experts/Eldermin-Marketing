#!/usr/bin/env node
// Eldermin "bright" poster mockups (1080x1350, 4:5 feed format).
//   node campaigns/social/mockups/render.mjs            render all to campaigns/social/mockups/out/
//   node campaigns/social/mockups/render.mjs p1 p4      render some
// No people in the artwork by design: devices, real product screens, role icons and chat cards.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '..', '..', '..')
const pub = path.join(repo, 'public')
const outDir = path.join(here, 'out')
const require = createRequire(import.meta.url)

// ---------------------------------------------------------------- assets
const iconDir = path.join(repo, 'node_modules', 'lucide-react', 'dist', 'esm', 'icons')
const iconCache = {}
async function loadIcon(name) {
  if (iconCache[name]) return iconCache[name]
  const file = path.join(iconDir, `${name}.mjs`)
  if (!fs.existsSync(file)) throw new Error(`lucide icon not found: ${name}`)
  const { __iconNode } = await import(pathToFileURL(file).href)
  iconCache[name] = __iconNode.map(([tag, attrs]) =>
    `<${tag} ${Object.entries(attrs).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')
  return iconCache[name]
}
const ICONS = ['bell-ring', 'hourglass', 'wallet', 'receipt', 'graduation-cap', 'users', 'calendar-check', 'message-circle',
  'phone-call', 'phone-missed', 'phone-outgoing', 'file-text', 'user-check', 'clipboard-list', 'moon-star', 'book-open',
  'sparkles', 'layout-dashboard', 'shield-check', 'user-round-plus', 'calculator', 'list-checks', 'arrow-right', 'check',
  'globe', 'heart-handshake', 'link', 'smartphone', 'file-chart-column', 'circle-alert', 'clock', 'school', 'layers',
  'trending-up', 'star', 'briefcase']
await Promise.all(ICONS.map(loadIcon))
const ic = (name, { size = 32, color = 'currentColor', sw = 2 } = {}) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${iconCache[name]}</svg>`

const img = rel => {
  const f = path.join(pub, rel)
  const mime = /\.jpe?g$/i.test(f) ? 'image/jpeg' : 'image/png'
  return `data:${mime};base64,${fs.readFileSync(f).toString('base64')}`
}

const C = { navy: '#0b2038', navy2: '#122e4e', blue: '#154E86', gold: '#efa728', goldD: '#b4771e', goldL: '#ffcc76',
  green: '#277864', mint: '#e7f4ec', coral: '#e5533d', coralL: '#fde8e3', sky: '#e7eef6', ink: '#33475e' }

const MARK = `<svg viewBox="0 0 44 44" fill="none"><line x1="10" y1="8" x2="34" y2="8" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="8" x2="10" y2="36" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="36" x2="34" y2="36" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="10" y1="22" x2="25" y2="22" stroke="#aacde8" stroke-width="3" stroke-linecap="round"/><line x1="27" y1="17" x2="34" y2="9" stroke="#174b80" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3.2"/><line x1="27" y1="27" x2="34" y2="35" stroke="#174b80" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3.2"/><circle cx="10" cy="8" r="5.5" fill="#122e4e"/><circle cx="34" cy="8" r="4.5" fill="#174b80"/><circle cx="10" cy="22" r="4.5" fill="#174b80"/><circle cx="10" cy="36" r="5.5" fill="#122e4e"/><circle cx="34" cy="36" r="4.5" fill="#174b80"/><circle cx="26" cy="22" r="6.5" fill="#efa728"/></svg>`
const logo = `<div class="logo">${MARK}<span><b>elder</b><i>&middot;</i><em>min</em></span></div>`

// Hand-drawn marker swoosh under a highlighted phrase.
const swoosh = c => `<svg class="swoosh" viewBox="0 0 300 18" preserveAspectRatio="none"><path d="M4 13 C 70 4, 160 3, 296 9" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`
const hl = (text, c = C.gold) => `<span class="hl">${text}${swoosh(c)}</span>`
const sparks = (cls, c = C.coral) => `<svg class="sparks ${cls}" viewBox="0 0 60 60"><g stroke="${c}" stroke-width="6" stroke-linecap="round"><line x1="10" y1="40" x2="22" y2="30"/><line x1="26" y1="18" x2="30" y2="4"/><line x1="40" y1="26" x2="54" y2="20"/></g></svg>`

const laptop = (src, w) => `<div class="laptop" style="width:${w}px"><div class="lid"><div class="cam"></div><img src="${src}"></div><div class="base"><div class="notch"></div></div></div>`
const phone = (inner, w, h) => `<div class="phone" style="width:${w}px;height:${h}px"><div class="screen">${inner}</div><div class="island"></div></div>`

const social = `<div class="follow"><span>Follow us</span>
  <i class="fb"><svg viewBox="0 0 24 24"><path fill="#fff" d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.9c0-.6.3-.9 1-.9z"/></svg></i>
  <i class="ig"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="#fff" stroke="none"/></svg></i>
  <i class="li"><svg viewBox="0 0 24 24"><path fill="#fff" d="M5 9h3.2v10H5zM6.6 4a1.9 1.9 0 110 3.8 1.9 1.9 0 010-3.8zM10.2 9h3.1v1.4c.5-.8 1.6-1.7 3.3-1.7 3.4 0 4 2.2 4 5.1V19h-3.2v-4.6c0-1.1 0-2.5-1.6-2.5s-1.8 1.2-1.8 2.4V19h-3.2z"/></svg></i></div>`

const cta = (label = 'Book a free demo') => `<div class="cta"><span class="cal">${ic('calendar-check', { size: 40, color: C.navy, sw: 2.2 })}</span><span>${label}</span><span class="arrow">${ic('arrow-right', { size: 34, color: C.gold, sw: 3 })}</span></div>`
const site = `<div class="site">${ic('globe', { size: 26, color: C.navy2 })}<b>eldermin.com</b></div>`

// ---------------------------------------------------------------- styles
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'DM Sans',system-ui,sans-serif;color:${C.navy};-webkit-font-smoothing:antialiased}
.post{position:relative;width:1080px;height:1350px;overflow:hidden;background:#fffaf1}
.blob{position:absolute;border-radius:50%;filter:blur(2px)}
.top{position:absolute;left:64px;right:64px;top:54px;display:flex;align-items:center;justify-content:space-between;z-index:5}
.logo{display:flex;align-items:center;gap:12px;font-family:Manrope,sans-serif;font-size:40px;letter-spacing:-.02em}
.logo svg{width:52px;height:52px}.logo b{color:${C.navy2};font-weight:800}.logo i{color:${C.gold};font-style:normal;font-weight:800}.logo em{color:${C.blue};font-style:normal;font-weight:800}
.tag{font-weight:700;font-size:22px;padding:12px 22px;border-radius:99px;display:flex;align-items:center;gap:10px}
h1{font-family:Manrope,sans-serif;font-weight:800;letter-spacing:-.035em;line-height:1.04;color:${C.navy}}
.hl{position:relative;display:inline-block;white-space:nowrap}
.hl .swoosh{position:absolute;left:-2%;bottom:-.14em;width:104%;height:.28em}
.red{color:${C.coral}}.gold{color:${C.goldD}}.grn{color:${C.green}}
.lead{font-size:31px;line-height:1.38;color:${C.ink};font-weight:500}
.sparks{position:absolute;width:64px;height:64px;z-index:4}
.card{background:#fff;border-radius:26px;box-shadow:0 18px 44px rgba(11,32,56,.12),0 2px 6px rgba(11,32,56,.06);border:1px solid #eef1f5}
.laptop .lid{position:relative;background:#16202d;border-radius:22px 22px 6px 6px;padding:16px 16px 18px;box-shadow:0 30px 60px rgba(11,32,56,.25)}
.laptop .lid img{display:block;width:100%;border-radius:6px}
.laptop .cam{position:absolute;top:6px;left:50%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#3a4656}
.laptop .base{position:relative;height:22px;margin:0 -7%;background:linear-gradient(#e9edf2,#b9c2cd);border-radius:0 0 26px 26px;box-shadow:0 18px 30px rgba(11,32,56,.18)}
.laptop .notch{position:absolute;left:50%;top:0;width:16%;margin-left:-8%;height:9px;background:#aab4bf;border-radius:0 0 10px 10px}
.phone{position:relative;background:#101820;border-radius:58px;padding:14px;box-shadow:0 34px 70px rgba(11,32,56,.3),inset 0 0 0 3px #2b3644}
.phone .screen{width:100%;height:100%;border-radius:46px;overflow:hidden;background:#fff;position:relative}
.phone .screen>img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.phone .island{position:absolute;top:28px;left:50%;width:110px;height:30px;margin-left:-55px;border-radius:20px;background:#101820}
.strip{position:absolute;left:64px;right:64px;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:18px;font-family:Manrope,sans-serif;font-weight:800;font-size:36px;letter-spacing:-.02em;color:#fff;padding:26px 34px}
.cta{display:inline-flex;align-items:center;gap:20px;background:${C.gold};color:${C.navy};font-family:Manrope,sans-serif;font-weight:800;font-size:40px;letter-spacing:-.02em;padding:22px 26px 22px 24px;border-radius:999px;box-shadow:0 14px 30px rgba(239,167,40,.45)}
.cta .cal{width:66px;height:66px;border-radius:50%;background:#fff;display:grid;place-items:center}
.cta .arrow{width:62px;height:62px;border-radius:50%;background:${C.navy};display:grid;place-items:center}
.site{display:flex;align-items:center;gap:10px;font-size:28px;color:${C.navy2}}
.follow{display:flex;align-items:center;gap:12px;font-size:22px;font-weight:600;color:${C.ink}}
.follow i{width:44px;height:44px;border-radius:12px;display:grid;place-items:center}.follow i svg{width:26px;height:26px}
.follow .fb{background:#1877f2;border-radius:50%}.follow .ig{background:linear-gradient(45deg,#f9a825,#e1306c 50%,#833ab4)}.follow .li{background:#0a66c2;border-radius:9px}
.foot{position:absolute;left:64px;right:64px;bottom:44px;display:flex;align-items:center;justify-content:space-between;z-index:5}
.note{font-size:17px;color:#8291a3;font-weight:500}
.iconbox{flex:none;display:grid;place-items:center;border-radius:22px}
`

const page = (body, extra = '') => `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet">
<style>${CSS}${extra}</style></head><body><div class="post">${body}</div></body></html>`

const blobs = (a, b, c) => `
  <div class="blob" style="width:620px;height:620px;right:-220px;top:-240px;background:${a}"></div>
  <div class="blob" style="width:520px;height:520px;left:-260px;top:520px;background:${b}"></div>
  <div class="blob" style="width:460px;height:460px;right:-200px;bottom:-200px;background:${c}"></div>`

// ---------------------------------------------------------------- posters
const posters = {}

// P1 · Problem: principal chasing updates
posters.p1 = {
  title: 'Principal, still chasing updates?', series: 'Leaders · problem',
  html: () => {
    const notes = [
      ['Accounts', 'wallet', C.gold, '#fff4df', '9:20 AM', 'Fee collection report will be ready by evening.', -2],
      ['Admissions Office', 'user-round-plus', C.blue, C.sky, '10:05 AM', 'New admission list isn’t final yet. Waiting for documents.', 1.5],
      ['HR', 'briefcase', '#7a4fc9', '#efe8fb', '11:40 AM', 'Last week’s staff attendance is still pending.', -1.5],
      ['Class Teacher · 6-B', 'calendar-check', C.green, C.mint, '12:15 PM', 'Attendance register is in the staff room.', 2],
    ]
    const offs = [-80, 70, -50, 80]
    return `${blobs('#ffe3ad', '#d9e9f8', '#fde1da')}
    <div class="top">${logo}<div class="tag" style="background:${C.coralL};color:${C.coral}">${ic('circle-alert', { size: 26, color: C.coral, sw: 2.4 })} Sound familiar?</div></div>
    <div style="position:absolute;left:64px;right:64px;top:160px">
      <h1 style="font-size:74px">Principal, still chasing<br>updates from ${hl('<span class="red">every team?</span>', C.gold)}</h1>
      <p class="lead" style="margin-top:30px;max-width:900px;font-size:29px">Attendance. Admissions. Fee reports. Staff records.<br>Every update lives with a different person.</p>
    </div>
    <div style="position:absolute;left:330px;top:465px">${phone(`<div class="lock">
      <div class="pile"><div class="badge">17 unread messages</div></div><div class="clk">2:47</div><div class="dt">Monday, 11 January</div></div>`, 420, 680)}</div>
    ${sparks('', C.coral).replace('class="sparks "', 'class="sparks" style="left:770px;top:450px"')}
    <div style="position:absolute;left:0;right:0;top:712px;z-index:3">
      ${notes.map(([who, icon, col, bg, t, msg, rot], i) => `
      <div class="card nt" style="margin:0 auto 12px;transform:translateX(${offs[i]}px) rotate(${rot}deg)">
        <div class="iconbox" style="width:72px;height:72px;background:${bg}">${ic(icon, { size: 36, color: col, sw: 2.2 })}</div>
        <div style="flex:1"><div class="nh"><b>${who}</b><span>${t}</span></div><p>${msg}</p></div>
      </div>`).join('')}
    </div>
    <div class="strip" style="bottom:44px;background:${C.navy};font-size:33px">${ic('hourglass', { size: 40, color: C.gold, sw: 2.4 })}
      Too many follow-ups. <span style="color:${C.gold}">Not enough time.</span></div>`
  },
  css: `.lock{height:100%;background:linear-gradient(160deg,#1d3a5f,#0b2038 60%);color:#fff;text-align:center;padding-top:76px}
  .clk{font-family:Manrope;font-weight:700;font-size:92px;letter-spacing:-.03em}.dt{font-size:22px;opacity:.75}
  .pile{margin:0 0 6px}.badge{display:inline-block;background:${C.coral};font-weight:700;font-size:20px;padding:8px 18px;border-radius:99px}
  .nt{width:640px;display:flex;align-items:center;gap:22px;padding:20px 26px}
  .nh{display:flex;justify-content:space-between;align-items:baseline}.nh b{font-size:26px;font-family:Manrope}.nh span{font-size:19px;color:#8291a3;font-weight:600}
  .nt{padding:16px 24px}.nt p{font-size:23px;color:${C.ink};margin-top:4px;line-height:1.3}`,
}

// P2 · Solution: one dashboard
posters.p2 = {
  title: 'Every update. One screen.', series: 'Leaders · solution',
  html: () => {
    const stats = [
      ['Attendance today', '94%', 'calendar-check', C.green, C.mint, 'left:40px;top:640px'],
      ['Fees collected', '82%', 'wallet', C.goldD, '#fff4df', 'right:40px;top:600px'],
      ['New applications', '36', 'user-round-plus', C.blue, C.sky, 'left:60px;top:930px'],
      ['Staff present', '58 / 60', 'users', '#7a4fc9', '#efe8fb', 'right:56px;top:900px'],
    ]
    const chips = [['layout-dashboard', 'Executive dashboard'], ['shield-check', 'Role-based access'], ['file-chart-column', 'Cross-module reports'], ['sparkles', 'AI report insights']]
    return `${blobs('#ffe3ad', '#d7efe2', '#d9e9f8')}
    <div class="top">${logo}<div class="tag" style="background:${C.mint};color:${C.green}">${ic('sparkles', { size: 26, color: C.green, sw: 2.4 })} There’s a better way</div></div>
    <div style="position:absolute;left:64px;right:64px;top:160px;text-align:center">
      <h1 style="font-size:96px">Every update.<br>${hl('<span class="grn">One screen.</span>', C.gold)}</h1>
      <p class="lead" style="margin:26px auto 0;max-width:860px">Attendance, fees, admissions and staff, kept current by the people doing the work. Ready when you are.</p>
    </div>
    <div style="position:absolute;left:150px;top:545px">${laptop(img('screenshots/foundation/executive-dashboard.png'), 780)}</div>
    ${stats.map(([l, v, icon, col, bg, pos]) => `<div class="card st" style="${pos}">
      <div class="iconbox" style="width:64px;height:64px;border-radius:18px;background:${bg}">${ic(icon, { size: 32, color: col, sw: 2.3 })}</div>
      <div><div class="sl">${l}</div><div class="sv" style="color:${col}">${v}</div></div></div>`).join('')}
    <div style="position:absolute;left:64px;right:64px;top:1052px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px">
      ${chips.map(([i, t]) => `<div class="chip">${ic(i, { size: 30, color: C.blue, sw: 2.2 })}<span>${t}</span></div>`).join('')}
    </div>
    <div class="foot">${cta()}<div style="text-align:right">${site}<div class="note" style="margin-top:6px">Illustrative sample data</div></div></div>`
  },
  css: `.st{position:absolute;z-index:4;display:flex;align-items:center;gap:18px;padding:18px 26px 18px 18px}
  .sl{font-size:20px;color:#6b7b8f;font-weight:600}.sv{font-family:Manrope;font-weight:800;font-size:44px;letter-spacing:-.02em;line-height:1.05}
  .chip{background:#fff;border:1px solid #e3e9f1;border-radius:18px;padding:12px 12px;display:flex;align-items:center;gap:10px;font-weight:700;font-size:19px;min-height:76px;line-height:1.2;color:${C.navy2}}`,
}

// P3 · Problem: fee follow-ups
posters.p3 = {
  title: 'The fee follow-ups never end', series: 'Finance · problem',
  html: () => {
    const calls = [['Parent · Class 5-A', '3rd call this week'], ['Parent · Class 8-C', 'No answer'], ['Parent · Class 2-B', '“Is my fee paid?”'], ['Parent · Class 9-A', 'Call back later'], ['Parent · Class 4-D', 'No answer']]
    const rows = [['bell-ring', 'Reminding parents about pending fees'], ['calculator', 'Tracking outstanding balances, class by class'], ['message-circle', 'Answering “Is my fee paid?” calls'], ['list-checks', 'Preparing the defaulters list by hand']]
    return `${blobs('#fde1da', '#ffe8bf', '#fde1da')}
    <div class="top">${logo}<div class="tag" style="background:${C.coralL};color:${C.coral}">${ic('clock', { size: 26, color: C.coral, sw: 2.4 })} It’s the 10th again</div></div>
    <div style="position:absolute;left:64px;right:64px;top:170px;text-align:center">
      <h1 style="font-size:100px">The fee follow-ups<br>${hl('<span class="red">never end!</span>', C.gold)}</h1>
    </div>
    ${sparks('', C.coral).replace('class="sparks "', 'class="sparks" style="left:62px;top:470px"')}
    <div style="position:absolute;left:84px;top:470px;transform:rotate(-4deg)">${phone(`<div class="log"><div class="lh">Recent calls <span>Today</span></div>
      ${calls.map(([n, s], i) => `<div class="lr"><div class="la" style="background:${i % 2 ? C.coralL : '#fff4df'}">${ic(i % 2 ? 'phone-missed' : 'phone-outgoing', { size: 26, color: i % 2 ? C.coral : C.goldD })}</div><div><b>${n}</b><span>${s}</span></div></div>`).join('')}
      <div class="more">+ 23 more calls</div></div>`, 380, 640)}</div>
    <div style="position:absolute;left:520px;right:64px;top:480px;display:flex;flex-direction:column;gap:22px">
      ${rows.map(([i, t]) => `<div class="card row">${'<div class="dot"></div>'}<div class="iconbox" style="width:84px;height:84px;background:${C.coralL}">${ic(i, { size: 42, color: C.coral, sw: 2.2 })}</div><span>${t}</span></div>`).join('')}
    </div>
    <div class="strip" style="bottom:56px;background:${C.coral}">More follow-ups. More admin work.</div>`
  },
  css: `.log{padding:76px 22px 0;height:100%;background:#f7f9fc}.lh{font-family:Manrope;font-weight:800;font-size:30px;display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px}.lh span{font-size:18px;color:#8291a3}
  .lr{display:flex;gap:14px;align-items:center;background:#fff;border-radius:18px;padding:12px;margin-bottom:10px}.la{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;flex:none}
  .lr b{display:block;font-size:20px}.lr span{font-size:17px;color:#6b7b8f}.more{text-align:center;color:${C.coral};font-weight:700;font-size:18px;margin-top:6px}
  .row{display:flex;align-items:center;gap:22px;padding:18px 26px 18px 18px;position:relative}.row span{font-family:Manrope;font-weight:800;font-size:31px;line-height:1.18;letter-spacing:-.015em}
  .row .dot{position:absolute;left:-30px;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:${C.coral};box-shadow:0 0 0 6px ${C.coralL}}`,
}

// P4 · Solution: fee day easier
posters.p4 = {
  title: 'Make every fee day easier', series: 'Finance · solution',
  html: () => {
    const feats = [['receipt', 'Fee invoicing and collection'], ['layers', 'Class and section subtotals'], ['file-chart-column', 'Outstanding balance reports'], ['link', 'Siblings and guardians linked'], ['file-text', 'Designed PDF reports'], ['smartphone', 'Parents see dues in their app']]
    return `${blobs('#ffe3ad', '#d7efe2', '#ffe3ad')}
    <div class="top">${logo}<div class="tag" style="background:${C.mint};color:${C.green}">${ic('wallet', { size: 26, color: C.green, sw: 2.4 })} Financial Module</div></div>
    <div style="position:absolute;left:64px;right:64px;top:160px;text-align:center">
      <h1 style="font-size:92px">Make every fee day<br>${hl('<span class="grn">easier.</span>', C.gold)}</h1>
      <p class="lead" style="margin:24px auto 0;max-width:820px">Invoicing, collection and family records together, so the report is ready before anyone asks.</p>
    </div>
    <div style="position:absolute;left:170px;top:520px">${laptop(img('screenshots/finance/finance-dashboard.png'), 740)}</div>
    <div class="card paid"><div class="iconbox" style="width:58px;height:58px;border-radius:50%;background:${C.green}">${ic('check', { size: 34, color: '#fff', sw: 3 })}</div><div><b>Fee received</b><span>Class 7-B · Rs 8,500</span></div></div>
    <div style="position:absolute;left:64px;right:64px;top:1000px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
      ${feats.map(([i, t]) => `<div class="feat"><div class="iconbox" style="width:46px;height:46px;border-radius:14px;background:${C.mint}">${ic(i, { size: 26, color: C.green, sw: 2.2 })}</div><span>${t}</span></div>`).join('')}
    </div>
    <div class="foot">${cta()}<div style="text-align:right">${site}<div class="note" style="margin-top:6px">Illustrative sample data</div></div></div>`
  },
  css: `.paid{position:absolute;right:60px;top:610px;z-index:4;display:flex;align-items:center;gap:16px;padding:16px 26px 16px 16px;transform:rotate(3deg)}
  .paid b{display:block;font-family:Manrope;font-size:26px}.paid span{font-size:20px;color:#6b7b8f;font-weight:600}
  .feat{background:#fff;border:1px solid #e3e9f1;border-radius:18px;padding:10px 14px;display:flex;align-items:center;gap:12px;font-weight:700;font-size:19px;min-height:74px;line-height:1.2;color:${C.navy2}}`,
}

// P5 · Differentiator: whole child / Tarbiyah
posters.p5 = {
  title: 'More than marks', series: 'Whole child · differentiator',
  html: () => {
    const icons = [['heart-handshake', 'Behaviour records'], ['moon-star', 'Salah attendance'], ['book-open', 'Hifz & Nazrah'], ['star', 'Tarbiyah reports']]
    return `<div class="post-bg"></div>${blobs('#cfeedd', '#ffe3ad', '#cfeedd')}
    <div class="top">${logo}<div class="tag" style="background:#fff;color:${C.green}">${ic('moon-star', { size: 26, color: C.green, sw: 2.4 })} For Islamic schools</div></div>
    <div style="position:absolute;left:64px;right:64px;top:160px;text-align:center">
      <h1 style="font-size:96px">More than marks.<br>${hl('<span class="grn">The whole child.</span>', C.gold)}</h1>
      <p class="lead" style="margin:24px auto 0;max-width:880px">Tarbiyah, Hifz, Nazrah and Salah, on the same student record as academic progress.</p>
    </div>
    <div style="position:absolute;left:150px;top:560px">${laptop(img('screenshots/students/behaviour-tarbiyah.png'), 780)}</div>
    <div class="card fl" style="left:40px;top:600px"><div class="fh">${ic('book-open', { size: 28, color: C.green })}<b>Hifz progress</b></div>
      <div class="bar"><i style="width:40%"></i></div><span>Juz 12 of 30</span></div>
    <div class="card fl" style="right:40px;top:640px"><div class="fh">${ic('moon-star', { size: 28, color: C.goldD })}<b>Salah today</b></div>
      <div class="dots">${['Fajr', 'Zuhr', 'Asr', 'Maghrib', 'Isha'].map((p, i) => `<div><i class="${i < 4 ? 'on' : ''}"></i><span>${p}</span></div>`).join('')}</div></div>
    <div class="card fl" style="right:70px;top:905px"><div class="fh">${ic('heart-handshake', { size: 28, color: C.blue })}<b>This week</b></div><span>3 positive behaviour notes</span></div>
    <div style="position:absolute;left:64px;right:64px;top:1060px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">
      ${icons.map(([i, t]) => `<div class="chip">${ic(i, { size: 34, color: C.green, sw: 2.2 })}<span>${t}</span></div>`).join('')}
    </div>
    <div class="foot">${cta('Explore Tarbiyah tools')}<div style="text-align:right">${site}<div class="note" style="margin-top:6px">Illustrative sample data</div></div></div>`
  },
  css: `.post{background:#f2faf5}
  .fl{position:absolute;z-index:4;padding:18px 22px;min-width:260px}.fh{display:flex;align-items:center;gap:10px;margin-bottom:12px}.fh b{font-family:Manrope;font-size:24px}
  .fl>span{font-size:20px;color:#6b7b8f;font-weight:600}
  .bar{height:14px;border-radius:99px;background:${C.mint};overflow:hidden;margin-bottom:8px}.bar i{display:block;height:100%;background:${C.green};border-radius:99px}
  .dots{display:flex;gap:12px}.dots div{text-align:center}.dots i{display:block;width:34px;height:34px;margin:0 auto 6px;border-radius:50%;border:3px solid #e3d3ad}.dots i.on{background:${C.gold};border-color:${C.gold}}
  .dots span{font-size:14px;color:#6b7b8f;font-weight:600}
  .chip{background:#fff;border:1px solid #d6eadf;border-radius:20px;padding:18px 12px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;font-weight:700;font-size:21px;line-height:1.2;color:${C.navy2}}`,
}

// P6 · Brand hero
posters.p6 = {
  title: 'Every part of your school. Better connected.', series: 'Brand · hero',
  html: () => {
    const orbit = [['user-round-plus', C.blue], ['calendar-check', C.green], ['wallet', C.gold], ['graduation-cap', '#7a4fc9'], ['moon-star', C.green], ['message-circle', C.coral]]
    const strip = [['user-round-plus', 'Manage admissions'], ['calendar-check', 'Track attendance'], ['wallet', 'Collect fees'], ['graduation-cap', 'Exams & results'], ['moon-star', 'Nurture Tarbiyah'], ['users', 'Connect parents']]
    const pts = orbit.map((_, i) => { const t = i / (orbit.length - 1); return [150 + t * 780, 560 - Math.sin(Math.PI * t) * 70] })
    return `${blobs('#ffe3ad', '#d9e9f8', '#d7efe2')}
    <div class="top">${logo}<div class="tag" style="background:${C.navy};color:#fff">${ic('school', { size: 26, color: C.gold, sw: 2.4 })} School operating system</div></div>
    <div style="position:absolute;left:40px;right:40px;top:165px;text-align:center">
      <h1 style="font-size:76px">Every part of your school.<br>${hl('<span class="gold">Better connected.</span>', C.navy)}</h1>
      <p class="lead" style="margin:26px auto 0;font-size:28px">Admissions · Academics · Finance · Student development</p>
    </div>
    <svg style="position:absolute;inset:0;z-index:1" width="1080" height="1350"><path d="M ${pts.map(p => p.join(' ')).join(' L ')} L 540 700" fill="none" stroke="#c3cfdc" stroke-width="3" stroke-dasharray="4 10" stroke-linecap="round"/>
      ${pts.map(([x, y]) => `<line x1="${x}" y1="${y}" x2="540" y2="700" stroke="#dbe3ec" stroke-width="2" stroke-dasharray="3 9"/>`).join('')}</svg>
    ${pts.map(([x, y], i) => `<div class="orb" style="left:${x - 46}px;top:${y - 46}px;background:${orbit[i][1]}">${ic(orbit[i][0], { size: 40, color: '#fff', sw: 2.2 })}</div>`).join('')}
    <div style="position:absolute;left:110px;top:640px;z-index:2">${laptop(img('screenshots/foundation/executive-dashboard.png'), 660)}</div>
    <div style="position:absolute;right:92px;top:610px;z-index:3;transform:rotate(4deg)">${phone(`<img src="${img('assets/teacher-home.jpg')}">`, 210, 440)}</div>
    <div class="card strip6">${strip.map(([i, t], k) => `<div>${ic(i, { size: 32, color: [C.blue, C.green, C.goldD, '#7a4fc9', C.green, C.coral][k], sw: 2.2 })}<span>${t}</span></div>`).join('')}</div>
    <div class="foot" style="bottom:40px">${cta()}<div style="display:flex;flex-direction:column;align-items:flex-end;gap:14px">${site}${social}</div></div>`
  },
  css: `.orb{position:absolute;z-index:2;width:92px;height:92px;border-radius:50%;display:grid;place-items:center;border:6px solid #fff;box-shadow:0 12px 26px rgba(11,32,56,.18)}
  .strip6{position:absolute;left:48px;right:48px;top:1062px;display:grid;grid-template-columns:repeat(6,1fr);padding:16px 6px}
  .strip6 div{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font-weight:700;font-size:18px;line-height:1.2;color:${C.navy2};border-right:1px solid #e3e9f1;padding:0 6px}.strip6 div:last-child{border:0}`,
}

// ---------------------------------------------------------------- render
const { chromium } = require('playwright')
const pick = process.argv.slice(2)
const ids = pick.length ? pick : Object.keys(posters)
fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch()
for (const id of ids) {
  const p = posters[id]
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 })
  await pg.setContent(page(p.html(), p.css || ''), { waitUntil: 'networkidle' }).catch(() => {})
  await pg.evaluate(() => document.fonts.ready)
  await pg.screenshot({ path: path.join(outDir, `${id}.png`) })
  await pg.close()
  console.log(`${id}  ${p.series.padEnd(30)} ${p.title}`)
}
await browser.close()
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(ids.map(id => ({ id, title: posters[id].title, series: posters[id].series })), null, 2))
