import { articles } from '../data/articles'
import { plans, pkr, perYear, TERMS_PER_YEAR, ANNUAL_DISCOUNT_LABEL } from '../data/pricing'
import { offices } from '../data/team'
import { landingPages } from '../data/landing'
import { MODULE_COUNT } from '../data/modules'

/**
 * Everything search engines and link previews read about each page, in one place. Used twice:
 * by <Seo/> in the browser (updates <head> on every navigation) and by scripts/prerender.mjs at
 * build time (writes the same tags into each page's static HTML), so the two can never disagree.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://eldermin.com').replace(/\/+$/, '')
export const OG_IMAGE = `${SITE_URL}/og-image.png`

export interface PageMeta {
  title: string
  description: string
  /** Path the page is canonically served at; omitted for pages that must not be indexed. */
  path?: string
  noindex?: boolean
  jsonLd?: object[]
}

const SALES_EMAIL = 'sales@eldermin.com'
const SALES_PHONE = '+92-300-2517280'

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'Eldermin',
  url: SITE_URL,
  logo: `${SITE_URL}/favicon-512.png`,
  email: SALES_EMAIL,
  contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', email: SALES_EMAIL, telephone: SALES_PHONE, areaServed: 'PK' }],
  address: offices
    .filter((o) => o.lines.some((l) => /Pakistan/.test(l)))
    .map((o) => ({ '@type': 'PostalAddress', streetAddress: o.lines.join(' ').replace(/,\s*$/, ''), addressLocality: o.city, addressCountry: 'PK' })),
}

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Eldermin',
  url: SITE_URL,
  publisher: { '@id': `${SITE_URL}/#organization` },
}

/** Offers come straight from the Pricing page's data, so structured data always matches the visible prices. */
const pricedPlans = plans.filter((p): p is typeof p & { perTerm: number } => p.perTerm !== null)
const software = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Eldermin',
  applicationCategory: 'BusinessApplication',
  applicationSubCategory: 'School management software',
  operatingSystem: 'Web',
  url: SITE_URL,
  description:
    'School management software that connects admissions, fee collection, attendance, academics, assessments, HR and parent communication in one platform.',
  publisher: { '@id': `${SITE_URL}/#organization` },
  offers: pricedPlans.flatMap((p) => [
    {
      '@type': 'Offer',
      name: `${p.name} plan, per term`,
      price: String(p.perTerm),
      priceCurrency: 'PKR',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: String(p.perTerm), priceCurrency: 'PKR', unitText: 'per term' },
      description: `${p.tagline}. Billed per term, ${TERMS_PER_YEAR} terms a year.`,
      url: `${SITE_URL}/pricing`,
    },
    {
      '@type': 'Offer',
      name: `${p.name} plan, per year`,
      price: String(perYear(p)),
      priceCurrency: 'PKR',
      priceSpecification: { '@type': 'UnitPriceSpecification', price: String(perYear(p)), priceCurrency: 'PKR', unitText: 'per year' },
      description: `${p.tagline}. The whole year paid upfront, ${ANNUAL_DISCOUNT_LABEL} off ${TERMS_PER_YEAR} terms.`,
      url: `${SITE_URL}/pricing`,
    },
  ]),
}

function breadcrumb(name: string, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Eldermin', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
    ],
  }
}

const priceSummary = pricedPlans.map((p) => `${p.name} PKR ${pkr(p.perTerm)} per term (${p.features[0].toLowerCase()})`).join(', ')

