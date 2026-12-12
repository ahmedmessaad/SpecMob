'use client'

import { useEffect, useRef, useState } from 'react'
import { c, f, r } from '@/lib/tokens'
import { DIAL_MAX, DIAL_MIN, clampDial, dialRatioFromValue, dialValueFromRatio, stepDial } from '@/lib/priceTiers'

// Rolls the displayed number toward the target ~22% of the remaining distance per frame,
// so $1 steps and fast drags both feel smooth. Reduced-motion users get the value directly.
function useAnimatedNumber(target: number): number {
  const [shown, setShown] = useState(target)
  const current = useRef(target)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setShown(target)
      return
    }
    let raf = 0
    const tick = () => {
      const diff = target - current.current
      if (Math.abs(diff) < 0.5) {
        current.current = target
        setShown(target)
        return
      }
      current.current += diff * 0.22
      setShown(current.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])

  return Math.round(shown)
}

function AmountInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value))
  const focused = useRef(false)

  useEffect(() => {
    if (!focused.current) setText(String(value))
  }, [value])

  const commit = () => {
    const n = parseInt(text, 10)
    if (Number.isNaN(n)) { setText(String(value)); return }
    const next = clampDial(n)
    setText(String(next))
    if (next !== value) onChange(next)
  }

  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginTop: 6, fontSize: 13, color: c.text3 }}>
      Or type an amount
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '6px 12px', border: `1.5px solid ${c.border}`, borderRadius: r.md, background: c.surface }}>
        <span style={{ color: c.text3, fontWeight: 500 }}>$</span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label="Budget amount in US dollars"
          value={text}
          onFocus={e => { focused.current = true; e.currentTarget.select() }}
          onChange={e => setText(e.target.value.replace(/\D/g, '').slice(0, 5))}
          onBlur={() => { focused.current = false; commit() }}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); commit(); e.currentTarget.blur() }
            if (e.key === 'Escape') { setText(String(value)); e.currentTarget.blur() }
          }}
          style={{ width: 64, border: 'none', outline: 'none', background: 'transparent', fontSize: 15, fontWeight: 600, color: c.text1, fontVariantNumeric: 'tabular-nums' }}
        />
      </span>
      <span style={{ fontSize: 11.5 }}>{DIAL_MIN} to {DIAL_MAX} ({DIAL_MAX} = no limit)</span>
    </label>
  )
}

export default function BudgetDial({ value, onChange, big = false, disabled = false, showInput = false }: { value: number; onChange: (v: number) => void; big?: boolean; disabled?: boolean; showInput?: boolean }) {
  const track = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const pct = dialRatioFromValue(value) * 100
  const uncapped = value >= DIAL_MAX
  const shownValue = useAnimatedNumber(value)

  const fromX = (x: number) => {
    const el = track.current
    if (!el || disabled) return
    const r = el.getBoundingClientRect()
    onChange(dialValueFromRatio((x - r.left) / r.width))
  }

  return (
    <div style={{ opacity: disabled ? 0.35 : 1, pointerEvents: disabled ? 'none' : 'auto', transition: 'opacity 0.15s' }} aria-disabled={disabled}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, fontVariantNumeric: 'tabular-nums', userSelect: 'none' }}>
        {!uncapped && <span style={{ fontSize: 16, color: c.text2, fontWeight: 600 }}>Up to</span>}
        <span style={{ fontFamily: f.serif, fontWeight: 800, fontSize: big ? 'clamp(56px,9.5vw,104px)' : 'clamp(44px,7vw,64px)', lineHeight: 1, letterSpacing: '-0.04em', color: c.text1 }}>
          <span style={{ fontSize: '0.42em', fontFamily: 'var(--font-sans)', fontWeight: 700, color: c.text2, marginRight: 4 }}>$</span>
          {uncapped ? '2,000' : shownValue.toLocaleString('en-US')}
          {uncapped && (
            <span aria-hidden="true" style={{ WebkitTextStroke: '0.045em currentColor', paintOrder: 'stroke fill' }}>+</span>
          )}
        </span>
      </div>

      <div
        ref={track}
        className="bd-slider"
        style={big ? { maxWidth: 'none' } : undefined}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label="Budget"
        aria-disabled={disabled}
        aria-valuemin={DIAL_MIN}
        aria-valuemax={DIAL_MAX}
        aria-valuenow={value}
        aria-valuetext={uncapped ? '$2,000 and above' : `Up to $${value}`}
        onPointerDown={e => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; fromX(e.clientX) }}
        onPointerMove={e => { if (dragging.current) fromX(e.clientX) }}
        onPointerUp={() => { dragging.current = false }}
        onPointerCancel={() => { dragging.current = false }}
        onKeyDown={e => {
          if (disabled) return
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(stepDial(value, 1, e.shiftKey ? 10 : 1)) }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(stepDial(value, -1, e.shiftKey ? 10 : 1)) }
        }}
      >
        <div className="bd-rail"><div className="bd-fill" style={{ width: `${pct}%` }} /></div>
        <div className="bd-thumb" style={{ left: `${pct}%` }} />
        <span className="bd-min">$100</span>
        <span className="bd-max">$2,000+</span>
      </div>
      {showInput && <AmountInput value={value} onChange={onChange} />}
      <style>{`
        .bd-slider{position:relative;height:60px;margin-top:14px;touch-action:none;cursor:pointer;max-width:560px}
        .bd-rail{position:absolute;left:0;right:0;top:19px;height:12px;border-radius:6px;background:rgba(18,18,18,.16);overflow:hidden}
        .bd-fill{height:100%;background:var(--text-1)}
        .bd-thumb{position:absolute;top:25px;width:36px;height:36px;box-sizing:border-box;border-radius:50%;background:var(--surface);border:5px solid var(--text-1);transform:translate(-50%,-50%);box-shadow:0 2px 8px rgba(18,18,18,.28)}
        .bd-min,.bd-max{position:absolute;top:46px;font-size:12px;font-weight:600;color:var(--text-2)}
        .bd-max{right:0}
      `}</style>
    </div>
  )
}