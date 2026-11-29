// Styles for the guide article page (app/guide/[slug]/page.tsx): page layout plus the article body.
export const GUIDE_CSS = `
.ga-body > * + * { margin-top: 20px; }
.ga-body > .ga-h2 { margin-top: 64px; }
.ga-body > .ga-h2:first-child { margin-top: 0; }
.ga-h2 { margin-bottom: 0; scroll-margin-top: calc(var(--nav-h) + 24px); text-wrap: balance; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.2vw, 42px); line-height: 1.05; letter-spacing: -0.035em; }
.ga-p { margin: 0; font-size: 18px; line-height: 1.75; }
.ga-a { font-weight: 600; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.ga-a:hover { text-decoration-thickness: 3px; }
.ga-a:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
.ga-note { margin: 0; padding-left: 18px; border-left: 3px solid var(--text-1); font-size: 17px; line-height: 1.7; }
.ga-ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.ga-ul li { position: relative; padding-left: 26px; font-size: 18px; line-height: 1.7; }
.ga-ul li::before { content: ''; position: absolute; left: 4px; top: 0.72em; width: 8px; height: 8px; border-radius: 50%; background: var(--text-1); }

.ga-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.ga-table { width: 100%; min-width: 520px; border-collapse: collapse; }
.ga-table th { padding: 12px 16px 12px 0; border-bottom: 3px solid var(--text-1); text-align: left; font-size: 14px; font-weight: 700; }
.ga-table td { padding: 14px 16px 14px 0; border-bottom: 1px solid var(--border-hover); vertical-align: top; font-size: 15px; line-height: 1.55; color: var(--text-2); }
.ga-table td:first-child { font-weight: 600; color: var(--text-1); }

.ga-live { padding-top: 20px; border-top: 3px solid var(--text-1); }
.ga-live-eyebrow { margin: 0 0 6px; font-size: 12px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--text-2); }
.ga-live-title { margin: 0; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.1; letter-spacing: -0.03em; }
.ga-live-list { list-style: none; margin: 16px 0 0; padding: 0; }
.ga-live-row { display: grid; grid-template-columns: 28px 64px minmax(0, 1fr) 20px; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border-hover); color: var(--text-1); }
.ga-live-row:hover .ga-live-text b { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.ga-live-row:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }
.ga-live-rank { font-family: var(--font-serif); font-weight: 800; font-size: 26px; line-height: 1; letter-spacing: -0.04em; }
.ga-live-img { height: 64px; display: flex; align-items: center; justify-content: center; border-radius: 14px; background: var(--surface); color: var(--text-3); overflow: hidden; }
.ga-live-img img { width: auto; max-width: 84%; height: 86%; object-fit: contain; }
.ga-live-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.ga-live-text b { font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 19px; line-height: 1.12; letter-spacing: -0.025em; }
.ga-live-text small { font-size: 14px; color: var(--text-2); font-variant-numeric: tabular-nums; }
.ga-live-note { margin: 12px 0 0; font-size: 14px; line-height: 1.55; color: var(--text-2); }
.ga-live-more { display: inline-flex; margin-top: 14px; font-size: 15px; font-weight: 600; border-bottom: 2px solid var(--text-1); padding-bottom: 2px; }
.ga-live-more:focus-visible { outline: 3px solid var(--text-1); outline-offset: 3px; }

@media (max-width: 720px) {
  .ga-p, .ga-ul li { font-size: 17px; }
  .ga-body > .ga-h2 { margin-top: 48px; }
  .ga-live-row { grid-template-columns: 24px 56px minmax(0, 1fr) 20px; gap: 12px; }
  .ga-live-img { height: 56px; }
}

.gd-hero { background: var(--field, var(--surface)); border-bottom: 1px solid var(--border); }
.gd-hero-in { max-width: var(--max-w); margin: 0 auto; padding: 28px var(--page-px) 64px; }
.gd-crumbs { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 14px; font-weight: 500; }
.gd-crumbs li + li::before { content: '/'; margin-right: 10px; color: var(--text-3); }
.gd-crumbs a { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
.gd-crumbs a:hover { text-decoration-thickness: 3px; }
.gd-crumbs [aria-current] { color: var(--text-2); }
.gd-title { margin: 56px 0 0; max-width: 20ch; text-wrap: balance; font-family: var(--font-serif); font-weight: 800; font-size: clamp(38px, 6.4vw, 88px); line-height: 0.98; letter-spacing: -0.045em; }
.gd-lede { margin: 24px 0 0; max-width: 42rem; font-size: clamp(17px, 1.6vw, 20px); line-height: 1.55; font-weight: 500; }
.gd-meta { display: flex; flex-wrap: wrap; gap: 6px 24px; margin-top: 28px; font-size: 14px; color: var(--text-2); }
.gd-meta b { color: var(--text-1); font-weight: 600; }
.gd-main { max-width: var(--max-w); margin: 0 auto; padding: 56px var(--page-px) 128px; display: grid; grid-template-columns: 220px minmax(0, 720px); gap: 64px; align-items: start; }
.gd-toc { position: sticky; top: calc(var(--nav-h) + 24px); display: flex; flex-direction: column; gap: 10px; }
.gd-toc p { margin: 0 0 4px; font-size: 12px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--text-2); }
.gd-toc a { font-size: 14px; line-height: 1.4; color: var(--text-2); }
.gd-toc a:hover { color: var(--text-1); text-decoration: underline; text-underline-offset: 3px; }
.gd-col { min-width: 0; }
.gd-fig { margin: 0 0 40px; }
.gd-fig img { display: block; width: 100%; height: auto; aspect-ratio: 1200 / 630; object-fit: cover; border-radius: 14px; background: var(--surface); }
.gd-fig figcaption { margin-top: 10px; font-size: 13px; color: var(--text-2); }
.gd-fig figcaption a { text-decoration: underline; text-underline-offset: 3px; }
.gd-short { padding-top: 20px; border-top: 3px solid var(--text-1); margin-bottom: 56px; }
.gd-short h2 { margin: 0 0 16px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: 26px; line-height: 1.1; letter-spacing: -0.03em; }
.gd-short ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
.gd-short li { position: relative; padding-left: 26px; font-size: 17px; line-height: 1.65; }
.gd-short li::before { content: ''; position: absolute; left: 4px; top: 0.7em; width: 8px; height: 8px; border-radius: 50%; background: var(--text-1); }
.gd-next { margin-top: 80px; padding-top: 24px; border-top: 3px solid var(--text-1); }
.gd-next h2 { margin: 0 0 16px; font-family: var(--font-serif); font-weight: 600; font-stretch: 90%; font-size: clamp(28px, 3.2vw, 42px); line-height: 1.05; letter-spacing: -0.035em; }
.gd-next-label { margin: 32px 0 8px; font-size: 12px; font-weight: 700; letter-spacing: .5px; text-transform: uppercase; color: var(--text-2); }
.gd-next-list { list-style: none; margin: 0; padding: 0; }
.gd-next-list li { border-bottom: 1px solid var(--border-hover); }
.gd-next-list a { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 16px; padding: 16px 0; font-size: 17px; font-weight: 600; }
.gd-next-list a:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.gd-next-list small { font-size: 14px; font-weight: 400; color: var(--text-2); }
@media (max-width: 1023px) {
  .gd-main { grid-template-columns: minmax(0, 1fr); gap: 32px; padding-top: 32px; }
  .gd-toc { position: static; }
  .gd-hero-in { padding-bottom: 40px; }
  .gd-title { margin-top: 36px; }
}
`
