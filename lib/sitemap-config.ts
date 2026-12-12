// Phone URLs are released to Google in batches so a crawl burst never exceeds what the
// hosting plan and the free API tier can absorb. To release the next batch, raise
// SITEMAP_PHONE_BATCHES (Vercel env var) and redeploy; nothing else changes.
export const PHONE_BATCH_SIZE = 250

const raw = Number.parseInt(process.env.SITEMAP_PHONE_BATCHES ?? '', 10)
export const PHONE_BATCHES_LIVE = Number.isFinite(raw) && raw >= 0 ? raw : 1