const STATIC: Record<string, PageMeta> = {
  '/': {
    title: 'Eldermin — School ERP for Admissions, Fees, Academics & Parents',
    description:
      'One school management system for admissions, fee collection, attendance, academics, HR and parent communication. Explore the platform and book a school demo.',
    path: '/',
    jsonLd: [organization, website, software],
  },
  '/product': {
    title: 'School ERP Platform: How Eldermin Works | Eldermin',
    description:
      'See how Eldermin connects leaders, teachers, accountants and parents with shared records — from admission and fees to lesson planning, assessment and student development.',
    path: '/product',
    jsonLd: [software],
  },
  '/modules': {
    title: 'School ERP Modules: Admissions, Fees, HR & Academics | Eldermin',
    description:
      `Explore ${MODULE_COUNT} school management modules: admissions, students, fee collection and finance, HR and payroll, academics, assessments, early years, behaviour and analytics. Availability depends on your plan.`,
    path: '/modules',
  },
  '/pricing': {
    title: 'School Management Software Pricing in PKR | Eldermin',
    description: `Eldermin plans for schools: ${priceSummary}. Save ${ANNUAL_DISCOUNT_LABEL} by paying for the year upfront. Enterprise for school networks.`,
    path: '/pricing',
    jsonLd: [software],
  },
  '/resources': {
    title: 'Guides for School Owners and Principals | Eldermin',
    description:
      'Practical guides for school owners and principals: choosing a school ERP, moving from Excel and registers, cutting fee defaulters, preparing your team and bringing character into the student record.',
    path: '/resources',
  },
  '/about': {
    title: 'About Eldermin — School Software Born Inside a School',
    description:
      'Eldermin was born inside a school, to connect running a school with the responsibility of developing its learners. Meet the team behind it and our offices in Karachi and Faisalabad.',
    path: '/about',
    jsonLd: [organization],
  },
  '/contact': {
    title: 'Book a School Management Software Demo | Eldermin',
    description:
      'Tell us what you want to improve at your school and arrange a demonstration of Eldermin with our team in Karachi or Faisalabad, by WhatsApp, phone or email.',
    path: '/contact',
  },
  '/legal': {
    title: 'Privacy Policy | Eldermin',
    description: 'How Eldermin collects, uses and protects information.',
    path: '/legal',
  },
  '/school-management-software-pakistan': {
    title: 'School Management Software in Pakistan | Eldermin',
    description: `School management software for schools in Pakistan: admissions, fee challans and collection, attendance, results, HR and a parent portal in one system.${
      pricedPlans[0] ? ` Plans from PKR ${pkr(pricedPlans[0].perTerm)} per term.` : ''
    }`,
    path: '/school-management-software-pakistan',
    jsonLd: [software, breadcrumb('School management software', '/school-management-software-pakistan')],
  },
  '/school-fee-management-software': {
    title: 'School Fee Management Software: Challans & Defaulters | Eldermin',
    description:
      'Set up fee heads, generate fee challans in bulk, record payments with receipts and follow up defaulters with reminders and instalment plans. Class-wise fee reports for owners.',
    path: '/school-fee-management-software',
    jsonLd: [breadcrumb('School fee management software', '/school-fee-management-software')],
  },
  '/islamic-school-management-software': {
    title: 'Islamic School Software: Qaida, Nazra & Tarbiyah | Eldermin',
    description:
      'School management software for Islamic schools: Noorani Qaida and Nazra progress with Sabaq, Sabqi and Manzil, Tarbiyah assessments, Islamic funds and Hijri dates, alongside fees and academics.',
    path: '/islamic-school-management-software',
    jsonLd: [breadcrumb('Islamic school management software', '/islamic-school-management-software')],
  },
  '/school-management-system-karachi': {
    title: 'School Management System in Karachi | Eldermin',
    description:
      'School management system from a Karachi team in Gulberg Town: multi-campus networks, Matric and Cambridge streams with AKU-EB and board grading scales, fee challans and a parent portal.',
    path: '/school-management-system-karachi',
    jsonLd: [breadcrumb('School management system in Karachi', '/school-management-system-karachi')],
  },
  '/preschool-montessori-software': {
    title: 'Pre-school & Montessori Software for Early Years | Eldermin',
    description:
      'Early years software for pre-schools and Montessori classes: observations and learning stories, Montessori materials and work records, daily care records, weekly plans and SNC ECE worksheets.',
    path: '/preschool-montessori-software',
    jsonLd: [breadcrumb('Pre-school and Montessori software', '/preschool-montessori-software')],
  },
  '/wizard': {
    title: 'Get Started with Eldermin',
    description: 'Tell us about your school to start with Eldermin.',
    noindex: true,
  },
  '/thank-you': {
    title: 'Thank You | Eldermin',
    description: 'We have received your details.',
    noindex: true,
  },
}

export const NOT_FOUND_META: PageMeta = {
  title: 'Page Not Found | Eldermin',
  description: "That page doesn't exist, or the link may be out of date.",
  noindex: true,
}

export function articlePath(slug: string) {
  return `/resources/${slug}`
}

export function pageMeta(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (STATIC[path]) return STATIC[path]
  const m = path.match(/^\/resources\/([^/]+)$/)
  const article = m && articles.find((a) => a.slug === m[1])
  if (article) {
    return {
      title: `${article.title} | Eldermin`,
      description: article.desc,
      path: articlePath(article.slug),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.desc,
          articleSection: article.type,
          mainEntityOfPage: `${SITE_URL}${articlePath(article.slug)}`,
          image: OG_IMAGE,
          author: { '@id': `${SITE_URL}/#organization` },
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Resources', item: `${SITE_URL}/resources` },
            { '@type': 'ListItem', position: 2, name: article.title, item: `${SITE_URL}${articlePath(article.slug)}` },
          ],
        },
      ],
    }
  }
  return NOT_FOUND_META
}

/** Every page that should be prerendered and listed in the sitemap. */
export function indexablePaths(): string[] {
  return [...Object.entries(STATIC).filter(([, m]) => !m.noindex).map(([p]) => p), ...articles.map((a) => articlePath(a.slug))]
}

// Every landing page in src/data/landing.ts must have its own entry above (title and description written
// for search); fail loudly at build time rather than ship one with the Not Found title.
for (const p of landingPages) {
  if (!STATIC[p.path]) throw new Error(`src/seo/meta.ts: no meta for landing page ${p.path}`)
}
