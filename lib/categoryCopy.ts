import type { CategoryDetail, CategoryPhone } from './types'

interface CategoryCopy {
  lead: string
  topic: string
  basis: string
  head: string
  qualifier?: string
}

const COPY: Record<string, CategoryCopy> = {
  'camera-phones': {
    lead: 'Best camera phones',
    topic: 'best camera phone',
    basis: 'camera hardware',
    head: 'Best Camera Phones {y}: Top {n} by Camera Specs',
  },
  'battery-life': {
    lead: 'Best battery life phones',
    topic: 'phone with the longest battery life',
    basis: 'estimated screen-on hours',
    head: 'Best Battery Life Phones {y}: Top {n} Ranked',
    qualifier: 'Hours are estimates from battery capacity and display size, not lab tests.',
  },
  'gaming-phones': {
    lead: 'Best gaming phones',
    topic: 'best gaming phone',
    basis: 'gaming performance',
    head: 'Best Gaming Phones {y}: Top {n} by Performance',
  },
  'fast-charging': {
    lead: 'Fastest charging phones',
    topic: 'fastest-charging phone',
    basis: 'estimated charging speed',
    head: 'Fastest Charging Phones {y}: Ranked by Speed',
    qualifier: 'Wired charging of 45W or more.',
  },
  lightweight: {
    lead: 'Lightest smartphones',
    topic: 'lightest smartphone',
    basis: 'weight',
    head: 'Lightest Smartphones {y}: Ranked by Weight',
    qualifier: 'Modern phones with 5.5in+ screens.',
  },
  'compact-phones': {
    lead: 'Best compact phones',
    topic: 'best compact phone',
    basis: 'size and quality',
    head: 'Best Compact Phones {y}: Top {n} Ranked',
    qualifier: 'Screens from 5.0 to 6.3in.',
  },
  foldables: {
    lead: 'Best foldable phones',
    topic: 'best foldable phone',
    basis: 'overall score',
    head: 'Best Foldable Phones {y}: Top {n} Ranked',
  },
  'water-resistant': {
    lead: 'Best water-resistant phones',
    topic: 'best water-resistant phone',
    basis: 'overall score',
    head: 'Best Water-Resistant Phones {y}: Top {n}',
    qualifier: 'IP67 or better.',
  },
  'under-300': {
    lead: 'Best phones under $300',
    topic: 'best phone under $300',
    basis: 'performance, battery, display and build',
    head: 'Best Phones Under $300 ({y}): Top {n} Ranked',
  },
  'under-500': {
    lead: 'Best phones under $500',
    topic: 'best phone under $500',
    basis: 'performance, battery, display and build',
    head: 'Best Phones Under $500 ({y}): Top {n} Ranked',
  },
  'under-700': {
    lead: 'Best phones under $700',
    topic: 'best phone under $700',
    basis: 'performance, battery, display and build',
    head: 'Best Phones Under $700 ({y}): Top {n} Ranked',
  },
}

const TITLE_BUDGET = 50
const DESCRIPTION_BUDGET = 158
const TOP_N = 10

const firstFit = (candidates: string[], budget: number): string =>
  candidates.find(c => c.length <= budget) ?? candidates[candidates.length - 1]

const copyFor = (data: CategoryDetail): CategoryCopy =>
  COPY[data.slug] ?? { lead: data.title, topic: '', basis: 'our scoring', head: `${data.title} {y}` }

const labelled = (p: CategoryPhone): string =>
  p.metric ? `${p.display_name} (${p.metric})` : p.display_name

export function categoryHeading(data: CategoryDetail, year: number): string {
  return data.slug.startsWith('under-') ? `${data.title} (${year})` : `${data.title} ${year}`
}

export function categoryTitle(data: CategoryDetail, year: number): string {
  const head = copyFor(data).head.replace('{y}', String(year)).replace('{n}', String(TOP_N))
  if (head.length <= TITLE_BUDGET) return head
  return firstFit([`${data.title} (${year}): Top ${TOP_N} Ranked`, `${data.title} (${year})`], TITLE_BUDGET)
}

export function categoryLede(data: CategoryDetail): string {
  const top = data.phones.slice(0, 3)
  if (!top.length) return ''
  const { topic, basis, qualifier } = copyFor(data)
  const [first, second, third] = top
  const head = topic
    ? `${labelled(first)} is the ${topic} right now`
    : `${labelled(first)} is #1 in our ${data.title} ranking`
  const tail = third
    ? `, followed by ${labelled(second)} and ${labelled(third)}`
    : second ? `, followed by ${labelled(second)}` : ''
  return `${head}${tail}. The top ${TOP_N} are ranked on ${basis}.${qualifier ? ` ${qualifier}` : ''}`
}

export function categoryDescription(data: CategoryDetail, year: number): string {
  const top = data.phones.slice(0, 3)
  const { topic, basis } = copyFor(data)
  if (!top.length) return `${data.title}: ranked on specifications, never on sponsors.`

  // The sentence opens with the number one phone, the way the pages that rank for these
  // queries do, then names the runners-up. The unit (for example "159 g") rides on the
  // first phone only and is the first thing dropped when the text is too long.
  const [first, second, third] = top
  const claim = (name: string) =>
    topic ? `${name} is the ${topic} in ${year}` : `${name} leads our ${data.title} ranking for ${year}`
  const ahead = third
    ? `, ahead of ${second.display_name} and ${third.display_name}`
    : second ? `, ahead of ${second.display_name}` : ''

  return firstFit(
    [
      `${claim(labelled(first))}${ahead}. Top ${TOP_N} ranked on ${basis}, never on sponsors.`,
      `${claim(labelled(first))}${ahead}. Top ${TOP_N} ranked on ${basis}.`,
      `${claim(first.display_name)}${ahead}. See the top ${TOP_N} ranked.`,
      `${claim(first.display_name)}. See the top ${TOP_N} ranked.`,
    ],
    DESCRIPTION_BUDGET,
  )
}

const QUESTIONS: Record<string, string> = {
  'battery-life': 'Which phone has the longest battery life in {y}?',
  'water-resistant': 'Which phones have the best water and dust resistance?',
  'camera-phones': 'Which phone has the best camera in {y}?',
}

export function categoryQuestion(data: CategoryDetail, year: number): string | null {
  const custom = QUESTIONS[data.slug]
  if (custom) return custom.replace('{y}', String(year))
  const { topic } = copyFor(data)
  return topic ? `What is the ${topic} in ${year}?` : null
}

export function categoryAnswer(data: CategoryDetail, year: number): string | null {
  const [first, second, third] = data.phones
  if (!first) return null
  const { topic } = copyFor(data)
  const head = topic ? `${labelled(first)} is the ${topic} in ${year}` : `${labelled(first)} is #1 in our ${data.title} ranking for ${year}`
  const tail = third
    ? `, followed by ${labelled(second)} and ${labelled(third)}`
    : second ? `, followed by ${labelled(second)}` : ''
  return `${head}${tail}.`
}

export function categoryRankingNote(data: CategoryDetail): string {
  const { basis, qualifier } = copyFor(data)
  return `The top ${TOP_N} are ranked on ${basis}.${qualifier ? ` ${qualifier}` : ''} Only phones released in the current or previous calendar year, or upcoming, are eligible. Regional editions are excluded, no brand appears more than twice, and affiliate links never change a position.`
}
