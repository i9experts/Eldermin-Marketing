import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import FaqAccordion from '../components/FaqAccordion'
import CtaBand from '../components/CtaBand'
import { Icon } from '../components/icons'
import { articles } from '../data/articles'
import { articlePath } from '../seo/meta'

export default function Resources() {
  return (
    <div>
      <PageHero
        crumb="Resources"
        eyebrow="Resources"
        title={<>Useful thinking.<br />Practical next steps.</>}
        lead="Start with clear questions, prepare your team and explore what a connected school can look like."
      />

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            {articles.map(a => (
              <div key={a.slug} className="border border-line rounded-xl p-6 flex flex-col">
                <div className="w-12 h-12 rounded-xl bg-sky flex items-center justify-center mb-5 rotate-3">
                  <Icon name={a.icon} size={22} className="text-navy -rotate-3" strokeWidth={1.75} />
                </div>
                <span className="font-mono text-[10px] text-gold-dark uppercase tracking-widest">{a.type}</span>
                <h2 className="font-display font-semibold text-navy-deep mt-1.5 mb-2 leading-snug">
                  <Link to={articlePath(a.slug)} className="hover:text-gold-dark transition-colors">{a.title}</Link>
                </h2>
                <p className="text-muted text-sm leading-relaxed mb-5 flex-1">{a.desc}</p>
                <Link to={articlePath(a.slug)} className="text-sm font-semibold text-navy hover:text-gold-dark transition-colors text-left">
                  Read the guide →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqAccordion />
      <CtaBand />

    </div>
  )
}
