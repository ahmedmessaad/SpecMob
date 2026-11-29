import { z } from '@/lib/tokens'
import { MOBILE_BREAKPOINT } from './navConfig'

/**
 * All navbar CSS in one place. Hover/focus/active states live here instead of
 * onMouseEnter/onMouseLeave handlers, so they cannot get stuck.
 */
export const NAV_CSS = `
@keyframes nbFade { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
@keyframes nbPulse { 0%, 100% { opacity: 1; } 50% { opacity: .5; } }

/* ---------- Shell: flat bar, one heavy ink rule ---------- */
.nb { background: var(--bg); border-bottom: 2px solid var(--primary); }
.nb-row {
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 0 var(--page-px);
  height: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 28px;
}
.nb-search-slot { width: 100%; max-width: 520px; justify-self: center; min-width: 0; }
.nb-right { display: flex; align-items: center; height: 100%; gap: 2px; }
.nb-mobile-actions { display: none; align-items: center; gap: 8px; }
.nb-icon-btn {
  display: flex; align-items: center; justify-content: center;
  width: 42px; height: 42px; padding: 0;
  color: var(--primary); background: transparent; border: 2px solid var(--primary); border-radius: var(--r-full); cursor: pointer;
  transition: background-color .15s, color .15s;
}
.nb-icon-btn:hover { background: var(--primary); color: var(--bg); }

@media (max-width: ${MOBILE_BREAKPOINT}px) {
  .nb-row { display: flex; justify-content: space-between; }
  .nb-search-slot, .nb-right { display: none; }
  .nb-mobile-actions { display: flex; }
}

/* ---------- Focus ---------- */
.nb a:focus-visible, .nb button:focus-visible,
.nb-sheet a:focus-visible, .nb-sheet button:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

/* ---------- Primary links: pills, current page is an outlined pill ---------- */
.nb-trigger {
  position: relative; display: flex; align-items: center; gap: 6px;
  height: 40px; padding: 0 16px;
  font-family: var(--font-serif); font-size: 15.5px; font-weight: 600; letter-spacing: -0.01em; color: var(--text-1);
  background: transparent; border: 0; border-radius: var(--r-full);
  text-decoration: none; cursor: pointer;
  transition: background-color .15s;
}
.nb-trigger:hover, .nb-trigger[aria-expanded="true"] { background: rgba(18,18,18,0.07); }
.nb-trigger[data-current="true"] { box-shadow: inset 0 0 0 2px var(--primary); }
.nb-chev { transition: transform .15s; }
[aria-expanded="true"] > .nb-chev { transform: rotate(180deg); }

.nb-cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 42px; padding: 0 20px; margin-left: 12px;
  font-family: var(--font-serif); font-size: 15.5px; font-weight: 600; letter-spacing: -0.01em;
  color: #fff; background: var(--primary);
  border-radius: var(--r-full); text-decoration: none; white-space: nowrap;
  transition: background-color .15s;
}
.nb-cta:hover { background: var(--primary-hover); }

.nb-badge {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 18px; height: 18px; padding: 0 5px;
  font-family: var(--font-sans); font-size: 11px; font-weight: 700; color: #fff; background: var(--accent); border-radius: 9px;
}

/* ---------- Mega panel (anchored to the nav, not to a button) ---------- */
.nb-panel {
  position: absolute; left: 0; right: 0; top: 100%;
  background: var(--bg); border-bottom: 2px solid var(--primary);
  z-index: ${z.dropdown};
  animation: nbFade .14s ease-out;
}
.nb-panel-inner { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 0; }
.nb-group-title { margin: 0 0 12px 12px; font-family: var(--font-serif); font-size: 19px; font-weight: 700; letter-spacing: -0.02em; color: var(--text-1); }
.nb-panel-foot {
  display: flex; justify-content: space-between; align-items: center;
  margin-top: 24px; padding: 12px 0 16px; border-top: 1px solid var(--border);
}
.nb-foot-link {
  display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px;
  font-size: 14px; font-weight: 500; color: var(--text-2); text-decoration: none; border-radius: var(--r-full);
  transition: background-color .15s;
}
.nb-foot-link:hover { background: rgba(18,18,18,0.07); color: var(--text-1); }
.nb-foot-link--strong { color: var(--text-1); font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.nb-foot-link--strong:hover { color: var(--text-1); }

.nb-item {
  display: flex; align-items: center; gap: 12px; padding: 6px 12px 6px 6px;
  font-size: 15px; font-weight: 500; color: var(--text-1); text-decoration: none;
  border-radius: var(--r-full); transition: background-color .12s;
}
.nb-item:hover, .nb-item:focus-visible { background: rgba(18,18,18,0.07); }
.nb-item[aria-current="page"] { box-shadow: inset 0 0 0 2px var(--primary); font-weight: 600; }
.nb-item--brand { justify-content: space-between; padding: 10px 14px; font-weight: 600; }
.nb-item-icon {
  width: 34px; height: 34px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
  color: var(--primary); background: transparent; border: 1.5px solid var(--primary); border-radius: 50%;
  transition: background-color .12s, color .12s;
}
.nb-item:hover .nb-item-icon, .nb-item:focus-visible .nb-item-icon, .nb-item[aria-current="page"] .nb-item-icon { background: var(--primary); color: var(--bg); }
.nb-count { font-size: 12px; font-weight: 500; color: var(--text-3); font-variant-numeric: tabular-nums; }
.nb-skel { background: rgba(18,18,18,0.07); border-radius: var(--r-full); animation: nbPulse 1.2s ease-in-out infinite; }
.nb-retry {
  margin-left: 6px; padding: 0; font: inherit; font-weight: 700; color: var(--text-1);
  background: none; border: 0; cursor: pointer; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px;
}

/* ---------- Search ---------- */
.nb-input {
  width: 100%; height: 44px; padding: 0 44px 0 44px;
  font: inherit; font-size: 15px; color: var(--text-1);
  background: var(--surface); border: 2px solid var(--primary); border-radius: var(--r-full);
  transition: box-shadow .15s;
}
.nb-input::placeholder { color: var(--text-3); }
.nb-input:focus { outline: none; box-shadow: 0 0 0 4px rgba(18,18,18,0.14); }
.nb-search-icon { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: var(--primary); pointer-events: none; }
.nb-kbd {
  position: absolute; right: 14px; top: 50%; transform: translateY(-50%); pointer-events: none;
  padding: 1px 8px; font-size: 12px; font-weight: 600; color: var(--text-2);
  border: 1.5px solid var(--primary); border-radius: 7px;
}
.nb-clear {
  position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
  display: flex; padding: 8px; color: var(--primary); background: none; border: 0; border-radius: 50%; cursor: pointer;
}
.nb-clear:hover { background: rgba(18,18,18,0.07); }

.nb-listbox {
  background: var(--surface); border: 2px solid var(--primary); border-radius: var(--r-xl);
  padding: 8px; overflow-y: auto; overscroll-behavior: contain;
  animation: nbFade .12s ease-out;
}
.nb-listbox--bar { position: absolute; top: calc(100% + 10px); left: 0; right: 0; max-height: min(70vh, 480px); z-index: ${z.dropdown}; }
.nb-listbox--sheet { margin-top: 12px; }
.nb-opt { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: var(--r-lg); cursor: pointer; }
.nb-opt[aria-selected="true"] { background: var(--bg); }
.nb-opt-icon {
  width: 40px; height: 40px; flex-shrink: 0; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-2); background: var(--bg); border-radius: var(--r-md);
}
.nb-opt[aria-selected="true"] .nb-opt-icon { background: var(--surface); }
.nb-opt-text { flex: 1; min-width: 0; }
.nb-opt-title { font-family: var(--font-serif); font-size: 16px; font-weight: 600; letter-spacing: -0.01em; color: var(--text-1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nb-opt-sub { font-size: 12.5px; color: var(--text-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nb-opt-price { flex-shrink: 0; font-family: var(--font-serif); font-size: 16px; font-weight: 700; color: var(--text-1); font-variant-numeric: tabular-nums; }
.nb-opt-head {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 8px 4px; font-size: 13px; font-weight: 600; color: var(--text-2);
}
.nb-opt-clear { padding: 0; font: inherit; font-weight: 600; color: var(--text-2); background: none; border: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.nb-opt-clear:hover { color: var(--text-1); }
.nb-opt-msg { padding: 10px 8px; font-size: 14px; color: var(--text-2); }
.nb-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* ---------- Mobile sheet ---------- */
.nb-sheet { animation: nbFade .16s ease-out; background: var(--bg); }
.nb-sheet .nb-input { height: 50px; font-size: 16px; }
.nb-sheet .nb-opt-title { font-size: 17px; }
.nb-cta--block { display: flex; justify-content: center; width: 100%; height: 52px; margin: 0; font-size: 17px; }
.nb-acc-btn {
  width: 100%; display: flex; align-items: center; justify-content: space-between;
  padding: 18px 0; font-family: var(--font-serif); font-size: 26px; font-weight: 700; letter-spacing: -0.025em; color: var(--text-1);
  background: none; border: 0; border-top: 2px solid var(--primary); text-align: left; text-decoration: none; cursor: pointer;
}
.nb-sheet .nb-item { padding: 8px 12px 8px 8px; font-size: 16px; }

@media (prefers-reduced-motion: reduce) {
  .nb-panel, .nb-listbox, .nb-sheet, .nb-skel { animation: none !important; }
  .nb-chev, .nb-input, .nb-trigger, .nb-cta, .nb-icon-btn, .nb-item, .nb-item-icon { transition: none !important; }
}
`
