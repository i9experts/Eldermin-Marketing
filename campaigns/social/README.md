# Social campaign automation

Content lives in JSON; one command turns it into a scheduled, tracked, ready-to-post campaign.
Strategy and calendar: [CAMPAIGN_PLAN.md](CAMPAIGN_PLAN.md).

```
campaigns/social/
  mockups/             the six approved design mockups (reference)
  config.json          campaign key, start date, site URL, per-platform times, hashtag and link rules, image sizes
  content/posts.json   one entry per post: week, day, platforms, copy, link, hashtags, poster spec
  scripts/build.mjs    the builder
  scripts/posters.mjs  the poster engine (layouts, styles, layout checks)
  dist/                generated output (git-ignored)
```

## Commands

```bash
npm run social:check            # validate only: ids, days, links, images exist, per-platform character limits
npm run social:build            # schedule + CSVs + preview + images
npm run social:publish-images   # same, and copy images to public/social/ so they're served at eldermin.com/social/
node campaigns/social/scripts/build.mjs --only w1-launch,w2-leaders   # rebuild just some posts
node campaigns/social/scripts/build.mjs --no-images                   # skip rendering
```

Images need Playwright with Chromium (`npm i --no-save playwright && npx playwright install chromium` locally if missing).

## What the builder does

1. **Validates** every post and stops with clear errors before anything is written.
2. **Schedules**: date = `startDate` + week + day; time per platform from `config.json`. Move the whole campaign by
   changing `startDate`.
3. **Tracks**: every link gets `utm_source=<platform>&utm_medium=social&utm_campaign=<key>&utm_content=<post id>`.
4. **Adapts copy per platform**: LinkedIn/Facebook keep inline links and at most 3 hashtags; Instagram says "link in bio"
   and uses up to 12 hashtags; WhatsApp gets no hashtags.
5. **Renders a branded 1080×1350 poster per post** (the approved bright 4:5 style: Eldermin navy, gold and green, real
   product screens, role icons, no people). One image serves every platform. Layouts, set per post in `poster.layout`:
   `hero`, `laptop`, `phone`, `notifications`, `checklist`, `tiles`, `founder`, `pricing` (engine: `scripts/posters.mjs`).
   Facebook gets its own export, `<id>-facebook.jpg` at 2048×2560: the 4:5 feed shape Facebook shows uncropped on mobile,
   at the 2048px width Facebook displays at most, so it is never rescaled (`imageSizes.facebook` in `config.json`).
   Every render is checked automatically: a headline that has to shrink too far, a squeezed visual, overflowing text or
   a footer wider than the post fails the build with the post id.
6. **Exports** to `dist/`:
   - `preview.html`: week-by-week review page with images and copy-to-clipboard for each platform (use it for approval)
   - `schedule.csv`: the master calendar (open in Excel or Google Sheets; has a Status column)
   - `buffer-linkedin.csv`, `buffer-facebook.csv`, `buffer-instagram.csv`: bulk-upload files (Text, Image URL, Tags,
     Posting Time). Check the columns against Buffer's current template before importing.
   - `whatsapp-runsheet.md`: WhatsApp Channels can't be scheduled, so a daily copy-paste sheet
   - `schedule.json`: everything above in one machine-readable file
   - `images/`: all rendered images

CI (`.github/workflows/social-campaign.yml`) validates and builds on every PR that touches the campaign and attaches
`dist/` as a downloadable artifact.

## Scheduling on Facebook (Meta Graph API)

`scripts/meta-schedule.mjs` queues the Facebook posts on the **Eldermin ERP** Page (id `364214224043147`) as scheduled
photo posts, uploading the 2048×2560 `-facebook.jpg` images from `dist/images/` (no deploy needed).

```bash
npm run social:build -- --no-images   # or a full build, so dist/ is current
npm run social:facebook               # dry run: lists every post as ready / later / already scheduled
npm run social:facebook:apply         # schedules the "ready" ones
```

- Token: `META_TOKEN`, a user token with `pages_manage_posts` and a Page role. In the Claude cloud environment the network
  proxy adds it, so leave the variable unset there. The Page token is fetched at run time and never printed or saved.
  Node must use the proxy there: prefix commands with `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`.
- Meta accepts scheduled times only up to a limited window ahead (`--max-days`, default 28: Meta rejected a post 29 days out). Run it again each week or
  two; posts already scheduled are skipped (matched on the `utm_content` id in their text).
- Check and edit queued posts in Meta Business Suite → Planner. To change a post after it's queued, edit or delete it there
  and re-run.
- Instagram: the Page has no linked Instagram business account yet. Once linked, Instagram publishing can be added
  (the Graph API can't schedule Instagram posts ahead, so it would publish at post time from a scheduled job).

## Adding or editing a post

Copy an entry in `posts.json`, give it a unique `id`, and keep `{link}` in the copy where the tracked URL goes.
Give it a `poster` spec (copy one with the same layout; `*text*` in `headline` is the highlighted phrase, `\n` a line break). Images must be in `public/`. Icons are [Lucide](https://lucide.dev/icons) names. Run `npm run social:check`.

## Lead attribution on the site

`src/utils/attribution.ts` remembers the UTM parameters a visitor arrived with (per tab session). The contact form adds a
`Campaign: linkedin / eldermin-connected-2027 / w2-leaders` line to the WhatsApp enquiry, so sales can see which post
brought the lead. Storing it in the CRM needs the `/api/v1/leads` backend to accept UTM fields.
