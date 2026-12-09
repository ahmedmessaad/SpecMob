import Link from 'next/link'
import { categoryAnswer, categoryQuestion, categoryRankingNote } from '@/lib/categoryCopy'
import { ROUTES } from '@/lib/config'
import type { CategoryDetail } from '@/lib/types'

// Server-rendered quick answer for the ranking's question ("Which phone has the best camera?").
// Uses the classes already defined by CategoryPageClient, so it adds no CSS of its own.
export default function CategoryAnswers({ data, year }: { data: CategoryDetail; year: number }) {
  const question = categoryQuestion(data, year)
  const answer = categoryAnswer(data, year)
  if (!question || !answer) return null

  return (
    <section aria-label="Quick answer and ranking method" className="cp-section">
      <h2 className="cp-h2">{question}</h2>
      <p className="cp-method-text">{answer}</p>
      <p className="cp-note">
        {categoryRankingNote(data)}{' '}
        <Link href={ROUTES.methodology} className="cp-link">Read the full method</Link>.
      </p>
    </section>
  )
}
