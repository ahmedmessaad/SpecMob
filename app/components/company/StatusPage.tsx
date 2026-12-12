export const ST_CSS = `
.st { flex: 1; min-height: calc(80svh - var(--nav-h)); display: flex; }
.st-in { width: 100%; max-width: var(--max-w); margin: 0 auto; padding: 32px var(--page-px) 48px; display: flex; flex-direction: column; justify-content: center; }
.st-code { margin: 0; font-family: var(--font-serif); font-weight: 800; font-size: clamp(110px, min(28vw, 30svh), 360px); line-height: 0.78; letter-spacing: -0.055em; color: var(--text-1); user-select: none; }
.st-title { margin: 24px 0 0; max-width: 16ch; font-family: var(--font-serif); font-weight: 800; font-size: clamp(36px, 5.4vw, 72px); line-height: 0.98; letter-spacing: -0.04em; color: var(--text-1); }
.st-msg { margin: 20px 0 0; max-width: 46ch; font-size: clamp(17px, 1.6vw, 20px); line-height: 1.55; font-weight: 500; color: var(--text-1); }
.st-body { margin-top: 36px; }
.st-search { position: relative; max-width: 520px; margin-bottom: 20px; }
.st-search input { width: 100%; height: 56px; padding: 0 128px 0 52px; font: inherit; font-size: 16px; color: var(--text-1); background: var(--surface); border: 2px solid var(--primary); border-radius: var(--r-full); }
.st-search input:focus { outline: none; box-shadow: 0 0 0 4px rgba(18,18,18, 0.18); }
.st-search svg { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); color: var(--primary); pointer-events: none; }
.st-search button { position: absolute; right: 6px; top: 6px; height: 44px; padding: 0 22px; }
.st-actions { display: flex; flex-wrap: wrap; gap: 10px; }
.st-btn, .st-chip { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 48px; padding: 0 24px; border: 2px solid var(--primary); border-radius: var(--r-full); font-family: var(--font-serif); font-size: 16px; font-weight: 600; letter-spacing: -0.01em; text-decoration: none; cursor: pointer; transition: background-color 150ms, color 150ms; }
.st-btn { background: var(--primary); color: #fff; }
.st-btn:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
.st-chip { background: transparent; color: var(--text-1); }
.st-chip:hover { background: var(--primary); color: #fff; }
.st-chip--sm { height: 38px; padding: 0 16px; font-family: var(--font-sans); font-size: 14px; font-weight: 600; background: var(--surface); }
.st-aux { max-width: var(--max-w); margin: 0 auto; padding: 56px var(--page-px) 96px; }
.st-aux h2 { margin: 0 0 20px; font-family: var(--font-serif); font-weight: 800; font-size: clamp(26px, 3vw, 36px); letter-spacing: -0.035em; }
.st-aux-list { display: flex; flex-wrap: wrap; gap: 10px; }
.st-fine { margin: 28px 0 0; font-size: 15px; color: var(--text-1); }
.st-fine a { font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.st a:focus-visible, .st button:focus-visible, .st input:focus-visible, .st-aux a:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
@media (max-height: 700px) {
  .st-code { font-size: clamp(90px, min(26vw, 22svh), 200px); }
  .st-title { margin-top: 12px; font-size: clamp(30px, 8vw, 44px); }
  .st-msg { margin-top: 10px; }
  .st-body { margin-top: 18px; }
  .st-search input { height: 48px; }
  .st-search button { height: 36px; top: 6px; }
  .st-btn, .st-chip { height: 40px; padding: 0 18px; font-size: 15px; }
}
@media (prefers-reduced-motion: reduce) { .st-btn, .st-chip { transition: none; } }
`

interface Props {
  code?: string
  title: string
  message: React.ReactNode
  children?: React.ReactNode
}

export default function StatusPage({ code, title, message, children }: Props) {
  return (
    <section className="st">
      <div className="st-in">
        {code && <p className="st-code" aria-hidden="true">{code}</p>}
        <h1 className="st-title">{title}</h1>
        <p className="st-msg">{message}</p>
        {children && <div className="st-body">{children}</div>}
      </div>
    </section>
  )
}
