import { ROUTES } from './config'
import type { NextStep } from './types'

const OLD_TRADEIN = /^\/trade-in(\/|\?|$)/

/** The API still emits the old trade-in path, with a phone query. Point it at the new page and drop the query. */
export function cleanNextSteps<T extends Pick<NextStep, 'href'>>(steps: T[]): T[] {
  const seen = new Set<string>()
  const out: T[] = []
  for (const step of steps) {
    const href = OLD_TRADEIN.test(step.href) ? ROUTES.tradein : step.href
    if (seen.has(href)) continue
    seen.add(href)
    out.push(href === step.href ? step : { ...step, href })
  }
  return out
}
