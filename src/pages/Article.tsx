import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { articles } from '../data/articles'
import { articlePath } from '../seo/meta'
import CtaBand from '../components/CtaBand'
import NotFound from './NotFound'

/** One Resources guide on its own page (/resources/:slug), so it can be found, linked and shared. */
export default function ArticlePage() {
  const { slug } = useParams()
  const article = articles.find((a) => a.slug === slug)
  if (!article) return <NotFound />
  const others = articles.filter((a) => a.slug !== article.slug)

  return (
    <div>
      <article className="py-16 md:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-sm text-muted mb-6">
            <Link to="/resources" className="inline-flex items-center gap-1.5 hover:text-navy transition-colors">
              <ArrowLeft size={14} /> Resources
            </Link>
          </nav>
          <span className="font-mono text-xs text-gold-dark uppercase tracking-widest">{article.type}</span>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-navy-deep mt-2 mb-4 tracking-tight leading-tight">{article.title}</h1>
          <p className="text-lg text-muted leading-relaxed mb-10">{article.desc}</p>
          <div className="space-y-6">
            {article.body.map((block, i) => (
              <section key={i}>
                {block.h && <h2 className="text-xl font-display font-semibold text-navy-deep mb-2">{block.h}</h2>}
                {block.p && <p className="text-ink leading-relaxed">{block.p}</p>}
                {block.ul && (
                  <ul className="space-y-2 mt-2">
                    {block.ul.map((li) => (
                      <li key={li} className="flex items-start gap-2.5 text-ink">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold mt-2.5 shrink-0" /> {li}
                      </li>
                    ))}
                  </ul>
                )}
                {block.links && (
                  <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3">
                    {block.links.map((l) => (
                      <Link key={l.to} to={l.to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark transition-colors">
                        {l.label} <ArrowRight size={14} />
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
          <Link
            to="/contact?intent=demo"
            className="inline-flex items-center gap-1.5 bg-gold hover:bg-gold-dark text-navy-deep font-display font-semibold px-6 py-3 rounded-lg transition-colors mt-10"
          >
            Discuss your school <ArrowRight size={16} />
          </Link>

          {others.length > 0 && (
            <aside className="mt-16 pt-8 border-t border-line">
              <h2 className="text-sm font-mono text-gold-dark uppercase tracking-widest mb-4">More guides</h2>
              <ul className="space-y-3">
                {others.map((a) => (
                  <li key={a.slug}>
                    <Link to={articlePath(a.slug)} className="font-display font-semibold text-navy hover:text-gold-dark transition-colors">
                      {a.title}
                    </Link>
                    <p className="text-sm text-muted">{a.desc}</p>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </article>
      <CtaBand />
    </div>
  )
}
