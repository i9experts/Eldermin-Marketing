import { useWizard } from '../../context/WizardContext'
import { Check } from 'lucide-react'
import { plans as pricingPlans, pkr, perYear, yearAtTermPrice, ANNUAL_DISCOUNT_LABEL } from '../../data/pricing'

type Billing = 'termly' | 'annual'

// Same plans and prices as the Pricing page (src/data/pricing.ts), with a shorter feature list.
const plans = pricingPlans.map((p) => ({
  name: p.name,
  plan: p,
  features: [p.features[0], p.features[1], p.features[p.features.length - (p.perTerm === null ? 2 : 1)]],
}))

export default function WizardStep5() {
  const { data, updateData, nextStep, prevStep } = useWizard()
  const selected = data.step5.plan
  // "annual" = the whole year paid upfront with the annual discount; anything else is per term.
  const billing: Billing = data.step5.billingCycle === 'annual' ? 'annual' : 'termly'
  const setBilling = (b: Billing) => updateData('step5', { billingCycle: b })
  return (
    <div>
      <span className="font-mono text-xs text-amber-dark uppercase tracking-widest">Step 5</span>
      <h2 className="text-xl font-display font-bold text-navy-deep mb-1 mt-1">Choose your plan</h2>
      <p className="text-gray-500 text-sm mb-4">You can upgrade or downgrade at any time</p>
      <div role="radiogroup" aria-label="Billing" className="inline-flex items-center bg-gray-50 border border-gray-200 rounded-lg p-1 mb-4">
        {([['termly', 'Per term'], ['annual', 'Per year']] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={billing === value}
            onClick={() => setBilling(value)}
            className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-colors ${billing === value ? 'bg-navy text-white' : 'text-gray-500 hover:text-navy'}`}
          >
            {label}
            {value === 'annual' && <span className={billing === 'annual' ? 'text-amber' : 'text-green'}> · save {ANNUAL_DISCOUNT_LABEL}</span>}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500 mb-5">
        {billing === 'annual'
          ? `Pay for the whole year upfront and save ${ANNUAL_DISCOUNT_LABEL} on three terms.`
          : 'Billed each term, three terms a year.'}
      </p>
      <div className="space-y-3">
        {plans.map(plan => (
          <button key={plan.name} onClick={() => updateData('step5', { plan: plan.name })} className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selected === plan.name ? 'border-navy bg-mist' : 'border-gray-200 hover:border-navy/40'}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="font-display font-bold text-navy-deep">{plan.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">{plan.features.join(' · ')}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-right">
                  {plan.plan.perTerm === null ? (
                    <span className="text-sm font-semibold text-amber-dark">Custom pricing</span>
                  ) : billing === 'annual' ? (
                    <>
                      <span className="block text-sm font-semibold text-amber-dark">PKR {pkr(perYear(plan.plan)!)}/year</span>
                      <span className="block text-[11px] text-gray-400 line-through">PKR {pkr(yearAtTermPrice(plan.plan)!)}</span>
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-amber-dark">PKR {pkr(plan.plan.perTerm)}/term</span>
                  )}
                </span>
                {selected === plan.name && <Check size={16} className="text-navy" />}
              </div>
            </div>
          </button>
        ))}
      </div>
      <div className="flex gap-3 mt-6">
        <button onClick={prevStep} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-3 rounded-xl hover:bg-gray-50 transition-colors">← Back</button>
        <button onClick={nextStep} className="flex-1 bg-amber hover:bg-amber-dark text-navy-deep font-display font-semibold py-3 rounded-xl transition-colors">Continue →</button>
      </div>
    </div>
  )
}
