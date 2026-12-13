import { MODULE_COUNT } from './modules'

/** Plans are billed per term, three terms a year. */
export const TERMS_PER_YEAR = 3

export interface PricingPlan {
  name: string
  tagline: string
  /** Price per term in PKR; null for plans priced by proposal. */
  perTerm: number | null
  features: string[]
  cta: string
  featured?: boolean
}

/** "65,000" — fixed grouping, so server-rendered and browser-rendered prices always match. */
export const pkr = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
/** Discount for paying the whole year (all TERMS_PER_YEAR terms) upfront. */
export const ANNUAL_DISCOUNT = 0.2
/** "20%" */
export const ANNUAL_DISCOUNT_LABEL = `${Math.round(ANNUAL_DISCOUNT * 100)}%`
/** Three terms at the per-term price, before the annual discount. */
export const yearAtTermPrice = (p: PricingPlan) => (p.perTerm === null ? null : p.perTerm * TERMS_PER_YEAR)
/** The price for a year paid upfront, with the annual discount applied. */
export const perYear = (p: PricingPlan) => {
  const full = yearAtTermPrice(p)
  return full === null ? null : Math.round(full * (1 - ANNUAL_DISCOUNT))
}

export const plans: PricingPlan[] = [
  {
    name: 'Starter', tagline: 'For a focused school team', perTerm: 65000,
    features: ['Up to 300 students', '7 core modules', '2 admin users', 'Parent portal', 'Email support'],
    cta: 'Explore Starter',
  },
  {
    name: 'Growth', tagline: 'For a growing school', perTerm: 155000,
    features: ['Up to 1,200 students', '14 modules', '10 admin users', 'Parent portal', 'Advanced analytics & AI report insights', 'Priority support'],
    cta: 'Explore Growth', featured: true,
  },
  {
    name: 'Enterprise', tagline: 'For a connected school network', perTerm: null,
    features: ['Unlimited students', `All ${MODULE_COUNT} modules`, 'Unlimited admin users', 'Multi-campus dashboard', 'Dedicated support', 'On-site setup assistance'],
    cta: 'Talk to our team',
  },
]

export const comparisonRows: { feature: string; starter: string | boolean; growth: string | boolean; enterprise: string | boolean }[] = [
  { feature: 'Students', starter: 'Up to 300', growth: 'Up to 1,200', enterprise: 'Unlimited' },
  { feature: 'Modules', starter: '7 core modules', growth: '14 modules', enterprise: `All ${MODULE_COUNT} modules` },
  { feature: 'Admin users', starter: '2', growth: '10', enterprise: 'Unlimited' },
  { feature: 'Parent portal', starter: true, growth: true, enterprise: true },
  { feature: 'AI report insights', starter: false, growth: true, enterprise: true },
  { feature: 'Multi-campus dashboard', starter: false, growth: false, enterprise: true },
  { feature: 'Support', starter: 'Email', growth: 'Priority', enterprise: 'Dedicated' },
  { feature: 'On-site setup assistance', starter: false, growth: false, enterprise: true },
]
