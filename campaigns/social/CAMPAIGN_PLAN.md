# Eldermin social campaign: "Every part of your school. Better connected."

**Campaign key:** `eldermin-connected-2027` · **Window:** Wed 9 Dec 2026 – Mon 1 Feb 2027 (8 weeks; moved forward from 4 Jan on 8 Dec) · **Timezone:** PKT

## Why this window

Most Pakistani private schools start the academic year in April. December–January is when owners and principals
plan the new year, run admissions and evaluate systems, so the campaign builds awareness before those decisions and
ends on pricing, onboarding and a demo call to action in late January.

## Objective and measures

| Goal | Measure | Where it's tracked |
|---|---|---|
| Qualified demo enquiries | Contact-form / WhatsApp enquiries with a `Campaign:` line | WhatsApp sales inbox, `/api/v1/leads` |
| Onboarding wizard starts | Visits to `/wizard` with `utm_campaign=eldermin-connected-2027` | Site analytics |
| Reach with decision-makers | LinkedIn impressions and followers among owners/principals | LinkedIn page analytics |
| Engagement from families | Shares of the parent posts (week 7) | Facebook / Instagram insights |

Set numeric targets once the first two weeks give a baseline; there's no history to base them on yet.

## Audiences

1. **School owners, directors and principals** (decision-makers). LinkedIn and Facebook. Care about visibility, fee
   collection, admissions and accountability.
2. **Administrators and accounts teams** (influencers and daily users). Facebook and WhatsApp. Care about less re-typing
   and faster reports.
3. **Teachers** (champions). Instagram and Facebook. Care about less paperwork.
4. **Parents** (demand from below). Facebook, Instagram and WhatsApp. Ask their school for a better app.
5. **Islamic schools** (a distinctive niche): Tarbiyah, Hifz, Nazrah and Salah tools that generic ERPs don't have.

## Message pillars

| Pillar | Role | Example posts |
|---|---|---|
| `brand` | The promise: one connected school | w1-launch, w5-appreciation |
| `product` | Show a real module screen | w2-leaders, w4-fees, w6-tarbiyah |
| `insight` | Useful checklists and guides, worth saving and sharing | w1-signs, w3-datacheck, w8-erpquestions |
| `values` | Whole-child and Tarbiyah differentiation | w6-wholechild, w6-tarbiyah |
| `people` | Built by educators: founder story | w1-founder |
| `offer` | Pricing, onboarding, demo | w8-pricing, w8-demo |

## 8-week arc

| Week | Dates | Theme | Main call to action |
|---|---|---|---|
| 1 | 9–14 Dec | Launch: connected school, 17 modules, founder | Explore the platform |
| 2 | 16–21 Dec | School leaders: dashboard, data intelligence, governance | Product page |
| 3 | 23–28 Dec | Admissions season: admission life cycle, student profile | Admissions module |
| 4 | 30 Dec–4 Jan | Finance: fees, procurement, HR | Finance modules |
| 5 | 6–11 Jan | Teachers: Teacher app, timetable, syllabus coverage | Product page |
| 6 | 13–18 Jan | Whole child: Tarbiyah, Hifz, Nazrah, assessment | Student modules |
| 7 | 20–25 Jan | Parents: Parent app, PTMs, "share with your principal" | Product / home |
| 8 | 27 Jan–1 Feb | Decision: ERP checklist, pricing, onboarding, demo | Book a demo |

Posts go out Wed, Thu, Sat and Mon (no Friday posts). Problem posts come first in the week, with the solution post the next day
(week 2 leaders, week 4 fees, week 7 parents: Wed then Thu). Default times (PKT, editable in `config.json`):
WhatsApp 09:00, LinkedIn 10:00, Facebook 19:30, Instagram 20:00.

## Content rules followed

- Visual style: bright 1080×1350 posters approved on 8 Dec 2026 (see `mockups/`). No people in the artwork; the founder post
  uses his own portrait. Numbers on floating cards are sample data and every such post says so.
- Every claim comes from the live site copy or a feature that exists in the Teacher or Parent app. No invented
  customer numbers, testimonials or results. Screens are real product screenshots from `public/screenshots`.
- Prices match `src/data/pricing.ts`. If pricing changes, update `w8-pricing` before it publishes.
- British spelling, matching the site.
- Add a customer quote or case-study post only after the school has approved it in writing.

## Before launch: owner checklist

- [ ] Confirm the Facebook, Instagram, LinkedIn and WhatsApp Channel accounts and who has publishing access.
- [ ] Review and approve the copy in `dist/preview.html` (week by week is fine).
- [ ] Confirm the founder is happy with `w1-founder` and the photo.
- [ ] Confirm the Parent app can be named publicly (weeks 6–7 refer to it).
- [ ] Deploy the images (`npm run social:publish-images`, commit `public/social/`, merge) so image URLs in the CSVs resolve.
- [ ] Import the Buffer CSVs (or schedule by hand in Meta Business Suite / LinkedIn) and set the Instagram bio link.
- [ ] Ask the backend team to store UTM fields on `/api/v1/leads` (today they're only added to the WhatsApp message).
- [ ] Weekly: check the `Campaign:` lines in WhatsApp enquiries and the post insights; move budget to what works.
