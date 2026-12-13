import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import CtaBand from '../components/CtaBand'
import { plans } from '../data/pricing'
import type { LandingPage } from '../data/landing'

/** "Starter PKR 180,000 a year (up to 300 students), ..." — straight from the Pricing page data. */
export function pricingSummary(): string {
  const priced = plans.filter((p) => /^\d[\d,]*$/.test(p.annual))
  const named = priced.map((p) => `${p.name} is PKR ${p.annual} a year (${p.features[0].toLowerCase()})`).join('; ')
  const custom = plans.find((p) => !/^\d/.test(p.annual))
  return `${named}, billed annually.${custom ? ` ${custom.name} is priced by proposal for school networks.` : ''} Compare what each plan includes on the pricing page.`
}

/** A search landing page (data in src/data/landing.ts): hero, sections, FAQ, a short Urdu summary and a demo CTA. */
export default function Landing({ page }: { page: LandingPage }) {
  const faq = page.faq.map((f) => ({ ...f, a: f.a === '__PRICING__' ? pricingSummary() : f.a }))
  return (
    <div>
      <PageHero crumb={page.crumb} eyebrow={page.eyebrow} title={page.h1} lead={page.lead} />

      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {page.sections.map((s) => (
            <div key={s.h}>
              <h2 className="text-2xl font-display font-bold text-navy-deep mb-3 tracking-tight">{s.h}</h2>
              {s.p && <p className="text-ink leading-relaxed">{s.p}</p>}
              {s.ul && (
                <ul className="space-y-2.5 mt-3">
                  {s.ul.map((li) => (
                    <li key={li} className="flex items-start gap-2.5 text-ink leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold mt-2.5 shrink-0" /> {li}
                    </li>
                  ))}
                </ul>
              )}
              {s.ol && (
                <ol className="space-y-4 mt-4">
                  {s.ol.map((step, i) => (
                    <li key={step.t} className="flex items-start gap-4">
                      <span className="w-8 h-8 rounded-full bg-sky text-navy font-display font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                      <div>
                        <h3 className="font-display font-semibold text-navy-deep">{step.t}</h3>
                        <p className="text-ink leading-relaxed">{step.d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {s.links && (
                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4">
                  {s.links.map((l) => (
                    <Link key={l.to} to={l.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark transition-colors">
                      {l.label} <ArrowRight size={14} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div>
            <h2 className="text-2xl font-display font-bold text-navy-deep mb-4 tracking-tight">Questions schools ask</h2>
            <dl className="divide-y divide-line border-y border-line">
              {faq.map((f) => (
                <div key={f.q} className="py-4">
                  <dt className="font-display font-semibold text-navy-deep">{f.q}</dt>
                  <dd className="text-ink leading-relaxed mt-1.5">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div lang="ur" dir="rtl" className="bg-paper rounded-xl p-6 border border-line">
            <h2 className="text-xl font-bold text-navy-deep mb-3">{page.urdu.h}</h2>
            <div className="space-y-2 text-ink text-lg leading-loose">
              {page.urdu.p.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>

          <nav aria-label="Related pages" className="flex flex-wrap gap-3">
            {page.related.map((r) => (
              <Link key={r.to} to={r.to} className="text-sm font-semibold text-navy border border-line rounded-lg px-4 py-2 hover:border-gold hover:text-gold-dark transition-colors">
                {r.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <CtaBand />
    </div>
  )
}
