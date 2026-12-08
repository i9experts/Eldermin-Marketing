#!/usr/bin/env node
// Schedules the campaign's Facebook posts on the Eldermin Page through the Meta Graph API.
//
// Dry run by default: prints what would be scheduled and changes nothing.
//   node campaigns/social/scripts/meta-schedule.mjs                 # dry run
//   node campaigns/social/scripts/meta-schedule.mjs --apply         # create the scheduled posts
//   node campaigns/social/scripts/meta-schedule.mjs --only w1-launch,w1-modules --apply
//
// Needs `npm run social:build` first (reads dist/schedule.json and dist/images/).
// Token: META_TOKEN (a user token with pages_manage_posts on the Page). In a Claude cloud session the network proxy
// supplies it, so no variable is needed there. The Page token is fetched at run time and never printed or stored.
// Images are uploaded from dist/images/, so they don't need to be deployed first.
// Meta only accepts a scheduled time between 10 minutes and a limited window ahead (--max-days, default 28; Meta rejected a post 29 days out). Posts
// further out are listed as "later": run the script again closer to the date. Already-scheduled posts are skipped
// (matched on the utm_content id in their text), so re-running is safe.

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const social = path.resolve(here, '..');
const GRAPH = 'https://graph.facebook.com/v21.0';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? def : args[i + 1];
};
const APPLY = args.includes('--apply');
const PAGE_ID = opt('page', process.env.META_PAGE_ID || '364214224043147'); // Eldermin ERP
const MAX_DAYS = Number(opt('max-days', 28));
const ONLY = opt('only', '')?.split(',').filter(Boolean) ?? [];
const DIST = path.resolve(opt('dist', path.join(social, 'dist')));

const userAuth = process.env.META_TOKEN ? { Authorization: `Bearer ${process.env.META_TOKEN}` } : {};

async function graph(method, url, { body, token } = {}) {
  const u = new URL(url.startsWith('http') ? url : `${GRAPH}/${url}`);
  const headers = token ? {} : { ...userAuth };
  if (token) {
    if (body instanceof FormData) body.set('access_token', token);
    else u.searchParams.set('access_token', token);
  }
  const res = await fetch(u, { method, headers, body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const e = json.error || {};
    throw new Error(`Graph ${method} ${u.pathname}: ${e.message || res.status} (code ${e.code ?? '-'}${e.error_subcode ? `/${e.error_subcode}` : ''})`);
  }
  return json;
}

const fmt = (d) =>
  d.toLocaleString('en-GB', { timeZone: 'Asia/Karachi', weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' PKT';

async function main() {
  const schedFile = path.join(DIST, 'schedule.json');
  if (!existsSync(schedFile)) throw new Error(`${schedFile} not found: run npm run social:build first`);
  const schedule = JSON.parse(await readFile(schedFile, 'utf8'));
  let posts = schedule.entries.filter((e) => e.platform === 'facebook');
  if (ONLY.length) posts = posts.filter((p) => ONLY.includes(p.id));
  if (!posts.length) throw new Error('No Facebook posts selected');

  const page = await graph('GET', `${PAGE_ID}?fields=name,access_token`);
  if (!page.access_token) throw new Error(`No Page token for ${PAGE_ID}: the token needs a Page role with content rights`);
  const pageToken = page.access_token;

  // Existing scheduled posts, to skip ones already queued.
  const existing = new Map();
  let next = `${PAGE_ID}/scheduled_posts?fields=id,message,scheduled_publish_time&limit=100`;
  while (next) {
    const r = await graph('GET', next, { token: pageToken });
    for (const p of r.data || []) {
      const m = /utm_content=([\w-]+)/.exec(p.message || '');
      if (m) existing.set(m[1], p);
    }
    next = r.paging?.next || null;
  }

  const now = Date.now();
  const earliest = now + 15 * 60 * 1000;
  const latest = now + MAX_DAYS * 86400 * 1000;
  const plan = posts.map((p) => {
    const when = new Date(p.datetime);
    const img = path.join(DIST, 'images', p.image);
    let status;
    if (existing.has(p.id)) status = 'already scheduled';
    else if (!existsSync(img)) status = 'missing image';
    else if (when.getTime() < earliest) status = 'too soon / past';
    else if (when.getTime() > latest) status = 'later';
    else status = 'ready';
    return { ...p, when, img, status };
  });

  console.log(`Page: ${page.name} (${PAGE_ID})  ·  ${APPLY ? 'APPLY' : 'DRY RUN'}  ·  window: next ${MAX_DAYS} days\n`);
  for (const p of plan) {
    const first = p.text.split('\n').find(Boolean).slice(0, 70);
    console.log(`${p.status.padEnd(17)} ${fmt(p.when).padEnd(30)} ${p.id.padEnd(18)} ${first}`);
  }
  const ready = plan.filter((p) => p.status === 'ready');
  const counts = plan.reduce((a, p) => ((a[p.status] = (a[p.status] || 0) + 1), a), {});
  console.log(`\n${Object.entries(counts).map(([k, v]) => `${v} ${k}`).join(' · ')}`);

  if (!APPLY) {
    console.log(ready.length ? '\nDry run: nothing was scheduled. Add --apply to schedule the "ready" posts.' : '\nNothing to schedule now.');
    return;
  }

  let ok = 0;
  for (const p of ready) {
    const form = new FormData();
    form.set('message', p.text);
    form.set('published', 'false');
    form.set('unpublished_content_type', 'SCHEDULED');
    form.set('scheduled_publish_time', String(Math.floor(p.when.getTime() / 1000)));
    form.set('source', new Blob([await readFile(p.img)], { type: 'image/jpeg' }), p.image);
    try {
      const r = await graph('POST', `${PAGE_ID}/photos`, { body: form, token: pageToken });
      ok++;
      console.log(`scheduled  ${p.id}  ${fmt(p.when)}  post ${r.post_id || r.id}`);
    } catch (e) {
      console.error(`FAILED     ${p.id}  ${e.message}`);
      process.exitCode = 1;
    }
  }
  console.log(`\n${ok} of ${ready.length} scheduled. Check them in Meta Business Suite → Planner.`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
