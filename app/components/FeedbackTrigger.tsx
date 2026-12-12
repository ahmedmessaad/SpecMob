'use client'

import { feedbackStore } from '@/lib/feedback-store'
import { c, r, f } from '@/lib/tokens'

export default function FeedbackTrigger({
  variant = 'nav',
}: {
  variant?: 'nav' | 'footer'
}) {
  if (variant === 'footer') {
    return (
      <button
        onClick={() => feedbackStore.open()}
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 15.5,
          fontWeight: 600,
          letterSpacing: '-0.01em',
          color: '#fff',
          background: 'transparent',
          border: '2px solid #fff',
          borderRadius: r.full,
          height: 40,
          padding: '0 20px',
          cursor: 'pointer',
          transition: 'background-color 0.15s, color 0.15s',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.background = '#fff'
          ;(e.currentTarget as HTMLElement).style.color = 'var(--primary)'
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.background = 'transparent'
          ;(e.currentTarget as HTMLElement).style.color = '#fff'
        }}
      >
        Send feedback
      </button>
    )
  }

  // Nav variant: reads as a normal nav item, same visual weight as your
  // other links — deliberately not a button, not an icon-only bubble.
  return (
    <button
      onClick={() => feedbackStore.open()}
      style={{
        fontFamily: 'var(--font-serif)',
        fontSize: 15.5,
        fontWeight: 600,
        color: c.text2,
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        transition: 'color 0.15s',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = c.text1 }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = c.text2 }}
    >
      Feedback
    </button>
  )
}
