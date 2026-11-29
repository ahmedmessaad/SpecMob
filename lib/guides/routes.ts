/** Guide URLs. Move these into ROUTES in lib/config.ts if you prefer. */
export const GUIDE_ROUTES = {
  index: '/guide',
  article: (slug: string) => `/guide/${slug}`,
} as const
