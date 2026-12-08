/**
 * Campaign attribution: remembers the UTM parameters a visitor arrived with
 * (first touch, for this browser tab session) so enquiries can be traced back
 * to the social post or ad that brought them.
 */
const KEY = 'eldermin_attribution'
const FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const

export type Attribution = Partial<Record<(typeof FIELDS)[number], string>>

export function captureAttribution(search: string = window.location.search): void {
  try {
    if (sessionStorage.getItem(KEY)) return
    const params = new URLSearchParams(search)
    const found: Attribution = {}
    for (const f of FIELDS) {
      const v = params.get(f)
      if (v) found[f] = v.slice(0, 100)
    }
    if (Object.keys(found).length) sessionStorage.setItem(KEY, JSON.stringify(found))
  } catch {
    // Storage blocked (private mode etc.): attribution is best-effort.
  }
}

export function getAttribution(): Attribution {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '{}') as Attribution
  } catch {
    return {}
  }
}

/** Short human-readable label, e.g. "linkedin / eldermin-connected-2027 / w2-leaders". */
export function attributionLabel(a: Attribution = getAttribution()): string {
  return [a.utm_source, a.utm_campaign, a.utm_content].filter(Boolean).join(' / ')
}
